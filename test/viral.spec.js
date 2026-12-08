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
