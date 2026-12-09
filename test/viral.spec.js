import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import worker from "../src";

beforeAll(async () => {
	await env.DB.prepare(
		`CREATE TABLE IF NOT EXISTS badge_clicks (
			day TEXT NOT NULL,
			placement TEXT NOT NULL,
			user_activated INTEGER NOT NULL DEFAULT 0,
			count INTEGER NOT NULL DEFAULT 1,
			PRIMARY KEY (day, placement, user_activated)
		)`
	).run();
	await env.DB.prepare(
		`CREATE TABLE IF NOT EXISTS users (
			id TEXT PRIMARY KEY,
			email TEXT NOT NULL UNIQUE COLLATE NOCASE,
			password_hash TEXT NOT NULL,
			password_salt TEXT NOT NULL,
			created_at INTEGER NOT NULL,
			upload_bonus INTEGER NOT NULL DEFAULT 0,
			benefit_until INTEGER NOT NULL DEFAULT 0
		)`
	).run();
	await env.DB.prepare(
		`CREATE TABLE IF NOT EXISTS sessions (
			token_hash TEXT PRIMARY KEY,
			user_id TEXT NOT NULL,
			created_at INTEGER NOT NULL,
			expires_at INTEGER NOT NULL
		)`
	).run();
	await env.DB.prepare(
		`CREATE TABLE IF NOT EXISTS subscriptions (
			user_id TEXT PRIMARY KEY,
			plan TEXT NOT NULL DEFAULT 'free',
			status TEXT NOT NULL DEFAULT 'inactive',
			provider TEXT,
			provider_customer_id TEXT,
			provider_subscription_id TEXT,
			current_period_end INTEGER,
			created_at INTEGER NOT NULL,
			updated_at INTEGER NOT NULL
		)`
	).run();
	await env.DB.prepare(
		`CREATE TABLE IF NOT EXISTS referrals (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			inviter_id TEXT NOT NULL,
			invitee_id TEXT NOT NULL UNIQUE,
			created_at INTEGER NOT NULL
		)`
	).run();
	await env.DB.prepare(
		`CREATE TABLE IF NOT EXISTS rate_limits (
			key TEXT PRIMARY KEY,
			count INTEGER NOT NULL DEFAULT 0,
			expires_at INTEGER NOT NULL
		)`
	).run();
});

async function fetchWorker(request) {
	const context = createExecutionContext();
	const response = await worker.fetch(request, env, context);
	await waitOnExecutionContext(context);
	return response;
}

async function read(placement, activated) {
	const day = new Date().toISOString().slice(0, 10);
	const row = await env.DB.prepare(
		"SELECT count FROM badge_clicks WHERE day = ? AND placement = ? AND user_activated = ?"
	)
		.bind(day, placement, activated)
		.first();
	return Number(row?.count) || 0;
}

describe("Badge click attribution", () => {
	it("redirects and records user-activated badge clicks", async () => {
		const response = await fetchWorker(
			new Request("http://example.com/badge?placement=shared", {
				headers: { "Sec-Fetch-User": "?1" },
			})
		);

		expect(response.status).toBe(302);
		const target = new URL(response.headers.get("location"));
		expect(target.origin).toBe("http://example.com");
		expect(target.pathname).toBe("/");
		expect(target.searchParams.get("utm_source")).toBe("badge");
		expect(target.searchParams.get("utm_medium")).toBe("shared");
		expect(await read("shared", 1)).toBe(1);
	});

	it("keeps prefetches separate from activated clicks", async () => {
		const response = await fetchWorker(
			new Request("http://example.com/badge?placement=shared")
		);
		expect(response.status).toBe(302);
		expect(await read("shared", 0)).toBe(1);
		expect(await read("shared", 1)).toBe(1);
	});

	it("preserves registration and language while sanitizing placement", async () => {
		const response = await fetchWorker(
			new Request("http://example.com/badge?placement=BAD!!&auth=register&lang=zh", {
				headers: { "Sec-Fetch-User": "?1" },
			})
		);
		const target = new URL(response.headers.get("location"));
		expect(target.searchParams.get("utm_medium")).toBe("shared");
		expect(target.searchParams.get("auth")).toBe("register");
		expect(target.searchParams.get("lang")).toBe("zh");
	});
});

describe("Referral rewards", () => {
	it("gives the invitee a longer trial and extends the inviter", async () => {
		const now = Math.floor(Date.now() / 1000);
		const inviterId = "inviter-test-1";
		await env.DB.prepare(
			"INSERT OR IGNORE INTO users (id, email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?)"
		)
			.bind(inviterId, "inviter@example.com", "hash", "salt", now)
			.run();
		await env.DB.prepare(
			"INSERT OR REPLACE INTO subscriptions (user_id, plan, status, current_period_end, created_at, updated_at) VALUES (?, 'paid', 'trialing', ?, ?, ?)"
		)
			.bind(inviterId, now + 3 * 86400, now, now)
			.run();

		const response = await fetchWorker(
			new Request("http://example.com/api/auth/register", {
				method: "POST",
				headers: { "Content-Type": "application/json", Origin: "http://example.com" },
				body: JSON.stringify({
					email: "invitee@example.com",
					password: "correct horse battery",
					ref: inviterId,
				}),
			})
		);
		expect(response.status).toBe(201);

		const referral = await env.DB.prepare(
			"SELECT inviter_id, invitee_id FROM referrals WHERE inviter_id = ?"
		)
			.bind(inviterId)
			.first();
		expect(referral).toBeTruthy();
		const invitee = await env.DB.prepare(
			"SELECT upload_bonus FROM users WHERE id = ?"
		)
			.bind(referral.invitee_id)
			.first();
		const inviter = await env.DB.prepare(
			"SELECT upload_bonus FROM users WHERE id = ?"
		)
			.bind(inviterId)
			.first();
		expect(Number(invitee.upload_bonus)).toBe(20);
		expect(Number(inviter.upload_bonus)).toBe(20);
	});
});

describe("Invite page", () => {
	it("shows a sign-in CTA to anonymous visitors and links it from the footer", async () => {
		const response = await fetchWorker(new Request("http://example.com/invite"));
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain("Sign in to get your invite link");
		expect(html).toContain('href="/invite"');
	});
});

describe("Gallery SEO spec", () => {
	it("serves a spec and a copy-ready prompt through HTTP and MCP", async () => {
		const spec = await fetchWorker(new Request("http://example.com/seo-spec?lang=zh"));
		expect(spec.status).toBe(200);
		expect(await spec.text()).toContain("Gallery SEO Spec");

		const api = await fetchWorker(new Request("http://example.com/api/seo-spec"));
		expect(api.status).toBe(200);
		const body = await api.json();
		expect(body.prompt).toContain("{{PUBLIC_URL}}");
		expect(body.spec).toContain("Gallery SEO Spec");

		const rpc = await fetchWorker(
			new Request("http://example.com/mcp", {
				method: "POST",
				headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "tools/call",
					params: { name: "get_seo_spec", arguments: { lang: "en" } },
				}),
			})
		);
		expect(rpc.status).toBe(200);
		const result = await rpc.json();
		expect(result.result.structuredContent.prompt).toContain("{{PUBLIC_URL}}");
	});
});
