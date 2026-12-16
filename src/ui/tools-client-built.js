export const TOOLS_CLIENT_SCRIPT = `//#region src/ui/tools/shared.js
var e = (e, t = document) => t.querySelector(e), t = (e, t = document) => Array.from(t.querySelectorAll(e));
function n() {
	return (document.documentElement.lang || "").toLowerCase().startsWith("zh");
}
function r(e, t) {
	return n() ? t : e;
}
function i(e) {
	return String(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function a(e) {
	return Number.isFinite(e) ? e < 1024 ? \`\${e} B\` : e < 1048576 ? \`\${(e / 1024).toFixed(1)} KB\` : \`\${(e / 1048576).toFixed(2)} MB\` : "0 B";
}
function o(e, t = 100) {
	let n = 0, r = (...r) => {
		window.clearTimeout(n), n = window.setTimeout(() => e(...r), t);
	};
	return r.flush = (...t) => {
		window.clearTimeout(n), e(...t);
	}, r;
}
async function s(e) {
	let t = String(e ?? "");
	try {
		if (navigator.clipboard && window.isSecureContext) return await navigator.clipboard.writeText(t), !0;
	} catch {}
	let n = document.createElement("textarea");
	n.value = t, n.setAttribute("readonly", ""), n.style.position = "fixed", n.style.opacity = "0", document.body.appendChild(n), n.select();
	let r = !1;
	try {
		r = document.execCommand("copy");
	} catch {
		r = !1;
	}
	return n.remove(), r;
}
function c(e, t, n = "text/plain;charset=utf-8") {
	l(e, new Blob([t], { type: n }));
}
function l(e, t) {
	let n = URL.createObjectURL(t), r = document.createElement("a");
	r.href = n, r.download = e, document.body.appendChild(r), r.click(), r.remove(), window.setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
function u(e, t, n = 1300) {
	if (!e) return;
	e.dataset.originalLabel || (e.dataset.originalLabel = e.textContent), e.textContent = t, window.clearTimeout(Number(e.dataset.flashTimer) || 0);
	let r = window.setTimeout(() => {
		e.isConnected && (e.textContent = e.dataset.originalLabel);
	}, n);
	e.dataset.flashTimer = String(r);
}
function d(e, t) {
	e && (e.disabled = t, e.setAttribute("aria-busy", t ? "true" : "false"));
}
function f(e, t = 12582912) {
	return new Promise((n, i) => {
		if (!e) return i(Error(r("No file selected.", "没有选择文件。")));
		if (e.size > t) return i(Error(r(\`File is too large (\${a(e.size)}). Limit is \${a(t)}.\`, \`文件过大（\${a(e.size)}），上限 \${a(t)}。\`)));
		let o = new FileReader();
		o.onload = () => n(String(o.result || "")), o.onerror = () => i(Error(r("Could not read the file.", "无法读取文件。"))), o.readAsText(e);
	});
}
function p(e) {
	let t = "";
	for (let n = 1; n <= e; n += 1) t += \`<span>\${n}</span>\`;
	return t;
}
function m(e, t) {
	let n = 0, r = (e) => Array.from(e.dataTransfer?.types || []).includes("Files");
	e.addEventListener("dragenter", (t) => {
		r(t) && (t.preventDefault(), n += 1, e.classList.add("is-dragging"));
	}), e.addEventListener("dragover", (e) => {
		r(e) && (e.preventDefault(), e.dataTransfer.dropEffect = "copy");
	}), e.addEventListener("dragleave", (t) => {
		r(t) && (n = Math.max(0, n - 1), n === 0 && e.classList.remove("is-dragging"));
	}), e.addEventListener("drop", (i) => {
		if (!r(i)) return;
		i.preventDefault(), n = 0, e.classList.remove("is-dragging");
		let a = i.dataTransfer.files?.[0];
		a && t(a);
	});
}
function h(e) {
	let t = String(e).replace(/-/g, "+").replace(/_/g, "/"), n = t + "=".repeat((4 - t.length % 4) % 4), r = atob(n), i = new Uint8Array(r.length);
	for (let e = 0; e < r.length; e += 1) i[e] = r.charCodeAt(e);
	return i;
}
function g(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function _(e) {
	let t = atob(String(e)), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e += 1) n[e] = t.charCodeAt(e);
	return n;
}
var v = {
	json: "json-formatter",
	regex: "regex-tester",
	jwt: "jwt-decoder",
	base64: "base64-encoder",
	diff: "diff-checker",
	cron: "cron-generator"
};
function y(e, t) {
	try {
		let n = v[e?.dataset?.tool] || e?.dataset?.toolSlug || e?.dataset?.tool;
		if (!n) return;
		let r = JSON.stringify({
			tool: n,
			event: t
		});
		if (navigator.sendBeacon && navigator.sendBeacon("/api/tool-event", new Blob([r], { type: "application/json" }))) return;
		fetch("/api/tool-event", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: r,
			keepalive: !0
		}).catch(() => {});
	} catch {}
}
//#endregion
//#region src/ui/tools/json.js
function b(e) {
	let t = String(e ?? ""), n = /("(?:\\\\u[a-fA-F0-9]{4}|\\\\[^u]|[^\\\\"])*")(\\s*:)?|\\b(?:true|false)\\b|\\bnull\\b|-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?/g, r = "", a = 0, o;
	for (; (o = n.exec(t)) !== null;) {
		r += i(t.slice(a, o.index));
		let e = o[0];
		o[1] ? (r += \`<span class="\${o[2] ? "tok-key" : "tok-string"}">\${i(o[1])}</span>\`, o[2] && (r += \`<span class="tok-punct">\${i(o[2])}</span>\`)) : r += e === "true" || e === "false" ? \`<span class="tok-bool">\${e}</span>\` : e === "null" ? \`<span class="tok-null">\${e}</span>\` : \`<span class="tok-number">\${e}</span>\`, a = o.index + e.length;
	}
	return r += i(t.slice(a)), r;
}
function x() {
	return JSON.stringify({
		service: "Oh My Share",
		version: 2,
		billing: {
			active: !0,
			plan: "free"
		},
		tools: [
			{
				id: "json",
				name: "JSON Workbench",
				local: !0
			},
			{
				id: "regex",
				name: "Regex Workbench",
				local: !0
			},
			{
				id: "jwt",
				name: "JWT Inspector",
				local: !0
			},
			{
				id: "base64",
				name: "Base64 Studio",
				local: !0
			}
		],
		limits: {
			maxSizeMb: 8,
			keyboardShortcuts: !0
		},
		meta: {
			updated: "2026-01-01T00:00:00Z",
			tags: [
				"developer",
				"browser",
				"private"
			]
		}
	}, null, 2);
}
function S(e) {
	if (Array.isArray(e)) return e.map(S);
	if (e && typeof e == "object") {
		let t = {};
		return Object.keys(e).sort((e, t) => e.localeCompare(t)).forEach((n) => {
			t[n] = S(e[n]);
		}), t;
	}
	return e;
}
function ee(e) {
	let t = 0, n = 0, r = (e, i) => {
		if (Array.isArray(e)) {
			n = Math.max(n, i), e.forEach((e) => r(e, i + 1));
			return;
		}
		if (e && typeof e == "object") {
			n = Math.max(n, i);
			let a = Object.entries(e);
			t += a.length, a.forEach(([, e]) => r(e, i + 1));
			return;
		}
		n = Math.max(n, i);
	};
	return r(e, 1), {
		keys: t,
		depth: n
	};
}
function C(e, t) {
	let n = String(e?.message || e || "Invalid JSON"), r = 0, i = 0, a = -1, o = n.match(/line\\s+(\\d+)\\s+column\\s+(\\d+)/i);
	o && (r = Number(o[1]), i = Number(o[2]));
	let s = n.match(/position\\s+(\\d+)/i);
	if (s && (a = Number(s[1])), (!r || !i) && a >= 0) {
		let e = t.slice(0, Math.min(a, t.length)).split("\\n");
		r = e.length, i = e[e.length - 1].length + 1;
	}
	if (a < 0 && r > 0) {
		let e = t.split("\\n"), n = 0;
		for (let t = 0; t < Math.min(r - 1, e.length); t += 1) n += e[t].length + 1;
		a = n + Math.max(0, i - 1);
	}
	return r || (r = 1, i = 1, a = 0), {
		message: n,
		line: r,
		column: i,
		position: a
	};
}
function w(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : typeof e;
}
function te(e) {
	return e === null ? "tok-null" : typeof e == "string" ? "tok-string" : typeof e == "number" ? "tok-number" : typeof e == "boolean" ? "tok-bool" : "";
}
function T(e) {
	return typeof e == "string" ? JSON.stringify(e) : String(e);
}
function E(n) {
	let l = e("[data-json-input]", n), d = e("[data-json-highlight]", n), h = e("[data-json-gutter]", n), g = e("[data-json-input-meta]", n), _ = e("[data-json-output]", n), v = e("[data-json-output-scroll]", n), y = e("[data-json-out-gutter]", n), E = e("[data-json-code-empty]", n), D = e("[data-json-code-view]", n), ne = e("[data-json-tree-view]", n), re = e("[data-json-tree]", n), O = e("[data-json-tree-empty]", n), k = e("[data-json-tree-meta]", n), A = e("[data-json-filter]", n), ie = e("[data-json-alert]", n), j = e("[data-json-alert-text]", n), ae = e("[data-json-jump]", n), oe = e("[data-json-status]", n), M = e("[data-json-status-text]", n), N = e("[data-json-stats]", n), P = e("[data-json-file]", n), F = e("[data-json-copy]", n), I = e("[data-json-download]", n), L = e("[data-json-format]", n), se = e("[data-json-sample]", n), ce = e("[data-json-clear]", n), R = e("[data-json-upload-btn]", n), z = e("[data-json-paste]", n), B = e("[data-json-indent]", n), le = e("[data-json-sort]", n), V = "pretty", ue = "code", H = "", U, W = !1, G = null, K = 0, q = !1, J = (e, t) => {
		oe.classList.toggle("is-ok", e === "ok"), oe.classList.toggle("is-error", e === "error"), M.textContent = t;
	}, Y = () => {
		d.parentElement.scrollTop = l.scrollTop, d.parentElement.scrollLeft = l.scrollLeft, h.style.transform = \`translateY(-\${l.scrollTop}px)\`;
	}, de = () => {
		y.style.transform = \`translateY(-\${v.scrollTop}px)\`;
	}, fe = (e) => {
		t("span", h).forEach((t) => {
			t.classList.toggle("is-error-line", !!e && Number(t.textContent) === e);
		});
	}, pe = () => {
		let e = l.value;
		d.innerHTML = b(e);
		let t = e.split("\\n").length;
		h.innerHTML = p(t), g.textContent = r(\`\${t} \${t === 1 ? "line" : "lines"} · \${a(new TextEncoder().encode(e).length)}\`, \`\${t} 行 · \${a(new TextEncoder().encode(e).length)}\`), Y(), G && fe(G.line);
	}, X = () => {
		t("[data-json-view]", n).forEach((e) => {
			let t = e.dataset.jsonView === ue;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), D.hidden = ue !== "code", ne.hidden = ue !== "tree";
	}, me = () => {
		t("[data-json-mode]", n).forEach((e) => {
			let t = e.dataset.jsonMode === V;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		});
	}, he = (e, t, n) => \`<div class="tw-tree-row" \${\`style="--depth:\${n}"\`}><span class="tw-tree-key">\${i(e)}</span><span class="tok-punct">:</span><span class="tw-tree-val \${te(t)}">\${i(T(t))}</span><span class="tw-tree-type">\${w(t)}</span><button type="button" class="tw-tree-copy" data-tree-copy="\${i(typeof t == "string" ? t : JSON.stringify(t))}" title="\${i(r("Copy value", "复制值"))}" aria-label="\${i(r("Copy value", "复制值"))}">⧉</button></div>\`, ge = (e, t, n) => String(e).toLowerCase().includes(n) ? !0 : typeof t != "object" || !t ? String(t).toLowerCase().includes(n) : (Array.isArray(t) ? t.map((e, t) => [t, e]) : Object.entries(t)).some(([e, t]) => ge(e, t, n)), Z = (e, t, n, r) => {
		if (K > 5e3) return q = !0, "";
		if (typeof t == "object" && t) {
			let a = Array.isArray(t) ? t.map((e, t) => [t, e]) : Object.entries(t), o = !r || String(e).toLowerCase().includes(r), s = !r || o ? a : a.filter(([e, t]) => ge(e, t, r));
			if (r && !o && !s.length) return "";
			if (K += 1, K > 5e3) return q = !0, "";
			let c = Array.isArray(t), l = n < 2 ? " open" : "", u = s.map(([e, t]) => Z(e, t, n + 1, r)).join("");
			return \`<details class="tw-tree-node"\${l}><summary><span class="tw-tree-key">\${i(e)}</span><span class="tw-tree-bracket">\${c ? "[ ]" : "{ }"}</span><span class="tw-tree-type">\${c ? \`\${a.length} items\` : \`\${a.length} keys\`}</span></summary><div class="tw-tree-children">\${u}</div></details>\`;
		}
		return r && !String(e).toLowerCase().includes(r) && !String(t).toLowerCase().includes(r) ? "" : (K += 1, K > 5e3 ? (q = !0, "") : he(e, t, n));
	}, _e = () => {
		if (!W) {
			re.innerHTML = "", O.hidden = !1, k.textContent = "";
			return;
		}
		let e = A.value.trim().toLowerCase();
		K = 0, q = !1;
		let t = Z("$", U, 0, e);
		re.innerHTML = t || \`<div class="tw-tree-no-match">\${i(r("No keys or values match the filter.", "没有匹配的键或值。"))}</div>\`, O.hidden = !0;
		let n = ee(U);
		k.textContent = q ? r("Tree truncated at 5,000 nodes — use Code view for everything.", "树视图最多显示 5,000 个节点，完整内容请用代码视图。") : r(\`\${n.keys} keys · depth \${n.depth}\`, \`\${n.keys} 个键 · 深度 \${n.depth}\`);
	}, ve = () => {
		_.innerHTML = H ? b(H) : "", y.innerHTML = H ? p(H.split("\\n").length) : "", E.hidden = !!H, E.textContent = r("Formatted JSON appears here", "格式化后的 JSON 会显示在这里"), v.scrollTop = 0, v.scrollLeft = 0, y.style.transform = "translateY(0)";
	}, ye = () => {
		H = "", W = !1, U = void 0, ve(), _e();
	}, Q = () => {
		let e = l.value;
		G = null, ie.hidden = !0, pe();
		let t = new TextEncoder().encode(e).length;
		if (!e.trim()) {
			ye(), N.textContent = "", J("idle", r("Waiting for JSON", "等待输入 JSON")), fe(0);
			return;
		}
		if (t > 8388608) {
			ye(), fe(0), ie.hidden = !1, j.textContent = r("Input is larger than 8 MB. Trim it or split the document to keep live formatting responsive.", "输入超过 8 MB。请精简或拆分文档，避免页面卡顿。"), ae.hidden = !0, N.textContent = a(t), J("error", r("Input too large", "输入过大"));
			return;
		}
		try {
			let t = JSON.parse(e);
			U = le.checked ? S(t) : t, W = !0;
			let n = B.value === "tab" ? "	" : Number(B.value);
			V === "minify" && (n = 0), H = JSON.stringify(U, null, n), G = null, ve(), _e();
			let i = ee(U), o = new TextEncoder().encode(H).length, s = H.split("\\n").length;
			N.textContent = r(\`\${i.keys} keys · depth \${i.depth} · \${a(o)} · \${s} lines\`, \`\${i.keys} 个键 · 深度 \${i.depth} · \${a(o)} · \${s} 行\`), J("ok", V === "minify" ? r("Valid JSON · minified", "JSON 有效 · 已压缩") : r("Valid JSON · formatted", "JSON 有效 · 已格式化"));
		} catch (t) {
			ye(), G = C(t, e), fe(G.line), ie.hidden = !1, j.textContent = r(\`Invalid JSON at line \${G.line}, column \${G.column} — \${G.message}\`, \`JSON 无效：第 \${G.line} 行第 \${G.column} 列 — \${G.message}\`), ae.hidden = !1, N.textContent = "", J("error", r(\`Invalid JSON · line \${G.line}, column \${G.column}\`, \`JSON 无效 · 第 \${G.line} 行第 \${G.column} 列\`));
		}
	}, be = o(Q, 90);
	l.addEventListener("input", () => {
		pe(), be();
	}), l.addEventListener("scroll", Y, { passive: !0 }), l.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && (e.key === "Enter" ? (e.preventDefault(), V = "pretty", me(), Q()) : e.shiftKey && e.key.toLowerCase() === "m" ? (e.preventDefault(), V = "minify", me(), Q()) : e.key.toLowerCase() === "s" && (e.preventDefault(), H && (c(V === "minify" ? "minified.json" : "formatted.json", H, "application/json"), J("ok", r("Download started", "已开始下载")))));
	}), v.addEventListener("scroll", de, { passive: !0 }), t("[data-json-mode]", n).forEach((e) => e.addEventListener("click", () => {
		V = e.dataset.jsonMode, me(), Q();
	})), t("[data-json-view]", n).forEach((e) => e.addEventListener("click", () => {
		ue = e.dataset.jsonView, X(), ue === "tree" && _e();
	})), B.addEventListener("change", Q), le.addEventListener("change", Q), L.addEventListener("click", () => {
		V = "pretty", me(), Q(), J(W ? "ok" : "error", W ? r("Formatted", "已格式化") : M.textContent);
	}), ae.addEventListener("click", () => {
		if (!G) return;
		let e = Math.max(0, Math.min(G.position, l.value.length));
		l.focus(), l.setSelectionRange(e, e);
		let t = parseFloat(getComputedStyle(l).lineHeight) || 21;
		l.scrollTop = Math.max(0, (G.line - 4) * t), Y();
	}), F.addEventListener("click", async () => {
		H && (await s(H) ? (u(F, r("Copied", "已复制")), J("ok", r("Result copied", "已复制结果"))) : J("error", r("Copy failed — select the result and copy manually", "复制失败，请手动选择结果复制")));
	}), I.addEventListener("click", () => {
		H && (c(V === "minify" ? "minified.json" : "formatted.json", H, "application/json"), J("ok", r("Download started", "已开始下载")));
	}), se.addEventListener("click", () => {
		l.value = x(), V = "pretty", me(), Q(), J("ok", r("Sample loaded", "已载入示例"));
	}), ce.addEventListener("click", () => {
		l.value = "", A.value = "", Q(), l.focus();
	}), R.addEventListener("click", () => P.click()), P.addEventListener("change", async () => {
		let e = P.files?.[0];
		if (e) try {
			l.value = await f(e), Q(), J("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			J("error", e.message);
		} finally {
			P.value = "";
		}
	}), z.addEventListener("click", async () => {
		try {
			if (navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					l.value = e, Q(), J("ok", r("Pasted from clipboard", "已从剪贴板粘贴"));
					return;
				}
			}
			l.focus(), J("idle", r("Press Cmd/Ctrl+V in the editor", "请按 Cmd/Ctrl+V 粘贴"));
		} catch {
			l.focus(), J("idle", r("Clipboard access blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), e("[data-json-tree]", n).addEventListener("click", async (e) => {
		let t = e.target.closest("[data-tree-copy]");
		if (!t) return;
		let n = await s(t.dataset.treeCopy || "");
		J(n ? "ok" : "error", n ? r("Value copied", "已复制值") : r("Copy failed", "复制失败"));
	}), A.addEventListener("input", o(_e, 120)), m(n, async (e) => {
		try {
			l.value = await f(e), Q(), J("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			J("error", e.message);
		}
	}), me(), X(), l.value.trim() || (l.value = x()), Q();
}
//#endregion
//#region src/ui/tools/regex.js
var D = {
	date: {
		pattern: "(?<year>\\\\d{4})-(?<month>\\\\d{2})-(?<day>\\\\d{2})",
		flags: "g",
		text: "Invoice 1042 issued 2026-10-23, due 2026-11-22.\\nInvoice 1043 issued 2026-12-01, due 2026-12-31.",
		replacement: "$<month>/$<day>/$<year>"
	},
	email: {
		pattern: "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\\\.[A-Za-z]{2,}",
		flags: "gi",
		text: "Contact sales@example.com or support.team@help.example.org.\\nIgnore info at example dot com and invalid@.",
		replacement: "[$&]"
	},
	url: {
		pattern: "https?:\\\\/\\\\/[^\\\\s<>\\"']+",
		flags: "gi",
		text: "Docs: https://openanthropic.com/tools\\nStatus: http://localhost:8787/tools?lang=zh\\nNot a URL: ftp://example.com",
		replacement: "<$&>"
	},
	ipv4: {
		pattern: "\\\\b(?:(?:25[0-5]|2[0-4]\\\\d|1?\\\\d?\\\\d)\\\\.){3}(?:25[0-5]|2[0-4]\\\\d|1?\\\\d?\\\\d)\\\\b",
		flags: "g",
		text: "Gateway 192.168.1.1, DNS 8.8.8.8, bad 999.1.1.1 and 10.0.0.256.\\nLocal 127.0.0.1.",
		replacement: "[redacted]"
	},
	uuid: {
		pattern: "\\\\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\\\b",
		flags: "gi",
		text: "Request c0a6ae74-563e-40c1-9ae8-bf60f1dc0fdc failed.\\nRetry 31abd616-30d7-4675-a957-beff279c05b2 succeeded.",
		replacement: "UUID($&)"
	},
	log: {
		pattern: "^(?<level>INFO|WARN|ERROR)\\\\s+(?<time>\\\\S+)\\\\s+(?<msg>.+)$",
		flags: "gm",
		text: "2026-03-14T09:12:04Z INFO order 10482 shipped\\n2026-03-14T09:13:01Z WARN payment retry 10483\\n2026-03-14T09:14:22Z ERROR gateway timeout 10500",
		replacement: "[$<level>] $<msg>"
	}
};
function ne() {
	self.onmessage = (e) => {
		let { id: t, pattern: n, flags: r, text: i, replacement: a } = e.data;
		try {
			let e = new RegExp(n, r), o = [], s = (e) => {
				let t = [];
				for (let n = 1; n < e.length; n += 1) t.push(e[n]);
				o.push({
					index: e.index,
					end: e.index + e[0].length,
					value: e[0],
					groups: t,
					named: e.groups ? { ...e.groups } : null
				});
			}, c = !1, l;
			if (r.includes("g")) {
				let t = 0;
				for (; (l = e.exec(i)) !== null;) {
					if (s(l), t += 1, l[0] === "" && (e.lastIndex += 1), t >= 1e3) {
						c = !0;
						break;
					}
					if (t > 1e5) break;
				}
			} else l = e.exec(i), l && s(l);
			let u = null, d = null;
			try {
				let e = new RegExp(n, r);
				u = i.replace(e, a ?? "");
			} catch (e) {
				d = String(e?.message || e);
			}
			let f = o.find((e) => e.named) ? Object.keys(o.find((e) => e.named).named) : [];
			self.postMessage({
				id: t,
				ok: !0,
				matches: o,
				truncated: c,
				namedKeys: f,
				replaceResult: u,
				replaceError: d
			});
		} catch (e) {
			self.postMessage({
				id: t,
				ok: !1,
				error: String(e?.message || e)
			});
		}
	};
}
var re = \`(\${ne.toString()})();\`;
function O(e, t) {
	if (!t.length) return i(e);
	let n = "", r = 0;
	return t.forEach((t, a) => {
		let o = Math.max(r, Math.min(t.index, e.length)), s = Math.max(o, Math.min(t.end, e.length));
		n += i(e.slice(r, o)), n += s === o ? \`<mark class="re-hl re-hl-zero re-hl-\${a % 4}"></mark>\` : \`<mark class="re-hl re-hl-\${a % 4}">\${i(e.slice(o, s))}</mark>\`, r = s;
	}), n += i(e.slice(r)), n;
}
function k(n) {
	let a = e("[data-re-pattern]", n), c = e("[data-re-text]", n), l = e("[data-re-highlight]", n), d = l.closest(".tw-re-backdrop"), f = e("[data-re-replacement]", n), p = e("[data-re-alert]", n), m = e("[data-re-alert-text]", n), h = e("[data-re-matches]", n), g = e("[data-re-matches-empty]", n), _ = e("[data-re-summary]", n), v = e("[data-re-replace-output]", n), y = e("[data-re-replace-empty]", n), b = e("[data-re-status]", n), x = e("[data-re-status-text]", n), S = e("[data-re-stats]", n), ee = e("[data-re-count]", n), C = e("[data-re-example]", n), w = e("[data-re-copy-code]", n), te = e("[data-re-copy-matches]", n), T = e("[data-re-copy-replace]", n), E = e("[data-re-clear]", n), ne = e("[data-re-sample]", n), k = null, A = "", ie = !1, j = 0, ae = 0, oe = "matches", M = [], N = !1, P = "", F = !1, I = (e, t) => {
		b.classList.toggle("is-ok", e === "ok"), b.classList.toggle("is-error", e === "error"), x.textContent = t;
	}, L = () => t("[data-re-flag]", n).filter((e) => e.getAttribute("aria-pressed") === "true").map((e) => e.dataset.reFlag).join(""), se = () => {
		let e = L();
		t("[data-re-flag]", n).forEach((t) => {
			let n = e.includes(t.dataset.reFlag);
			t.classList.toggle("is-on", n), t.setAttribute("aria-pressed", n ? "true" : "false");
		});
	}, ce = () => {
		t("[data-re-tab]", n).forEach((e) => {
			let t = e.dataset.reTab === oe;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), t("[data-re-panel]", n).forEach((e) => {
			e.hidden = e.dataset.rePanel !== oe;
		});
	}, R = () => {
		d.scrollTop = c.scrollTop, d.scrollLeft = c.scrollLeft;
	}, z = (e) => {
		g.hidden = !1, g.textContent = e;
	}, B = () => {
		if (!M.length) {
			h.innerHTML = "", z(r("No matches — adjust the pattern or test string.", "没有匹配，调整模式或测试文本。")), _.textContent = r("0 matches", "0 个匹配");
			return;
		}
		let e = M.slice(0, 200);
		h.innerHTML = e.map((e, t) => {
			let n = [];
			e.groups.forEach((e, t) => {
				n.push(\`<div class="tw-group"><span class="tw-group-label">#\${t + 1}</span><code>\${i(e === void 0 ? "undefined" : e === null ? "null" : JSON.stringify(e))}</code></div>\`);
			}), e.named && Object.entries(e.named).forEach(([e, t]) => {
				n.push(\`<div class="tw-group tw-group-named"><span class="tw-group-label">$&lt;\${i(e)}&gt;</span><code>\${i(t === void 0 ? "undefined" : t === null ? "null" : JSON.stringify(t))}</code></div>\`);
			});
			let a = e.value === "";
			return \`<article class="tw-match" data-re-match="\${t}">
        <button type="button" class="tw-match-index re-hl-\${t % 4}" data-re-goto="\${e.index}" title="\${i(r("Select in test string", "在测试文本中选中"))}">\${t + 1}</button>
        <div class="tw-match-body">
          <div class="tw-match-main"><code class="tw-match-value\${a ? " is-empty" : ""}">\${i(a ? r("(empty match)", "（空匹配）") : e.value)}</code><span class="tw-match-pos">\${e.index}–\${e.end}</span></div>
          \${n.length ? \`<div class="tw-groups">\${n.join("")}</div>\` : ""}
        </div>
      </article>\`;
		}).join(""), g.hidden = !0;
		let t = N ? \`\${M.length}+\` : String(M.length);
		_.textContent = r(\`\${t} matches\${N ? " · capped at 1,000" : ""}\`, \`\${t} 个匹配\${N ? " · 最多显示 1,000 个" : ""}\`), e.length < M.length && h.insertAdjacentHTML("beforeend", \`<p class="tw-note">\${i(r(\`Showing the first 200 of \${M.length} matches.\`, \`显示前 200 个匹配，共 \${M.length} 个。\`))}</p>\`);
	}, le = () => {
		let e = P ?? "";
		v.textContent = e, F = e.length > 0, y.hidden = F, y.textContent = r("Replaced text appears here.", "替换后的文本会显示在这里。");
	}, V = (e, t) => {
		p.hidden = !0, M = e.matches, e.namedKeys, N = !!e.truncated, P = e.replaceResult, l.innerHTML = O(c.value, M), B(), le();
		let n = N ? \`\${M.length}+\` : String(M.length);
		ee.textContent = r(\`\${n} \${n === "1" ? "match" : "matches"}\`, \`\${n} 个匹配\`), S.textContent = r(\`\${n} matches · \${t} ms\`, \`\${n} 个匹配 · \${t} ms\`), I("ok", M.length ? r(\`Matched in \${t} ms\`, \`\${t} ms 完成匹配\`) : r("No matches", "没有匹配")), e.replaceError && (p.hidden = !1, m.textContent = e.replaceError);
	}, ue = (e) => {
		M = [], N = !1, P = "", l.innerHTML = i(c.value), B(), le(), ee.textContent = r("0 matches", "0 个匹配"), S.textContent = "", p.hidden = !1, m.textContent = e, I("error", r("Invalid regular expression", "正则表达式无效"));
	}, H = () => {
		k &&= (k.terminate(), null), A &&= (URL.revokeObjectURL(A), ""), ie = !1;
	}, U = () => k || (A = URL.createObjectURL(new Blob([re], { type: "text/javascript" })), k = new Worker(A), k.onmessage = (e) => {
		let t = e.data;
		if (!t || t.id !== j) return;
		window.clearTimeout(ae), ie = !1;
		let n = Math.max(1, Math.round(performance.now() - W));
		t.ok ? V(t, n) : ue(t.error);
	}, k.onerror = () => {
		window.clearTimeout(ae), ie = !1, ue(r("Regex engine failed to run.", "正则引擎运行失败。"));
	}, k), W = performance.now(), G = () => {
		let e = L(), t = {
			id: 0,
			pattern: a.value,
			flags: e,
			text: c.value,
			replacement: f.value
		};
		ie && H();
		let n = U();
		j += 1, t.id = j, W = performance.now(), window.clearTimeout(ae), ie = !0, I("idle", r("Testing…", "测试中…")), ae = window.setTimeout(() => {
			j === t.id && (H(), ue(r("Pattern took longer than 1 second and was stopped — possible catastrophic backtracking. Simplify or anchor the pattern.", "模式运行超过 1 秒已被中止，可能存在灾难性回溯。请简化或加锚点。")));
		}, 1e3), n.postMessage(t);
	}, K = o(G, 110), q = (e) => {
		let r = D[e];
		r && (a.value = r.pattern, t("[data-re-flag]", n).forEach((e) => {
			let t = r.flags.includes(e.dataset.reFlag);
			e.setAttribute("aria-pressed", t ? "true" : "false"), e.classList.toggle("is-on", t);
		}), c.value = r.text, f.value = r.replacement, l.innerHTML = i(c.value), G(), R());
	}, J = (e) => {
		let t = M.find((t) => t.index === e);
		if (!t) return;
		c.focus(), c.setSelectionRange(t.index, t.end);
		let n = parseFloat(getComputedStyle(c).lineHeight) || 22, r = c.value.slice(0, t.index).split("\\n").length;
		c.scrollTop = Math.max(0, (r - 3) * n), R();
	}, Y = () => {
		let e = L(), t = \`/\${a.value.replace(/\\//g, "\\\\/").replace(/\\n/g, "\\\\n")}/\${e}\`;
		return e.includes("g") ? \`const re = \${t};\\nconst matches = [...text.matchAll(re)];\\nconst result = text.replace(re, \${JSON.stringify(f.value)});\` : \`const re = \${t};\\nconst match = re.exec(text);\\nconst result = text.replace(re, \${JSON.stringify(f.value)});\`;
	};
	a.addEventListener("input", K), c.addEventListener("input", () => {
		l.innerHTML = i(c.value), K();
	}), c.addEventListener("scroll", R, { passive: !0 }), f.addEventListener("input", K), t("[data-re-flag]", n).forEach((e) => e.addEventListener("click", () => {
		let t = e.getAttribute("aria-pressed") === "true";
		e.setAttribute("aria-pressed", t ? "false" : "true"), e.classList.toggle("is-on", !t), se(), G();
	})), t("[data-re-tab]", n).forEach((e) => e.addEventListener("click", () => {
		oe = e.dataset.reTab, ce();
	})), C.addEventListener("change", () => {
		C.value && q(C.value), C.value = "";
	}), ne.addEventListener("click", () => q("date")), E.addEventListener("click", () => {
		a.value = "", c.value = "", f.value = "", l.innerHTML = "", R(), G(), a.focus();
	}), h.addEventListener("click", (e) => {
		let t = e.target.closest("[data-re-goto]");
		t && J(Number(t.dataset.reGoto));
	}), t("[data-re-insert]", n).forEach((e) => e.addEventListener("click", () => {
		let t = e.dataset.reInsert || "", n = a.selectionStart ?? a.value.length, r = a.selectionEnd ?? a.value.length;
		a.value = a.value.slice(0, n) + t + a.value.slice(r);
		let i = n + t.length;
		a.focus(), a.setSelectionRange(i, i), G();
	})), a.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), G());
	}), w.addEventListener("click", async () => {
		await s(Y()) ? (u(w, r("Copied", "已复制")), I("ok", r("JavaScript snippet copied", "已复制 JavaScript 代码"))) : I("error", r("Copy failed", "复制失败"));
	}), te.addEventListener("click", async () => {
		let e = await s(JSON.stringify(M.map((e) => ({
			index: e.index,
			end: e.end,
			value: e.value,
			groups: e.groups,
			named: e.named
		})), null, 2));
		I(e ? "ok" : "error", e ? r("Matches copied as JSON", "已复制匹配结果 JSON") : r("Copy failed", "复制失败"));
	}), T.addEventListener("click", async () => {
		let e = await s(P ?? "");
		I(e ? "ok" : "error", e ? r("Replaced text copied", "已复制替换结果") : r("Copy failed", "复制失败"));
	}), se(), ce(), f.value = f.value || "$<month>/$<day>/$<year>", l.innerHTML = i(c.value), G();
}
//#endregion
//#region src/ui/tools/jwt.js
var A = {
	hs256: {
		token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwNDIiLCJuYW1lIjoiRGVtbyBVc2VyIiwicm9sZXMiOlsiZGV2ZWxvcGVyIiwiYWRtaW4iXSwiaXNzIjoib2gtbXktc2hhcmUiLCJhdWQiOiJ0b29scyIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjo0MTAyNDQ0ODAwLCJqdGkiOiJjMGE2YWU3NC01NjNlLTQwYzEtOWFlOC1iZjYwZjFkYzBmZGMifQ.P-m4GWiq0DO15aP8qgGCITuIVG788xB9l_aZgm3NkT4",
		key: "demo-secret-change-me-32-bytes!!"
	},
	expired: {
		token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwNDIiLCJuYW1lIjoiRGVtbyBVc2VyIiwiaXNzIjoib2gtbXktc2hhcmUiLCJhdWQiOiJ0b29scyIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjoxNzAwMDAwMDAwfQ.Qx1PeoqKQE18qy0efdPtRrc7G-6idPOcOu_RpD8kn1w",
		key: "demo-secret-change-me-32-bytes!!"
	},
	none: {
		token: "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJndWVzdCIsInJvbGUiOiJ2aWV3ZXIifQ.",
		key: ""
	}
}, ie = {
	HS256: "SHA-256",
	HS384: "SHA-384",
	HS512: "SHA-512"
}, j = {
	RS256: "SHA-256",
	RS384: "SHA-384",
	RS512: "SHA-512"
}, ae = {
	PS256: "SHA-256",
	PS384: "SHA-384",
	PS512: "SHA-512"
}, oe = {
	ES256: {
		hash: "SHA-256",
		curve: "P-256"
	},
	ES384: {
		hash: "SHA-384",
		curve: "P-384"
	},
	ES512: {
		hash: "SHA-512",
		curve: "P-521"
	}
}, M = {
	iss: ["Issuer", "签发方"],
	sub: ["Subject", "主体"],
	aud: ["Audience", "受众"],
	exp: ["Expiration", "过期时间"],
	nbf: ["Not before", "生效时间"],
	iat: ["Issued at", "签发时间"],
	jti: ["JWT ID", "JWT 标识"],
	auth_time: ["Auth time", "认证时间"],
	nonce: ["Nonce", "随机串"],
	azp: ["Authorized party", "授权方"],
	scope: ["Scope", "权限范围"],
	roles: ["Roles", "角色"],
	name: ["Name", "名称"],
	email: ["Email", "邮箱"]
}, N = /* @__PURE__ */ new Set([
	"exp",
	"nbf",
	"iat",
	"auth_time"
]);
function P(e) {
	let t = Math.abs(e);
	for (let [e, n, i] of [
		[
			31536e6,
			"year",
			"年"
		],
		[
			2592e6,
			"month",
			"个月"
		],
		[
			864e5,
			"day",
			"天"
		],
		[
			36e5,
			"hour",
			"小时"
		],
		[
			6e4,
			"minute",
			"分钟"
		],
		[
			1e3,
			"second",
			"秒"
		]
	]) if (t >= e || e === 1e3) {
		let a = Math.max(1, Math.round(t / e));
		return r(\`\${a} \${n}\${a === 1 ? "" : "s"}\`, \`\${a} \${i}\`);
	}
	return r("0 seconds", "0 秒");
}
function F(e) {
	let t = e - Date.now();
	return Math.abs(t) < 1e3 ? r("now", "刚刚") : t > 0 ? r(\`in \${P(t)}\`, \`\${P(t)}后\`) : r(\`\${P(t)} ago\`, \`\${P(t)}前\`);
}
function I(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return Number.isNaN(t.getTime()) ? null : \`\${t.toISOString().replace("T", " ").slice(0, 19)} UTC\`;
}
function L(e) {
	return e ? e === "none" ? "none" : ie[e] ? "hmac" : j[e] ? "rsa" : ae[e] ? "pss" : oe[e] ? "ecdsa" : "unsupported" : "missing";
}
function se(e) {
	let t = L(e);
	return t === "hmac" ? r("HMAC — symmetric shared secret", "HMAC — 对称共享密钥") : t === "rsa" ? r("RSA PKCS#1 v1.5 — public key", "RSA PKCS#1 v1.5 — 公钥") : t === "pss" ? r("RSA-PSS — public key", "RSA-PSS — 公钥") : t === "ecdsa" ? r("ECDSA — public key", "ECDSA — 公钥") : t === "none" ? r("Unsigned token — no signature", "无签名 token") : t === "missing" ? r("No alg in header", "header 中没有 alg") : r("Unsupported algorithm", "不支持的算法");
}
function ce(e, t) {
	if (t === "utf8") return new TextEncoder().encode(e);
	if (t === "base64") {
		let t = e.replace(/\\s+/g, "");
		try {
			let e = atob(t), n = new Uint8Array(e.length);
			for (let t = 0; t < e.length; t += 1) n[t] = e.charCodeAt(t);
			return n;
		} catch {
			throw Error(r("Secret is not valid Base64.", "密钥不是有效的 Base64。"));
		}
	}
	let n = e.replace(/\\s+/g, "");
	try {
		return h(n);
	} catch {
		throw Error(r("Secret is not valid Base64URL.", "密钥不是有效的 Base64URL。"));
	}
}
function R(e) {
	let t = e.trim();
	if (/PRIVATE KEY/i.test(t)) throw Error(r("This looks like a private key. Paste the public key instead.", "这看起来是私钥，请粘贴公钥。"));
	let n = t.match(/-----BEGIN PUBLIC KEY-----([\\s\\S]+?)-----END PUBLIC KEY-----/);
	if (!n) throw Error(r("PEM must be an SPKI public key (BEGIN PUBLIC KEY).", "PEM 必须是 SPKI 公钥（BEGIN PUBLIC KEY）。"));
	let i = n[1].replace(/\\s+/g, ""), a;
	try {
		a = atob(i);
	} catch {
		throw Error(r("PEM body is not valid Base64.", "PEM 内容不是有效的 Base64。"));
	}
	let o = new Uint8Array(a.length);
	for (let e = 0; e < a.length; e += 1) o[e] = a.charCodeAt(e);
	return o;
}
function z(e, t) {
	let n = e.trim();
	if (!n) throw Error(r("Paste a public key to verify this token.", "请粘贴公钥来验证这个 token。"));
	if (n.startsWith("{")) {
		let e;
		try {
			e = JSON.parse(n);
		} catch {
			throw Error(r("Key JSON is invalid.", "密钥 JSON 无效。"));
		}
		let i = e;
		if (Array.isArray(e.keys)) {
			let n = e.keys;
			if (t) {
				if (i = n.find((e) => String(e.kid) === String(t)), !i) throw Error(r(\`No key in this JWKS matches kid "\${t}".\`, \`JWKS 中没有 kid 为「\${t}」的密钥。\`));
			} else if (n.length === 1) i = n[0];
			else throw Error(r(\`This JWKS has \${n.length} keys. Token kid is missing, so select a single key or add kid to the token.\`, \`该 JWKS 有 \${n.length} 个密钥，但 token 没有 kid；请只粘贴一个密钥，或让 token 带 kid。\`));
		}
		if (!i || typeof i != "object" || !i.kty) throw Error(r("JWK is missing kty.", "JWK 缺少 kty。"));
		if ("d" in i || "k" in i) throw Error(r("This JWK contains private material. Paste only the public key.", "这个 JWK 包含私钥材料，请只粘贴公钥。"));
		return {
			kind: "jwk",
			value: i
		};
	}
	return {
		kind: "pem",
		value: R(n)
	};
}
function B(n) {
	let a = e("[data-jwt-input]", n), l = e("[data-jwt-header]", n), f = e("[data-jwt-payload]", n), p = e("[data-jwt-claims]", n), m = e("[data-jwt-claims-empty]", n), g = e("[data-jwt-checks]", n), _ = e("[data-jwt-strip]", n), v = e("[data-jwt-alert]", n), y = e("[data-jwt-alert-text]", n), x = e("[data-jwt-status]", n), S = e("[data-jwt-status-text]", n), ee = e("[data-jwt-stats]", n), C = e("[data-jwt-input-meta]", n), w = e("[data-jwt-alg-badge]", n), te = e("[data-jwt-example]", n), T = e("[data-jwt-clear]", n), E = e("[data-jwt-paste]", n), D = e("[data-jwt-key]", n), ne = e("[data-jwt-key-label]", n);
	e("[data-jwt-key-field]", n);
	let re = e("[data-jwt-enc-wrap]", n), O = e("[data-jwt-secret-encoding]", n), k = e("[data-jwt-verify-note]", n), P = e("[data-jwt-verify]", n), R = e("[data-jwt-verify-badge]", n), B = e("[data-jwt-verify-result]", n), le = e("[data-jwt-copy-header]", n), V = e("[data-jwt-copy-payload]", n), ue = e("[data-jwt-copy-decode]", n), H = e("[data-jwt-download]", n), U = "claims", W = null, G = {
		status: "unverified",
		message: ""
	}, K = (e, t) => {
		x.classList.toggle("is-ok", e === "ok"), x.classList.toggle("is-error", e === "error"), S.textContent = t;
	}, q = () => {
		t("[data-jwt-payload-tab]", n).forEach((e) => {
			let t = e.dataset.jwtPayloadTab === U;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), t("[data-jwt-payload-panel]", n).forEach((e) => {
			e.hidden = e.dataset.jwtPayloadPanel !== U;
		});
	}, J = () => {
		W = null, l.innerHTML = "", f.innerHTML = "", p.innerHTML = "", p.hidden = !0, m.hidden = !1, g.innerHTML = "", w.textContent = "", w.className = "tw-badge", v.hidden = !0, C.textContent = "", ee.textContent = "", G = {
			status: "unverified",
			message: ""
		}, Y(), de();
	}, Y = () => {
		if (R.className = "tw-badge", G.status === "valid" ? (R.classList.add("is-ok"), R.textContent = r("Valid signature", "签名有效")) : G.status === "invalid" ? (R.classList.add("is-danger"), R.textContent = r("Invalid signature", "签名无效")) : G.status === "error" ? (R.classList.add("is-warn"), R.textContent = r("Could not verify", "无法验证")) : G.status === "none" ? (R.classList.add("is-warn"), R.textContent = r("Unsigned", "未签名")) : G.status === "unsupported" ? (R.classList.add("is-warn"), R.textContent = r("Unsupported", "不支持")) : (R.classList.add("is-muted"), R.textContent = r("Not verified", "未验证")), G.status === "unverified") {
			B.hidden = !0, B.textContent = "", B.className = "tw-verify-result";
			return;
		}
		B.hidden = !1, B.textContent = G.message, B.className = "tw-verify-result", G.status === "valid" ? B.classList.add("is-ok") : G.status === "invalid" ? B.classList.add("is-danger") : B.classList.add("is-warn");
	}, de = () => {
		let e = L(W?.alg || "");
		e === "hmac" ? (ne.textContent = r("Shared secret", "共享密钥"), D.placeholder = r("Paste the HMAC secret — never leaves this browser", "粘贴 HMAC 密钥，不会离开浏览器"), re.hidden = !1, P.disabled = !1) : e === "rsa" || e === "pss" || e === "ecdsa" ? (ne.textContent = r("Public key", "公钥"), D.placeholder = r("Paste PEM (BEGIN PUBLIC KEY), a JWK, or a JWKS JSON", "粘贴 PEM（BEGIN PUBLIC KEY）、JWK 或 JWKS JSON"), re.hidden = !0, P.disabled = !1) : (ne.textContent = r("Key", "密钥"), D.placeholder = e === "none" ? r("alg: none has no signature to verify", "alg: none 没有签名可验证") : r("Decode a supported JWT first", "请先解码一个受支持的 JWT"), re.hidden = e !== "hmac", P.disabled = !0), k.textContent = e === "hmac" ? r("HMAC verification checks header.payload against your secret using WebCrypto. The key stays in this tab.", "HMAC 使用 WebCrypto 在本标签页内对 header.payload 做校验，密钥不会上传。") : e === "rsa" || e === "pss" || e === "ecdsa" ? r("Paste a public key or JWKS from your issuer. No remote key URL is fetched automatically.", "粘贴签发方的公钥或 JWKS；不会自动请求远程密钥地址。") : r("Choose a supported algorithm (HS/RS/PS/ES 256–512) to enable local verification.", "选择受支持的算法（HS/RS/PS/ES 256–512）后可本地验证。");
	}, fe = () => {
		G = {
			status: "unverified",
			message: ""
		}, Y(), X(), _e();
	}, pe = (e) => [...Object.keys(e)].sort((e, t) => {
		let n = +!N.has(e), r = +!N.has(t);
		return n === r ? 0 : n - r;
	}).map((t) => {
		let n = e[t], a = M[t] ? r(M[t][0], M[t][1]) : "", o = \`<code>\${i(JSON.stringify(n))}</code>\`, s = "", c = "";
		if (N.has(t) && typeof n == "number") {
			let e = I(n);
			e && (o = \`<code>\${i(e)}</code>\`, s = F(n * 1e3), t === "exp" && (n * 1e3 < Date.now() ? c = "is-danger" : n * 1e3 - Date.now() < 864e5 && (c = "is-warn")), t === "nbf" && n * 1e3 > Date.now() && (s = r(\`not valid yet — \${F(n * 1e3)}\`, \`尚未生效 — \${F(n * 1e3)}\`), c = "is-warn"));
		}
		return (Array.isArray(n) || n && typeof n == "object") && (o = \`<code class="tw-claim-object">\${i(JSON.stringify(n, null, 2))}</code>\`), \`<div class="tw-claim \${c}"><div class="tw-claim-key"><code>\${i(t)}</code>\${a ? \`<span>\${i(a)}</span>\` : ""}</div><div class="tw-claim-value">\${o}\${s ? \`<span class="tw-claim-note">\${i(s)}</span>\` : ""}</div></div>\`;
	}).join(""), X = () => {
		if (!W) {
			g.innerHTML = "";
			return;
		}
		let { header: e, payload: t, alg: n } = W, a = L(n), o = [];
		if (o.push({
			state: a === "none" || a === "unsupported" || a === "missing" ? "warn" : "ok",
			label: r("Algorithm", "算法"),
			badge: n || "—",
			text: se(n)
		}), typeof t.exp == "number") {
			let e = t.exp * 1e3;
			e < Date.now() ? o.push({
				state: "danger",
				label: r("Expiry", "过期时间"),
				badge: r("Expired", "已过期"),
				text: \`\${I(t.exp)} · \${F(e)}\`
			}) : e - Date.now() < 36e5 ? o.push({
				state: "warn",
				label: r("Expiry", "过期时间"),
				badge: r("Expires soon", "即将过期"),
				text: \`\${I(t.exp)} · \${F(e)}\`
			}) : o.push({
				state: "ok",
				label: r("Expiry", "过期时间"),
				badge: r("Valid", "有效"),
				text: \`\${I(t.exp)} · \${F(e)}\`
			});
		} else o.push({
			state: "warn",
			label: r("Expiry", "过期时间"),
			badge: r("No exp", "无 exp"),
			text: r("No exp claim — this token does not expire by itself.", "没有 exp 声明 — token 本身不会过期。")
		});
		if (typeof t.nbf == "number") {
			let e = t.nbf * 1e3;
			o.push({
				state: e > Date.now() ? "warn" : "ok",
				label: r("Not before", "生效时间"),
				badge: e > Date.now() ? r("Not yet valid", "尚未生效") : r("Active", "已生效"),
				text: \`\${I(t.nbf)} · \${F(e)}\`
			});
		}
		typeof t.iat == "number" && o.push({
			state: "info",
			label: r("Issued at", "签发时间"),
			badge: r("Issued", "已签发"),
			text: \`\${I(t.iat)} · \${F(t.iat * 1e3)}\`
		}), (e.jku || e.x5u) && o.push({
			state: "warn",
			label: r("Remote key URL", "远程密钥地址"),
			badge: "jku/x5u",
			text: r("Header references a remote key URL. Verify keys out-of-band; this tool never fetches it.", "Header 引用了远程密钥地址。请通过可信渠道核对公钥，本工具不会自动请求。")
		}), a === "hmac" && G.status === "valid" && G.weakSecret && o.push({
			state: "warn",
			label: r("Secret strength", "密钥强度"),
			badge: r("Short secret", "密钥偏短"),
			text: r("The HMAC secret is shorter than the hash output; use at least 32 random bytes in production.", "HMAC 密钥短于哈希输出长度；生产环境建议至少 32 字节随机密钥。")
		});
		let s = G.status === "unverified" ? "info" : G.status === "valid" ? "ok" : G.status === "invalid" ? "danger" : (G.status === "none" || G.status, "warn"), c = G.status === "valid" ? r("Valid", "有效") : G.status === "invalid" ? r("Invalid", "无效") : G.status === "none" ? r("Unsigned", "未签名") : G.status === "unsupported" ? r("Unsupported", "不支持") : G.status === "error" ? r("Error", "出错") : r("Not verified", "未验证");
		o.push({
			state: s,
			label: r("Signature", "签名"),
			badge: c,
			text: G.status === "valid" ? r(\`Verified locally with \${n}.\`, \`已使用 \${n} 在本地验证。\`) : G.status === "invalid" ? r("Signature does not match these exact token bytes and key.", "签名与当前 token 字节及密钥不匹配。") : G.status === "none" ? r("alg: none — no signature exists. Never accept this in production.", "alg: none — 没有签名，生产环境不要接受。") : G.status === "unsupported" ? r(\`\${n || "This algorithm"} cannot be verified in this browser.\`, \`无法在此浏览器验证 \${n || "该算法"}。\`) : G.status === "error" ? G.message : r("Decoding is not verification. Add a key below to verify locally.", "解码不等于验证。请在下方输入密钥进行本地验证。")
		}), g.innerHTML = o.map((e) => \`<div class="tw-check tw-check-\${e.state}"><span class="tw-check-dot"></span><div class="tw-check-body"><div class="tw-check-top"><span class="tw-check-label">\${i(e.label)}</span><span class="tw-badge tw-badge-\${e.state}">\${i(e.badge)}</span></div><p class="tw-check-text">\${i(e.text)}</p></div></div>\`).join("");
	}, me = () => {
		if (!W) return;
		let { header: e, payload: t, parts: n, alg: i } = W, a = JSON.stringify(e, null, 2), o = JSON.stringify(t, null, 2);
		l.innerHTML = b(a), f.innerHTML = b(o);
		let s = pe(t);
		p.innerHTML = s, p.hidden = !s, m.hidden = !!s, m.textContent = r("No claims in payload.", "payload 中没有声明。"), w.textContent = i || r("No alg", "无 alg"), w.className = \`tw-badge \${L(i) === "none" || L(i) === "unsupported" || L(i) === "missing" ? "is-warn" : "is-ok"}\`, C.textContent = r(\`\${n[0].length} · \${n[1].length} · \${n[2].length} chars\`, \`\${n[0].length} · \${n[1].length} · \${n[2].length} 字符\`), ee.textContent = r(\`\${i || "unknown alg"} · \${W.token.length} chars\`, \`\${i || "未知算法"} · \${W.token.length} 字符\`), X(), de(), Y();
	}, he = (e) => {
		if (!e || e.length < 3) {
			_.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`;
			return;
		}
		let t = Math.max(1, e[0].length + e[1].length + e[2].length), n = (e, t, n) => \`<span class="tw-token-seg \${n}" style="flex:\${Math.max(1, t.length)}" title="\${i(t.length)} chars"><span>\${i(e)}</span></span>\`;
		_.innerHTML = \`\${n(r("Header", "Header"), e[0], "part-header")}<span class="tw-token-dot">.</span>\${n(r("Payload", "Payload"), e[1], "part-payload")}<span class="tw-token-dot">.</span>\${n(e[2] ? r("Signature", "Signature") : r("Empty signature", "空签名"), e[2], "part-sig")}\`, _.style.setProperty("--token-len", \`\${t}\`);
	}, ge = (e) => {
		let t = a.value.trim().replace(/^bearer\\s+/i, "").split(".");
		t.length >= 3 ? he(t) : _.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, W = null, l.innerHTML = "", f.innerHTML = "", p.innerHTML = "", p.hidden = !0, m.hidden = !1, m.textContent = r("Fix the token to see claims.", "修正 token 后查看声明。"), g.innerHTML = "", w.textContent = "", w.className = "tw-badge", v.hidden = !1, y.textContent = e, C.textContent = "", ee.textContent = "", G = {
			status: "unverified",
			message: ""
		}, Y(), de(), K("error", r("Invalid JWT", "JWT 无效"));
	}, Z = () => {
		let e = a.value.trim();
		if (!e) {
			J(), _.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, K("idle", r("Paste a JWT to inspect it", "粘贴 JWT 开始检查"));
			return;
		}
		let t = e.replace(/^bearer\\s+/i, "").replace(/\\s+/g, ""), n = t.split(".");
		if (n.length === 5) {
			ge(r("This is an encrypted JWT (JWE) with 5 parts. This inspector decodes signed JWS tokens (3 parts) only.", "这是 5 段的加密 JWT（JWE）。本工具只解码 3 段的签名 JWS token。"));
			return;
		}
		if (n.length !== 3) {
			ge(r(\`Expected 3 dot-separated parts, found \${n.length}.\`, \`需要 3 段以点分隔的内容，实际找到 \${n.length} 段。\`));
			return;
		}
		if (he(n), n[0].length + n[1].length === 0) {
			ge(r("Token has empty header and payload.", "token 的 header 和 payload 为空。"));
			return;
		}
		try {
			let e, i;
			try {
				e = JSON.parse(new TextDecoder().decode(h(n[0])));
			} catch {
				throw Error(r("Header is not valid Base64URL JSON.", "header 不是有效的 Base64URL JSON。"));
			}
			try {
				i = JSON.parse(new TextDecoder().decode(h(n[1])));
			} catch {
				throw Error(r("Payload is not valid Base64URL JSON.", "payload 不是有效的 Base64URL JSON。"));
			}
			if (!e || typeof e != "object" || Array.isArray(e)) throw Error(r("Header must be a JSON object.", "header 必须是 JSON 对象。"));
			if (!i || typeof i != "object" || Array.isArray(i)) throw Error(r("Payload must be a JSON object.", "payload 必须是 JSON 对象。"));
			W = {
				token: t,
				parts: n,
				header: e,
				payload: i,
				alg: typeof e.alg == "string" ? e.alg : ""
			}, G = L(W.alg) === "none" ? {
				status: "none",
				message: r("alg: none has no signature. Treat this token as untrusted.", "alg: none 没有签名，请将此 token 视为不可信。")
			} : {
				status: "unverified",
				message: ""
			}, v.hidden = !0, me(), K("ok", r("Decoded locally — signature not verified", "已本地解码 — 尚未验证签名")), _e();
		} catch (e) {
			ge(e.message || String(e));
		}
	}, _e = () => {
		W && (G.status === "valid" ? K("ok", r("Decoded locally · signature valid", "已本地解码 · 签名有效")) : G.status === "invalid" ? K("error", r("Decoded locally · signature invalid", "已本地解码 · 签名无效")) : G.status === "error" ? K("error", r("Decoded locally · verification failed", "已本地解码 · 验证失败")) : G.status === "none" ? K("idle", r("Decoded locally · unsigned token", "已本地解码 · 未签名 token")) : G.status === "unsupported" ? K("error", r("Decoded locally · unsupported algorithm", "已本地解码 · 不支持的算法")) : K("ok", r("Decoded locally — signature not verified", "已本地解码 — 尚未验证签名")));
	}, ve = async () => {
		if (!W) return;
		let { parts: e, header: t, alg: n, token: i } = W, a = L(n);
		if (a === "none") {
			G = {
				status: "none",
				message: r("alg: none has no signature. Treat this token as untrusted.", "alg: none 没有签名，请将此 token 视为不可信。")
			}, Y(), X(), _e();
			return;
		}
		if (a === "missing" || a === "unsupported") {
			G = {
				status: "unsupported",
				message: r(\`\${n || "This algorithm"} is not supported for local verification. Supported: HS/RS/PS/ES 256–512.\`, \`不支持本地验证 \${n || "该算法"}。支持：HS/RS/PS/ES 256–512。\`)
			}, Y(), X(), _e();
			return;
		}
		if (!window.crypto?.subtle) {
			G = {
				status: "error",
				message: r("WebCrypto is unavailable in this browser context. Use HTTPS or localhost.", "当前浏览器环境不支持 WebCrypto，请使用 HTTPS 或 localhost。")
			}, Y(), X(), _e();
			return;
		}
		if (!e[2]) {
			G = {
				status: "invalid",
				message: r("Signature segment is empty.", "签名段为空。")
			}, Y(), X(), _e();
			return;
		}
		d(P, !0);
		try {
			let i;
			try {
				i = h(e[2]);
			} catch {
				throw Error(r("Signature is not valid Base64URL.", "签名不是有效的 Base64URL。"));
			}
			let o = new TextEncoder().encode(\`\${e[0]}.\${e[1]}\`), s = D.value;
			if (!s.trim()) throw Error(r("Paste the verification key first.", "请先粘贴验证密钥。"));
			let c = !1, l = !1;
			if (a === "hmac") {
				let e = ce(s, O.value), t = ie[n];
				l = e.length < Number(n.slice(2)) / 8;
				let r = await crypto.subtle.importKey("raw", e, {
					name: "HMAC",
					hash: t
				}, !1, ["verify"]);
				c = await crypto.subtle.verify("HMAC", r, i, o);
			} else {
				let e = z(s, t.kid);
				if (a === "rsa") {
					let t = {
						name: "RSASSA-PKCS1-v1_5",
						hash: j[n]
					}, r = e.kind === "jwk" ? await crypto.subtle.importKey("jwk", e.value, t, !1, ["verify"]) : await crypto.subtle.importKey("spki", e.value, t, !1, ["verify"]);
					c = await crypto.subtle.verify(t, r, i, o);
				} else if (a === "pss") {
					let t = Number(n.slice(2)), r = {
						name: "RSA-PSS",
						hash: ae[n]
					}, a = e.kind === "jwk" ? await crypto.subtle.importKey("jwk", e.value, r, !1, ["verify"]) : await crypto.subtle.importKey("spki", e.value, r, !1, ["verify"]);
					c = await crypto.subtle.verify({
						name: "RSA-PSS",
						saltLength: t / 8
					}, a, i, o);
				} else {
					let t = oe[n], r = {
						name: "ECDSA",
						namedCurve: t.curve
					}, a = e.kind === "jwk" ? await crypto.subtle.importKey("jwk", e.value, r, !1, ["verify"]) : await crypto.subtle.importKey("spki", e.value, r, !1, ["verify"]);
					c = await crypto.subtle.verify({
						name: "ECDSA",
						hash: t.hash
					}, a, i, o);
				}
			}
			G = c ? {
				status: "valid",
				weakSecret: l,
				message: r(\`Valid \${n} signature. Verified locally against the original header.payload bytes.\`, \`\${n} 签名有效。已基于原始 header.payload 字节在本地验证。\`)
			} : {
				status: "invalid",
				message: r("Invalid signature. The key, algorithm, or token bytes do not match.", "签名无效。密钥、算法或 token 字节不匹配。")
			};
		} catch (e) {
			G = {
				status: "error",
				message: r(\`Verification failed: \${e?.message || e}\`, \`验证失败：\${e?.message || e}\`)
			};
		} finally {
			d(P, !1), Y(), X(), _e();
		}
	}, ye = (e, t = !0) => {
		let n = A[e];
		n && (a.value = n.token, D.value = n.key || "", O.value = "utf8", Z(), t && n.key && ve());
	}, Q = () => W ? JSON.stringify({
		header: W.header,
		payload: W.payload
	}, null, 2) : "";
	a.addEventListener("input", () => {
		fe(), be();
	});
	let be = o(Z, 110);
	D.addEventListener("input", fe), O.addEventListener("change", fe), t("[data-jwt-payload-tab]", n).forEach((e) => e.addEventListener("click", () => {
		U = e.dataset.jwtPayloadTab, q();
	})), te.addEventListener("change", () => {
		te.value && ye(te.value, !0), te.value = "";
	}), T.addEventListener("click", () => {
		a.value = "", D.value = "", Z(), a.focus();
	}), E.addEventListener("click", async () => {
		try {
			if (navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					a.value = e, Z();
					return;
				}
			}
			a.focus(), K("idle", r("Press Cmd/Ctrl+V in the token box", "请在输入框按 Cmd/Ctrl+V"));
		} catch {
			a.focus(), K("idle", r("Clipboard blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), P.addEventListener("click", ve), D.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), ve());
	}), a.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), Z());
	}), le.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(JSON.stringify(W.header, null, 2));
		e && u(le, r("Copied", "已复制")), K(e ? "ok" : "error", e ? r("Header copied", "已复制 header") : r("Copy failed", "复制失败"));
	}), V.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(JSON.stringify(W.payload, null, 2));
		e && u(V, r("Copied", "已复制")), K(e ? "ok" : "error", e ? r("Payload copied", "已复制 payload") : r("Copy failed", "复制失败"));
	}), ue.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(Q());
		K(e ? "ok" : "error", e ? r("Decoded JSON copied", "已复制解码 JSON") : r("Copy failed", "复制失败"));
	}), H.addEventListener("click", () => {
		W && (c("decoded-jwt.json", Q(), "application/json"), K("ok", r("Download started", "已开始下载")));
	}), q(), _.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, A.hs256 && (a.value = A.hs256.token, D.value = A.hs256.key, Z());
}
//#endregion
//#region src/ui/tools/base64.js
var le = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/gif": "gif",
	"image/webp": "webp",
	"image/svg+xml": "svg",
	"application/pdf": "pdf",
	"application/json": "json",
	"text/plain": "txt",
	"text/html": "html",
	"text/css": "css",
	"application/javascript": "js",
	"text/javascript": "js",
	"application/zip": "zip",
	"audio/mpeg": "mp3",
	"video/mp4": "mp4"
};
function V(e) {
	return e.replace(/\\s+/g, "").replace(/(.{76})/g, "$1\\n").replace(/\\n$/, "");
}
function ue(e, t = !0) {
	let n = String(e ?? "").trim(), i = "application/octet-stream", a = !1;
	if (t && /^data:/i.test(n)) {
		let e = n.indexOf(",");
		if (e < 0) throw Error(r("Data URI is missing a comma before the payload.", "Data URI 缺少分隔 payload 的逗号。"));
		let t = n.slice(5, e).split(";");
		i = t[0] || "text/plain", a = !0;
		let o = t.slice(1).some((e) => e.toLowerCase() === "base64"), s = n.slice(e + 1);
		if (!o) try {
			return {
				bytes: new TextEncoder().encode(decodeURIComponent(s)),
				mime: i,
				isDataUri: a
			};
		} catch {
			throw Error(r("Data URI payload is not valid percent-encoding.", "Data URI 的 payload 不是有效的百分号编码。"));
		}
		n = s;
	}
	let o = n.replace(/\\s+/g, "");
	if (!o) return {
		bytes: /* @__PURE__ */ new Uint8Array(),
		mime: i,
		isDataUri: a
	};
	let s = o.search(/[^A-Za-z0-9+/_=-]/);
	if (s >= 0) throw Error(r(\`Invalid Base64 character "\${o[s]}" at position \${s + 1}.\`, \`第 \${s + 1} 个字符「\${o[s]}」不是有效的 Base64。\`));
	if (/=/.test(o.slice(0, -2)) || o.indexOf("=") !== -1 && /[^=]/.test(o.slice(o.indexOf("=")))) throw Error(r("Padding \\"=\\" is only allowed at the end of Base64.", "填充符「=」只能出现在 Base64 末尾。"));
	let c = o.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
	if (c.length % 4 == 1) throw Error(r("Base64 length is invalid (a single trailing character has no complete byte).", "Base64 长度无效（末尾单个字符无法组成完整字节）。"));
	c += "=".repeat((4 - c.length % 4) % 4);
	try {
		return {
			bytes: _(c),
			mime: i,
			isDataUri: a
		};
	} catch {
		throw Error(r("Input is not valid Base64.", "输入不是有效的 Base64。"));
	}
}
function H(n) {
	let i = t("[data-b64-mode]", n), d = t("[data-b64-direction]", n), f = e("[data-b64-direction-group]", n), p = e("[data-b64-text-panel]", n), h = e("[data-b64-file-panel]", n), _ = e("[data-b64-input]", n), v = e("[data-b64-output]", n), y = e("[data-b64-input-title]", n), b = e("[data-b64-output-title]", n), x = e("[data-b64-input-meta]", n), S = e("[data-b64-output-meta]", n), ee = e("[data-b64-alert]", n), C = e("[data-b64-alert-text]", n), w = e("[data-b64-status]", n), te = e("[data-b64-status-text]", n), T = e("[data-b64-stats]", n), E = e("[data-b64-urlsafe]", n), D = e("[data-b64-wrap]", n), ne = e("[data-b64-swap]", n), re = e("[data-b64-copy]", n), O = e("[data-b64-download]", n), k = e("[data-b64-paste]", n), A = e("[data-b64-clear]", n), ie = e("[data-b64-drop]", n), j = e("[data-b64-file]", n), ae = e("[data-b64-file-result]", n), oe = e("[data-b64-file-empty]", n), M = e("[data-b64-file-output]", n), N = e("[data-b64-file-name]", n), P = e("[data-b64-file-type]", n), F = e("[data-b64-thumb]", n), I = e("[data-b64-copy-file]", n), L = e("[data-b64-copy-uri]", n), se = e("[data-b64-download-file]", n), ce = e("[data-b64-decode-input]", n), R = e("[data-b64-decode-file]", n), z = e("[data-b64-decode-result]", n), B = "text", H = "encode", U = null, W = (e, t) => {
		w.classList.toggle("is-ok", e === "ok"), w.classList.toggle("is-error", e === "error"), te.textContent = t;
	}, G = (e) => {
		if (!e) {
			ee.hidden = !0, C.textContent = "";
			return;
		}
		ee.hidden = !1, C.textContent = e;
	}, K = () => {
		i.forEach((e) => {
			let t = e.dataset.b64Mode === B;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), d.forEach((e) => {
			let t = e.dataset.b64Direction === H;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		}), f.hidden = B === "file", p.hidden = B !== "text", h.hidden = B !== "file";
		let e = B === "text" && H === "decode";
		E.disabled = e, D.disabled = e, B === "text" && (y.textContent = H === "encode" ? r("Plain text", "原始文本") : r("Base64 input", "Base64 输入"), b.textContent = H === "encode" ? r("Base64 output", "Base64 输出") : r("Decoded text", "解码文本"), _.placeholder = H === "encode" ? r("Type or paste text — Chinese and emoji are supported.", "输入或粘贴文本，支持中文和 emoji。") : r("Paste Base64, Base64URL, or a data: URI with ;base64.", "粘贴 Base64、Base64URL 或带 ;base64 的 data: URI。"), v.placeholder = H === "encode" ? r("Base64 appears here", "Base64 会显示在这里") : r("Decoded text appears here", "解码文本会显示在这里"));
	}, q = () => {
		let e = _.value;
		if (G(""), !e.trim()) {
			v.value = "", x.textContent = "", S.textContent = "", T.textContent = "", W("idle", H === "encode" ? r("Waiting for text", "等待输入文本") : r("Waiting for Base64", "等待输入 Base64"));
			return;
		}
		try {
			if (H === "encode") {
				let t = new TextEncoder().encode(e), n = g(t);
				E.checked && (n = n.replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "")), D.checked && (n = V(n)), v.value = n;
				let i = Array.from(e).length;
				x.textContent = r(\`\${i} chars · \${a(t.length)}\`, \`\${i} 字符 · \${a(t.length)}\`), S.textContent = r(\`\${n.length} chars\`, \`\${n.length} 字符\`), T.textContent = r(\`\${a(t.length)} → \${n.length} Base64 chars\`, \`\${a(t.length)} → \${n.length} 个 Base64 字符\`), W("ok", t.length ? r("Encoded in your browser", "已在浏览器本地编码") : r("Waiting for text", "等待输入文本"));
			} else {
				let t = ue(e, !0), n = "";
				if (t.bytes.length) try {
					n = new TextDecoder("utf-8", { fatal: !0 }).decode(t.bytes);
				} catch {
					throw Error(r("Decoded bytes are not valid UTF-8 text. Switch to File mode and use “Decode Base64 to a file” for binary data.", "解码结果不是有效的 UTF-8 文本。二进制数据请切换到「文件」模式，使用「Base64 解码为文件」。"));
				}
				v.value = n, x.textContent = r(\`\${e.replace(/\\s+/g, "").length} Base64 chars\`, \`\${e.replace(/\\s+/g, "").length} 个 Base64 字符\`), S.textContent = r(\`\${Array.from(n).length} chars · \${a(t.bytes.length)}\`, \`\${Array.from(n).length} 字符 · \${a(t.bytes.length)}\`), T.textContent = r(\`\${a(t.bytes.length)} decoded text\`, \`解码出 \${a(t.bytes.length)} 文本\`), W("ok", r("Decoded in your browser", "已在浏览器本地解码"));
			}
		} catch (e) {
			v.value = "", S.textContent = "", T.textContent = "", G(e?.message || String(e)), W("error", H === "encode" ? r("Encoding failed", "编码失败") : r("Invalid Base64", "Base64 无效"));
		}
	}, J = o(q, 70), Y = async (e) => {
		if (G(""), z.textContent = "", e) {
			if (e.size > 20971520) {
				G(r(\`File is too large (\${a(e.size)}). Limit is 20 MB.\`, \`文件过大（\${a(e.size)}），上限 20 MB。\`)), W("error", r("File too large", "文件过大"));
				return;
			}
			try {
				let t = await e.arrayBuffer(), n = new Uint8Array(t), i = g(n), o = i;
				if (E.checked && (o = o.replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "")), D.checked && (o = V(o)), U = {
					file: e,
					bytes: n,
					standard: i,
					encoded: o,
					mime: e.type || "application/octet-stream"
				}, M.value = o, N.textContent = e.name, P.textContent = \`\${e.type || r("unknown type", "未知类型")} · \${a(e.size)} · \${o.length} Base64 chars\`, F.innerHTML = "", (e.type || "").startsWith("image/")) {
					let e = document.createElement("img");
					e.alt = "", e.src = \`data:\${U.mime};base64,\${i}\`, F.appendChild(e);
				} else {
					let t = document.createElement("span");
					t.className = "tw-file-glyph", t.textContent = (e.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase(), F.appendChild(t);
				}
				ae.hidden = !1, oe.hidden = !0, T.textContent = r(\`\${a(e.size)} → \${o.length} Base64 chars\`, \`\${a(e.size)} → \${o.length} 个 Base64 字符\`), W("ok", r(\`\${e.name} encoded in your browser\`, \`已在浏览器本地编码 \${e.name}\`));
			} catch (e) {
				G(e?.message || String(e)), W("error", r("Could not read file", "无法读取文件"));
			}
		}
	};
	i.forEach((e) => e.addEventListener("click", () => {
		B = e.dataset.b64Mode, K(), B === "text" && q();
	})), d.forEach((e) => e.addEventListener("click", () => {
		H = e.dataset.b64Direction, G(""), K(), q();
	})), _.addEventListener("input", J), E.addEventListener("change", () => {
		B === "text" && q(), U && Y(U.file);
	}), D.addEventListener("change", () => {
		B === "text" && q(), U && Y(U.file);
	}), ne.addEventListener("click", () => {
		B === "text" && (v.value && (_.value = v.value), H = H === "encode" ? "decode" : "encode", G(""), K(), q());
	}), re.addEventListener("click", async () => {
		if (!v.value) return;
		let e = await s(v.value);
		e && u(re, r("Copied", "已复制")), W(e ? "ok" : "error", e ? r("Result copied", "已复制结果") : r("Copy failed", "复制失败"));
	}), O.addEventListener("click", () => {
		v.value && (c(H === "encode" ? "encoded.txt" : "decoded.txt", v.value, "text/plain;charset=utf-8"), W("ok", r("Download started", "已开始下载")));
	}), k.addEventListener("click", async () => {
		try {
			if (H === "encode" && navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					_.value = e, q();
					return;
				}
			}
			_.focus(), W("idle", r("Press Cmd/Ctrl+V in the input", "请在输入框按 Cmd/Ctrl+V"));
		} catch {
			_.focus(), W("idle", r("Clipboard blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), A.addEventListener("click", () => {
		B === "text" ? (_.value = "", v.value = "", G(""), q(), _.focus()) : (U = null, M.value = "", ae.hidden = !0, oe.hidden = !1, ce.value = "", z.textContent = "", G(""), T.textContent = "", W("idle", r("Waiting for a file", "等待选择文件")), j.value = "");
	}), ie.addEventListener("click", () => j.click()), ie.addEventListener("keydown", (e) => {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), j.click());
	}), j.addEventListener("change", async () => {
		let e = j.files?.[0];
		e && await Y(e), j.value = "";
	}), m(n, async (e) => {
		e && (B = "file", K(), await Y(e));
	}), I.addEventListener("click", async () => {
		if (!U) return;
		let e = await s(U.encoded);
		W(e ? "ok" : "error", e ? r("Base64 copied", "已复制 Base64") : r("Copy failed", "复制失败"));
	}), L.addEventListener("click", async () => {
		if (!U) return;
		let e = await s(\`data:\${U.mime};base64,\${U.standard}\`);
		W(e ? "ok" : "error", e ? r("Data URI copied", "已复制 Data URI") : r("Copy failed", "复制失败"));
	}), se.addEventListener("click", () => {
		U && (c(\`\${U.file.name}.base64.txt\`, U.encoded, "text/plain;charset=utf-8"), W("ok", r("Download started", "已开始下载")));
	}), R.addEventListener("click", () => {
		G(""), z.textContent = "";
		try {
			let e = ue(ce.value, !0);
			if (!e.bytes.length) throw Error(r("Paste Base64 or a data URI first.", "请先粘贴 Base64 或 data URI。"));
			let t = (e.mime, e.mime), n = le[t] || "bin";
			l(\`\${e.isDataUri ? "decoded-from-data-uri" : "decoded"}.\${n}\`, new Blob([e.bytes], { type: t })), z.textContent = r(\`Downloaded \${a(e.bytes.length)} as \${n.toUpperCase()}\`, \`已下载 \${a(e.bytes.length)}，格式 \${n.toUpperCase()}\`), T.textContent = r(\`\${a(e.bytes.length)} decoded → file\`, \`\${a(e.bytes.length)} 已解码为文件\`), W("ok", r("File decoded in your browser", "已在浏览器本地解码为文件"));
		} catch (e) {
			G(e?.message || String(e)), W("error", r("Could not decode file", "无法解码文件"));
		}
	}), K(), q();
}
//#endregion
//#region src/ui/tools/diff.js
function U(e, t) {
	let n = e.length, r = t.length;
	if (!n) return t.map((e, t) => ({
		type: "insert",
		b: t
	}));
	if (!r) return e.map((e, t) => ({
		type: "delete",
		a: t
	}));
	let i = Math.min(n + r, 2e3), a = i + 1, o = new Int32Array(2 * i + 3), s = [null], c = !1, l = 0;
	for (let u = 0; u <= i; u += 1) {
		if (u > 0) {
			let e = new Int32Array(2 * u - 1);
			for (let t = -(u - 1); t <= u - 1; t += 2) e[t + (u - 1)] = o[a + t];
			s.push(e);
		}
		for (let i = -u; i <= u; i += 2) {
			let s;
			s = i === -u || i !== u && o[a + i - 1] < o[a + i + 1] ? o[a + i + 1] : o[a + i - 1] + 1;
			let d = s - i;
			for (; s < n && d < r && e[s] === t[d];) s += 1, d += 1;
			if (o[a + i] = s, s >= n && d >= r) {
				c = !0, l = u;
				break;
			}
		}
		if (c) break;
	}
	if (!c) {
		let e = [];
		for (let t = 0; t < n; t += 1) e.push({
			type: "delete",
			a: t
		});
		for (let t = 0; t < r; t += 1) e.push({
			type: "insert",
			b: t
		});
		return e;
	}
	let u = [], d = n, f = r;
	for (let e = l; e >= 0; --e) {
		if (e === 0) {
			for (; d > 0 && f > 0;) --d, --f, u.push({
				type: "equal",
				a: d,
				b: f
			});
			break;
		}
		let t = s[e], n = (n) => t[n + (e - 1)], r = d - f, i;
		i = r === -e || r !== e && n(r - 1) < n(r + 1) ? r + 1 : r - 1;
		let a = n(i), o = a - i;
		for (; d > a && f > o;) --d, --f, u.push({
			type: "equal",
			a: d,
			b: f
		});
		d === a ? (--f, u.push({
			type: "insert",
			b: f
		})) : (--d, u.push({
			type: "delete",
			a: d
		}));
	}
	return u.reverse();
}
function W(e, t) {
	let n = e.length, r = t.length, i = 0;
	for (; i < n && i < r && e[i] === t[i];) i += 1;
	let a = n, o = r;
	for (; a > i && o > i && e[a - 1] === t[o - 1];) --a, --o;
	let s = [];
	for (let e = 0; e < i; e += 1) s.push({
		type: "equal",
		a: e,
		b: e
	});
	for (let n of U(e.slice(i, a), t.slice(i, o))) n.type === "equal" ? s.push({
		type: "equal",
		a: i + n.a,
		b: i + n.b
	}) : n.type === "delete" ? s.push({
		type: "delete",
		a: i + n.a
	}) : s.push({
		type: "insert",
		b: i + n.b
	});
	for (let e = 0; e < n - a; e += 1) s.push({
		type: "equal",
		a: a + e,
		b: o + e
	});
	return s;
}
function G(e) {
	return e.match(/\\s+|[A-Za-z0-9_]+|[^\\sA-Za-z0-9_]/gu) || [];
}
function K(e, t) {
	return t ? e.toLowerCase() : e;
}
function q(e, t, n) {
	let r = e.length, i = t.length;
	if (!r) return t.map((e, t) => ({
		type: "insert",
		b: t
	}));
	if (!i) return e.map((e, t) => ({
		type: "delete",
		a: t
	}));
	if (r * i > 1e6) {
		let e = [];
		for (let t = 0; t < r; t += 1) e.push({
			type: "delete",
			a: t
		});
		for (let t = 0; t < i; t += 1) e.push({
			type: "insert",
			b: t
		});
		return e;
	}
	let a = i + 1, o = new Uint16Array((r + 1) * a);
	for (let s = r - 1; s >= 0; --s) for (let r = i - 1; r >= 0; --r) K(e[s], n) === K(t[r], n) ? o[s * a + r] = o[(s + 1) * a + r + 1] + 1 : o[s * a + r] = Math.max(o[(s + 1) * a + r], o[s * a + r + 1]);
	let s = [], c = 0, l = 0;
	for (; c < r && l < i;) K(e[c], n) === K(t[l], n) ? (s.push({
		type: "equal",
		a: c,
		b: l
	}), c += 1, l += 1) : o[(c + 1) * a + l] >= o[c * a + l + 1] ? (s.push({
		type: "delete",
		a: c
	}), c += 1) : (s.push({
		type: "insert",
		b: l
	}), l += 1);
	for (; c < r;) s.push({
		type: "delete",
		a: c
	}), c += 1;
	for (; l < i;) s.push({
		type: "insert",
		b: l
	}), l += 1;
	return s;
}
function J(e, t, n) {
	let r = G(e), a = G(t), o = q(r, a, n), s = "", c = "";
	for (let e of o) if (e.type === "equal") {
		let t = i(r[e.a]);
		s += t, c += t;
	} else e.type === "delete" ? s += \`<span class="dw-word-del">\${i(r[e.a])}</span>\` : c += \`<span class="dw-word-ins">\${i(a[e.b])}</span>\`;
	return {
		oldHtml: s,
		newHtml: c
	};
}
function Y(e, t, n) {
	let r = e;
	return t && (r = r.replace(/[ \\t]+/g, " ").trim()), n && (r = r.toLowerCase()), r;
}
function de(e, t, { ignoreWhitespace: n = !1, ignoreCase: r = !1 } = {}) {
	let i = W(e.map((e) => Y(e, n, r)), t.map((e) => Y(e, n, r))), a = [], o = 0, s = 0, c = 0, l = 0;
	for (; o < i.length;) {
		let n = i[o];
		if (n.type === "equal") {
			a.push({
				type: "equal",
				old: {
					n: n.a + 1,
					text: e[n.a]
				},
				new: {
					n: n.b + 1,
					text: t[n.b]
				}
			}), o += 1;
			continue;
		}
		let u = [], d = [];
		for (; o < i.length && i[o].type !== "equal";) i[o].type === "delete" ? u.push(i[o].a) : d.push(i[o].b), o += 1;
		l += 1;
		let f = Math.max(u.length, d.length);
		for (let n = 0; n < f; n += 1) {
			let i = n < u.length, o = n < d.length;
			if (i && o) {
				let i = e[u[n]], o = t[d[n]], l = J(i, o, r);
				a.push({
					type: "change",
					old: {
						n: u[n] + 1,
						text: i,
						html: l.oldHtml
					},
					new: {
						n: d[n] + 1,
						text: o,
						html: l.newHtml
					}
				}), c += 1, s += 1;
			} else i ? (a.push({
				type: "delete",
				old: {
					n: u[n] + 1,
					text: e[u[n]]
				}
			}), c += 1) : (a.push({
				type: "insert",
				new: {
					n: d[n] + 1,
					text: t[d[n]]
				}
			}), s += 1);
		}
	}
	return {
		rows: a,
		stats: {
			additions: s,
			deletions: c,
			blocks: l,
			unchanged: a.filter((e) => e.type === "equal").length
		}
	};
}
function fe(e) {
	let t = [], n = 1, r = 1;
	e.forEach((e) => {
		e.type === "equal" ? (t.push({
			type: "equal",
			text: e.old.text,
			oldN: n,
			newN: r
		}), n += 1, r += 1) : e.type === "change" ? (t.push({
			type: "delete",
			text: e.old.text,
			oldN: n,
			newN: r
		}), t.push({
			type: "insert",
			text: e.new.text,
			oldN: n,
			newN: r
		}), n += 1, r += 1) : e.type === "delete" ? (t.push({
			type: "delete",
			text: e.old.text,
			oldN: n,
			newN: r
		}), n += 1) : (t.push({
			type: "insert",
			text: e.new.text,
			oldN: n,
			newN: r
		}), r += 1);
	});
	let i = (e) => e.type !== "equal";
	if (!t.some(i)) return "";
	let a = [], o = 0;
	for (; o < t.length;) {
		if (!i(t[o])) {
			o += 1;
			continue;
		}
		let e = o;
		for (; e > 0 && !i(t[e - 1]) && e > o - 10 && !(t.slice(Math.max(0, e - 1), o).filter((e) => !i(e)).length > 3 || (--e, t.slice(e, o).filter((e) => !i(e)).length >= 3)););
		let n = o;
		for (; n < t.length && i(t[n]);) n += 1;
		let r = n, s = 0;
		for (; n < t.length && !i(t[n]) && s < 3;) n += 1, s += 1;
		n === r && (n = r), a.push([e, n]), o = n;
	}
	let s = [];
	for (let e of a) {
		let t = s[s.length - 1];
		t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : s.push([...e]);
	}
	let c = ["--- original", "+++ modified"];
	for (let [e, n] of s) {
		let r = t.slice(e, n), i = r.filter((e) => e.type !== "insert").length, a = r.filter((e) => e.type !== "delete").length, o = r.find((e) => e.type !== "insert")?.oldN ?? r[0].oldN, s = r.find((e) => e.type !== "delete")?.newN ?? r[0].newN;
		c.push(\`@@ -\${o},\${i} +\${s},\${a} @@\`);
		for (let e of r) {
			let t = e.type === "equal" ? " " : e.type === "delete" ? "-" : "+";
			c.push(\`\${t}\${e.text}\`);
		}
	}
	return c.join("\\n");
}
function pe() {
	return {
		a: "service: oh-my-share\\nversion: 1.5.0\\nregion: auto\\nfeatures:\\n  - paste-html\\n  - custom-slugs\\n  - gallery\\nlimits:\\n  anonymous_ttl_days: 7\\n  max_upload_mb: 2\\ntimeout_seconds: 30\\nretry: 2",
		b: "service: oh-my-share\\nversion: 1.6.0\\nregion: auto\\nfeatures:\\n  - paste-html\\n  - custom-slugs\\n  - gallery\\n  - tools-workbench\\nlimits:\\n  anonymous_ttl_days: 7\\n  max_upload_mb: 2\\ntimeout_seconds: 45\\nretry: 3\\nrelease_channel: stable"
	};
}
function X(e) {
	return e ? e.split("\\n").length : 0;
}
function me(e) {
	let t = "";
	for (let n = 1; n <= e; n += 1) t += \`<span>\${n}</span>\`;
	return t;
}
function he(n) {
	let l = e("[data-dw-a]", n), d = e("[data-dw-b]", n), p = e("[data-dw-a-gutter]", n), h = e("[data-dw-b-gutter]", n), g = e("[data-dw-a-meta]", n), _ = e("[data-dw-b-meta]", n), v = e("[data-dw-result]", n), b = e("[data-dw-empty]", n), x = e("[data-dw-alert]", n), S = e("[data-dw-alert-text]", n), ee = e("[data-dw-status]", n), C = e("[data-dw-status-text]", n), w = e("[data-dw-stats]", n), te = e("[data-dw-ignore-ws]", n), T = e("[data-dw-ignore-case]", n), E = e("[data-dw-copy]", n), D = e("[data-dw-download]", n), ne = e("[data-dw-swap]", n), re = e("[data-dw-sample]", n), O = e("[data-dw-clear]", n), k = e("[data-dw-file-a]", n), A = e("[data-dw-file-b]", n), ie = e("[data-dw-upload-a]", n), j = e("[data-dw-upload-b]", n), ae = e("[data-dw-pane=\\"a\\"]", n), oe = e("[data-dw-pane=\\"b\\"]", n), M = window.matchMedia("(max-width: 700px)").matches ? "unified" : "split", N = [], P = "", F = {
		additions: 0,
		deletions: 0,
		blocks: 0,
		unchanged: 0
	}, I = (e, t) => {
		ee.classList.toggle("is-ok", e === "ok"), ee.classList.toggle("is-error", e === "error"), C.textContent = t;
	}, L = (e, t) => {
		t.style.transform = \`translateY(-\${e.scrollTop}px)\`;
	}, se = () => {
		p.innerHTML = me(X(l.value)), h.innerHTML = me(X(d.value)), g.textContent = r(\`\${X(l.value)} lines · \${a(new TextEncoder().encode(l.value).length)}\`, \`\${X(l.value)} 行 · \${a(new TextEncoder().encode(l.value).length)}\`), _.textContent = r(\`\${X(d.value)} lines · \${a(new TextEncoder().encode(d.value).length)}\`, \`\${X(d.value)} 行 · \${a(new TextEncoder().encode(d.value).length)}\`), L(l, p), L(d, h);
	}, ce = () => {
		t("[data-dw-view]", n).forEach((e) => {
			let t = e.dataset.dwView === M;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		}), v.classList.toggle("dw-split", M === "split");
	}, R = () => {
		if (!N.length) {
			v.innerHTML = "", b.hidden = !1;
			return;
		}
		if (b.hidden = !0, M === "split") {
			let e = N.map((e) => {
				let t = e.old ? \`<div class="dw-cell dw-old"><span class="dw-ln">\${e.old.n}</span><span class="dw-code \${e.type === "equal" ? "" : "dw-del"}">\${e.type === "equal" ? i(e.old.text) : e.old.html ?? i(e.old.text)}</span></div>\` : "<div class=\\"dw-cell dw-old is-empty\\"><span class=\\"dw-ln\\"></span><span class=\\"dw-code\\"></span></div>", n = e.new ? \`<div class="dw-cell dw-new"><span class="dw-ln">\${e.new.n}</span><span class="dw-code \${e.type === "equal" ? "" : "dw-ins"}">\${e.type === "equal" ? i(e.new.text) : e.new.html ?? i(e.new.text)}</span></div>\` : "<div class=\\"dw-cell dw-new is-empty\\"><span class=\\"dw-ln\\"></span><span class=\\"dw-code\\"></span></div>";
				return \`<div class="dw-row dw-row-\${e.type}">\${t}\${n}</div>\`;
			}).join("");
			v.innerHTML = \`<div class="dw-split-view">\${e}</div>\`;
		} else {
			let e = N.map((e) => e.type === "equal" ? \`<div class="dw-line dw-line-equal"><span class="dw-ln">\${e.old.n}</span><span class="dw-sign"> </span><code>\${i(e.old.text)}</code></div>\` : e.type === "change" ? \`<div class="dw-line dw-line-del"><span class="dw-ln">\${e.old.n}</span><span class="dw-sign">-</span><code>\${e.old.html}</code></div><div class="dw-line dw-line-ins"><span class="dw-ln">\${e.new.n}</span><span class="dw-sign">+</span><code>\${e.new.html}</code></div>\` : e.type === "delete" ? \`<div class="dw-line dw-line-del"><span class="dw-ln">\${e.old.n}</span><span class="dw-sign">-</span><code>\${i(e.old.text)}</code></div>\` : \`<div class="dw-line dw-line-ins"><span class="dw-ln">\${e.new.n}</span><span class="dw-sign">+</span><code>\${i(e.new.text)}</code></div>\`).join("");
			v.innerHTML = \`<div class="dw-unified">\${e}</div>\`;
		}
	}, z = () => {
		let e = l.value, t = d.value;
		se(), x.hidden = !0;
		let n = new TextEncoder().encode(e).length, i = new TextEncoder().encode(t).length;
		if (n > 2097152 || i > 2097152 || X(e) > 5e3 || X(t) > 5e3) {
			N = [], P = "", R(), x.hidden = !1, S.textContent = r("Each side is limited to 2 MB and 5,000 lines to keep live comparison responsive.", "为保证实时对比流畅，每侧限制 2 MB 和 5,000 行。"), w.textContent = "", I("error", r("Input too large", "输入过大"));
			return;
		}
		if (!e && !t) {
			N = [], P = "", R(), w.textContent = "", I("idle", r("Waiting for two texts", "等待输入两段文本"));
			return;
		}
		let a = performance.now(), o = de(e.split("\\n"), t.split("\\n"), {
			ignoreWhitespace: te.checked,
			ignoreCase: T.checked
		});
		N = o.rows, F = o.stats, P = fe(N);
		let s = Math.max(1, Math.round(performance.now() - a));
		R(), w.textContent = r(\`+\${F.additions} -\${F.deletions} · \${F.blocks} blocks · \${s} ms\`, \`+\${F.additions} -\${F.deletions} · \${F.blocks} 处差异 · \${s} ms\`), !F.additions && !F.deletions ? I("ok", r("Identical — no differences", "内容完全一致")) : I("ok", r(\`\${F.additions + F.deletions} changed lines found\`, \`发现 \${F.additions + F.deletions} 行差异\`));
	}, B = o(z, 140), le = () => {
		let e = pe();
		l.value = e.a, d.value = e.b, z(), I("ok", r("Sample loaded", "已载入示例"));
	}, V = async (e, t) => {
		try {
			let i = await f(t, 2097152);
			e === "a" ? l.value = i : d.value = i, z(), y(n, "upload"), I("ok", r(\`Loaded \${t.name}\`, \`已载入 \${t.name}\`));
		} catch (e) {
			x.hidden = !1, S.textContent = e?.message || String(e), I("error", r("Could not load file", "无法载入文件"));
		}
	}, ue = async () => {
		if (!P) {
			I("idle", r("No differences to copy", "没有差异可复制"));
			return;
		}
		let e = await s(P);
		e && u(E, r("Copied", "已复制")), I(e ? "ok" : "error", e ? r("Unified patch copied", "已复制统一补丁") : r("Copy failed", "复制失败"));
	}, H = () => {
		if (!P) {
			I("idle", r("No differences to download", "没有差异可下载"));
			return;
		}
		c("changes.patch", P, "text/x-diff;charset=utf-8"), I("ok", r("Download started", "已开始下载"));
	};
	l.addEventListener("input", () => {
		se(), B();
	}), d.addEventListener("input", () => {
		se(), B();
	}), l.addEventListener("scroll", () => L(l, p), { passive: !0 }), d.addEventListener("scroll", () => L(d, h), { passive: !0 }), n.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" ? (e.preventDefault(), B.flush()) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (e.preventDefault(), H());
	}), t("[data-dw-view]", n).forEach((e) => e.addEventListener("click", () => {
		M = e.dataset.dwView, ce(), R();
	})), te.addEventListener("change", z), T.addEventListener("change", z), E.addEventListener("click", ue), D.addEventListener("click", H), ne.addEventListener("click", () => {
		let e = l.value;
		l.value = d.value, d.value = e, z();
	}), re.addEventListener("click", le), O.addEventListener("click", () => {
		l.value = "", d.value = "", z(), l.focus();
	}), ie.addEventListener("click", () => k.click()), j.addEventListener("click", () => A.click()), k.addEventListener("change", async () => {
		let e = k.files?.[0];
		e && await V("a", e), k.value = "";
	}), A.addEventListener("change", async () => {
		let e = A.files?.[0];
		e && await V("b", e), A.value = "";
	}), m(ae, (e) => V("a", e)), m(oe, (e) => V("b", e)), ce(), l.value === "" && d.value === "" ? le() : z();
}
//#endregion
//#region src/ui/tools/cron.js
var ge = {
	"@yearly": "0 0 1 1 *",
	"@annually": "0 0 1 1 *",
	"@monthly": "0 0 1 * *",
	"@weekly": "0 0 * * 0",
	"@daily": "0 0 * * *",
	"@midnight": "0 0 * * *",
	"@hourly": "0 * * * *"
}, Z = [
	{
		key: "minute",
		min: 0,
		max: 59,
		labelEn: "Minute",
		labelZh: "分钟",
		names: null,
		range: "0–59"
	},
	{
		key: "hour",
		min: 0,
		max: 23,
		labelEn: "Hour",
		labelZh: "小时",
		names: null,
		range: "0–23"
	},
	{
		key: "dom",
		min: 1,
		max: 31,
		labelEn: "Day of month",
		labelZh: "日",
		names: null,
		range: "1–31"
	},
	{
		key: "month",
		min: 1,
		max: 12,
		labelEn: "Month",
		labelZh: "月",
		names: {
			JAN: 1,
			FEB: 2,
			MAR: 3,
			APR: 4,
			MAY: 5,
			JUN: 6,
			JUL: 7,
			AUG: 8,
			SEP: 9,
			OCT: 10,
			NOV: 11,
			DEC: 12
		},
		range: "1–12"
	},
	{
		key: "dow",
		min: 0,
		max: 7,
		labelEn: "Weekday",
		labelZh: "星期",
		names: {
			SUN: 0,
			MON: 1,
			TUE: 2,
			WED: 3,
			THU: 4,
			FRI: 5,
			SAT: 6
		},
		range: "0–7"
	}
], _e = [
	"",
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
], ve = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
], ye = [
	"周日",
	"周一",
	"周二",
	"周三",
	"周四",
	"周五",
	"周六"
];
function Q(e, t, n, r) {
	return \`\${r ? e.labelZh : e.labelEn}: \${r ? n : t}\`;
}
function be(e, t, n) {
	let r = e.trim();
	if (!r) return { error: Q(t, "value is empty", "值不能为空", n) };
	if (/^\\d+$/.test(r)) {
		let e = Number(r);
		return e < t.min || e > t.max ? { error: Q(t, \`must be \${t.range}\`, \`必须在 \${t.range} 之间\`, n) } : { value: e };
	}
	if (t.names && /^[a-z]+$/i.test(r)) {
		let e = t.names[r.toUpperCase()];
		return e === void 0 ? { error: Q(t, \`unknown name "\${r}"\`, \`未知名称「\${r}」\`, n) } : { value: e };
	}
	return { error: Q(t, \`"\${r}" is not a number\${t.names ? " or name" : ""}\`, \`「\${r}」不是有效数字\${t.names ? "或名称" : ""}\`, n) };
}
function xe(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	for (let i of e.split(",")) {
		if (!i) return { error: Q(t, "empty list item", "列表项不能为空", n) };
		let e = i.split("/");
		if (e.length > 2) return { error: Q(t, "too many \\"/\\" separators", "\\"/\\" 分隔符过多", n) };
		let a = e[0], o = 1;
		if (e.length === 2) {
			if (!/^\\d+$/.test(e[1]) || Number(e[1]) < 1) return { error: Q(t, "step must be a positive integer", "步长必须是正整数", n) };
			o = Number(e[1]);
		}
		let s, c;
		if (a === "*") s = t.min, c = t.max;
		else if (a.includes("-")) {
			let e = a.split("-");
			if (e.length !== 2) return { error: Q(t, "range must look like a-b", "范围格式应为 a-b", n) };
			let r = be(e[0], t, n);
			if (r.error) return { error: r.error };
			let i = be(e[1], t, n);
			if (i.error) return { error: i.error };
			if (r.value > i.value) return { error: Q(t, "range start must be <= end", "范围起点不能大于终点", n) };
			s = r.value, c = i.value;
		} else {
			let r = be(a, t, n);
			if (r.error) return { error: r.error };
			s = r.value, c = e.length === 2 ? t.max : r.value;
		}
		for (let e = s; e <= c; e += o) r.add(t.key === "dow" && e === 7 ? 0 : e);
	}
	return r.size ? {
		raw: e,
		wildcard: e === "*",
		values: [...r].sort((e, t) => e - t)
	} : { error: Q(t, "no matching values", "没有匹配值", n) };
}
function Se(e, { zh: t = !1 } = {}) {
	let n = String(e ?? "").trim().toLowerCase();
	if (!n) return {
		ok: !1,
		error: t ? "请输入 cron 表达式。" : "Enter a cron expression.",
		field: 0
	};
	if (n.startsWith("@")) {
		if (n === "@reboot") return {
			ok: !1,
			error: t ? "@reboot 不是时间表，无法计算下次运行时间。" : "@reboot is not a schedule and has no next run time.",
			field: 0
		};
		let e = ge[n];
		if (!e) return {
			ok: !1,
			error: t ? \`不支持的特殊表达式「\${n}」。\` : \`Unsupported special expression "\${n}".\`,
			field: 0
		};
		let r = e.split(" "), i = {};
		return Z.forEach((e, n) => {
			let a = xe(r[n], e, t);
			if (a.error) throw Error(a.error);
			i[e.key] = a;
		}), {
			ok: !0,
			source: n,
			normalized: e,
			tokens: r,
			alias: n,
			fields: i
		};
	}
	let r = n.split(/\\s+/);
	if (r.length !== 5) return {
		ok: !1,
		error: t ? \`需要 5 个字段（分 时 日 月 周），现在是 \${r.length} 个。\` : \`Expected 5 fields (minute hour day month weekday), got \${r.length}.\`,
		field: -1
	};
	let i = {};
	for (let e = 0; e < Z.length; e += 1) {
		let n = xe(r[e], Z[e], t);
		if (n.error) return {
			ok: !1,
			error: n.error,
			field: e
		};
		i[Z[e].key] = n;
	}
	return {
		ok: !0,
		source: n,
		normalized: r.join(" "),
		tokens: r,
		alias: "",
		fields: i
	};
}
function Ce(e) {
	return String(e).padStart(2, "0");
}
function we(e) {
	let t = [...new Set(e)].sort((e, t) => e - t), n = [], r = t[0], i = t[0];
	for (let e = 1; e <= t.length; e += 1) {
		if (t[e] === i + 1) {
			i = t[e];
			continue;
		}
		r === i ? n.push(String(r)) : i === r + 1 ? n.push(\`\${r}, \${i}\`) : n.push(\`\${r}–\${i}\`), r = t[e], i = t[e];
	}
	return n.join(", ");
}
function $(e, t, n) {
	return t === "dow" ? we(e).split("–").length && e.join(",") === "1,2,3,4,5" ? n ? "周一至周五" : "Monday through Friday" : e.map((e) => n ? ye[e] : ve[e]).join(", ") : t === "month" ? e.map((e) => n ? \`\${e}月\` : _e[e]).join(", ") : we(e);
}
function Te(e, { zh: t = !1 } = {}) {
	let { minute: n, hour: r, dom: i, month: a, dow: o } = e.fields, s = n.values.length === 60, c = r.values.length === 24, l = /^\\*\\/(\\d+)$/.exec(n.raw), u = /^\\*\\/(\\d+)$/.exec(r.raw), d = "";
	if (s && c) d = t ? "每分钟" : "Every minute";
	else if (l && c) d = t ? \`每 \${l[1]} 分钟\` : \`Every \${l[1]} minutes\`;
	else if (s && u) d = t ? \`每 \${u[1]} 小时，每分钟\` : \`Every minute every \${u[1]} hours\`;
	else if (s && !c) d = t ? \`每分钟，在 \${$(r.values, "hour", t)} 时\` : \`Every minute during hour \${$(r.values, "hour", t)}\`;
	else if (l && u) d = t ? \`每 \${u[1]} 小时，每 \${l[1]} 分钟\` : \`Every \${l[1]} minutes every \${u[1]} hours\`;
	else if (l && !c) d = t ? \`每 \${l[1]} 分钟，在 \${$(r.values, "hour", t)} 时\` : \`Every \${l[1]} minutes during hour \${$(r.values, "hour", t)}\`;
	else if (u && n.values.length === 1) d = t ? \`每 \${u[1]} 小时的第 \${n.values[0]} 分钟\` : \`Every \${u[1]} hours at minute \${n.values[0]}\`;
	else if (u) d = t ? \`每 \${u[1]} 小时的第 \${$(n.values, "minute", t)} 分钟\` : \`Every \${u[1]} hours at minutes \${$(n.values, "minute", t)}\`;
	else if (c) d = n.values.length === 1 ? t ? \`每小时的第 \${n.values[0]} 分钟\` : \`Every hour at minute \${n.values[0]}\` : t ? \`每小时的第 \${$(n.values, "minute", t)} 分钟\` : \`At minutes \${$(n.values, "minute", t)} past every hour\`;
	else if (n.values.length === 1 && r.values.length === 1) d = t ? \`每天 \${Ce(r.values[0])}:\${Ce(n.values[0])}\` : \`At \${Ce(r.values[0])}:\${Ce(n.values[0])}\`;
	else if (n.values.length * r.values.length <= 4) {
		let e = [];
		r.values.forEach((t) => n.values.forEach((n) => e.push(\`\${Ce(t)}:\${Ce(n)}\`))), d = \`\${t ? "在 " : "At "}\${e.join(", ")}\`;
	} else d = t ? \`在 \${$(r.values, "hour", t)} 时的第 \${$(n.values, "minute", t)} 分钟\` : \`At minute \${$(n.values, "minute", t)} past hour \${$(r.values, "hour", t)}\`;
	let f = [d];
	return i.wildcard && o.wildcard || (!i.wildcard && o.wildcard ? f.push(t ? \`每月 \${$(i.values, "dom", t)} 日\` : \`on day \${$(i.values, "dom", t)} of the month\`) : i.wildcard && !o.wildcard ? f.push(t ? \`在 \${$(o.values, "dow", t)}\` : \`on \${$(o.values, "dow", t)}\`) : f.push(t ? \`当月日匹配 \${$(i.values, "dom", t)} 或星期匹配 \${$(o.values, "dow", t)}（cron 的 OR 规则）\` : \`on day \${$(i.values, "dom", t)} of the month or \${$(o.values, "dow", t)} (cron OR rule)\`)), a.wildcard || f.push(t ? \`在 \${$(a.values, "month", t)}\` : \`in \${$(a.values, "month", t)}\`), f.join(t ? "，" : " ");
}
function Ee(e) {
	return !e.fields.dom.wildcard && !e.fields.dow.wildcard;
}
function De(e, t = 8, n = "local", r = /* @__PURE__ */ new Date()) {
	let { minute: i, hour: a, dom: o, month: s, dow: c } = e.fields, l = n === "utc", u = new Set(s.values), d = new Set(o.values), f = new Set(c.values), p = new Date(r.getTime()), m = l ? p.getUTCFullYear() : p.getFullYear(), h = l ? p.getUTCMonth() : p.getMonth(), g = l ? p.getUTCDate() : p.getDate(), _ = [];
	for (let e = 0; e <= 1830; e += 1) {
		let n, s, p, v;
		if (l) {
			let t = new Date(Date.UTC(m, h, g + e, 12));
			n = t.getUTCFullYear(), s = t.getUTCMonth(), p = t.getUTCDate(), v = t.getUTCDay();
		} else {
			let t = new Date(m, h, g + e, 12);
			n = t.getFullYear(), s = t.getMonth(), p = t.getDate(), v = t.getDay();
		}
		if (!u.has(s + 1)) continue;
		let y = d.has(p), b = f.has(v);
		if (o.wildcard && c.wildcard || (o.wildcard ? b : c.wildcard ? y : y || b)) for (let e of a.values) for (let a of i.values) {
			let i = l ? new Date(Date.UTC(n, s, p, e, a, 0, 0)) : new Date(n, s, p, e, a, 0, 0);
			if (i.getTime() > r.getTime() && (_.push(i), _.length >= t)) return _;
		}
	}
	return _;
}
function Oe(e, t) {
	let n = Math.abs(e);
	for (let [e, r, i] of [
		[
			31536e6,
			"year",
			"年"
		],
		[
			2592e6,
			"month",
			"个月"
		],
		[
			864e5,
			"day",
			"天"
		],
		[
			36e5,
			"hour",
			"小时"
		],
		[
			6e4,
			"minute",
			"分钟"
		],
		[
			1e3,
			"second",
			"秒"
		]
	]) if (n >= e || e === 1e3) {
		let a = Math.max(1, Math.round(n / e));
		return t ? \`\${a} \${i}\` : \`\${a} \${r}\${a === 1 ? "" : "s"}\`;
	}
	return t ? "0 秒" : "0 seconds";
}
function ke(e, t, n) {
	let r = e.getTime() - t.getTime();
	return r < 1e3 ? n ? "马上" : "now" : n ? \`\${Oe(r, !0)}后\` : \`in \${Oe(r, !1)}\`;
}
function Ae(e, t, n) {
	let r = t === "utc", i = r ? e.getUTCFullYear() : e.getFullYear(), a = (r ? e.getUTCMonth() : e.getMonth()) + 1, o = r ? e.getUTCDate() : e.getDate(), s = r ? e.getUTCHours() : e.getHours(), c = r ? e.getUTCMinutes() : e.getMinutes(), l;
	try {
		l = new Intl.DateTimeFormat(n ? "zh-CN" : "en-US", {
			weekday: "short",
			timeZone: r ? "UTC" : void 0
		}).format(e);
	} catch {
		l = "";
	}
	return {
		iso: \`\${i}-\${Ce(a)}-\${Ce(o)} \${Ce(s)}:\${Ce(c)}\`,
		weekday: l
	};
}
function je(t) {
	let n = e("[data-cw-input]", t), r = e("[data-cw-fields]", t), a = e("[data-cw-desc]", t), c = e("[data-cw-note]", t), l = e("[data-cw-runs]", t), d = e("[data-cw-empty]", t), f = e("[data-cw-alert]", t), p = e("[data-cw-alert-text]", t), m = e("[data-cw-status]", t), h = e("[data-cw-status-text]", t), g = e("[data-cw-stats]", t), _ = e("[data-cw-zone]", t), v = e("[data-cw-count]", t), y = e("[data-cw-preset]", t), b = e("[data-cw-timezone]", t), x = e("[data-cw-copy]", t), S = e("[data-cw-copy-runs]", t), ee = e("[data-cw-clear]", t), C = document.documentElement.lang.toLowerCase().startsWith("zh"), w = Intl.DateTimeFormat().resolvedOptions().timeZone || "local", te = b.querySelector("option[value=\\"local\\"]");
	te && (te.textContent = C ? \`本地时间（\${w}）\` : \`Local time (\${w})\`);
	let T = null, E = (e, t) => {
		m.classList.toggle("is-ok", e === "ok"), m.classList.toggle("is-error", e === "error"), h.textContent = t;
	}, D = (e, t = -1) => {
		let a = e?.tokens || n.value.trim().toLowerCase().split(/\\s+/), o = (e?.alias, a);
		r.innerHTML = Z.map((r, a) => {
			let s = e ? o[a] : n.value.trim().split(/\\s+/)[a] || "";
			return \`<button type="button" class="cw-field\${t === a ? " is-error" : ""}" data-cw-field="\${a}" title="\${i(C ? \`点击选中第 \${a + 1} 个字段\` : \`Click to select field \${a + 1}\`)}"><span class="cw-field-label">\${i(C ? r.labelZh : r.labelEn)}</span><code>\${i(s || "—")}</code><span class="cw-field-range">\${r.range}</span></button>\`;
		}).join("");
	}, ne = (e) => {
		let t = n.value, r = t.trim().split(/\\s+/);
		if (r.length !== 5 || r[0].startsWith("@")) {
			n.focus();
			return;
		}
		let i = t.length - t.trimStart().length;
		for (let n = 0; n < e; n += 1) for (i = t.indexOf(r[n], i) + r[n].length; i < t.length && /\\s/.test(t[i]);) i += 1;
		let a = i, o = a + (r[e]?.length || 0);
		n.focus(), n.setSelectionRange(a, o);
	}, re = (e, t) => {
		let n = /* @__PURE__ */ new Date();
		l.innerHTML = e.map((e, r) => {
			let a = Ae(e, t, C);
			return \`<li class="cw-run"><span class="cw-run-idx">\${String(r + 1).padStart(2, "0")}</span><time datetime="\${i(e.toISOString())}">\${i(a.iso)} <span class="cw-weekday">\${i(a.weekday)}</span></time><span class="cw-rel">\${i(ke(e, n, C))}</span></li>\`;
		}).join(""), v.textContent = e.length ? C ? \`接下来 \${e.length} 次\` : \`Next \${e.length} runs\` : "";
	}, O = () => {
		let e = Se(n.value, { zh: C });
		if (f.hidden = !0, c.textContent = "", !e.ok) {
			T = null, D(null, e.field), f.hidden = !1, p.textContent = e.error, a.textContent = C ? "修正表达式后查看含义。" : "Fix the expression to see its meaning.", a.classList.add("is-muted"), c.textContent = "", l.innerHTML = "", d.hidden = !1, d.textContent = C ? "表达式有效后会列出接下来 8 次运行时间。" : "Next 8 run times appear when the expression is valid.", v.textContent = "", g.textContent = "", E("error", C ? "cron 表达式无效" : "Invalid cron expression");
			return;
		}
		T = e, D(e), a.classList.remove("is-muted"), a.textContent = Te(e, { zh: C }), c.textContent = Ee(e) ? C ? "注意：当「日」和「星期」都受限时，标准 cron 使用 OR 规则——满足任一条件就会运行。" : "Note: when both day-of-month and weekday are restricted, standard cron uses OR semantics — either match triggers a run." : "";
		let t = b.value, r = t === "utc" ? "UTC" : w;
		_.textContent = r;
		let i = De(e, 8, t);
		if (re(i, t), !i.length) {
			d.hidden = !1, d.textContent = C ? "未来 5 年内没有匹配的运行时间。" : "No matching run time in the next 5 years.", g.textContent = "", E("ok", C ? "表达式有效，但未来 5 年没有运行" : "Valid, but no runs within 5 years");
			return;
		}
		d.hidden = !0;
		let o = ke(i[0], /* @__PURE__ */ new Date(), C);
		g.textContent = \`\${e.normalized} · \${r}\`, E("ok", C ? \`下一次：\${o}\` : \`Next run: \${o}\`);
	}, k = o(O, 110);
	n.addEventListener("input", k), r.addEventListener("click", (e) => {
		let t = e.target.closest("[data-cw-field]");
		t && ne(Number(t.dataset.cwField));
	}), y.addEventListener("change", () => {
		y.value && (n.value = y.value, y.value = "", O(), n.focus());
	}), b.addEventListener("change", O), t.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" ? (e.preventDefault(), k.flush()) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (e.preventDefault(), x.click());
	}), x.addEventListener("click", async () => {
		let e = await s(n.value.trim());
		e && u(x, C ? "已复制" : "Copied"), E(e ? "ok" : "error", e ? C ? "已复制 cron 表达式" : "Cron expression copied" : C ? "复制失败" : "Copy failed");
	}), S.addEventListener("click", async () => {
		if (!T) return;
		let e = b.value, t = De(T, 8, e);
		if (!t.length) {
			E("idle", C ? "没有可复制的时间" : "No run times to copy");
			return;
		}
		let n = await s(t.map((t) => {
			let n = Ae(t, e, C);
			return \`\${n.iso} \${n.weekday}\`;
		}).join("\\n"));
		E(n ? "ok" : "error", n ? C ? "已复制接下来 8 次时间" : "Next 8 runs copied" : C ? "复制失败" : "Copy failed");
	}), ee.addEventListener("click", () => {
		n.value = "", O(), n.focus();
	}), O();
}
//#endregion
//#region src/ui/tools-app.js
function Me() {
	document.querySelectorAll("[data-tool-root]").forEach((e) => {
		let t = e.dataset.tool;
		try {
			if (t === "json" ? E(e) : t === "regex" ? k(e) : t === "jwt" ? B(e) : t === "base64" ? H(e) : t === "diff" ? he(e) : t === "cron" && je(e), e.dataset.tool) {
				let t = !1, n = () => {
					t || (t = !0, y(e, "use"));
				};
				e.addEventListener("pointerdown", n, {
					capture: !0,
					once: !0
				}), e.addEventListener("keydown", n, {
					capture: !0,
					once: !0
				}), e.addEventListener("input", n, {
					capture: !0,
					once: !0
				}), e.addEventListener("click", (t) => {
					let n = t.target.closest("[data-track]");
					n?.dataset.track && y(e, n.dataset.track);
				});
			}
		} catch (e) {
			console.error("Tool failed to initialize:", t, e);
		}
	});
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", Me, { once: !0 }) : Me();
//#endregion
`;