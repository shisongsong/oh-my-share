import { describe, expect, it } from "vitest";
import { diffLines, buildDiffRows, buildPatch } from "../src/ui/tools/diff.js";
import { parseCron, describeCron, nextRuns, hasOrRule } from "../src/ui/tools/cron.js";
import { isValidToolEvent } from "../src/handlers/tool-events.js";
import { normalizePath } from "../src/handlers/traffic.js";

describe("diff workbench", () => {
	it("reconstructs both texts and detects word-level changes", () => {
		const a = ["version: 1.5.0", "region: auto", "retry: 2"];
		const b = ["version: 1.6.0", "region: auto", "retry: 3"];
		const ops = diffLines(a, b);
		const left = [];
		const right = [];
		for (const op of ops) {
			if (op.type === "equal") {
				left.push(a[op.a]);
				right.push(b[op.b]);
			} else if (op.type === "delete") left.push(a[op.a]);
			else right.push(b[op.b]);
		}
		expect(left).toEqual(a);
		expect(right).toEqual(b);
		const { rows, stats } = buildDiffRows(a, b);
		expect(stats.blocks).toBe(2);
		expect(rows.find((row) => row.type === "change").old.html).toContain("dw-word-del");
		expect(rows.find((row) => row.type === "change").new.html).toContain("dw-word-ins");
	});

	it("honors ignore options and exports a unified patch", () => {
		const { rows, stats } = buildDiffRows(["hello  world"], ["hello world"], { ignoreWhitespace: true });
		expect(stats.additions).toBe(0);
		expect(stats.deletions).toBe(0);
		expect(buildPatch(rows)).toBe("");
		const a = Array.from({ length: 12 }, (_, i) => `line ${i + 1}`);
		const b = [...a];
		b[2] = "line 3 changed";
		const patch = buildPatch(buildDiffRows(a, b).rows);
		expect(patch).toContain("--- original");
		expect(patch).toContain("-line 3");
		expect(patch).toContain("+line 3 changed");
	});
});

describe("cron workbench", () => {
	it("parses standard expressions and computes deterministic UTC runs", () => {
		const parsed = parseCron("*/15 9-10 * * 1-5");
		expect(parsed.ok).toBe(true);
		const from = new Date("2026-12-16T09:00:00Z");
		const runs = nextRuns(parsed, 3, "utc", from);
		expect(runs.map((date) => date.toISOString())).toEqual([
			"2026-12-16T09:15:00.000Z",
			"2026-12-16T09:30:00.000Z",
			"2026-12-16T09:45:00.000Z",
		]);
		expect(describeCron(parsed)).toContain("Every 15 minutes");
	});

	it("supports aliases, names, ranges and names weekdays", () => {
		const daily = parseCron("@daily");
		expect(daily.ok).toBe(true);
		expect(daily.normalized).toBe("0 0 * * *");
		const named = parseCron("5 4 * * MON-FRI");
		expect(named.ok).toBe(true);
		expect(describeCron(named)).toContain("Monday through Friday");
		const runs = nextRuns(parseCron("0 9 * * 1-5"), 2, "utc", new Date("2026-12-18T10:00:00Z"));
		expect(runs[0].toISOString()).toBe("2026-12-21T09:00:00.000Z");
	});

	it("reports field errors and OR semantics", () => {
		const bad = parseCron("61 9 * * *");
		expect(bad.ok).toBe(false);
		expect(bad.field).toBe(0);
		expect(bad.error).toContain("0–59");
		const both = parseCron("0 0 1 * 1");
		expect(hasOrRule(both)).toBe(true);
		expect(describeCron(both)).toContain("OR rule");
		expect(parseCron("* * *").ok).toBe(false);
	});
});

describe("tool metrics plumbing", () => {
	it("validates tool event names and preserves tool paths", () => {
		expect(isValidToolEvent("diff-checker", "use")).toBe(true);
		expect(isValidToolEvent("diff-checker", "copy")).toBe(true);
		expect(isValidToolEvent("nope", "use")).toBe(false);
		expect(isValidToolEvent("json-formatter", "exfiltrate")).toBe(false);
		expect(normalizePath("/tools")).toBe("/tools");
		expect(normalizePath("/tools/diff-checker")).toBe("/tools/diff-checker");
		expect(normalizePath("/tools/unknown-tool")).toBe("/other");
	});
});
