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
	cron: "cron-generator",
	csv: "csv-to-json",
	subnet: "subnet-calculator"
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
	let l = e("[data-json-input]", n), d = e("[data-json-highlight]", n), h = e("[data-json-gutter]", n), g = e("[data-json-input-meta]", n), _ = e("[data-json-output]", n), v = e("[data-json-output-scroll]", n), y = e("[data-json-out-gutter]", n), E = e("[data-json-code-empty]", n), D = e("[data-json-code-view]", n), O = e("[data-json-tree-view]", n), ne = e("[data-json-tree]", n), k = e("[data-json-tree-empty]", n), A = e("[data-json-tree-meta]", n), j = e("[data-json-filter]", n), re = e("[data-json-alert]", n), ie = e("[data-json-alert-text]", n), ae = e("[data-json-jump]", n), oe = e("[data-json-status]", n), M = e("[data-json-status-text]", n), N = e("[data-json-stats]", n), P = e("[data-json-file]", n), F = e("[data-json-copy]", n), I = e("[data-json-download]", n), L = e("[data-json-format]", n), se = e("[data-json-sample]", n), ce = e("[data-json-clear]", n), R = e("[data-json-upload-btn]", n), z = e("[data-json-paste]", n), B = e("[data-json-indent]", n), V = e("[data-json-sort]", n), H = "pretty", le = "code", U = "", W, G = !1, K = null, q = 0, J = !1, Y = (e, t) => {
		oe.classList.toggle("is-ok", e === "ok"), oe.classList.toggle("is-error", e === "error"), M.textContent = t;
	}, X = () => {
		d.parentElement.scrollTop = l.scrollTop, d.parentElement.scrollLeft = l.scrollLeft, h.style.transform = \`translateY(-\${l.scrollTop}px)\`;
	}, ue = () => {
		y.style.transform = \`translateY(-\${v.scrollTop}px)\`;
	}, de = (e) => {
		t("span", h).forEach((t) => {
			t.classList.toggle("is-error-line", !!e && Number(t.textContent) === e);
		});
	}, fe = () => {
		let e = l.value;
		d.innerHTML = b(e);
		let t = e.split("\\n").length;
		h.innerHTML = p(t), g.textContent = r(\`\${t} \${t === 1 ? "line" : "lines"} · \${a(new TextEncoder().encode(e).length)}\`, \`\${t} 行 · \${a(new TextEncoder().encode(e).length)}\`), X(), K && de(K.line);
	}, Z = () => {
		t("[data-json-view]", n).forEach((e) => {
			let t = e.dataset.jsonView === le;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), D.hidden = le !== "code", O.hidden = le !== "tree";
	}, pe = () => {
		t("[data-json-mode]", n).forEach((e) => {
			let t = e.dataset.jsonMode === H;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		});
	}, me = (e, t, n) => \`<div class="tw-tree-row" \${\`style="--depth:\${n}"\`}><span class="tw-tree-key">\${i(e)}</span><span class="tok-punct">:</span><span class="tw-tree-val \${te(t)}">\${i(T(t))}</span><span class="tw-tree-type">\${w(t)}</span><button type="button" class="tw-tree-copy" data-tree-copy="\${i(typeof t == "string" ? t : JSON.stringify(t))}" title="\${i(r("Copy value", "复制值"))}" aria-label="\${i(r("Copy value", "复制值"))}">⧉</button></div>\`, he = (e, t, n) => String(e).toLowerCase().includes(n) ? !0 : typeof t != "object" || !t ? String(t).toLowerCase().includes(n) : (Array.isArray(t) ? t.map((e, t) => [t, e]) : Object.entries(t)).some(([e, t]) => he(e, t, n)), ge = (e, t, n, r) => {
		if (q > 5e3) return J = !0, "";
		if (typeof t == "object" && t) {
			let a = Array.isArray(t) ? t.map((e, t) => [t, e]) : Object.entries(t), o = !r || String(e).toLowerCase().includes(r), s = !r || o ? a : a.filter(([e, t]) => he(e, t, r));
			if (r && !o && !s.length) return "";
			if (q += 1, q > 5e3) return J = !0, "";
			let c = Array.isArray(t), l = n < 2 ? " open" : "", u = s.map(([e, t]) => ge(e, t, n + 1, r)).join("");
			return \`<details class="tw-tree-node"\${l}><summary><span class="tw-tree-key">\${i(e)}</span><span class="tw-tree-bracket">\${c ? "[ ]" : "{ }"}</span><span class="tw-tree-type">\${c ? \`\${a.length} items\` : \`\${a.length} keys\`}</span></summary><div class="tw-tree-children">\${u}</div></details>\`;
		}
		return r && !String(e).toLowerCase().includes(r) && !String(t).toLowerCase().includes(r) ? "" : (q += 1, q > 5e3 ? (J = !0, "") : me(e, t, n));
	}, _e = () => {
		if (!G) {
			ne.innerHTML = "", k.hidden = !1, A.textContent = "";
			return;
		}
		let e = j.value.trim().toLowerCase();
		q = 0, J = !1;
		let t = ge("$", W, 0, e);
		ne.innerHTML = t || \`<div class="tw-tree-no-match">\${i(r("No keys or values match the filter.", "没有匹配的键或值。"))}</div>\`, k.hidden = !0;
		let n = ee(W);
		A.textContent = J ? r("Tree truncated at 5,000 nodes — use Code view for everything.", "树视图最多显示 5,000 个节点，完整内容请用代码视图。") : r(\`\${n.keys} keys · depth \${n.depth}\`, \`\${n.keys} 个键 · 深度 \${n.depth}\`);
	}, ve = () => {
		_.innerHTML = U ? b(U) : "", y.innerHTML = U ? p(U.split("\\n").length) : "", E.hidden = !!U, E.textContent = r("Formatted JSON appears here", "格式化后的 JSON 会显示在这里"), v.scrollTop = 0, v.scrollLeft = 0, y.style.transform = "translateY(0)";
	}, ye = () => {
		U = "", G = !1, W = void 0, ve(), _e();
	}, Q = () => {
		let e = l.value;
		K = null, re.hidden = !0, fe();
		let t = new TextEncoder().encode(e).length;
		if (!e.trim()) {
			ye(), N.textContent = "", Y("idle", r("Waiting for JSON", "等待输入 JSON")), de(0);
			return;
		}
		if (t > 8388608) {
			ye(), de(0), re.hidden = !1, ie.textContent = r("Input is larger than 8 MB. Trim it or split the document to keep live formatting responsive.", "输入超过 8 MB。请精简或拆分文档，避免页面卡顿。"), ae.hidden = !0, N.textContent = a(t), Y("error", r("Input too large", "输入过大"));
			return;
		}
		try {
			let t = JSON.parse(e);
			W = V.checked ? S(t) : t, G = !0;
			let n = B.value === "tab" ? "	" : Number(B.value);
			H === "minify" && (n = 0), U = JSON.stringify(W, null, n), K = null, ve(), _e();
			let i = ee(W), o = new TextEncoder().encode(U).length, s = U.split("\\n").length;
			N.textContent = r(\`\${i.keys} keys · depth \${i.depth} · \${a(o)} · \${s} lines\`, \`\${i.keys} 个键 · 深度 \${i.depth} · \${a(o)} · \${s} 行\`), Y("ok", H === "minify" ? r("Valid JSON · minified", "JSON 有效 · 已压缩") : r("Valid JSON · formatted", "JSON 有效 · 已格式化"));
		} catch (t) {
			ye(), K = C(t, e), de(K.line), re.hidden = !1, ie.textContent = r(\`Invalid JSON at line \${K.line}, column \${K.column} — \${K.message}\`, \`JSON 无效：第 \${K.line} 行第 \${K.column} 列 — \${K.message}\`), ae.hidden = !1, N.textContent = "", Y("error", r(\`Invalid JSON · line \${K.line}, column \${K.column}\`, \`JSON 无效 · 第 \${K.line} 行第 \${K.column} 列\`));
		}
	}, be = o(Q, 90);
	l.addEventListener("input", () => {
		fe(), be();
	}), l.addEventListener("scroll", X, { passive: !0 }), l.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && (e.key === "Enter" ? (e.preventDefault(), H = "pretty", pe(), Q()) : e.shiftKey && e.key.toLowerCase() === "m" ? (e.preventDefault(), H = "minify", pe(), Q()) : e.key.toLowerCase() === "s" && (e.preventDefault(), U && (c(H === "minify" ? "minified.json" : "formatted.json", U, "application/json"), Y("ok", r("Download started", "已开始下载")))));
	}), v.addEventListener("scroll", ue, { passive: !0 }), t("[data-json-mode]", n).forEach((e) => e.addEventListener("click", () => {
		H = e.dataset.jsonMode, pe(), Q();
	})), t("[data-json-view]", n).forEach((e) => e.addEventListener("click", () => {
		le = e.dataset.jsonView, Z(), le === "tree" && _e();
	})), B.addEventListener("change", Q), V.addEventListener("change", Q), L.addEventListener("click", () => {
		H = "pretty", pe(), Q(), Y(G ? "ok" : "error", G ? r("Formatted", "已格式化") : M.textContent);
	}), ae.addEventListener("click", () => {
		if (!K) return;
		let e = Math.max(0, Math.min(K.position, l.value.length));
		l.focus(), l.setSelectionRange(e, e);
		let t = parseFloat(getComputedStyle(l).lineHeight) || 21;
		l.scrollTop = Math.max(0, (K.line - 4) * t), X();
	}), F.addEventListener("click", async () => {
		U && (await s(U) ? (u(F, r("Copied", "已复制")), Y("ok", r("Result copied", "已复制结果"))) : Y("error", r("Copy failed — select the result and copy manually", "复制失败，请手动选择结果复制")));
	}), I.addEventListener("click", () => {
		U && (c(H === "minify" ? "minified.json" : "formatted.json", U, "application/json"), Y("ok", r("Download started", "已开始下载")));
	}), se.addEventListener("click", () => {
		l.value = x(), H = "pretty", pe(), Q(), Y("ok", r("Sample loaded", "已载入示例"));
	}), ce.addEventListener("click", () => {
		l.value = "", j.value = "", Q(), l.focus();
	}), R.addEventListener("click", () => P.click()), P.addEventListener("change", async () => {
		let e = P.files?.[0];
		if (e) try {
			l.value = await f(e), Q(), Y("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			Y("error", e.message);
		} finally {
			P.value = "";
		}
	}), z.addEventListener("click", async () => {
		try {
			if (navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					l.value = e, Q(), Y("ok", r("Pasted from clipboard", "已从剪贴板粘贴"));
					return;
				}
			}
			l.focus(), Y("idle", r("Press Cmd/Ctrl+V in the editor", "请按 Cmd/Ctrl+V 粘贴"));
		} catch {
			l.focus(), Y("idle", r("Clipboard access blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), e("[data-json-tree]", n).addEventListener("click", async (e) => {
		let t = e.target.closest("[data-tree-copy]");
		if (!t) return;
		let n = await s(t.dataset.treeCopy || "");
		Y(n ? "ok" : "error", n ? r("Value copied", "已复制值") : r("Copy failed", "复制失败"));
	}), j.addEventListener("input", o(_e, 120)), m(n, async (e) => {
		try {
			l.value = await f(e), Q(), Y("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			Y("error", e.message);
		}
	}), pe(), Z(), l.value.trim() || (l.value = x()), Q();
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
function O() {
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
var ne = \`(\${O.toString()})();\`;
function k(e, t) {
	if (!t.length) return i(e);
	let n = "", r = 0;
	return t.forEach((t, a) => {
		let o = Math.max(r, Math.min(t.index, e.length)), s = Math.max(o, Math.min(t.end, e.length));
		n += i(e.slice(r, o)), n += s === o ? \`<mark class="re-hl re-hl-zero re-hl-\${a % 4}"></mark>\` : \`<mark class="re-hl re-hl-\${a % 4}">\${i(e.slice(o, s))}</mark>\`, r = s;
	}), n += i(e.slice(r)), n;
}
function A(n) {
	let a = e("[data-re-pattern]", n), c = e("[data-re-text]", n), l = e("[data-re-highlight]", n), d = l.closest(".tw-re-backdrop"), f = e("[data-re-replacement]", n), p = e("[data-re-alert]", n), m = e("[data-re-alert-text]", n), h = e("[data-re-matches]", n), g = e("[data-re-matches-empty]", n), _ = e("[data-re-summary]", n), v = e("[data-re-replace-output]", n), y = e("[data-re-replace-empty]", n), b = e("[data-re-status]", n), x = e("[data-re-status-text]", n), S = e("[data-re-stats]", n), ee = e("[data-re-count]", n), C = e("[data-re-example]", n), w = e("[data-re-copy-code]", n), te = e("[data-re-copy-matches]", n), T = e("[data-re-copy-replace]", n), E = e("[data-re-clear]", n), O = e("[data-re-sample]", n), A = null, j = "", re = !1, ie = 0, ae = 0, oe = "matches", M = [], N = !1, P = "", F = !1, I = (e, t) => {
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
	}, V = () => {
		let e = P ?? "";
		v.textContent = e, F = e.length > 0, y.hidden = F, y.textContent = r("Replaced text appears here.", "替换后的文本会显示在这里。");
	}, H = (e, t) => {
		p.hidden = !0, M = e.matches, e.namedKeys, N = !!e.truncated, P = e.replaceResult, l.innerHTML = k(c.value, M), B(), V();
		let n = N ? \`\${M.length}+\` : String(M.length);
		ee.textContent = r(\`\${n} \${n === "1" ? "match" : "matches"}\`, \`\${n} 个匹配\`), S.textContent = r(\`\${n} matches · \${t} ms\`, \`\${n} 个匹配 · \${t} ms\`), I("ok", M.length ? r(\`Matched in \${t} ms\`, \`\${t} ms 完成匹配\`) : r("No matches", "没有匹配")), e.replaceError && (p.hidden = !1, m.textContent = e.replaceError);
	}, le = (e) => {
		M = [], N = !1, P = "", l.innerHTML = i(c.value), B(), V(), ee.textContent = r("0 matches", "0 个匹配"), S.textContent = "", p.hidden = !1, m.textContent = e, I("error", r("Invalid regular expression", "正则表达式无效"));
	}, U = () => {
		A &&= (A.terminate(), null), j &&= (URL.revokeObjectURL(j), ""), re = !1;
	}, W = () => A || (j = URL.createObjectURL(new Blob([ne], { type: "text/javascript" })), A = new Worker(j), A.onmessage = (e) => {
		let t = e.data;
		if (!t || t.id !== ie) return;
		window.clearTimeout(ae), re = !1;
		let n = Math.max(1, Math.round(performance.now() - G));
		t.ok ? H(t, n) : le(t.error);
	}, A.onerror = () => {
		window.clearTimeout(ae), re = !1, le(r("Regex engine failed to run.", "正则引擎运行失败。"));
	}, A), G = performance.now(), K = () => {
		let e = L(), t = {
			id: 0,
			pattern: a.value,
			flags: e,
			text: c.value,
			replacement: f.value
		};
		re && U();
		let n = W();
		ie += 1, t.id = ie, G = performance.now(), window.clearTimeout(ae), re = !0, I("idle", r("Testing…", "测试中…")), ae = window.setTimeout(() => {
			ie === t.id && (U(), le(r("Pattern took longer than 1 second and was stopped — possible catastrophic backtracking. Simplify or anchor the pattern.", "模式运行超过 1 秒已被中止，可能存在灾难性回溯。请简化或加锚点。")));
		}, 1e3), n.postMessage(t);
	}, q = o(K, 110), J = (e) => {
		let r = D[e];
		r && (a.value = r.pattern, t("[data-re-flag]", n).forEach((e) => {
			let t = r.flags.includes(e.dataset.reFlag);
			e.setAttribute("aria-pressed", t ? "true" : "false"), e.classList.toggle("is-on", t);
		}), c.value = r.text, f.value = r.replacement, l.innerHTML = i(c.value), K(), R());
	}, Y = (e) => {
		let t = M.find((t) => t.index === e);
		if (!t) return;
		c.focus(), c.setSelectionRange(t.index, t.end);
		let n = parseFloat(getComputedStyle(c).lineHeight) || 22, r = c.value.slice(0, t.index).split("\\n").length;
		c.scrollTop = Math.max(0, (r - 3) * n), R();
	}, X = () => {
		let e = L(), t = \`/\${a.value.replace(/\\//g, "\\\\/").replace(/\\n/g, "\\\\n")}/\${e}\`;
		return e.includes("g") ? \`const re = \${t};\\nconst matches = [...text.matchAll(re)];\\nconst result = text.replace(re, \${JSON.stringify(f.value)});\` : \`const re = \${t};\\nconst match = re.exec(text);\\nconst result = text.replace(re, \${JSON.stringify(f.value)});\`;
	};
	a.addEventListener("input", q), c.addEventListener("input", () => {
		l.innerHTML = i(c.value), q();
	}), c.addEventListener("scroll", R, { passive: !0 }), f.addEventListener("input", q), t("[data-re-flag]", n).forEach((e) => e.addEventListener("click", () => {
		let t = e.getAttribute("aria-pressed") === "true";
		e.setAttribute("aria-pressed", t ? "false" : "true"), e.classList.toggle("is-on", !t), se(), K();
	})), t("[data-re-tab]", n).forEach((e) => e.addEventListener("click", () => {
		oe = e.dataset.reTab, ce();
	})), C.addEventListener("change", () => {
		C.value && J(C.value), C.value = "";
	}), O.addEventListener("click", () => J("date")), E.addEventListener("click", () => {
		a.value = "", c.value = "", f.value = "", l.innerHTML = "", R(), K(), a.focus();
	}), h.addEventListener("click", (e) => {
		let t = e.target.closest("[data-re-goto]");
		t && Y(Number(t.dataset.reGoto));
	}), t("[data-re-insert]", n).forEach((e) => e.addEventListener("click", () => {
		let t = e.dataset.reInsert || "", n = a.selectionStart ?? a.value.length, r = a.selectionEnd ?? a.value.length;
		a.value = a.value.slice(0, n) + t + a.value.slice(r);
		let i = n + t.length;
		a.focus(), a.setSelectionRange(i, i), K();
	})), a.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), K());
	}), w.addEventListener("click", async () => {
		await s(X()) ? (u(w, r("Copied", "已复制")), I("ok", r("JavaScript snippet copied", "已复制 JavaScript 代码"))) : I("error", r("Copy failed", "复制失败"));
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
	}), se(), ce(), f.value = f.value || "$<month>/$<day>/$<year>", l.innerHTML = i(c.value), K();
}
//#endregion
//#region src/ui/tools/jwt.js
var j = {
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
}, re = {
	HS256: "SHA-256",
	HS384: "SHA-384",
	HS512: "SHA-512"
}, ie = {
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
	return e ? e === "none" ? "none" : re[e] ? "hmac" : ie[e] ? "rsa" : ae[e] ? "pss" : oe[e] ? "ecdsa" : "unsupported" : "missing";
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
	let a = e("[data-jwt-input]", n), l = e("[data-jwt-header]", n), f = e("[data-jwt-payload]", n), p = e("[data-jwt-claims]", n), m = e("[data-jwt-claims-empty]", n), g = e("[data-jwt-checks]", n), _ = e("[data-jwt-strip]", n), v = e("[data-jwt-alert]", n), y = e("[data-jwt-alert-text]", n), x = e("[data-jwt-status]", n), S = e("[data-jwt-status-text]", n), ee = e("[data-jwt-stats]", n), C = e("[data-jwt-input-meta]", n), w = e("[data-jwt-alg-badge]", n), te = e("[data-jwt-example]", n), T = e("[data-jwt-clear]", n), E = e("[data-jwt-paste]", n), D = e("[data-jwt-key]", n), O = e("[data-jwt-key-label]", n);
	e("[data-jwt-key-field]", n);
	let ne = e("[data-jwt-enc-wrap]", n), k = e("[data-jwt-secret-encoding]", n), A = e("[data-jwt-verify-note]", n), P = e("[data-jwt-verify]", n), R = e("[data-jwt-verify-badge]", n), B = e("[data-jwt-verify-result]", n), V = e("[data-jwt-copy-header]", n), H = e("[data-jwt-copy-payload]", n), le = e("[data-jwt-copy-decode]", n), U = e("[data-jwt-download]", n), W = "claims", G = null, K = {
		status: "unverified",
		message: ""
	}, q = (e, t) => {
		x.classList.toggle("is-ok", e === "ok"), x.classList.toggle("is-error", e === "error"), S.textContent = t;
	}, J = () => {
		t("[data-jwt-payload-tab]", n).forEach((e) => {
			let t = e.dataset.jwtPayloadTab === W;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), t("[data-jwt-payload-panel]", n).forEach((e) => {
			e.hidden = e.dataset.jwtPayloadPanel !== W;
		});
	}, Y = () => {
		G = null, l.innerHTML = "", f.innerHTML = "", p.innerHTML = "", p.hidden = !0, m.hidden = !1, g.innerHTML = "", w.textContent = "", w.className = "tw-badge", v.hidden = !0, C.textContent = "", ee.textContent = "", K = {
			status: "unverified",
			message: ""
		}, X(), ue();
	}, X = () => {
		if (R.className = "tw-badge", K.status === "valid" ? (R.classList.add("is-ok"), R.textContent = r("Valid signature", "签名有效")) : K.status === "invalid" ? (R.classList.add("is-danger"), R.textContent = r("Invalid signature", "签名无效")) : K.status === "error" ? (R.classList.add("is-warn"), R.textContent = r("Could not verify", "无法验证")) : K.status === "none" ? (R.classList.add("is-warn"), R.textContent = r("Unsigned", "未签名")) : K.status === "unsupported" ? (R.classList.add("is-warn"), R.textContent = r("Unsupported", "不支持")) : (R.classList.add("is-muted"), R.textContent = r("Not verified", "未验证")), K.status === "unverified") {
			B.hidden = !0, B.textContent = "", B.className = "tw-verify-result";
			return;
		}
		B.hidden = !1, B.textContent = K.message, B.className = "tw-verify-result", K.status === "valid" ? B.classList.add("is-ok") : K.status === "invalid" ? B.classList.add("is-danger") : B.classList.add("is-warn");
	}, ue = () => {
		let e = L(G?.alg || "");
		e === "hmac" ? (O.textContent = r("Shared secret", "共享密钥"), D.placeholder = r("Paste the HMAC secret — never leaves this browser", "粘贴 HMAC 密钥，不会离开浏览器"), ne.hidden = !1, P.disabled = !1) : e === "rsa" || e === "pss" || e === "ecdsa" ? (O.textContent = r("Public key", "公钥"), D.placeholder = r("Paste PEM (BEGIN PUBLIC KEY), a JWK, or a JWKS JSON", "粘贴 PEM（BEGIN PUBLIC KEY）、JWK 或 JWKS JSON"), ne.hidden = !0, P.disabled = !1) : (O.textContent = r("Key", "密钥"), D.placeholder = e === "none" ? r("alg: none has no signature to verify", "alg: none 没有签名可验证") : r("Decode a supported JWT first", "请先解码一个受支持的 JWT"), ne.hidden = e !== "hmac", P.disabled = !0), A.textContent = e === "hmac" ? r("HMAC verification checks header.payload against your secret using WebCrypto. The key stays in this tab.", "HMAC 使用 WebCrypto 在本标签页内对 header.payload 做校验，密钥不会上传。") : e === "rsa" || e === "pss" || e === "ecdsa" ? r("Paste a public key or JWKS from your issuer. No remote key URL is fetched automatically.", "粘贴签发方的公钥或 JWKS；不会自动请求远程密钥地址。") : r("Choose a supported algorithm (HS/RS/PS/ES 256–512) to enable local verification.", "选择受支持的算法（HS/RS/PS/ES 256–512）后可本地验证。");
	}, de = () => {
		K = {
			status: "unverified",
			message: ""
		}, X(), Z(), _e();
	}, fe = (e) => [...Object.keys(e)].sort((e, t) => {
		let n = +!N.has(e), r = +!N.has(t);
		return n === r ? 0 : n - r;
	}).map((t) => {
		let n = e[t], a = M[t] ? r(M[t][0], M[t][1]) : "", o = \`<code>\${i(JSON.stringify(n))}</code>\`, s = "", c = "";
		if (N.has(t) && typeof n == "number") {
			let e = I(n);
			e && (o = \`<code>\${i(e)}</code>\`, s = F(n * 1e3), t === "exp" && (n * 1e3 < Date.now() ? c = "is-danger" : n * 1e3 - Date.now() < 864e5 && (c = "is-warn")), t === "nbf" && n * 1e3 > Date.now() && (s = r(\`not valid yet — \${F(n * 1e3)}\`, \`尚未生效 — \${F(n * 1e3)}\`), c = "is-warn"));
		}
		return (Array.isArray(n) || n && typeof n == "object") && (o = \`<code class="tw-claim-object">\${i(JSON.stringify(n, null, 2))}</code>\`), \`<div class="tw-claim \${c}"><div class="tw-claim-key"><code>\${i(t)}</code>\${a ? \`<span>\${i(a)}</span>\` : ""}</div><div class="tw-claim-value">\${o}\${s ? \`<span class="tw-claim-note">\${i(s)}</span>\` : ""}</div></div>\`;
	}).join(""), Z = () => {
		if (!G) {
			g.innerHTML = "";
			return;
		}
		let { header: e, payload: t, alg: n } = G, a = L(n), o = [];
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
		}), a === "hmac" && K.status === "valid" && K.weakSecret && o.push({
			state: "warn",
			label: r("Secret strength", "密钥强度"),
			badge: r("Short secret", "密钥偏短"),
			text: r("The HMAC secret is shorter than the hash output; use at least 32 random bytes in production.", "HMAC 密钥短于哈希输出长度；生产环境建议至少 32 字节随机密钥。")
		});
		let s = K.status === "unverified" ? "info" : K.status === "valid" ? "ok" : K.status === "invalid" ? "danger" : (K.status === "none" || K.status, "warn"), c = K.status === "valid" ? r("Valid", "有效") : K.status === "invalid" ? r("Invalid", "无效") : K.status === "none" ? r("Unsigned", "未签名") : K.status === "unsupported" ? r("Unsupported", "不支持") : K.status === "error" ? r("Error", "出错") : r("Not verified", "未验证");
		o.push({
			state: s,
			label: r("Signature", "签名"),
			badge: c,
			text: K.status === "valid" ? r(\`Verified locally with \${n}.\`, \`已使用 \${n} 在本地验证。\`) : K.status === "invalid" ? r("Signature does not match these exact token bytes and key.", "签名与当前 token 字节及密钥不匹配。") : K.status === "none" ? r("alg: none — no signature exists. Never accept this in production.", "alg: none — 没有签名，生产环境不要接受。") : K.status === "unsupported" ? r(\`\${n || "This algorithm"} cannot be verified in this browser.\`, \`无法在此浏览器验证 \${n || "该算法"}。\`) : K.status === "error" ? K.message : r("Decoding is not verification. Add a key below to verify locally.", "解码不等于验证。请在下方输入密钥进行本地验证。")
		}), g.innerHTML = o.map((e) => \`<div class="tw-check tw-check-\${e.state}"><span class="tw-check-dot"></span><div class="tw-check-body"><div class="tw-check-top"><span class="tw-check-label">\${i(e.label)}</span><span class="tw-badge tw-badge-\${e.state}">\${i(e.badge)}</span></div><p class="tw-check-text">\${i(e.text)}</p></div></div>\`).join("");
	}, pe = () => {
		if (!G) return;
		let { header: e, payload: t, parts: n, alg: i } = G, a = JSON.stringify(e, null, 2), o = JSON.stringify(t, null, 2);
		l.innerHTML = b(a), f.innerHTML = b(o);
		let s = fe(t);
		p.innerHTML = s, p.hidden = !s, m.hidden = !!s, m.textContent = r("No claims in payload.", "payload 中没有声明。"), w.textContent = i || r("No alg", "无 alg"), w.className = \`tw-badge \${L(i) === "none" || L(i) === "unsupported" || L(i) === "missing" ? "is-warn" : "is-ok"}\`, C.textContent = r(\`\${n[0].length} · \${n[1].length} · \${n[2].length} chars\`, \`\${n[0].length} · \${n[1].length} · \${n[2].length} 字符\`), ee.textContent = r(\`\${i || "unknown alg"} · \${G.token.length} chars\`, \`\${i || "未知算法"} · \${G.token.length} 字符\`), Z(), ue(), X();
	}, me = (e) => {
		if (!e || e.length < 3) {
			_.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`;
			return;
		}
		let t = Math.max(1, e[0].length + e[1].length + e[2].length), n = (e, t, n) => \`<span class="tw-token-seg \${n}" style="flex:\${Math.max(1, t.length)}" title="\${i(t.length)} chars"><span>\${i(e)}</span></span>\`;
		_.innerHTML = \`\${n(r("Header", "Header"), e[0], "part-header")}<span class="tw-token-dot">.</span>\${n(r("Payload", "Payload"), e[1], "part-payload")}<span class="tw-token-dot">.</span>\${n(e[2] ? r("Signature", "Signature") : r("Empty signature", "空签名"), e[2], "part-sig")}\`, _.style.setProperty("--token-len", \`\${t}\`);
	}, he = (e) => {
		let t = a.value.trim().replace(/^bearer\\s+/i, "").split(".");
		t.length >= 3 ? me(t) : _.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, G = null, l.innerHTML = "", f.innerHTML = "", p.innerHTML = "", p.hidden = !0, m.hidden = !1, m.textContent = r("Fix the token to see claims.", "修正 token 后查看声明。"), g.innerHTML = "", w.textContent = "", w.className = "tw-badge", v.hidden = !1, y.textContent = e, C.textContent = "", ee.textContent = "", K = {
			status: "unverified",
			message: ""
		}, X(), ue(), q("error", r("Invalid JWT", "JWT 无效"));
	}, ge = () => {
		let e = a.value.trim();
		if (!e) {
			Y(), _.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, q("idle", r("Paste a JWT to inspect it", "粘贴 JWT 开始检查"));
			return;
		}
		let t = e.replace(/^bearer\\s+/i, "").replace(/\\s+/g, ""), n = t.split(".");
		if (n.length === 5) {
			he(r("This is an encrypted JWT (JWE) with 5 parts. This inspector decodes signed JWS tokens (3 parts) only.", "这是 5 段的加密 JWT（JWE）。本工具只解码 3 段的签名 JWS token。"));
			return;
		}
		if (n.length !== 3) {
			he(r(\`Expected 3 dot-separated parts, found \${n.length}.\`, \`需要 3 段以点分隔的内容，实际找到 \${n.length} 段。\`));
			return;
		}
		if (me(n), n[0].length + n[1].length === 0) {
			he(r("Token has empty header and payload.", "token 的 header 和 payload 为空。"));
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
			G = {
				token: t,
				parts: n,
				header: e,
				payload: i,
				alg: typeof e.alg == "string" ? e.alg : ""
			}, K = L(G.alg) === "none" ? {
				status: "none",
				message: r("alg: none has no signature. Treat this token as untrusted.", "alg: none 没有签名，请将此 token 视为不可信。")
			} : {
				status: "unverified",
				message: ""
			}, v.hidden = !0, pe(), q("ok", r("Decoded locally — signature not verified", "已本地解码 — 尚未验证签名")), _e();
		} catch (e) {
			he(e.message || String(e));
		}
	}, _e = () => {
		G && (K.status === "valid" ? q("ok", r("Decoded locally · signature valid", "已本地解码 · 签名有效")) : K.status === "invalid" ? q("error", r("Decoded locally · signature invalid", "已本地解码 · 签名无效")) : K.status === "error" ? q("error", r("Decoded locally · verification failed", "已本地解码 · 验证失败")) : K.status === "none" ? q("idle", r("Decoded locally · unsigned token", "已本地解码 · 未签名 token")) : K.status === "unsupported" ? q("error", r("Decoded locally · unsupported algorithm", "已本地解码 · 不支持的算法")) : q("ok", r("Decoded locally — signature not verified", "已本地解码 — 尚未验证签名")));
	}, ve = async () => {
		if (!G) return;
		let { parts: e, header: t, alg: n, token: i } = G, a = L(n);
		if (a === "none") {
			K = {
				status: "none",
				message: r("alg: none has no signature. Treat this token as untrusted.", "alg: none 没有签名，请将此 token 视为不可信。")
			}, X(), Z(), _e();
			return;
		}
		if (a === "missing" || a === "unsupported") {
			K = {
				status: "unsupported",
				message: r(\`\${n || "This algorithm"} is not supported for local verification. Supported: HS/RS/PS/ES 256–512.\`, \`不支持本地验证 \${n || "该算法"}。支持：HS/RS/PS/ES 256–512。\`)
			}, X(), Z(), _e();
			return;
		}
		if (!window.crypto?.subtle) {
			K = {
				status: "error",
				message: r("WebCrypto is unavailable in this browser context. Use HTTPS or localhost.", "当前浏览器环境不支持 WebCrypto，请使用 HTTPS 或 localhost。")
			}, X(), Z(), _e();
			return;
		}
		if (!e[2]) {
			K = {
				status: "invalid",
				message: r("Signature segment is empty.", "签名段为空。")
			}, X(), Z(), _e();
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
				let e = ce(s, k.value), t = re[n];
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
						hash: ie[n]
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
			K = c ? {
				status: "valid",
				weakSecret: l,
				message: r(\`Valid \${n} signature. Verified locally against the original header.payload bytes.\`, \`\${n} 签名有效。已基于原始 header.payload 字节在本地验证。\`)
			} : {
				status: "invalid",
				message: r("Invalid signature. The key, algorithm, or token bytes do not match.", "签名无效。密钥、算法或 token 字节不匹配。")
			};
		} catch (e) {
			K = {
				status: "error",
				message: r(\`Verification failed: \${e?.message || e}\`, \`验证失败：\${e?.message || e}\`)
			};
		} finally {
			d(P, !1), X(), Z(), _e();
		}
	}, ye = (e, t = !0) => {
		let n = j[e];
		n && (a.value = n.token, D.value = n.key || "", k.value = "utf8", ge(), t && n.key && ve());
	}, Q = () => G ? JSON.stringify({
		header: G.header,
		payload: G.payload
	}, null, 2) : "";
	a.addEventListener("input", () => {
		de(), be();
	});
	let be = o(ge, 110);
	D.addEventListener("input", de), k.addEventListener("change", de), t("[data-jwt-payload-tab]", n).forEach((e) => e.addEventListener("click", () => {
		W = e.dataset.jwtPayloadTab, J();
	})), te.addEventListener("change", () => {
		te.value && ye(te.value, !0), te.value = "";
	}), T.addEventListener("click", () => {
		a.value = "", D.value = "", ge(), a.focus();
	}), E.addEventListener("click", async () => {
		try {
			if (navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					a.value = e, ge();
					return;
				}
			}
			a.focus(), q("idle", r("Press Cmd/Ctrl+V in the token box", "请在输入框按 Cmd/Ctrl+V"));
		} catch {
			a.focus(), q("idle", r("Clipboard blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), P.addEventListener("click", ve), D.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), ve());
	}), a.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), ge());
	}), V.addEventListener("click", async () => {
		if (!G) return;
		let e = await s(JSON.stringify(G.header, null, 2));
		e && u(V, r("Copied", "已复制")), q(e ? "ok" : "error", e ? r("Header copied", "已复制 header") : r("Copy failed", "复制失败"));
	}), H.addEventListener("click", async () => {
		if (!G) return;
		let e = await s(JSON.stringify(G.payload, null, 2));
		e && u(H, r("Copied", "已复制")), q(e ? "ok" : "error", e ? r("Payload copied", "已复制 payload") : r("Copy failed", "复制失败"));
	}), le.addEventListener("click", async () => {
		if (!G) return;
		let e = await s(Q());
		q(e ? "ok" : "error", e ? r("Decoded JSON copied", "已复制解码 JSON") : r("Copy failed", "复制失败"));
	}), U.addEventListener("click", () => {
		G && (c("decoded-jwt.json", Q(), "application/json"), q("ok", r("Download started", "已开始下载")));
	}), J(), _.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, j.hs256 && (a.value = j.hs256.token, D.value = j.hs256.key, ge());
}
//#endregion
//#region src/ui/tools/base64.js
var V = {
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
function H(e) {
	return e.replace(/\\s+/g, "").replace(/(.{76})/g, "$1\\n").replace(/\\n$/, "");
}
function le(e, t = !0) {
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
function U(n) {
	let i = t("[data-b64-mode]", n), d = t("[data-b64-direction]", n), f = e("[data-b64-direction-group]", n), p = e("[data-b64-text-panel]", n), h = e("[data-b64-file-panel]", n), _ = e("[data-b64-input]", n), v = e("[data-b64-output]", n), y = e("[data-b64-input-title]", n), b = e("[data-b64-output-title]", n), x = e("[data-b64-input-meta]", n), S = e("[data-b64-output-meta]", n), ee = e("[data-b64-alert]", n), C = e("[data-b64-alert-text]", n), w = e("[data-b64-status]", n), te = e("[data-b64-status-text]", n), T = e("[data-b64-stats]", n), E = e("[data-b64-urlsafe]", n), D = e("[data-b64-wrap]", n), O = e("[data-b64-swap]", n), ne = e("[data-b64-copy]", n), k = e("[data-b64-download]", n), A = e("[data-b64-paste]", n), j = e("[data-b64-clear]", n), re = e("[data-b64-drop]", n), ie = e("[data-b64-file]", n), ae = e("[data-b64-file-result]", n), oe = e("[data-b64-file-empty]", n), M = e("[data-b64-file-output]", n), N = e("[data-b64-file-name]", n), P = e("[data-b64-file-type]", n), F = e("[data-b64-thumb]", n), I = e("[data-b64-copy-file]", n), L = e("[data-b64-copy-uri]", n), se = e("[data-b64-download-file]", n), ce = e("[data-b64-decode-input]", n), R = e("[data-b64-decode-file]", n), z = e("[data-b64-decode-result]", n), B = "text", U = "encode", W = null, G = (e, t) => {
		w.classList.toggle("is-ok", e === "ok"), w.classList.toggle("is-error", e === "error"), te.textContent = t;
	}, K = (e) => {
		if (!e) {
			ee.hidden = !0, C.textContent = "";
			return;
		}
		ee.hidden = !1, C.textContent = e;
	}, q = () => {
		i.forEach((e) => {
			let t = e.dataset.b64Mode === B;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), d.forEach((e) => {
			let t = e.dataset.b64Direction === U;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		}), f.hidden = B === "file", p.hidden = B !== "text", h.hidden = B !== "file";
		let e = B === "text" && U === "decode";
		E.disabled = e, D.disabled = e, B === "text" && (y.textContent = U === "encode" ? r("Plain text", "原始文本") : r("Base64 input", "Base64 输入"), b.textContent = U === "encode" ? r("Base64 output", "Base64 输出") : r("Decoded text", "解码文本"), _.placeholder = U === "encode" ? r("Type or paste text — Chinese and emoji are supported.", "输入或粘贴文本，支持中文和 emoji。") : r("Paste Base64, Base64URL, or a data: URI with ;base64.", "粘贴 Base64、Base64URL 或带 ;base64 的 data: URI。"), v.placeholder = U === "encode" ? r("Base64 appears here", "Base64 会显示在这里") : r("Decoded text appears here", "解码文本会显示在这里"));
	}, J = () => {
		let e = _.value;
		if (K(""), !e.trim()) {
			v.value = "", x.textContent = "", S.textContent = "", T.textContent = "", G("idle", U === "encode" ? r("Waiting for text", "等待输入文本") : r("Waiting for Base64", "等待输入 Base64"));
			return;
		}
		try {
			if (U === "encode") {
				let t = new TextEncoder().encode(e), n = g(t);
				E.checked && (n = n.replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "")), D.checked && (n = H(n)), v.value = n;
				let i = Array.from(e).length;
				x.textContent = r(\`\${i} chars · \${a(t.length)}\`, \`\${i} 字符 · \${a(t.length)}\`), S.textContent = r(\`\${n.length} chars\`, \`\${n.length} 字符\`), T.textContent = r(\`\${a(t.length)} → \${n.length} Base64 chars\`, \`\${a(t.length)} → \${n.length} 个 Base64 字符\`), G("ok", t.length ? r("Encoded in your browser", "已在浏览器本地编码") : r("Waiting for text", "等待输入文本"));
			} else {
				let t = le(e, !0), n = "";
				if (t.bytes.length) try {
					n = new TextDecoder("utf-8", { fatal: !0 }).decode(t.bytes);
				} catch {
					throw Error(r("Decoded bytes are not valid UTF-8 text. Switch to File mode and use “Decode Base64 to a file” for binary data.", "解码结果不是有效的 UTF-8 文本。二进制数据请切换到「文件」模式，使用「Base64 解码为文件」。"));
				}
				v.value = n, x.textContent = r(\`\${e.replace(/\\s+/g, "").length} Base64 chars\`, \`\${e.replace(/\\s+/g, "").length} 个 Base64 字符\`), S.textContent = r(\`\${Array.from(n).length} chars · \${a(t.bytes.length)}\`, \`\${Array.from(n).length} 字符 · \${a(t.bytes.length)}\`), T.textContent = r(\`\${a(t.bytes.length)} decoded text\`, \`解码出 \${a(t.bytes.length)} 文本\`), G("ok", r("Decoded in your browser", "已在浏览器本地解码"));
			}
		} catch (e) {
			v.value = "", S.textContent = "", T.textContent = "", K(e?.message || String(e)), G("error", U === "encode" ? r("Encoding failed", "编码失败") : r("Invalid Base64", "Base64 无效"));
		}
	}, Y = o(J, 70), X = async (e) => {
		if (K(""), z.textContent = "", e) {
			if (e.size > 20971520) {
				K(r(\`File is too large (\${a(e.size)}). Limit is 20 MB.\`, \`文件过大（\${a(e.size)}），上限 20 MB。\`)), G("error", r("File too large", "文件过大"));
				return;
			}
			try {
				let t = await e.arrayBuffer(), n = new Uint8Array(t), i = g(n), o = i;
				if (E.checked && (o = o.replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "")), D.checked && (o = H(o)), W = {
					file: e,
					bytes: n,
					standard: i,
					encoded: o,
					mime: e.type || "application/octet-stream"
				}, M.value = o, N.textContent = e.name, P.textContent = \`\${e.type || r("unknown type", "未知类型")} · \${a(e.size)} · \${o.length} Base64 chars\`, F.innerHTML = "", (e.type || "").startsWith("image/")) {
					let e = document.createElement("img");
					e.alt = "", e.src = \`data:\${W.mime};base64,\${i}\`, F.appendChild(e);
				} else {
					let t = document.createElement("span");
					t.className = "tw-file-glyph", t.textContent = (e.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase(), F.appendChild(t);
				}
				ae.hidden = !1, oe.hidden = !0, T.textContent = r(\`\${a(e.size)} → \${o.length} Base64 chars\`, \`\${a(e.size)} → \${o.length} 个 Base64 字符\`), G("ok", r(\`\${e.name} encoded in your browser\`, \`已在浏览器本地编码 \${e.name}\`));
			} catch (e) {
				K(e?.message || String(e)), G("error", r("Could not read file", "无法读取文件"));
			}
		}
	};
	i.forEach((e) => e.addEventListener("click", () => {
		B = e.dataset.b64Mode, q(), B === "text" && J();
	})), d.forEach((e) => e.addEventListener("click", () => {
		U = e.dataset.b64Direction, K(""), q(), J();
	})), _.addEventListener("input", Y), E.addEventListener("change", () => {
		B === "text" && J(), W && X(W.file);
	}), D.addEventListener("change", () => {
		B === "text" && J(), W && X(W.file);
	}), O.addEventListener("click", () => {
		B === "text" && (v.value && (_.value = v.value), U = U === "encode" ? "decode" : "encode", K(""), q(), J());
	}), ne.addEventListener("click", async () => {
		if (!v.value) return;
		let e = await s(v.value);
		e && u(ne, r("Copied", "已复制")), G(e ? "ok" : "error", e ? r("Result copied", "已复制结果") : r("Copy failed", "复制失败"));
	}), k.addEventListener("click", () => {
		v.value && (c(U === "encode" ? "encoded.txt" : "decoded.txt", v.value, "text/plain;charset=utf-8"), G("ok", r("Download started", "已开始下载")));
	}), A.addEventListener("click", async () => {
		try {
			if (U === "encode" && navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					_.value = e, J();
					return;
				}
			}
			_.focus(), G("idle", r("Press Cmd/Ctrl+V in the input", "请在输入框按 Cmd/Ctrl+V"));
		} catch {
			_.focus(), G("idle", r("Clipboard blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), j.addEventListener("click", () => {
		B === "text" ? (_.value = "", v.value = "", K(""), J(), _.focus()) : (W = null, M.value = "", ae.hidden = !0, oe.hidden = !1, ce.value = "", z.textContent = "", K(""), T.textContent = "", G("idle", r("Waiting for a file", "等待选择文件")), ie.value = "");
	}), re.addEventListener("click", () => ie.click()), re.addEventListener("keydown", (e) => {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), ie.click());
	}), ie.addEventListener("change", async () => {
		let e = ie.files?.[0];
		e && await X(e), ie.value = "";
	}), m(n, async (e) => {
		e && (B = "file", q(), await X(e));
	}), I.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(W.encoded);
		G(e ? "ok" : "error", e ? r("Base64 copied", "已复制 Base64") : r("Copy failed", "复制失败"));
	}), L.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(\`data:\${W.mime};base64,\${W.standard}\`);
		G(e ? "ok" : "error", e ? r("Data URI copied", "已复制 Data URI") : r("Copy failed", "复制失败"));
	}), se.addEventListener("click", () => {
		W && (c(\`\${W.file.name}.base64.txt\`, W.encoded, "text/plain;charset=utf-8"), G("ok", r("Download started", "已开始下载")));
	}), R.addEventListener("click", () => {
		K(""), z.textContent = "";
		try {
			let e = le(ce.value, !0);
			if (!e.bytes.length) throw Error(r("Paste Base64 or a data URI first.", "请先粘贴 Base64 或 data URI。"));
			let t = (e.mime, e.mime), n = V[t] || "bin";
			l(\`\${e.isDataUri ? "decoded-from-data-uri" : "decoded"}.\${n}\`, new Blob([e.bytes], { type: t })), z.textContent = r(\`Downloaded \${a(e.bytes.length)} as \${n.toUpperCase()}\`, \`已下载 \${a(e.bytes.length)}，格式 \${n.toUpperCase()}\`), T.textContent = r(\`\${a(e.bytes.length)} decoded → file\`, \`\${a(e.bytes.length)} 已解码为文件\`), G("ok", r("File decoded in your browser", "已在浏览器本地解码为文件"));
		} catch (e) {
			K(e?.message || String(e)), G("error", r("Could not decode file", "无法解码文件"));
		}
	}), q(), J();
}
//#endregion
//#region src/ui/tools/diff.js
function W(e, t) {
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
function G(e, t) {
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
	for (let n of W(e.slice(i, a), t.slice(i, o))) n.type === "equal" ? s.push({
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
function K(e) {
	return e.match(/\\s+|[A-Za-z0-9_]+|[^\\sA-Za-z0-9_]/gu) || [];
}
function q(e, t) {
	return t ? e.toLowerCase() : e;
}
function J(e, t, n) {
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
	for (let s = r - 1; s >= 0; --s) for (let r = i - 1; r >= 0; --r) q(e[s], n) === q(t[r], n) ? o[s * a + r] = o[(s + 1) * a + r + 1] + 1 : o[s * a + r] = Math.max(o[(s + 1) * a + r], o[s * a + r + 1]);
	let s = [], c = 0, l = 0;
	for (; c < r && l < i;) q(e[c], n) === q(t[l], n) ? (s.push({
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
function Y(e, t, n) {
	let r = K(e), a = K(t), o = J(r, a, n), s = "", c = "";
	for (let e of o) if (e.type === "equal") {
		let t = i(r[e.a]);
		s += t, c += t;
	} else e.type === "delete" ? s += \`<span class="dw-word-del">\${i(r[e.a])}</span>\` : c += \`<span class="dw-word-ins">\${i(a[e.b])}</span>\`;
	return {
		oldHtml: s,
		newHtml: c
	};
}
function X(e, t, n) {
	let r = e;
	return t && (r = r.replace(/[ \\t]+/g, " ").trim()), n && (r = r.toLowerCase()), r;
}
function ue(e, t, { ignoreWhitespace: n = !1, ignoreCase: r = !1 } = {}) {
	let i = G(e.map((e) => X(e, n, r)), t.map((e) => X(e, n, r))), a = [], o = 0, s = 0, c = 0, l = 0;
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
				let i = e[u[n]], o = t[d[n]], l = Y(i, o, r);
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
function de(e) {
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
function fe() {
	return {
		a: "service: oh-my-share\\nversion: 1.5.0\\nregion: auto\\nfeatures:\\n  - paste-html\\n  - custom-slugs\\n  - gallery\\nlimits:\\n  anonymous_ttl_days: 7\\n  max_upload_mb: 2\\ntimeout_seconds: 30\\nretry: 2",
		b: "service: oh-my-share\\nversion: 1.6.0\\nregion: auto\\nfeatures:\\n  - paste-html\\n  - custom-slugs\\n  - gallery\\n  - tools-workbench\\nlimits:\\n  anonymous_ttl_days: 7\\n  max_upload_mb: 2\\ntimeout_seconds: 45\\nretry: 3\\nrelease_channel: stable"
	};
}
function Z(e) {
	return e ? e.split("\\n").length : 0;
}
function pe(e) {
	let t = "";
	for (let n = 1; n <= e; n += 1) t += \`<span>\${n}</span>\`;
	return t;
}
function me(n) {
	let l = e("[data-dw-a]", n), d = e("[data-dw-b]", n), p = e("[data-dw-a-gutter]", n), h = e("[data-dw-b-gutter]", n), g = e("[data-dw-a-meta]", n), _ = e("[data-dw-b-meta]", n), v = e("[data-dw-result]", n), b = e("[data-dw-empty]", n), x = e("[data-dw-alert]", n), S = e("[data-dw-alert-text]", n), ee = e("[data-dw-status]", n), C = e("[data-dw-status-text]", n), w = e("[data-dw-stats]", n), te = e("[data-dw-ignore-ws]", n), T = e("[data-dw-ignore-case]", n), E = e("[data-dw-copy]", n), D = e("[data-dw-download]", n), O = e("[data-dw-swap]", n), ne = e("[data-dw-sample]", n), k = e("[data-dw-clear]", n), A = e("[data-dw-file-a]", n), j = e("[data-dw-file-b]", n), re = e("[data-dw-upload-a]", n), ie = e("[data-dw-upload-b]", n), ae = e("[data-dw-pane=\\"a\\"]", n), oe = e("[data-dw-pane=\\"b\\"]", n), M = window.matchMedia("(max-width: 700px)").matches ? "unified" : "split", N = [], P = "", F = {
		additions: 0,
		deletions: 0,
		blocks: 0,
		unchanged: 0
	}, I = (e, t) => {
		ee.classList.toggle("is-ok", e === "ok"), ee.classList.toggle("is-error", e === "error"), C.textContent = t;
	}, L = (e, t) => {
		t.style.transform = \`translateY(-\${e.scrollTop}px)\`;
	}, se = () => {
		p.innerHTML = pe(Z(l.value)), h.innerHTML = pe(Z(d.value)), g.textContent = r(\`\${Z(l.value)} lines · \${a(new TextEncoder().encode(l.value).length)}\`, \`\${Z(l.value)} 行 · \${a(new TextEncoder().encode(l.value).length)}\`), _.textContent = r(\`\${Z(d.value)} lines · \${a(new TextEncoder().encode(d.value).length)}\`, \`\${Z(d.value)} 行 · \${a(new TextEncoder().encode(d.value).length)}\`), L(l, p), L(d, h);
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
		if (n > 2097152 || i > 2097152 || Z(e) > 5e3 || Z(t) > 5e3) {
			N = [], P = "", R(), x.hidden = !1, S.textContent = r("Each side is limited to 2 MB and 5,000 lines to keep live comparison responsive.", "为保证实时对比流畅，每侧限制 2 MB 和 5,000 行。"), w.textContent = "", I("error", r("Input too large", "输入过大"));
			return;
		}
		if (!e && !t) {
			N = [], P = "", R(), w.textContent = "", I("idle", r("Waiting for two texts", "等待输入两段文本"));
			return;
		}
		let a = performance.now(), o = ue(e.split("\\n"), t.split("\\n"), {
			ignoreWhitespace: te.checked,
			ignoreCase: T.checked
		});
		N = o.rows, F = o.stats, P = de(N);
		let s = Math.max(1, Math.round(performance.now() - a));
		R(), w.textContent = r(\`+\${F.additions} -\${F.deletions} · \${F.blocks} blocks · \${s} ms\`, \`+\${F.additions} -\${F.deletions} · \${F.blocks} 处差异 · \${s} ms\`), !F.additions && !F.deletions ? I("ok", r("Identical — no differences", "内容完全一致")) : I("ok", r(\`\${F.additions + F.deletions} changed lines found\`, \`发现 \${F.additions + F.deletions} 行差异\`));
	}, B = o(z, 140), V = () => {
		let e = fe();
		l.value = e.a, d.value = e.b, z(), I("ok", r("Sample loaded", "已载入示例"));
	}, H = async (e, t) => {
		try {
			let i = await f(t, 2097152);
			e === "a" ? l.value = i : d.value = i, z(), y(n, "upload"), I("ok", r(\`Loaded \${t.name}\`, \`已载入 \${t.name}\`));
		} catch (e) {
			x.hidden = !1, S.textContent = e?.message || String(e), I("error", r("Could not load file", "无法载入文件"));
		}
	}, le = async () => {
		if (!P) {
			I("idle", r("No differences to copy", "没有差异可复制"));
			return;
		}
		let e = await s(P);
		e && u(E, r("Copied", "已复制")), I(e ? "ok" : "error", e ? r("Unified patch copied", "已复制统一补丁") : r("Copy failed", "复制失败"));
	}, U = () => {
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
		(e.metaKey || e.ctrlKey) && e.key === "Enter" ? (e.preventDefault(), B.flush()) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (e.preventDefault(), U());
	}), t("[data-dw-view]", n).forEach((e) => e.addEventListener("click", () => {
		M = e.dataset.dwView, ce(), R();
	})), te.addEventListener("change", z), T.addEventListener("change", z), E.addEventListener("click", le), D.addEventListener("click", U), O.addEventListener("click", () => {
		let e = l.value;
		l.value = d.value, d.value = e, z();
	}), ne.addEventListener("click", V), k.addEventListener("click", () => {
		l.value = "", d.value = "", z(), l.focus();
	}), re.addEventListener("click", () => A.click()), ie.addEventListener("click", () => j.click()), A.addEventListener("change", async () => {
		let e = A.files?.[0];
		e && await H("a", e), A.value = "";
	}), j.addEventListener("change", async () => {
		let e = j.files?.[0];
		e && await H("b", e), j.value = "";
	}), m(ae, (e) => H("a", e)), m(oe, (e) => H("b", e)), ce(), l.value === "" && d.value === "" ? V() : z();
}
//#endregion
//#region src/ui/tools/cron.js
var he = {
	"@yearly": "0 0 1 1 *",
	"@annually": "0 0 1 1 *",
	"@monthly": "0 0 1 * *",
	"@weekly": "0 0 * * 0",
	"@daily": "0 0 * * *",
	"@midnight": "0 0 * * *",
	"@hourly": "0 * * * *"
}, ge = [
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
		let e = he[n];
		if (!e) return {
			ok: !1,
			error: t ? \`不支持的特殊表达式「\${n}」。\` : \`Unsupported special expression "\${n}".\`,
			field: 0
		};
		let r = e.split(" "), i = {};
		return ge.forEach((e, n) => {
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
	for (let e = 0; e < ge.length; e += 1) {
		let n = xe(r[e], ge[e], t);
		if (n.error) return {
			ok: !1,
			error: n.error,
			field: e
		};
		i[ge[e].key] = n;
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
		r.innerHTML = ge.map((r, a) => {
			let s = e ? o[a] : n.value.trim().split(/\\s+/)[a] || "";
			return \`<button type="button" class="cw-field\${t === a ? " is-error" : ""}" data-cw-field="\${a}" title="\${i(C ? \`点击选中第 \${a + 1} 个字段\` : \`Click to select field \${a + 1}\`)}"><span class="cw-field-label">\${i(C ? r.labelZh : r.labelEn)}</span><code>\${i(s || "—")}</code><span class="cw-field-range">\${r.range}</span></button>\`;
		}).join("");
	}, O = (e) => {
		let t = n.value, r = t.trim().split(/\\s+/);
		if (r.length !== 5 || r[0].startsWith("@")) {
			n.focus();
			return;
		}
		let i = t.length - t.trimStart().length;
		for (let n = 0; n < e; n += 1) for (i = t.indexOf(r[n], i) + r[n].length; i < t.length && /\\s/.test(t[i]);) i += 1;
		let a = i, o = a + (r[e]?.length || 0);
		n.focus(), n.setSelectionRange(a, o);
	}, ne = (e, t) => {
		let n = /* @__PURE__ */ new Date();
		l.innerHTML = e.map((e, r) => {
			let a = Ae(e, t, C);
			return \`<li class="cw-run"><span class="cw-run-idx">\${String(r + 1).padStart(2, "0")}</span><time datetime="\${i(e.toISOString())}">\${i(a.iso)} <span class="cw-weekday">\${i(a.weekday)}</span></time><span class="cw-rel">\${i(ke(e, n, C))}</span></li>\`;
		}).join(""), v.textContent = e.length ? C ? \`接下来 \${e.length} 次\` : \`Next \${e.length} runs\` : "";
	}, k = () => {
		let e = Se(n.value, { zh: C });
		if (f.hidden = !0, c.textContent = "", !e.ok) {
			T = null, D(null, e.field), f.hidden = !1, p.textContent = e.error, a.textContent = C ? "修正表达式后查看含义。" : "Fix the expression to see its meaning.", a.classList.add("is-muted"), c.textContent = "", l.innerHTML = "", d.hidden = !1, d.textContent = C ? "表达式有效后会列出接下来 8 次运行时间。" : "Next 8 run times appear when the expression is valid.", v.textContent = "", g.textContent = "", E("error", C ? "cron 表达式无效" : "Invalid cron expression");
			return;
		}
		T = e, D(e), a.classList.remove("is-muted"), a.textContent = Te(e, { zh: C }), c.textContent = Ee(e) ? C ? "注意：当「日」和「星期」都受限时，标准 cron 使用 OR 规则——满足任一条件就会运行。" : "Note: when both day-of-month and weekday are restricted, standard cron uses OR semantics — either match triggers a run." : "";
		let t = b.value, r = t === "utc" ? "UTC" : w;
		_.textContent = r;
		let i = De(e, 8, t);
		if (ne(i, t), !i.length) {
			d.hidden = !1, d.textContent = C ? "未来 5 年内没有匹配的运行时间。" : "No matching run time in the next 5 years.", g.textContent = "", E("ok", C ? "表达式有效，但未来 5 年没有运行" : "Valid, but no runs within 5 years");
			return;
		}
		d.hidden = !0;
		let o = ke(i[0], /* @__PURE__ */ new Date(), C);
		g.textContent = \`\${e.normalized} · \${r}\`, E("ok", C ? \`下一次：\${o}\` : \`Next run: \${o}\`);
	}, A = o(k, 110);
	n.addEventListener("input", A), r.addEventListener("click", (e) => {
		let t = e.target.closest("[data-cw-field]");
		t && O(Number(t.dataset.cwField));
	}), y.addEventListener("change", () => {
		y.value && (n.value = y.value, y.value = "", k(), n.focus());
	}), b.addEventListener("change", k), t.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" ? (e.preventDefault(), A.flush()) : (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (e.preventDefault(), x.click());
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
		n.value = "", k(), n.focus();
	}), k();
}
//#endregion
//#region src/ui/tools/csv.js
var Me = 5242880, Ne = 2e5, Pe = 100, Fe = 30, Ie = [
	",",
	";",
	"	",
	"|"
], Le = {
	",": "Comma (,)",
	";": "Semicolon (;)",
	"	": "Tab",
	"|": "Pipe (|)"
}, Re = /* @__PURE__ */ new Set([
	"__proto__",
	"prototype",
	"constructor"
]);
function ze(e, t, n, r = {}) {
	return {
		code: e,
		message: t,
		messageZh: n,
		...r
	};
}
function Be(e) {
	let t = String(e || "").slice(0, 65536), n = ",", r = 0;
	for (let e of Ie) {
		let i = !1, a = [0];
		for (let n = 0; n < t.length && a.length <= 25; n += 1) {
			let r = t[n];
			r === "\\"" ? i && t[n + 1] === "\\"" ? n += 1 : i = !i : i || (r === e ? a[a.length - 1] += 1 : (r === "\\n" || r === "\\r") && (r === "\\r" && t[n + 1] === "\\n" && (n += 1), a.push(0)));
		}
		let o = a.filter((e, t) => t !== a.length - 1 || e !== 0);
		if (!o.length || o[0] === 0) continue;
		let s = o.filter((e) => e === o[0]).length / o.length, c = o[0] * s;
		c > r && (r = c, n = e);
	}
	return n;
}
function Ve(e, { delimiter: t = "auto", trim: n = !1, maxRows: r = Ne } = {}) {
	let i = String(e ?? "").replace(/^\\uFEFF/, ""), a = t === "auto" || !Ie.includes(t) ? Be(i) : t;
	if (!i.trim()) return {
		ok: !0,
		rows: [],
		delimiter: a,
		warnings: [],
		warningCount: 0
	};
	let o = [], s = [], c = "", l = !1, u = !1, d = !1, f = 1, p = 1, m = 1, h = 1, g = 0, _ = () => {
		s.push(n ? c.trim() : c), c = "", l = !1;
	}, v = () => o.length > r + 1;
	for (; g < i.length;) {
		let e = i[g];
		if (u) {
			e === "\\"" ? i[g + 1] === "\\"" ? (c += "\\"", g += 2, p += 2) : (u = !1, d = !0, g += 1, p += 1) : e === "\\r" || e === "\\n" ? (e === "\\r" && i[g + 1] === "\\n" ? g += 2 : g += 1, c += "\\n", f += 1, p = 1) : (c += e, g += 1, p += 1);
			continue;
		}
		if (d) {
			if (e === a || e === "\\n" || e === "\\r") d = !1;
			else if (e === " " || e === "	") {
				g += 1, p += 1;
				continue;
			} else return {
				ok: !1,
				delimiter: a,
				error: ze("after-quote", \`Line \${f}, column \${p}: unexpected character "\${e}" after a closing quote.\`, \`第 \${f} 行第 \${p} 列：引号结束后出现意外字符「\${e}」。\`, {
					line: f,
					column: p
				})
			};
		}
		if (e === "\\"" && !l && (c === "" || n && c.trim() === "")) n && (c = ""), u = !0, l = !0, m = f, h = p, g += 1, p += 1;
		else if (e === a) _(), g += 1, p += 1;
		else if (e === "\\r" || e === "\\n") {
			if (e === "\\r" && i[g + 1] === "\\n" ? g += 2 : g += 1, (s.length !== 0 || c !== "" || l) && (_(), o.push(s), s = [], v())) return {
				ok: !1,
				delimiter: a,
				error: ze("too-many-rows", \`Too many rows. The limit is \${r.toLocaleString("en-US")} rows.\`, \`行数过多，上限为 \${r.toLocaleString("en-US")} 行。\`)
			};
			f += 1, p = 1;
		} else c += e, g += 1, p += 1;
	}
	if (u) return {
		ok: !1,
		delimiter: a,
		error: ze("unterminated-quote", \`Unterminated quoted field (started at line \${m}, column \${h}).\`, \`引号未闭合（从第 \${m} 行第 \${h} 列开始）。\`, {
			line: m,
			column: h
		})
	};
	if ((s.length > 0 || c !== "" || l) && (_(), o.push(s), v())) return {
		ok: !1,
		delimiter: a,
		error: ze("too-many-rows", \`Too many rows. The limit is \${r.toLocaleString("en-US")} rows.\`, \`行数过多，上限为 \${r.toLocaleString("en-US")} 行。\`)
	};
	let y = [], b = 0;
	if (o.length) {
		let e = o[0].length;
		for (let t = 1; t < o.length; t += 1) o[t].length !== e && (b += 1, y.length < 20 && y.push({
			row: t + 1,
			expected: e,
			fields: o[t].length
		}));
	}
	return {
		ok: !0,
		rows: o,
		delimiter: a,
		warnings: y,
		warningCount: b
	};
}
function He(e) {
	if (!/^-?(0|[1-9]\\d*)(\\.\\d+)?$/.test(e)) return null;
	let t = Number(e);
	return Number.isFinite(t) ? e.includes(".") ? e.replace(/[-.]/g, "").replace(/^0+/, "").length > 15 || Math.abs(t) > 0x38d7ea4c68000 ? null : t : Number.isSafeInteger(t) ? t : null : null;
}
function Ue(e) {
	if (e.every((e) => /^[+-]?\\d+$/.test(e))) {
		if (e.some((e) => /^[+-]?0\\d/.test(e))) return "leading-zero";
		if (e.some((e) => e.replace(/^[+-]/, "").length > 15)) return "large-number";
	}
	return e.every((e) => /^[+-]?\\d+(\\.\\d+)?$/.test(e)) ? "precision" : "mixed";
}
function We(e, t = !1) {
	if (t) return {
		type: "string",
		reason: "forced"
	};
	let n = e.filter((e) => e !== "");
	return n.length ? n.every((e) => /^(true|false)$/i.test(e)) ? {
		type: "boolean",
		reason: "boolean"
	} : n.every((e) => He(e) !== null) ? {
		type: "number",
		reason: "number"
	} : {
		type: "string",
		reason: n.every((e) => /^[+-]?\\d+(\\.\\d+)?$/.test(e)) ? Ue(n) : "text"
	} : {
		type: "empty",
		reason: "empty"
	};
}
function Ge(e, t) {
	let n = e, r = 2;
	for (; t.has(n);) n = \`\${e}_\${r}\`, r += 1;
	return t.add(n), n;
}
function Ke(e) {
	let t = /* @__PURE__ */ new Set();
	return e.map((e, n) => Ge(String(e ?? "").trim() || \`column_\${n + 1}\`, t));
}
function qe(e, t, n) {
	let r = t.split(".").filter(Boolean);
	if (r.length < 2 || r.some((e) => Re.has(e))) {
		e[t] = n;
		return;
	}
	let i = e;
	for (let e = 0; e < r.length - 1; e += 1) {
		let t = r[e];
		(i[t] === null || typeof i[t] != "object" || Array.isArray(i[t])) && (i[t] = {}), i = i[t];
	}
	i[r[r.length - 1]] = n;
}
function Je(e, t = {}) {
	let { delimiter: n = "auto", header: r = !0, trim: i = !1, inferTypes: a = !0, emptyAsNull: o = !1, nested: s = !1, lineDelimited: c = !1, stringColumns: l = [], maxRows: u = Ne } = t, d = Ve(e, {
		delimiter: n,
		trim: i,
		maxRows: u
	});
	if (!d.ok) return d;
	let f = d.rows;
	if (!f.length) return {
		ok: !0,
		data: [],
		json: c ? "" : "[]",
		headers: [],
		columns: [],
		delimiter: d.delimiter,
		rowCount: 0,
		warnings: [],
		warningCount: 0
	};
	let p = /* @__PURE__ */ new Set(), m = f[0], h = Ke(r ? m : m.map((e, t) => \`column_\${t + 1}\`));
	h.forEach((e) => p.add(e));
	let g = r ? f.slice(1) : f, _ = m.length;
	for (let e of g) for (let t = h.length; t < e.length; t += 1) h.push(Ge(\`column_\${t + 1}\`, p));
	let v = new Set(l), y = h.map((e, t) => {
		let n = g.map((e) => e[t] ?? ""), r = a ? We(n) : {
			type: "string",
			reason: "text"
		}, i = v.has(e);
		return {
			name: e,
			...i ? {
				type: "string",
				reason: "forced"
			} : r,
			autoType: r.type,
			autoReason: r.reason,
			forced: i
		};
	}), b = g.map((e) => {
		let t = {};
		return h.forEach((n, r) => {
			let i = e[r] ?? "", a = y[r], c;
			c = i === "" ? o ? null : "" : a.type === "number" ? He(i) ?? i : a.type === "boolean" ? i.toLowerCase() === "true" : i, s ? qe(t, n, c) : t[n] = c;
		}), t;
	}), x = c ? b.map((e) => JSON.stringify(e)).join("\\n") : JSON.stringify(b, null, 2), S = d.warnings.map((e) => ({
		...e,
		expected: _
	}));
	return {
		ok: !0,
		data: b,
		json: x,
		headers: h,
		columns: y,
		delimiter: d.delimiter,
		rowCount: g.length,
		warnings: S,
		warningCount: d.warningCount
	};
}
function Ye(e, t = ",") {
	let n = String(e ?? "");
	return n.includes(t) || n.includes("\\"") || n.includes("\\n") || n.includes("\\r") ? \`"\${n.replace(/"/g, "\\"\\"")}"\` : n;
}
function Xe(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Ze(e, t, n) {
	if (!Xe(e)) {
		n.set(t, e);
		return;
	}
	let r = Object.keys(e);
	if (!r.length && t) {
		n.set(t, "");
		return;
	}
	for (let i of r) {
		let r = t ? \`\${t}.\${i}\` : i, a = e[i];
		Xe(a) ? Ze(a, r, n) : n.set(r, a);
	}
}
function Qe(e) {
	let t = 0, n = e.length, r = () => ({
		ok: !1,
		position: Math.min(t, n)
	}), i = () => {
		for (; t < n && /\\s/.test(e[t]);) t += 1;
	}, a = () => {
		if (e[t] !== "\\"") return !1;
		for (t += 1; t < n;) {
			let n = e[t];
			if (t += 1, n === "\\"") return !0;
			if (n === "\\\\") {
				let n = e[t];
				if (n === void 0) return !1;
				if (t += 1, n === "u") for (let n = 0; n < 4; n += 1) {
					if (!/[0-9a-fA-F]/.test(e[t] ?? "")) return !1;
					t += 1;
				}
				else if (!"\\"\\\\/bfnrt".includes(n)) return !1;
			} else if (n < " ") return !1;
		}
		return !1;
	}, o = () => {
		let n = e.slice(t).match(/^-?(0|[1-9]\\d*)(\\.\\d+)?([eE][+-]?\\d+)?/);
		return n ? (t += n[0].length, !0) : !1;
	}, s = () => {
		i();
		let n = e[t];
		if (n === "\\"") return a();
		if (n === "{") {
			if (t += 1, i(), e[t] === "}") return t += 1, !0;
			for (;;) {
				if (e[t] !== "\\"" || !a() || (i(), e[t] !== ":") || (t += 1, !s())) return !1;
				if (i(), e[t] === "}") return t += 1, !0;
				if (e[t] !== ",") return !1;
				t += 1, i();
			}
		}
		if (n === "[") {
			if (t += 1, i(), e[t] === "]") return t += 1, !0;
			for (;;) {
				if (!s()) return !1;
				if (i(), e[t] === "]") return t += 1, !0;
				if (e[t] !== ",") return !1;
				t += 1;
			}
		}
		for (let n of [
			"true",
			"false",
			"null"
		]) if (e.startsWith(n, t)) return t += n.length, !0;
		return n === "-" || n >= "0" && n <= "9" ? o() : !1;
	};
	return s() ? (i(), t === n ? { ok: !0 } : r()) : r();
}
function $e(e, t) {
	let n = String(e?.message || e), r = Qe(t), i = r.ok ? null : r.position;
	if (i === null) {
		let e = n.match(/position (\\d+)/i);
		e ? i = Number(e[1]) : /end of (json )?input/i.test(n) && (i = t.length);
	}
	let a = 1, o = 1;
	if (i !== null) {
		let e = t.slice(0, i).split("\\n");
		a = e.length, o = e[e.length - 1].length + 1;
	} else {
		let e = n.match(/line (\\d+) column (\\d+)/i);
		e && (a = Number(e[1]), o = Number(e[2]));
	}
	let s = (/is not valid JSON/i.test(n) ? n.split(/,\\s*"/)[0] : n.replace(/ in JSON at position \\d+.*$/i, "")).trim();
	return ze("invalid-json", \`Invalid JSON at line \${a}, column \${o}: \${s}\`, \`JSON 语法错误（第 \${a} 行，第 \${o} 列）：\${s}\`, {
		line: a,
		column: o
	});
}
function et(e) {
	let t = String(e ?? "").replace(/^\\uFEFF/, "").trim();
	if (!t) return {
		ok: !0,
		rows: []
	};
	let n;
	try {
		n = JSON.parse(t);
	} catch (e) {
		let n = t.split(/\\r?\\n/).filter((e) => e.trim());
		if (n.length > 1) {
			let e = [], t = !0;
			for (let r of n) try {
				let n = JSON.parse(r);
				if (!Xe(n)) {
					t = !1;
					break;
				}
				e.push(n);
			} catch {
				t = !1;
				break;
			}
			if (t) return {
				ok: !0,
				rows: e
			};
		}
		return {
			ok: !1,
			error: $e(e, t)
		};
	}
	if (Array.isArray(n)) {
		for (let e = 0; e < n.length; e += 1) if (!Xe(n[e])) return {
			ok: !1,
			error: ze("invalid-shape", \`Item \${e + 1} is not an object. Every array item must be an object.\`, \`第 \${e + 1} 项不是对象；数组中的每一项都必须是对象。\`)
		};
		return {
			ok: !0,
			rows: n
		};
	}
	return Xe(n) ? {
		ok: !0,
		rows: [n]
	} : {
		ok: !1,
		error: ze("invalid-shape", "JSON must be an object or an array of objects.", "JSON 必须是对象，或由对象组成的数组。")
	};
}
function tt(e, { delimiter: t = ",", nested: n = !0, maxRows: r = Ne } = {}) {
	let i = Ie.includes(t) ? t : ",", a = et(e);
	if (!a.ok) return a;
	let o = a.rows;
	if (o.length > r) return {
		ok: !1,
		error: ze("too-many-rows", \`Too many rows. The limit is \${r.toLocaleString("en-US")} rows.\`, \`行数过多，上限为 \${r.toLocaleString("en-US")} 行。\`)
	};
	if (!o.length) return {
		ok: !0,
		csv: "",
		columns: [],
		rowCount: 0,
		delimiter: i
	};
	let s = [], c = [], l = /* @__PURE__ */ new Set();
	for (let e of o) {
		let t = /* @__PURE__ */ new Map();
		if (n) Ze(e, "", t);
		else for (let [n, r] of Object.entries(e)) t.set(n, r);
		s.push(t);
		for (let e of t.keys()) l.has(e) || (l.add(e), c.push(e));
	}
	if (!c.length) return {
		ok: !0,
		csv: "",
		columns: [],
		rowCount: o.length,
		delimiter: i
	};
	let u = (e) => e == null ? "" : typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" ? String(e) : JSON.stringify(e), d = [c.map((e) => Ye(e, i)).join(i)];
	for (let e of s) d.push(c.map((t) => Ye(u(e.get(t)), i)).join(i));
	return {
		ok: !0,
		csv: \`\${d.join("\\r\\n")}\\r\\n\`,
		columns: c,
		rowCount: o.length,
		delimiter: i
	};
}
function nt(e, t) {
	return (t ? {
		number: "数字",
		boolean: "布尔",
		string: "文本",
		empty: "空列"
	} : {
		number: "number",
		boolean: "boolean",
		string: "string",
		empty: "empty"
	})[e.type] || "string";
}
function rt(e, t) {
	return e.reason === "forced" ? t ? "已强制为文本（点击切回自动）" : "Forced to text (click to return to auto)" : e.reason === "leading-zero" ? t ? "保留为文本：存在前导零（如邮编或编号）" : "Kept as text: leading zeros (ZIP codes / IDs)" : e.reason === "large-number" ? t ? "保留为文本：整数可能超出安全精度" : "Kept as text: integer may exceed safe precision" : e.reason === "precision" ? t ? "保留为文本：小数位数过多" : "Kept as text: too many decimal digits" : e.reason === "mixed" ? t ? "文本：该列同时包含数字和非数字内容" : "Text: column mixes numeric and non-numeric values" : e.reason === "empty" ? t ? "该列为空；空单元格可输出为空字符串或 null" : "Empty column; empty cells stay \\"\\" or null" : e.reason === "text" ? t ? "保留为文本（未强制转换）" : "Kept as text (auto)" : t ? "点击强制为文本" : "Click to force this column to text";
}
function it() {
	return "id,zip,plan,seats,active,version,note,joined\\n1001,02134,Team,12,true,1.5.0,\\"Workspace \\"\\"North\\"\\", floor 2\\",2026-01-15\\n1002,10001,Free,1,false,2.0.0,\\"Line one\\nLine two\\",2026-02-02\\n1003,94107,Team,25,true,2.1.0,,2026-03-11";
}
function at() {
	return "[\\n  {\\n    \\"id\\": 1001,\\n    \\"customer\\": { \\"name\\": \\"Ada\\", \\"plan\\": \\"Team\\" },\\n    \\"tags\\": [\\"vip\\", \\"beta\\"],\\n    \\"active\\": true\\n  },\\n  {\\n    \\"id\\": 1002,\\n    \\"customer\\": { \\"name\\": \\"Lin\\", \\"plan\\": \\"Free\\" },\\n    \\"tags\\": [],\\n    \\"active\\": false,\\n    \\"note\\": \\"line, with comma\\"\\n  }\\n]";
}
function ot(l) {
	let d = e("[data-cv-input]", l), p = e("[data-cv-alert]", l), h = e("[data-cv-alert-text]", l), g = e("[data-cv-warnings]", l), _ = e("[data-cv-input-title]", l), v = e("[data-cv-input-meta]", l), b = e("[data-cv-output]", l), x = e("[data-cv-empty]", l), S = e("[data-cv-code-view]", l), ee = e("[data-cv-preview-view]", l), C = e("[data-cv-cols]", l), w = e("[data-cv-table-wrap]", l), te = e("[data-cv-table]", l), T = e("[data-cv-table-empty]", l), E = e("[data-cv-status]", l), D = e("[data-cv-status-text]", l), O = e("[data-cv-stats]", l), ne = e("[data-cv-file]", l), k = e("[data-cv-upload]", l), A = e("[data-cv-sample]", l), j = e("[data-cv-clear]", l), re = e("[data-cv-paste]", l), ie = e("[data-cv-run]", l), ae = e("[data-cv-copy]", l), oe = e("[data-cv-download]", l), M = e("[data-cv-delimiter]", l), N = e("[data-cv-header]", l), P = e("[data-cv-trim]", l), F = e("[data-cv-infer]", l), I = e("[data-cv-empty-null]", l), L = e("[data-cv-nested]", l), se = e("[data-cv-json-nested]", l), ce = e("[data-cv-csv-opts]", l), R = e("[data-cv-json-opts]", l), z = "csv2json", B = "code", V = "", H = it(), le = /* @__PURE__ */ new Set(), U = [], W = [], G = [], K = () => n(), q = (e, t) => {
		E.classList.toggle("is-ok", e === "ok"), E.classList.toggle("is-error", e === "error"), D.textContent = t;
	}, J = (e) => {
		p.hidden = !e, h.textContent = e || "";
	}, Y = () => M.value, X = (e) => new TextEncoder().encode(e).length, ue = (e) => {
		B = e, t("[data-cv-view]", l).forEach((e) => {
			let t = e.dataset.cvView === B;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), S.hidden = B !== "code", ee.hidden = B !== "preview";
	}, de = (e, n = !0) => {
		z = e, t("[data-cv-dir]", l).forEach((e) => {
			let t = e.dataset.cvDir === z;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		});
		let i = z === "csv2json";
		if (ce.hidden = !i, R.hidden = i, _.textContent = i ? r("CSV input", "CSV 输入") : r("JSON input", "JSON 输入"), d.placeholder = i ? r("Paste CSV or TSV here…", "在这里粘贴 CSV 或 TSV…") : r("Paste a JSON array, object or JSON Lines…", "粘贴 JSON 数组、对象或 JSON Lines…"), v.textContent = "", le = /* @__PURE__ */ new Set(), n) {
			let e = i ? it() : at();
			(!d.value || d.value === H) && (d.value = e), H = e;
		}
		ue("code"), me();
	}, fe = () => {
		if (!U.length || !W.length) {
			te.innerHTML = "", T.hidden = !1, w.hidden = !1;
			return;
		}
		T.hidden = !0;
		let e = U.slice(0, Fe), t = W.slice(0, Pe), n = e.map((e, t) => {
			let n = z === "csv2json" ? G[t] : null, r = n ? \`<small>\${i(nt(n, K()))}\${n.forced ? " · forced" : ""}</small>\` : "";
			return \`<th scope="col">\${i(e)}\${r}</th>\`;
		}).join(""), a = t.map((t) => \`<tr>\${e.map((e, n) => {
			let r = t[n], a = z === "csv2json" ? G[n] : null;
			if (r == null) return "<td><span class=\\"cv-null\\">null</span></td>";
			let o = String(r);
			return r === "" ? "<td><span class=\\"cv-null\\">—</span></td>" : \`<td><span class="\${a && a.type === "number" && typeof r == "number" ? "cv-num" : a && a.type === "boolean" ? "cv-bool" : ""}">\${i(o)}</span></td>\`;
		}).join("")}</tr>\`).join("");
		te.innerHTML = \`<thead><tr>\${n}</tr></thead><tbody>\${a}</tbody>\`;
		let o = [];
		W.length > Pe && o.push(r(\`first \${Pe} of \${W.length} rows\`, \`前 \${Pe} / \${W.length} 行\`)), U.length > Fe && o.push(r(\`\${Fe} of \${U.length} columns\`, \`前 \${Fe} / \${U.length} 列\`)), T.hidden = !0, w.title = o.join(" · ");
	}, Z = () => {
		if (!G.length) {
			C.innerHTML = "";
			return;
		}
		z === "csv2json" ? C.innerHTML = G.map((e, t) => {
			let n = rt(e, K()), r = !F.checked || e.forced || e.autoType !== "string", a = \`<span>\${i(e.name)}</span><b>\${i(nt(e, K()))}\${e.forced ? " · forced" : ""}</b>\`;
			return r ? \`<button type="button" class="cv-col-chip\${e.forced ? " is-forced" : ""}" data-cv-col-index="\${t}" title="\${i(n)}" aria-pressed="\${e.forced ? "true" : "false"}">\${a}</button>\` : \`<span class="cv-col-chip is-static" title="\${i(n)}">\${a}</span>\`;
		}).join("") : C.innerHTML = G.map((e) => \`<span class="cv-col-chip is-static"><span>\${i(e)}</span></span>\`).join("");
	}, pe = (e) => {
		if (!e.ok) {
			J(K() && e.error?.messageZh || e.error?.message), g.hidden = !0, V = "", b.textContent = "", x.hidden = !1, U = [], W = [], G = [], Z(), fe(), O.textContent = "", q("error", r("Could not convert input", "无法转换输入"));
			return;
		}
		if (J(""), e.warningCount) {
			let t = e.warnings.slice(0, 3).map((e) => r(\`Row \${e.row}: expected \${e.expected} fields, found \${e.fields}\`, \`第 \${e.row} 行：期望 \${e.expected} 列，实际 \${e.fields} 列\`)).join(" · ");
			g.hidden = !1, g.textContent = \`\${t}\${e.warningCount > 3 ? r(\` · +\${e.warningCount - 3} more\`, \` · 还有 \${e.warningCount - 3} 条\`) : ""}\`;
		} else g.hidden = !0;
		if (z === "csv2json") V = e.json, G = e.columns, U = e.headers, W = e.data.map((t) => e.headers.map((e) => t[e])), O.textContent = r(\`\${e.rowCount} rows · \${e.headers.length} columns · delimiter \${Le[e.delimiter] || e.delimiter}\`, \`\${e.rowCount} 行 · \${e.headers.length} 列 · 分隔符 \${Le[e.delimiter] || e.delimiter}\`);
		else {
			V = e.csv, G = e.columns;
			let t = Ve(e.csv, { delimiter: e.delimiter });
			U = e.columns, W = t.ok ? t.rows.slice(1) : [], O.textContent = r(\`\${e.rowCount} rows · \${e.columns.length} columns · delimiter \${Le[e.delimiter] || e.delimiter}\`, \`\${e.rowCount} 行 · \${e.columns.length} 列 · 分隔符 \${Le[e.delimiter] || e.delimiter}\`);
		}
		b.textContent = V, x.hidden = !!V, Z(), fe(), B === "code" && q("ok", e.warningCount ? r("Converted with row warnings", "已转换，但有行警告") : r("Converted locally", "已在本地完成转换"));
	}, me = () => {
		let e = d.value, t = X(e);
		if (v.textContent = r(\`\${e ? e.split(/\\r?\\n/).length : 0} lines · \${a(t)}\`, \`\${e ? e.split(/\\r?\\n/).length : 0} 行 · \${a(t)}\`), t > Me) {
			pe({
				ok: !1,
				error: ze("too-large", \`Input is \${a(t)}. The limit is \${a(Me)}.\`, \`输入为 \${a(t)}，上限为 \${a(Me)}。\`)
			});
			return;
		}
		if (!e.trim()) {
			V = "", b.textContent = "", x.hidden = !1, U = [], W = [], G = [], Z(), fe(), J(""), g.hidden = !0, O.textContent = r("0 rows", "0 行"), q("idle", r("Paste CSV or JSON to start", "粘贴 CSV 或 JSON 开始转换"));
			return;
		}
		if (z === "csv2json") {
			let t = Je(e, {
				delimiter: Y(),
				header: N.checked,
				trim: P.checked,
				inferTypes: F.checked,
				emptyAsNull: I.checked,
				nested: L.checked,
				stringColumns: [...le]
			});
			pe(t);
		} else {
			let t = tt(e, {
				delimiter: Y(),
				nested: se.checked
			});
			pe(t);
		}
	}, he = o(me, 160), ge = () => {
		d.value = z === "csv2json" ? it() : at(), H = d.value, le = /* @__PURE__ */ new Set(), me(), q("ok", r("Sample loaded", "已载入示例"));
	}, _e = async (e) => {
		try {
			let t = await f(e, Me);
			d.value = t, me(), y(l, "upload"), q("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			pe({
				ok: !1,
				error: ze("read-error", e?.message || String(e), e?.message || String(e))
			});
		}
	}, ve = async () => {
		if (!V) {
			q("error", r("Nothing to copy yet", "还没有可复制的结果"));
			return;
		}
		let e = await s(V);
		e && u(ae, r("Copied", "已复制")), q(e ? "ok" : "error", e ? r("Output copied", "已复制结果") : r("Copy failed", "复制失败"));
	}, ye = () => {
		if (!V) {
			q("error", r("Nothing to download yet", "还没有可下载的结果"));
			return;
		}
		if (z === "csv2json") {
			let t = e("[data-cv-format=\\"jsonl\\"]", l)?.classList.contains("is-active");
			c(t ? "data.jsonl" : "data.json", V, t ? "application/x-ndjson;charset=utf-8" : "application/json;charset=utf-8");
		} else c("data.csv", V, "text/csv;charset=utf-8");
		q("ok", r("Download started", "已开始下载"));
	};
	t("[data-cv-dir]", l).forEach((e) => e.addEventListener("click", () => de(e.dataset.cvDir))), t("[data-cv-view]", l).forEach((e) => e.addEventListener("click", () => ue(e.dataset.cvView))), t("[data-cv-format]", l).forEach((e) => e.addEventListener("click", () => {
		t("[data-cv-format]", l).forEach((t) => {
			let n = t === e;
			t.classList.toggle("is-active", n), t.setAttribute("aria-pressed", n ? "true" : "false");
		}), me();
	})), C.addEventListener("click", (e) => {
		let t = e.target.closest("[data-cv-col-index]");
		if (!t || z !== "csv2json") return;
		let n = G[Number(t.dataset.cvColIndex)];
		n && (le.has(n.name) ? le.delete(n.name) : le.add(n.name), me());
	}), d.addEventListener("input", he), d.addEventListener("scroll", () => {}), d.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), he.flush());
	}), l.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (e.preventDefault(), ye());
	}), M.addEventListener("change", me), N.addEventListener("change", me), P.addEventListener("change", me), F.addEventListener("change", me), I.addEventListener("change", me), L.addEventListener("change", me), se.addEventListener("change", me), ie.addEventListener("click", () => he.flush()), ae.addEventListener("click", ve), oe.addEventListener("click", ye), re.addEventListener("click", async () => {
		try {
			if (!navigator.clipboard?.readText) throw Error(r("Clipboard access is unavailable.", "无法访问剪贴板。"));
			let e = await navigator.clipboard.readText();
			d.value = e, me(), d.focus();
		} catch (e) {
			q("error", e?.message || r("Could not paste", "粘贴失败")), d.focus();
		}
	}), A.addEventListener("click", ge), j.addEventListener("click", () => {
		d.value = "", le = /* @__PURE__ */ new Set(), me(), d.focus();
	}), k.addEventListener("click", () => ne.click()), ne.addEventListener("change", async () => {
		let e = ne.files?.[0];
		e && await _e(e), ne.value = "";
	}), m(l, _e), d.value = it(), H = d.value, de("csv2json", !1);
}
//#endregion
//#region src/ui/tools/subnet.js
function st(e, t, n) {
	return {
		ok: !1,
		code: e,
		error: t,
		errorZh: n
	};
}
function ct(e) {
	let t = e.split(".");
	if (t.length !== 4) return null;
	let n = 0n;
	for (let e of t) {
		if (!/^(0|[1-9]\\d{0,2})$/.test(e)) return null;
		let t = Number(e);
		if (t > 255) return null;
		n = n << 8n | BigInt(t);
	}
	return n;
}
function lt(e) {
	let t = e.toLowerCase();
	if (t.includes("%")) return null;
	if (t.includes(".")) {
		let e = t.lastIndexOf(":");
		if (e < 0) return null;
		let n = ct(t.slice(e + 1));
		if (n === null) return null;
		let r = Number(n >> 16n & 65535n).toString(16), i = Number(n & 65535n).toString(16);
		t = \`\${t.slice(0, e + 1)}\${r}:\${i}\`;
	}
	let n = t.split("::");
	if (n.length > 2) return null;
	let r = (e) => e ? e.split(":").map((e) => /^[0-9a-f]{1,4}$/.test(e) ? parseInt(e, 16) : null) : [], i = r(n[0]), a = r(n[1] ?? "");
	if (i.includes(null) || a.includes(null)) return null;
	let o;
	if (n.length === 2) {
		if (i.length + a.length >= 8) return null;
		o = [
			...i,
			...Array(8 - i.length - a.length).fill(0),
			...a
		];
	} else {
		if (i.length !== 8) return null;
		o = i;
	}
	let s = 0n;
	for (let e of o) s = s << 16n | BigInt(e);
	return s;
}
function ut(e) {
	let t = String(e ?? "").trim();
	if (!t || /[\\s/]/.test(t)) return null;
	if (t.includes(":")) {
		let e = lt(t);
		return e === null ? null : {
			version: 6,
			value: e
		};
	}
	let n = ct(t);
	return n === null ? null : {
		version: 4,
		value: n
	};
}
function dt(e) {
	return [
		24n,
		16n,
		8n,
		0n
	].map((t) => Number(e >> t & 255n)).join(".");
}
function ft(e) {
	let t = [];
	for (let n = 7; n >= 0; --n) t.push(Number(e >> BigInt(n * 16) & 65535n).toString(16));
	let n = -1, r = 0;
	for (let e = 0; e < 8;) {
		if (t[e] !== "0") {
			e += 1;
			continue;
		}
		let i = e;
		for (; i < 8 && t[i] === "0";) i += 1;
		i - e > r && (n = e, r = i - e), e = i;
	}
	return r < 2 ? t.join(":") : \`\${t.slice(0, n).join(":")}::\${t.slice(n + r).join(":")}\`;
}
function pt(e, t) {
	return e === 4 ? dt(t) : ft(t);
}
function mt(e, t) {
	if (e === 4) return dt(t);
	let n = [];
	for (let e = 7; e >= 0; --e) n.push(Number(t >> BigInt(e * 16) & 65535n).toString(16).padStart(4, "0"));
	return n.join(":");
}
function ht(e) {
	return String(e).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");
}
function gt(e, t, n) {
	let r = e === 4 ? 32 : 128, i = (1n << BigInt(r)) - 1n, a = n === 0 ? i : (1n << BigInt(r - n)) - 1n, o = i ^ a, s = t & o, c = s | a, l = 1n << BigInt(r - n), u, d, f;
	e === 4 ? n === 32 ? (u = s, d = c, f = 1n) : n === 31 ? (u = s, d = c, f = 2n) : (u = s + 1n, d = c - 1n, f = l - 2n) : (u = s, d = c, f = l);
	let p = pt(e, s), m = s ? Array.from({ length: r }, (e, t) => (s >> BigInt(r - 1 - t) & 1n).toString()).join("") : "0".repeat(r), h = e === 4 ? \`0x\${s.toString(16).padStart(8, "0")}\` : s.toString(16).padStart(32, "0").replace(/(.{4})(?=.)/g, "$1 ");
	return {
		ok: !0,
		version: e,
		bits: r,
		prefix: n,
		hostBits: r - n,
		addressValue: t,
		networkValue: s,
		lastValue: c,
		maskValue: o,
		hostMaskValue: a,
		address: pt(e, t),
		cidr: \`\${p}/\${n}\`,
		network: p,
		last: pt(e, c),
		broadcast: e === 4 ? pt(e, c) : null,
		netmask: pt(e, o),
		wildcard: pt(e, a),
		firstHost: pt(e, u),
		lastHost: pt(e, d),
		totalAddresses: l,
		usableHosts: f,
		expanded: e === 4 ? dt(t) : mt(6, t),
		binary: m,
		hex: h
	};
}
function _t(e) {
	let t = String(e ?? "").trim();
	if (!t) return st("empty", "Enter a CIDR block such as 192.168.1.0/24.", "请输入 CIDR 网段，例如 192.168.1.0/24。");
	if (t.length > 200) return st("too-long", "Input is too long to be a valid CIDR block.", "输入过长，不是有效的 CIDR 网段。");
	let n = t.split("/");
	if (n.length > 2) return st("format", "Use one \\"/\\" between the address and prefix length.", "地址和前缀长度之间只能有一个「/」。");
	let r = n[0].trim();
	if (!r) return st("empty-address", "Enter an IPv4 or IPv6 address before the prefix.", "请在「/」前输入 IPv4 或 IPv6 地址。");
	let i = r.includes(":") ? 6 : 4, a = i === 4 ? 32 : 128;
	if (r.includes("%")) return st("zone", "Zone IDs (%eth0) are not supported. Remove the zone suffix.", "不支持区域 ID（%eth0），请去掉 % 后缀。");
	if (i === 4 && r.split(".").some((e) => e.length > 1 && e.startsWith("0"))) return st("leading-zero", "IPv4 octets with leading zeros are ambiguous. Use 192.168.1.1, not 192.168.01.1.", "IPv4 每段不能有前导零，请写 192.168.1.1 而不是 192.168.01.1。");
	let o = i === 4 ? ct(r) : lt(r);
	if (o === null) return st("invalid-address", "Enter a valid IPv4 or IPv6 address.", "请输入有效的 IPv4 或 IPv6 地址。");
	let s = a;
	if (n.length === 2) {
		let e = n[1].trim();
		if (!/^\\d+$/.test(e)) return st("invalid-prefix", \`/ Prefix length must be an integer from 0 to \${a}.\`, \`/ 前缀长度必须是 0–\${a} 的整数。\`);
		if (s = Number(e), s < 0 || s > a) return st("prefix-range", \`Prefix must be 0–\${a} for IPv\${i}.\`, \`IPv\${i} 的前缀长度必须在 0–\${a} 之间。\`);
	}
	return gt(i, o, s);
}
function vt(e, t) {
	let n = typeof t == "string" ? _t(t) : t;
	if (!n?.ok) return {
		ok: !1,
		error: n?.error || "Enter a valid CIDR block first.",
		errorZh: n?.errorZh || "请先输入有效的 CIDR 网段。"
	};
	let r = String(e ?? "").trim();
	if (!r) return {
		ok: !1,
		error: "Enter an IP address to check.",
		errorZh: "请输入要检查的 IP 地址。"
	};
	if (r.includes("/")) return {
		ok: !1,
		error: "Enter a single IP address without a prefix.",
		errorZh: "请输入单个 IP 地址，不要带前缀长度。"
	};
	let i = ut(r);
	return i ? i.version === n.version ? {
		ok: !0,
		inside: (i.value & n.maskValue) === n.networkValue,
		versionMismatch: !1,
		version: i.version,
		address: pt(i.version, i.value),
		cidr: n.cidr
	} : {
		ok: !0,
		inside: !1,
		versionMismatch: !0,
		version: i.version,
		cidr: n.cidr,
		message: "IPv4 and IPv6 addresses cannot be compared directly.",
		messageZh: "IPv4 与 IPv6 地址不能直接比较。"
	} : {
		ok: !1,
		error: "Enter a valid IPv4 or IPv6 address.",
		errorZh: "请输入有效的 IPv4 或 IPv6 地址。"
	};
}
function yt(e, t, n = 16) {
	let r = typeof e == "string" ? _t(e) : e;
	if (!r?.ok) return {
		ok: !1,
		error: r?.error || "Enter a valid CIDR block first.",
		errorZh: r?.errorZh || "请先输入有效的 CIDR 网段。"
	};
	let i = Number(t);
	if (!Number.isInteger(i)) return st("invalid-split-prefix", "New prefix must be an integer.", "新前缀长度必须是整数。");
	if (i < r.prefix) return st("split-too-small", \`New prefix must be at least /\${r.prefix}.\`, \`新前缀不能小于 /\${r.prefix}。\`);
	if (i > r.bits) return st("split-too-large", \`New prefix must be at most /\${r.bits}.\`, \`新前缀不能大于 /\${r.bits}。\`);
	let a = 1n << BigInt(i - r.prefix), o = 1n << BigInt(r.bits - i), s = Math.max(1, Math.min(Number(n) || 16, 64)), c = [];
	for (let e = 0n; e < a && c.length < s; e += 1n) c.push(gt(r.version, r.networkValue + e * o, i));
	return {
		ok: !0,
		subnets: c,
		total: a,
		totalFormatted: ht(a),
		newPrefix: i,
		truncated: a > BigInt(c.length)
	};
}
function bt(e) {
	return e?.ok ? {
		nginx: \`allow \${e.cidr};\`,
		iptables: \`\${e.version === 4 ? "iptables" : "ip6tables"} -A INPUT -s \${e.cidr} -j ACCEPT\`,
		cloud: \`Direction: Inbound\\nProtocol: TCP\\nPort: 443\\nSource: \${e.cidr}\`
	} : {
		nginx: "",
		iptables: "",
		cloud: ""
	};
}
function xt(e) {
	return e.version === 4 ? [
		["Address family", "IPv4"],
		["CIDR (network)", e.cidr],
		["Network address", e.network],
		["Broadcast address", e.broadcast],
		["Netmask", e.netmask],
		["Wildcard mask", e.wildcard],
		["First usable host", e.firstHost],
		["Last usable host", e.lastHost],
		["Usable hosts", ht(e.usableHosts)],
		["Total addresses", ht(e.totalAddresses)]
	] : [
		["Address family", "IPv6"],
		["CIDR (network)", e.cidr],
		["Network address", e.network],
		["Last address (no broadcast)", e.last],
		["Prefix mask", e.netmask],
		["Host mask", e.wildcard],
		["Prefix length", \`/\${e.prefix}\`],
		["Host bits", String(e.hostBits)],
		["Total addresses", ht(e.totalAddresses)],
		["Broadcast", "Not used in IPv6"]
	];
}
function St(e) {
	return {
		"Address family": "地址族",
		"CIDR (network)": "CIDR（网络地址）",
		"Network address": "网络地址",
		"Broadcast address": "广播地址",
		Netmask: "子网掩码",
		"Wildcard mask": "通配符掩码",
		"First usable host": "第一个可用主机",
		"Last usable host": "最后一个可用主机",
		"Usable hosts": "可用主机数",
		"Total addresses": "地址总数",
		"Last address (no broadcast)": "最后地址（无广播）",
		"Prefix mask": "前缀掩码",
		"Host mask": "主机掩码",
		"Prefix length": "前缀长度",
		"Host bits": "主机位数",
		Broadcast: "广播地址"
	}[e] || e;
}
function Ct(e) {
	return e === "Not used in IPv6" ? "IPv6 不使用广播地址" : e === "IPv4" ? "IPv4" : e === "IPv6" ? "IPv6" : e;
}
function wt(r) {
	let a = e("[data-sb-input]", r), c = e("[data-sb-alert]", r), l = e("[data-sb-alert-text]", r), d = e("[data-sb-summary]", r), f = e("[data-sb-summary-empty]", r), p = e("[data-sb-binary]", r), m = e("[data-sb-binary-empty]", r), h = e("[data-sb-split-prefix]", r), g = e("[data-sb-split-list]", r), _ = e("[data-sb-split-empty]", r), v = e("[data-sb-split-meta]", r), y = e("[data-sb-split-error]", r), b = e("[data-sb-split-copy]", r), x = e("[data-sb-check-ip]", r), S = e("[data-sb-check-result]", r), ee = e("[data-sb-status]", r), C = e("[data-sb-status-text]", r), w = e("[data-sb-stats]", r), te = e("[data-sb-preset]", r), T = e("[data-sb-copy-cidr]", r), E = e("[data-sb-clear]", r), D = () => n(), O = null, ne = {
		nginx: "",
		iptables: "",
		cloud: ""
	}, k = [], A = (e, t) => {
		ee.classList.toggle("is-ok", e === "ok"), ee.classList.toggle("is-error", e === "error"), C.textContent = t;
	}, j = (e) => {
		c.hidden = !e, l.textContent = e || "";
	}, re = () => {
		if (!O) {
			d.innerHTML = "", f.hidden = !1;
			return;
		}
		f.hidden = !0, d.innerHTML = xt(O).map(([e, t]) => {
			let n = D() ? St(e) : e, r = D() ? Ct(t) : t;
			return \`<div class="sb-card"><span class="sb-card-label">\${i(n)}</span><strong class="sb-card-value">\${i(r)}</strong></div>\`;
		}).join("");
	}, ie = () => {
		if (!O) {
			p.innerHTML = "", m.hidden = !1;
			return;
		}
		m.hidden = !0;
		let e = O.binary.split("").map((e, t) => \`<span class="\${t < O.prefix ? "sb-bit-net" : "sb-bit-host"}">\${e}</span>\`).join(""), t = D() ? "网络位" : "network bits", n = D() ? "主机位" : "host bits";
		p.innerHTML = \`<div class="sb-bit-row"><span class="sb-bit-label">\${D() ? "前缀 / 网络位" : "Prefix / network"} · /\${O.prefix}</span><div class="sb-bits" aria-label="\${i(\`\${t} \${O.prefix} \${n} \${O.hostBits}\`)}">\${e}</div></div>
      <div class="sb-meta-row"><span><b>\${D() ? "网络位" : "Network bits"}</b> \${O.prefix}</span><span><b>\${D() ? "主机位" : "Host bits"}</b> \${O.hostBits}</span><span><b>Hex</b> <code>\${i(O.hex)}</code></span></div>
      <div class="sb-expanded"><span class="sb-bit-label">\${O.version === 4 ? D() ? "点分十进制" : "Dotted decimal" : D() ? "完整展开" : "Expanded"}</span><code>\${i(O.expanded)}</code></div>\`;
	}, ae = () => {
		if (!O) {
			g.innerHTML = "", _.hidden = !1, v.textContent = "", y.textContent = "", k = [];
			return;
		}
		let e = Number(h.value), t = yt(O, e, 16);
		if (!t.ok) {
			k = [], g.innerHTML = "", _.hidden = !1, v.textContent = "", y.textContent = D() ? t.errorZh : t.error, b.disabled = !0;
			return;
		}
		y.textContent = "", k = t.subnets, v.textContent = D() ? \`共 \${t.totalFormatted} 个子网\${t.truncated ? "，显示前 16 个" : ""}\` : \`\${t.totalFormatted} subnets\${t.truncated ? ", showing first 16" : ""}\`, _.hidden = k.length > 0, b.disabled = k.length === 0, g.innerHTML = k.map((e, t) => \`<li class="sb-split-item"><span class="sb-split-index">\${String(t + 1).padStart(2, "0")}</span><div class="sb-split-main"><code>\${i(e.cidr)}</code><span>\${i(e.version === 4 ? \`\${e.firstHost} – \${e.lastHost}\` : \`\${e.network} – \${e.last}\`)}</span></div><button type="button" class="tw-mini-btn" data-sb-copy-subnet="\${i(e.cidr)}" data-track="copy">\${D() ? "复制" : "Copy"}</button></li>\`).join("");
	}, oe = () => {
		let e = x.value.trim();
		if (!e || !O) {
			S.className = "sb-check-result is-muted", S.textContent = O ? D() ? "输入一个 IP 检查是否属于上面的网段。" : "Enter an IP to check membership in this CIDR." : "";
			return;
		}
		let t = vt(e, O);
		t.ok ? t.versionMismatch ? (S.className = "sb-check-result is-warn", S.textContent = D() ? t.messageZh : t.message) : t.inside ? (S.className = "sb-check-result is-ok", S.textContent = D() ? \`在范围内：\${t.address} 属于 \${t.cidr}\` : \`Inside: \${t.address} belongs to \${t.cidr}\`) : (S.className = "sb-check-result is-error", S.textContent = D() ? \`不在范围内：\${t.address} 不属于 \${t.cidr}\` : \`Outside: \${t.address} is not in \${t.cidr}\`) : (S.className = "sb-check-result is-error", S.textContent = D() ? t.errorZh : t.error);
	}, M = () => {
		t("[data-sb-snippet]", r).forEach((e) => {
			e.textContent = ne[e.dataset.sbSnippet] || "";
		}), t("[data-sb-copy-snippet]", r).forEach((e) => {
			e.disabled = !ne[e.dataset.sbCopySnippet];
		});
	}, N = (e, { keepSplit: t = !1 } = {}) => {
		if (O = e, !O) {
			re(), ie(), ae(), oe(), ne = {
				nginx: "",
				iptables: "",
				cloud: ""
			}, M(), w.textContent = "";
			return;
		}
		j(""), re(), ie(), ne = bt(O), M(), t || (h.min = String(O.prefix), h.max = String(O.bits), h.value = String(Math.min(O.prefix + 1, O.bits))), ae(), oe();
		let n = O.version === 4 ? D() ? \`IPv4 · /\${O.prefix} · \${ht(O.usableHosts)} 个可用主机\` : \`IPv4 · /\${O.prefix} · \${ht(O.usableHosts)} usable hosts\` : D() ? \`IPv6 · /\${O.prefix} · \${ht(O.totalAddresses)} 个地址（无广播）\` : \`IPv6 · /\${O.prefix} · \${ht(O.totalAddresses)} addresses (no broadcast)\`;
		w.textContent = D() ? \`网络位 \${O.prefix} · 主机位 \${O.hostBits}\` : \`Network bits \${O.prefix} · Host bits \${O.hostBits}\`, A("ok", n);
	}, P = ({ keepSplit: e = !1 } = {}) => {
		let t = a.value.trim();
		if (!t) {
			O = null, j(""), N(null), A("idle", D() ? "输入 CIDR 开始计算" : "Enter a CIDR block to calculate");
			return;
		}
		let n = _t(t);
		if (!n.ok) {
			j(D() ? n.errorZh : n.error), N(null), A("error", D() ? "CIDR 无效" : "Invalid CIDR");
			return;
		}
		N(n, { keepSplit: e });
	}, F = o(() => P(), 120), I = async () => {
		if (!O) {
			A("error", D() ? "请先修正 CIDR" : "Fix the CIDR block first");
			return;
		}
		let e = await s(O.cidr);
		e && u(T, D() ? "已复制" : "Copied"), A(e ? "ok" : "error", e ? D() ? \`已复制 \${O.cidr}\` : \`Copied \${O.cidr}\` : D() ? "复制失败" : "Copy failed");
	};
	a.addEventListener("input", F), a.addEventListener("keydown", (e) => {
		e.key === "Enter" && (e.preventDefault(), F.flush());
	}), r.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (e.preventDefault(), I());
	}), te.addEventListener("change", () => {
		te.value && (a.value = te.value, te.value = "", P(), a.focus());
	}), T.addEventListener("click", I), E.addEventListener("click", () => {
		a.value = "", x.value = "", P(), a.focus();
	}), h.addEventListener("input", () => {
		O && ae();
	}), b.addEventListener("click", async () => {
		if (!k.length) return;
		let e = await s(k.map((e) => e.cidr).join("\\n"));
		e && u(b, D() ? "已复制" : "Copied"), A(e ? "ok" : "error", e ? D() ? "已复制子网列表" : "Subnet list copied" : D() ? "复制失败" : "Copy failed");
	}), r.addEventListener("click", async (e) => {
		let t = e.target.closest("[data-sb-copy-snippet]");
		if (t) {
			let e = t.dataset.sbCopySnippet, n = ne[e];
			if (!n) return;
			let r = await s(n);
			r && u(t, D() ? "已复制" : "Copied"), A(r ? "ok" : "error", r ? D() ? "已复制配置片段" : "Snippet copied" : D() ? "复制失败" : "Copy failed");
			return;
		}
		let n = e.target.closest("[data-sb-copy-subnet]");
		if (n) {
			let e = await s(n.dataset.sbCopySubnet);
			e && (n.textContent = D() ? "已复制" : "Copied", window.setTimeout(() => {
				n.isConnected && (n.textContent = D() ? "复制" : "Copy");
			}, 1300)), A(e ? "ok" : "error", e ? D() ? \`已复制 \${n.dataset.sbCopySubnet}\` : \`Copied \${n.dataset.sbCopySubnet}\` : D() ? "复制失败" : "Copy failed");
		}
	}), x.addEventListener("input", o(oe, 100)), a.value = "192.168.1.0/24", P();
}
//#endregion
//#region src/ui/tools-app.js
function Tt() {
	document.querySelectorAll("[data-tool-root]").forEach((e) => {
		let t = e.dataset.tool;
		try {
			if (t === "json" ? E(e) : t === "regex" ? A(e) : t === "jwt" ? B(e) : t === "base64" ? U(e) : t === "diff" ? me(e) : t === "cron" ? je(e) : t === "csv" ? ot(e) : t === "subnet" && wt(e), e.dataset.tool) {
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
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", Tt, { once: !0 }) : Tt();
//#endregion
`;