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
function ee(e, t, n = 1300) {
	if (!e) return;
	e.dataset.originalLabel || (e.dataset.originalLabel = e.textContent), e.textContent = t, window.clearTimeout(Number(e.dataset.flashTimer) || 0);
	let r = window.setTimeout(() => {
		e.isConnected && (e.textContent = e.dataset.originalLabel);
	}, n);
	e.dataset.flashTimer = String(r);
}
function u(e, t) {
	e && (e.disabled = t, e.setAttribute("aria-busy", t ? "true" : "false"));
}
function d(e, t = 12582912) {
	return new Promise((n, i) => {
		if (!e) return i(Error(r("No file selected.", "没有选择文件。")));
		if (e.size > t) return i(Error(r(\`File is too large (\${a(e.size)}). Limit is \${a(t)}.\`, \`文件过大（\${a(e.size)}），上限 \${a(t)}。\`)));
		let o = new FileReader();
		o.onload = () => n(String(o.result || "")), o.onerror = () => i(Error(r("Could not read the file.", "无法读取文件。"))), o.readAsText(e);
	});
}
function f(e) {
	let t = "";
	for (let n = 1; n <= e; n += 1) t += \`<span>\${n}</span>\`;
	return t;
}
function p(e, t) {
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
function m(e) {
	let t = String(e).replace(/-/g, "+").replace(/_/g, "/"), n = t + "=".repeat((4 - t.length % 4) % 4), r = atob(n), i = new Uint8Array(r.length);
	for (let e = 0; e < r.length; e += 1) i[e] = r.charCodeAt(e);
	return i;
}
function h(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function g(e) {
	let t = atob(String(e)), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e += 1) n[e] = t.charCodeAt(e);
	return n;
}
//#endregion
//#region src/ui/tools/json.js
function _(e) {
	let t = String(e ?? ""), n = /("(?:\\\\u[a-fA-F0-9]{4}|\\\\[^u]|[^\\\\"])*")(\\s*:)?|\\b(?:true|false)\\b|\\bnull\\b|-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?/g, r = "", a = 0, o;
	for (; (o = n.exec(t)) !== null;) {
		r += i(t.slice(a, o.index));
		let e = o[0];
		o[1] ? (r += \`<span class="\${o[2] ? "tok-key" : "tok-string"}">\${i(o[1])}</span>\`, o[2] && (r += \`<span class="tok-punct">\${i(o[2])}</span>\`)) : r += e === "true" || e === "false" ? \`<span class="tok-bool">\${e}</span>\` : e === "null" ? \`<span class="tok-null">\${e}</span>\` : \`<span class="tok-number">\${e}</span>\`, a = o.index + e.length;
	}
	return r += i(t.slice(a)), r;
}
function te() {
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
function ne(e) {
	if (Array.isArray(e)) return e.map(ne);
	if (e && typeof e == "object") {
		let t = {};
		return Object.keys(e).sort((e, t) => e.localeCompare(t)).forEach((n) => {
			t[n] = ne(e[n]);
		}), t;
	}
	return e;
}
function re(e) {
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
function ie(e, t) {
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
function v(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : typeof e;
}
function y(e) {
	return e === null ? "tok-null" : typeof e == "string" ? "tok-string" : typeof e == "number" ? "tok-number" : typeof e == "boolean" ? "tok-bool" : "";
}
function b(e) {
	return typeof e == "string" ? JSON.stringify(e) : String(e);
}
function x(n) {
	let l = e("[data-json-input]", n), u = e("[data-json-highlight]", n), m = e("[data-json-gutter]", n), h = e("[data-json-input-meta]", n), g = e("[data-json-output]", n), x = e("[data-json-output-scroll]", n), S = e("[data-json-out-gutter]", n), C = e("[data-json-code-empty]", n), w = e("[data-json-code-view]", n), ae = e("[data-json-tree-view]", n), T = e("[data-json-tree]", n), E = e("[data-json-tree-empty]", n), D = e("[data-json-tree-meta]", n), O = e("[data-json-filter]", n), k = e("[data-json-alert]", n), A = e("[data-json-alert-text]", n), j = e("[data-json-jump]", n), M = e("[data-json-status]", n), N = e("[data-json-status-text]", n), P = e("[data-json-stats]", n), F = e("[data-json-file]", n), I = e("[data-json-copy]", n), L = e("[data-json-download]", n), oe = e("[data-json-format]", n), se = e("[data-json-sample]", n), ce = e("[data-json-clear]", n), R = e("[data-json-upload-btn]", n), z = e("[data-json-paste]", n), B = e("[data-json-indent]", n), le = e("[data-json-sort]", n), V = "pretty", H = "code", U = "", W, G = !1, K = null, q = 0, J = !1, Y = (e, t) => {
		M.classList.toggle("is-ok", e === "ok"), M.classList.toggle("is-error", e === "error"), N.textContent = t;
	}, X = () => {
		u.parentElement.scrollTop = l.scrollTop, u.parentElement.scrollLeft = l.scrollLeft, m.style.transform = \`translateY(-\${l.scrollTop}px)\`;
	}, ue = () => {
		S.style.transform = \`translateY(-\${x.scrollTop}px)\`;
	}, de = (e) => {
		t("span", m).forEach((t) => {
			t.classList.toggle("is-error-line", !!e && Number(t.textContent) === e);
		});
	}, fe = () => {
		let e = l.value;
		u.innerHTML = _(e);
		let t = e.split("\\n").length;
		m.innerHTML = f(t), h.textContent = r(\`\${t} \${t === 1 ? "line" : "lines"} · \${a(new TextEncoder().encode(e).length)}\`, \`\${t} 行 · \${a(new TextEncoder().encode(e).length)}\`), X(), K && de(K.line);
	}, Z = () => {
		t("[data-json-view]", n).forEach((e) => {
			let t = e.dataset.jsonView === H;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), w.hidden = H !== "code", ae.hidden = H !== "tree";
	}, pe = () => {
		t("[data-json-mode]", n).forEach((e) => {
			let t = e.dataset.jsonMode === V;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		});
	}, me = (e, t, n) => \`<div class="tw-tree-row" \${\`style="--depth:\${n}"\`}><span class="tw-tree-key">\${i(e)}</span><span class="tok-punct">:</span><span class="tw-tree-val \${y(t)}">\${i(b(t))}</span><span class="tw-tree-type">\${v(t)}</span><button type="button" class="tw-tree-copy" data-tree-copy="\${i(typeof t == "string" ? t : JSON.stringify(t))}" title="\${i(r("Copy value", "复制值"))}" aria-label="\${i(r("Copy value", "复制值"))}">⧉</button></div>\`, he = (e, t, n) => String(e).toLowerCase().includes(n) ? !0 : typeof t != "object" || !t ? String(t).toLowerCase().includes(n) : (Array.isArray(t) ? t.map((e, t) => [t, e]) : Object.entries(t)).some(([e, t]) => he(e, t, n)), ge = (e, t, n, r) => {
		if (q > 5e3) return J = !0, "";
		if (typeof t == "object" && t) {
			let a = Array.isArray(t) ? t.map((e, t) => [t, e]) : Object.entries(t), o = !r || String(e).toLowerCase().includes(r), s = !r || o ? a : a.filter(([e, t]) => he(e, t, r));
			if (r && !o && !s.length) return "";
			if (q += 1, q > 5e3) return J = !0, "";
			let c = Array.isArray(t), l = n < 2 ? " open" : "", ee = s.map(([e, t]) => ge(e, t, n + 1, r)).join("");
			return \`<details class="tw-tree-node"\${l}><summary><span class="tw-tree-key">\${i(e)}</span><span class="tw-tree-bracket">\${c ? "[ ]" : "{ }"}</span><span class="tw-tree-type">\${c ? \`\${a.length} items\` : \`\${a.length} keys\`}</span></summary><div class="tw-tree-children">\${ee}</div></details>\`;
		}
		return r && !String(e).toLowerCase().includes(r) && !String(t).toLowerCase().includes(r) ? "" : (q += 1, q > 5e3 ? (J = !0, "") : me(e, t, n));
	}, Q = () => {
		if (!G) {
			T.innerHTML = "", E.hidden = !1, D.textContent = "";
			return;
		}
		let e = O.value.trim().toLowerCase();
		q = 0, J = !1;
		let t = ge("$", W, 0, e);
		T.innerHTML = t || \`<div class="tw-tree-no-match">\${i(r("No keys or values match the filter.", "没有匹配的键或值。"))}</div>\`, E.hidden = !0;
		let n = re(W);
		D.textContent = J ? r("Tree truncated at 5,000 nodes — use Code view for everything.", "树视图最多显示 5,000 个节点，完整内容请用代码视图。") : r(\`\${n.keys} keys · depth \${n.depth}\`, \`\${n.keys} 个键 · 深度 \${n.depth}\`);
	}, _e = () => {
		g.innerHTML = U ? _(U) : "", S.innerHTML = U ? f(U.split("\\n").length) : "", C.hidden = !!U, C.textContent = r("Formatted JSON appears here", "格式化后的 JSON 会显示在这里"), x.scrollTop = 0, x.scrollLeft = 0, S.style.transform = "translateY(0)";
	}, ve = () => {
		U = "", G = !1, W = void 0, _e(), Q();
	}, $ = () => {
		let e = l.value;
		K = null, k.hidden = !0, fe();
		let t = new TextEncoder().encode(e).length;
		if (!e.trim()) {
			ve(), P.textContent = "", Y("idle", r("Waiting for JSON", "等待输入 JSON")), de(0);
			return;
		}
		if (t > 8388608) {
			ve(), de(0), k.hidden = !1, A.textContent = r("Input is larger than 8 MB. Trim it or split the document to keep live formatting responsive.", "输入超过 8 MB。请精简或拆分文档，避免页面卡顿。"), j.hidden = !0, P.textContent = a(t), Y("error", r("Input too large", "输入过大"));
			return;
		}
		try {
			let t = JSON.parse(e);
			W = le.checked ? ne(t) : t, G = !0;
			let n = B.value === "tab" ? "	" : Number(B.value);
			V === "minify" && (n = 0), U = JSON.stringify(W, null, n), K = null, _e(), Q();
			let i = re(W), o = new TextEncoder().encode(U).length, s = U.split("\\n").length;
			P.textContent = r(\`\${i.keys} keys · depth \${i.depth} · \${a(o)} · \${s} lines\`, \`\${i.keys} 个键 · 深度 \${i.depth} · \${a(o)} · \${s} 行\`), Y("ok", V === "minify" ? r("Valid JSON · minified", "JSON 有效 · 已压缩") : r("Valid JSON · formatted", "JSON 有效 · 已格式化"));
		} catch (t) {
			ve(), K = ie(t, e), de(K.line), k.hidden = !1, A.textContent = r(\`Invalid JSON at line \${K.line}, column \${K.column} — \${K.message}\`, \`JSON 无效：第 \${K.line} 行第 \${K.column} 列 — \${K.message}\`), j.hidden = !1, P.textContent = "", Y("error", r(\`Invalid JSON · line \${K.line}, column \${K.column}\`, \`JSON 无效 · 第 \${K.line} 行第 \${K.column} 列\`));
		}
	}, ye = o($, 90);
	l.addEventListener("input", () => {
		fe(), ye();
	}), l.addEventListener("scroll", X, { passive: !0 }), l.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && (e.key === "Enter" ? (e.preventDefault(), V = "pretty", pe(), $()) : e.shiftKey && e.key.toLowerCase() === "m" ? (e.preventDefault(), V = "minify", pe(), $()) : e.key.toLowerCase() === "s" && (e.preventDefault(), U && (c(V === "minify" ? "minified.json" : "formatted.json", U, "application/json"), Y("ok", r("Download started", "已开始下载")))));
	}), x.addEventListener("scroll", ue, { passive: !0 }), t("[data-json-mode]", n).forEach((e) => e.addEventListener("click", () => {
		V = e.dataset.jsonMode, pe(), $();
	})), t("[data-json-view]", n).forEach((e) => e.addEventListener("click", () => {
		H = e.dataset.jsonView, Z(), H === "tree" && Q();
	})), B.addEventListener("change", $), le.addEventListener("change", $), oe.addEventListener("click", () => {
		V = "pretty", pe(), $(), Y(G ? "ok" : "error", G ? r("Formatted", "已格式化") : N.textContent);
	}), j.addEventListener("click", () => {
		if (!K) return;
		let e = Math.max(0, Math.min(K.position, l.value.length));
		l.focus(), l.setSelectionRange(e, e);
		let t = parseFloat(getComputedStyle(l).lineHeight) || 21;
		l.scrollTop = Math.max(0, (K.line - 4) * t), X();
	}), I.addEventListener("click", async () => {
		U && (await s(U) ? (ee(I, r("Copied", "已复制")), Y("ok", r("Result copied", "已复制结果"))) : Y("error", r("Copy failed — select the result and copy manually", "复制失败，请手动选择结果复制")));
	}), L.addEventListener("click", () => {
		U && (c(V === "minify" ? "minified.json" : "formatted.json", U, "application/json"), Y("ok", r("Download started", "已开始下载")));
	}), se.addEventListener("click", () => {
		l.value = te(), V = "pretty", pe(), $(), Y("ok", r("Sample loaded", "已载入示例"));
	}), ce.addEventListener("click", () => {
		l.value = "", O.value = "", $(), l.focus();
	}), R.addEventListener("click", () => F.click()), F.addEventListener("change", async () => {
		let e = F.files?.[0];
		if (e) try {
			l.value = await d(e), $(), Y("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			Y("error", e.message);
		} finally {
			F.value = "";
		}
	}), z.addEventListener("click", async () => {
		try {
			if (navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					l.value = e, $(), Y("ok", r("Pasted from clipboard", "已从剪贴板粘贴"));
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
	}), O.addEventListener("input", o(Q, 120)), p(n, async (e) => {
		try {
			l.value = await d(e), $(), Y("ok", r(\`Loaded \${e.name}\`, \`已载入 \${e.name}\`));
		} catch (e) {
			Y("error", e.message);
		}
	}), pe(), Z(), l.value.trim() || (l.value = te()), $();
}
//#endregion
//#region src/ui/tools/regex.js
var S = {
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
function C() {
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
			let ee = null, u = null;
			try {
				let e = new RegExp(n, r);
				ee = i.replace(e, a ?? "");
			} catch (e) {
				u = String(e?.message || e);
			}
			let d = o.find((e) => e.named) ? Object.keys(o.find((e) => e.named).named) : [];
			self.postMessage({
				id: t,
				ok: !0,
				matches: o,
				truncated: c,
				namedKeys: d,
				replaceResult: ee,
				replaceError: u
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
var w = \`(\${C.toString()})();\`;
function ae(e, t) {
	if (!t.length) return i(e);
	let n = "", r = 0;
	return t.forEach((t, a) => {
		let o = Math.max(r, Math.min(t.index, e.length)), s = Math.max(o, Math.min(t.end, e.length));
		n += i(e.slice(r, o)), n += s === o ? \`<mark class="re-hl re-hl-zero re-hl-\${a % 4}"></mark>\` : \`<mark class="re-hl re-hl-\${a % 4}">\${i(e.slice(o, s))}</mark>\`, r = s;
	}), n += i(e.slice(r)), n;
}
function T(n) {
	let a = e("[data-re-pattern]", n), c = e("[data-re-text]", n), l = e("[data-re-highlight]", n), u = l.closest(".tw-re-backdrop"), d = e("[data-re-replacement]", n), f = e("[data-re-alert]", n), p = e("[data-re-alert-text]", n), m = e("[data-re-matches]", n), h = e("[data-re-matches-empty]", n), g = e("[data-re-summary]", n), _ = e("[data-re-replace-output]", n), te = e("[data-re-replace-empty]", n), ne = e("[data-re-status]", n), re = e("[data-re-status-text]", n), ie = e("[data-re-stats]", n), v = e("[data-re-count]", n), y = e("[data-re-example]", n), b = e("[data-re-copy-code]", n), x = e("[data-re-copy-matches]", n), C = e("[data-re-copy-replace]", n), T = e("[data-re-clear]", n), E = e("[data-re-sample]", n), D = null, O = "", k = !1, A = 0, j = 0, M = "matches", N = [], P = !1, F = "", I = !1, L = (e, t) => {
		ne.classList.toggle("is-ok", e === "ok"), ne.classList.toggle("is-error", e === "error"), re.textContent = t;
	}, oe = () => t("[data-re-flag]", n).filter((e) => e.getAttribute("aria-pressed") === "true").map((e) => e.dataset.reFlag).join(""), se = () => {
		let e = oe();
		t("[data-re-flag]", n).forEach((t) => {
			let n = e.includes(t.dataset.reFlag);
			t.classList.toggle("is-on", n), t.setAttribute("aria-pressed", n ? "true" : "false");
		});
	}, ce = () => {
		t("[data-re-tab]", n).forEach((e) => {
			let t = e.dataset.reTab === M;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), t("[data-re-panel]", n).forEach((e) => {
			e.hidden = e.dataset.rePanel !== M;
		});
	}, R = () => {
		u.scrollTop = c.scrollTop, u.scrollLeft = c.scrollLeft;
	}, z = (e) => {
		h.hidden = !1, h.textContent = e;
	}, B = () => {
		if (!N.length) {
			m.innerHTML = "", z(r("No matches — adjust the pattern or test string.", "没有匹配，调整模式或测试文本。")), g.textContent = r("0 matches", "0 个匹配");
			return;
		}
		let e = N.slice(0, 200);
		m.innerHTML = e.map((e, t) => {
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
		}).join(""), h.hidden = !0;
		let t = P ? \`\${N.length}+\` : String(N.length);
		g.textContent = r(\`\${t} matches\${P ? " · capped at 1,000" : ""}\`, \`\${t} 个匹配\${P ? " · 最多显示 1,000 个" : ""}\`), e.length < N.length && m.insertAdjacentHTML("beforeend", \`<p class="tw-note">\${i(r(\`Showing the first 200 of \${N.length} matches.\`, \`显示前 200 个匹配，共 \${N.length} 个。\`))}</p>\`);
	}, le = () => {
		let e = F ?? "";
		_.textContent = e, I = e.length > 0, te.hidden = I, te.textContent = r("Replaced text appears here.", "替换后的文本会显示在这里。");
	}, V = (e, t) => {
		f.hidden = !0, N = e.matches, e.namedKeys, P = !!e.truncated, F = e.replaceResult, l.innerHTML = ae(c.value, N), B(), le();
		let n = P ? \`\${N.length}+\` : String(N.length);
		v.textContent = r(\`\${n} \${n === "1" ? "match" : "matches"}\`, \`\${n} 个匹配\`), ie.textContent = r(\`\${n} matches · \${t} ms\`, \`\${n} 个匹配 · \${t} ms\`), L("ok", N.length ? r(\`Matched in \${t} ms\`, \`\${t} ms 完成匹配\`) : r("No matches", "没有匹配")), e.replaceError && (f.hidden = !1, p.textContent = e.replaceError);
	}, H = (e) => {
		N = [], P = !1, F = "", l.innerHTML = i(c.value), B(), le(), v.textContent = r("0 matches", "0 个匹配"), ie.textContent = "", f.hidden = !1, p.textContent = e, L("error", r("Invalid regular expression", "正则表达式无效"));
	}, U = () => {
		D &&= (D.terminate(), null), O &&= (URL.revokeObjectURL(O), ""), k = !1;
	}, W = () => D || (O = URL.createObjectURL(new Blob([w], { type: "text/javascript" })), D = new Worker(O), D.onmessage = (e) => {
		let t = e.data;
		if (!t || t.id !== A) return;
		window.clearTimeout(j), k = !1;
		let n = Math.max(1, Math.round(performance.now() - G));
		t.ok ? V(t, n) : H(t.error);
	}, D.onerror = () => {
		window.clearTimeout(j), k = !1, H(r("Regex engine failed to run.", "正则引擎运行失败。"));
	}, D), G = performance.now(), K = () => {
		let e = oe(), t = {
			id: 0,
			pattern: a.value,
			flags: e,
			text: c.value,
			replacement: d.value
		};
		k && U();
		let n = W();
		A += 1, t.id = A, G = performance.now(), window.clearTimeout(j), k = !0, L("idle", r("Testing…", "测试中…")), j = window.setTimeout(() => {
			A === t.id && (U(), H(r("Pattern took longer than 1 second and was stopped — possible catastrophic backtracking. Simplify or anchor the pattern.", "模式运行超过 1 秒已被中止，可能存在灾难性回溯。请简化或加锚点。")));
		}, 1e3), n.postMessage(t);
	}, q = o(K, 110), J = (e) => {
		let r = S[e];
		r && (a.value = r.pattern, t("[data-re-flag]", n).forEach((e) => {
			let t = r.flags.includes(e.dataset.reFlag);
			e.setAttribute("aria-pressed", t ? "true" : "false"), e.classList.toggle("is-on", t);
		}), c.value = r.text, d.value = r.replacement, l.innerHTML = i(c.value), K(), R());
	}, Y = (e) => {
		let t = N.find((t) => t.index === e);
		if (!t) return;
		c.focus(), c.setSelectionRange(t.index, t.end);
		let n = parseFloat(getComputedStyle(c).lineHeight) || 22, r = c.value.slice(0, t.index).split("\\n").length;
		c.scrollTop = Math.max(0, (r - 3) * n), R();
	}, X = () => {
		let e = oe(), t = \`/\${a.value.replace(/\\//g, "\\\\/").replace(/\\n/g, "\\\\n")}/\${e}\`;
		return e.includes("g") ? \`const re = \${t};\\nconst matches = [...text.matchAll(re)];\\nconst result = text.replace(re, \${JSON.stringify(d.value)});\` : \`const re = \${t};\\nconst match = re.exec(text);\\nconst result = text.replace(re, \${JSON.stringify(d.value)});\`;
	};
	a.addEventListener("input", q), c.addEventListener("input", () => {
		l.innerHTML = i(c.value), q();
	}), c.addEventListener("scroll", R, { passive: !0 }), d.addEventListener("input", q), t("[data-re-flag]", n).forEach((e) => e.addEventListener("click", () => {
		let t = e.getAttribute("aria-pressed") === "true";
		e.setAttribute("aria-pressed", t ? "false" : "true"), e.classList.toggle("is-on", !t), se(), K();
	})), t("[data-re-tab]", n).forEach((e) => e.addEventListener("click", () => {
		M = e.dataset.reTab, ce();
	})), y.addEventListener("change", () => {
		y.value && J(y.value), y.value = "";
	}), E.addEventListener("click", () => J("date")), T.addEventListener("click", () => {
		a.value = "", c.value = "", d.value = "", l.innerHTML = "", R(), K(), a.focus();
	}), m.addEventListener("click", (e) => {
		let t = e.target.closest("[data-re-goto]");
		t && Y(Number(t.dataset.reGoto));
	}), t("[data-re-insert]", n).forEach((e) => e.addEventListener("click", () => {
		let t = e.dataset.reInsert || "", n = a.selectionStart ?? a.value.length, r = a.selectionEnd ?? a.value.length;
		a.value = a.value.slice(0, n) + t + a.value.slice(r);
		let i = n + t.length;
		a.focus(), a.setSelectionRange(i, i), K();
	})), a.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), K());
	}), b.addEventListener("click", async () => {
		await s(X()) ? (ee(b, r("Copied", "已复制")), L("ok", r("JavaScript snippet copied", "已复制 JavaScript 代码"))) : L("error", r("Copy failed", "复制失败"));
	}), x.addEventListener("click", async () => {
		let e = await s(JSON.stringify(N.map((e) => ({
			index: e.index,
			end: e.end,
			value: e.value,
			groups: e.groups,
			named: e.named
		})), null, 2));
		L(e ? "ok" : "error", e ? r("Matches copied as JSON", "已复制匹配结果 JSON") : r("Copy failed", "复制失败"));
	}), C.addEventListener("click", async () => {
		let e = await s(F ?? "");
		L(e ? "ok" : "error", e ? r("Replaced text copied", "已复制替换结果") : r("Copy failed", "复制失败"));
	}), se(), ce(), d.value = d.value || "$<month>/$<day>/$<year>", l.innerHTML = i(c.value), K();
}
//#endregion
//#region src/ui/tools/jwt.js
var E = {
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
}, D = {
	HS256: "SHA-256",
	HS384: "SHA-384",
	HS512: "SHA-512"
}, O = {
	RS256: "SHA-256",
	RS384: "SHA-384",
	RS512: "SHA-512"
}, k = {
	PS256: "SHA-256",
	PS384: "SHA-384",
	PS512: "SHA-512"
}, A = {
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
}, j = {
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
}, M = /* @__PURE__ */ new Set([
	"exp",
	"nbf",
	"iat",
	"auth_time"
]);
function N(e) {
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
function P(e) {
	let t = e - Date.now();
	return Math.abs(t) < 1e3 ? r("now", "刚刚") : t > 0 ? r(\`in \${N(t)}\`, \`\${N(t)}后\`) : r(\`\${N(t)} ago\`, \`\${N(t)}前\`);
}
function F(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return Number.isNaN(t.getTime()) ? null : \`\${t.toISOString().replace("T", " ").slice(0, 19)} UTC\`;
}
function I(e) {
	return e ? e === "none" ? "none" : D[e] ? "hmac" : O[e] ? "rsa" : k[e] ? "pss" : A[e] ? "ecdsa" : "unsupported" : "missing";
}
function L(e) {
	let t = I(e);
	return t === "hmac" ? r("HMAC — symmetric shared secret", "HMAC — 对称共享密钥") : t === "rsa" ? r("RSA PKCS#1 v1.5 — public key", "RSA PKCS#1 v1.5 — 公钥") : t === "pss" ? r("RSA-PSS — public key", "RSA-PSS — 公钥") : t === "ecdsa" ? r("ECDSA — public key", "ECDSA — 公钥") : t === "none" ? r("Unsigned token — no signature", "无签名 token") : t === "missing" ? r("No alg in header", "header 中没有 alg") : r("Unsupported algorithm", "不支持的算法");
}
function oe(e, t) {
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
		return m(n);
	} catch {
		throw Error(r("Secret is not valid Base64URL.", "密钥不是有效的 Base64URL。"));
	}
}
function se(e) {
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
function ce(e, t) {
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
		value: se(n)
	};
}
function R(n) {
	let a = e("[data-jwt-input]", n), l = e("[data-jwt-header]", n), d = e("[data-jwt-payload]", n), f = e("[data-jwt-claims]", n), p = e("[data-jwt-claims-empty]", n), h = e("[data-jwt-checks]", n), g = e("[data-jwt-strip]", n), te = e("[data-jwt-alert]", n), ne = e("[data-jwt-alert-text]", n), re = e("[data-jwt-status]", n), ie = e("[data-jwt-status-text]", n), v = e("[data-jwt-stats]", n), y = e("[data-jwt-input-meta]", n), b = e("[data-jwt-alg-badge]", n), x = e("[data-jwt-example]", n), S = e("[data-jwt-clear]", n), C = e("[data-jwt-paste]", n), w = e("[data-jwt-key]", n), ae = e("[data-jwt-key-label]", n);
	e("[data-jwt-key-field]", n);
	let T = e("[data-jwt-enc-wrap]", n), N = e("[data-jwt-secret-encoding]", n), se = e("[data-jwt-verify-note]", n), R = e("[data-jwt-verify]", n), z = e("[data-jwt-verify-badge]", n), B = e("[data-jwt-verify-result]", n), le = e("[data-jwt-copy-header]", n), V = e("[data-jwt-copy-payload]", n), H = e("[data-jwt-copy-decode]", n), U = e("[data-jwt-download]", n), W = "claims", G = null, K = {
		status: "unverified",
		message: ""
	}, q = (e, t) => {
		re.classList.toggle("is-ok", e === "ok"), re.classList.toggle("is-error", e === "error"), ie.textContent = t;
	}, J = () => {
		t("[data-jwt-payload-tab]", n).forEach((e) => {
			let t = e.dataset.jwtPayloadTab === W;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), t("[data-jwt-payload-panel]", n).forEach((e) => {
			e.hidden = e.dataset.jwtPayloadPanel !== W;
		});
	}, Y = () => {
		G = null, l.innerHTML = "", d.innerHTML = "", f.innerHTML = "", f.hidden = !0, p.hidden = !1, h.innerHTML = "", b.textContent = "", b.className = "tw-badge", te.hidden = !0, y.textContent = "", v.textContent = "", K = {
			status: "unverified",
			message: ""
		}, X(), ue();
	}, X = () => {
		if (z.className = "tw-badge", K.status === "valid" ? (z.classList.add("is-ok"), z.textContent = r("Valid signature", "签名有效")) : K.status === "invalid" ? (z.classList.add("is-danger"), z.textContent = r("Invalid signature", "签名无效")) : K.status === "error" ? (z.classList.add("is-warn"), z.textContent = r("Could not verify", "无法验证")) : K.status === "none" ? (z.classList.add("is-warn"), z.textContent = r("Unsigned", "未签名")) : K.status === "unsupported" ? (z.classList.add("is-warn"), z.textContent = r("Unsupported", "不支持")) : (z.classList.add("is-muted"), z.textContent = r("Not verified", "未验证")), K.status === "unverified") {
			B.hidden = !0, B.textContent = "", B.className = "tw-verify-result";
			return;
		}
		B.hidden = !1, B.textContent = K.message, B.className = "tw-verify-result", K.status === "valid" ? B.classList.add("is-ok") : K.status === "invalid" ? B.classList.add("is-danger") : B.classList.add("is-warn");
	}, ue = () => {
		let e = I(G?.alg || "");
		e === "hmac" ? (ae.textContent = r("Shared secret", "共享密钥"), w.placeholder = r("Paste the HMAC secret — never leaves this browser", "粘贴 HMAC 密钥，不会离开浏览器"), T.hidden = !1, R.disabled = !1) : e === "rsa" || e === "pss" || e === "ecdsa" ? (ae.textContent = r("Public key", "公钥"), w.placeholder = r("Paste PEM (BEGIN PUBLIC KEY), a JWK, or a JWKS JSON", "粘贴 PEM（BEGIN PUBLIC KEY）、JWK 或 JWKS JSON"), T.hidden = !0, R.disabled = !1) : (ae.textContent = r("Key", "密钥"), w.placeholder = e === "none" ? r("alg: none has no signature to verify", "alg: none 没有签名可验证") : r("Decode a supported JWT first", "请先解码一个受支持的 JWT"), T.hidden = e !== "hmac", R.disabled = !0), se.textContent = e === "hmac" ? r("HMAC verification checks header.payload against your secret using WebCrypto. The key stays in this tab.", "HMAC 使用 WebCrypto 在本标签页内对 header.payload 做校验，密钥不会上传。") : e === "rsa" || e === "pss" || e === "ecdsa" ? r("Paste a public key or JWKS from your issuer. No remote key URL is fetched automatically.", "粘贴签发方的公钥或 JWKS；不会自动请求远程密钥地址。") : r("Choose a supported algorithm (HS/RS/PS/ES 256–512) to enable local verification.", "选择受支持的算法（HS/RS/PS/ES 256–512）后可本地验证。");
	}, de = () => {
		K = {
			status: "unverified",
			message: ""
		}, X(), Z(), Q();
	}, fe = (e) => [...Object.keys(e)].sort((e, t) => {
		let n = +!M.has(e), r = +!M.has(t);
		return n === r ? 0 : n - r;
	}).map((t) => {
		let n = e[t], a = j[t] ? r(j[t][0], j[t][1]) : "", o = \`<code>\${i(JSON.stringify(n))}</code>\`, s = "", c = "";
		if (M.has(t) && typeof n == "number") {
			let e = F(n);
			e && (o = \`<code>\${i(e)}</code>\`, s = P(n * 1e3), t === "exp" && (n * 1e3 < Date.now() ? c = "is-danger" : n * 1e3 - Date.now() < 864e5 && (c = "is-warn")), t === "nbf" && n * 1e3 > Date.now() && (s = r(\`not valid yet — \${P(n * 1e3)}\`, \`尚未生效 — \${P(n * 1e3)}\`), c = "is-warn"));
		}
		return (Array.isArray(n) || n && typeof n == "object") && (o = \`<code class="tw-claim-object">\${i(JSON.stringify(n, null, 2))}</code>\`), \`<div class="tw-claim \${c}"><div class="tw-claim-key"><code>\${i(t)}</code>\${a ? \`<span>\${i(a)}</span>\` : ""}</div><div class="tw-claim-value">\${o}\${s ? \`<span class="tw-claim-note">\${i(s)}</span>\` : ""}</div></div>\`;
	}).join(""), Z = () => {
		if (!G) {
			h.innerHTML = "";
			return;
		}
		let { header: e, payload: t, alg: n } = G, a = I(n), o = [];
		if (o.push({
			state: a === "none" || a === "unsupported" || a === "missing" ? "warn" : "ok",
			label: r("Algorithm", "算法"),
			badge: n || "—",
			text: L(n)
		}), typeof t.exp == "number") {
			let e = t.exp * 1e3;
			e < Date.now() ? o.push({
				state: "danger",
				label: r("Expiry", "过期时间"),
				badge: r("Expired", "已过期"),
				text: \`\${F(t.exp)} · \${P(e)}\`
			}) : e - Date.now() < 36e5 ? o.push({
				state: "warn",
				label: r("Expiry", "过期时间"),
				badge: r("Expires soon", "即将过期"),
				text: \`\${F(t.exp)} · \${P(e)}\`
			}) : o.push({
				state: "ok",
				label: r("Expiry", "过期时间"),
				badge: r("Valid", "有效"),
				text: \`\${F(t.exp)} · \${P(e)}\`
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
				text: \`\${F(t.nbf)} · \${P(e)}\`
			});
		}
		typeof t.iat == "number" && o.push({
			state: "info",
			label: r("Issued at", "签发时间"),
			badge: r("Issued", "已签发"),
			text: \`\${F(t.iat)} · \${P(t.iat * 1e3)}\`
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
		}), h.innerHTML = o.map((e) => \`<div class="tw-check tw-check-\${e.state}"><span class="tw-check-dot"></span><div class="tw-check-body"><div class="tw-check-top"><span class="tw-check-label">\${i(e.label)}</span><span class="tw-badge tw-badge-\${e.state}">\${i(e.badge)}</span></div><p class="tw-check-text">\${i(e.text)}</p></div></div>\`).join("");
	}, pe = () => {
		if (!G) return;
		let { header: e, payload: t, parts: n, alg: i } = G, a = JSON.stringify(e, null, 2), o = JSON.stringify(t, null, 2);
		l.innerHTML = _(a), d.innerHTML = _(o);
		let s = fe(t);
		f.innerHTML = s, f.hidden = !s, p.hidden = !!s, p.textContent = r("No claims in payload.", "payload 中没有声明。"), b.textContent = i || r("No alg", "无 alg"), b.className = \`tw-badge \${I(i) === "none" || I(i) === "unsupported" || I(i) === "missing" ? "is-warn" : "is-ok"}\`, y.textContent = r(\`\${n[0].length} · \${n[1].length} · \${n[2].length} chars\`, \`\${n[0].length} · \${n[1].length} · \${n[2].length} 字符\`), v.textContent = r(\`\${i || "unknown alg"} · \${G.token.length} chars\`, \`\${i || "未知算法"} · \${G.token.length} 字符\`), Z(), ue(), X();
	}, me = (e) => {
		if (!e || e.length < 3) {
			g.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`;
			return;
		}
		let t = Math.max(1, e[0].length + e[1].length + e[2].length), n = (e, t, n) => \`<span class="tw-token-seg \${n}" style="flex:\${Math.max(1, t.length)}" title="\${i(t.length)} chars"><span>\${i(e)}</span></span>\`;
		g.innerHTML = \`\${n(r("Header", "Header"), e[0], "part-header")}<span class="tw-token-dot">.</span>\${n(r("Payload", "Payload"), e[1], "part-payload")}<span class="tw-token-dot">.</span>\${n(e[2] ? r("Signature", "Signature") : r("Empty signature", "空签名"), e[2], "part-sig")}\`, g.style.setProperty("--token-len", \`\${t}\`);
	}, he = (e) => {
		let t = a.value.trim().replace(/^bearer\\s+/i, "").split(".");
		t.length >= 3 ? me(t) : g.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, G = null, l.innerHTML = "", d.innerHTML = "", f.innerHTML = "", f.hidden = !0, p.hidden = !1, p.textContent = r("Fix the token to see claims.", "修正 token 后查看声明。"), h.innerHTML = "", b.textContent = "", b.className = "tw-badge", te.hidden = !1, ne.textContent = e, y.textContent = "", v.textContent = "", K = {
			status: "unverified",
			message: ""
		}, X(), ue(), q("error", r("Invalid JWT", "JWT 无效"));
	}, ge = () => {
		let e = a.value.trim();
		if (!e) {
			Y(), g.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, q("idle", r("Paste a JWT to inspect it", "粘贴 JWT 开始检查"));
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
				e = JSON.parse(new TextDecoder().decode(m(n[0])));
			} catch {
				throw Error(r("Header is not valid Base64URL JSON.", "header 不是有效的 Base64URL JSON。"));
			}
			try {
				i = JSON.parse(new TextDecoder().decode(m(n[1])));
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
			}, K = I(G.alg) === "none" ? {
				status: "none",
				message: r("alg: none has no signature. Treat this token as untrusted.", "alg: none 没有签名，请将此 token 视为不可信。")
			} : {
				status: "unverified",
				message: ""
			}, te.hidden = !0, pe(), q("ok", r("Decoded locally — signature not verified", "已本地解码 — 尚未验证签名")), Q();
		} catch (e) {
			he(e.message || String(e));
		}
	}, Q = () => {
		G && (K.status === "valid" ? q("ok", r("Decoded locally · signature valid", "已本地解码 · 签名有效")) : K.status === "invalid" ? q("error", r("Decoded locally · signature invalid", "已本地解码 · 签名无效")) : K.status === "error" ? q("error", r("Decoded locally · verification failed", "已本地解码 · 验证失败")) : K.status === "none" ? q("idle", r("Decoded locally · unsigned token", "已本地解码 · 未签名 token")) : K.status === "unsupported" ? q("error", r("Decoded locally · unsupported algorithm", "已本地解码 · 不支持的算法")) : q("ok", r("Decoded locally — signature not verified", "已本地解码 — 尚未验证签名")));
	}, _e = async () => {
		if (!G) return;
		let { parts: e, header: t, alg: n, token: i } = G, a = I(n);
		if (a === "none") {
			K = {
				status: "none",
				message: r("alg: none has no signature. Treat this token as untrusted.", "alg: none 没有签名，请将此 token 视为不可信。")
			}, X(), Z(), Q();
			return;
		}
		if (a === "missing" || a === "unsupported") {
			K = {
				status: "unsupported",
				message: r(\`\${n || "This algorithm"} is not supported for local verification. Supported: HS/RS/PS/ES 256–512.\`, \`不支持本地验证 \${n || "该算法"}。支持：HS/RS/PS/ES 256–512。\`)
			}, X(), Z(), Q();
			return;
		}
		if (!window.crypto?.subtle) {
			K = {
				status: "error",
				message: r("WebCrypto is unavailable in this browser context. Use HTTPS or localhost.", "当前浏览器环境不支持 WebCrypto，请使用 HTTPS 或 localhost。")
			}, X(), Z(), Q();
			return;
		}
		if (!e[2]) {
			K = {
				status: "invalid",
				message: r("Signature segment is empty.", "签名段为空。")
			}, X(), Z(), Q();
			return;
		}
		u(R, !0);
		try {
			let i;
			try {
				i = m(e[2]);
			} catch {
				throw Error(r("Signature is not valid Base64URL.", "签名不是有效的 Base64URL。"));
			}
			let o = new TextEncoder().encode(\`\${e[0]}.\${e[1]}\`), s = w.value;
			if (!s.trim()) throw Error(r("Paste the verification key first.", "请先粘贴验证密钥。"));
			let c = !1, l = !1;
			if (a === "hmac") {
				let e = oe(s, N.value), t = D[n];
				l = e.length < Number(n.slice(2)) / 8;
				let r = await crypto.subtle.importKey("raw", e, {
					name: "HMAC",
					hash: t
				}, !1, ["verify"]);
				c = await crypto.subtle.verify("HMAC", r, i, o);
			} else {
				let e = ce(s, t.kid);
				if (a === "rsa") {
					let t = {
						name: "RSASSA-PKCS1-v1_5",
						hash: O[n]
					}, r = e.kind === "jwk" ? await crypto.subtle.importKey("jwk", e.value, t, !1, ["verify"]) : await crypto.subtle.importKey("spki", e.value, t, !1, ["verify"]);
					c = await crypto.subtle.verify(t, r, i, o);
				} else if (a === "pss") {
					let t = Number(n.slice(2)), r = {
						name: "RSA-PSS",
						hash: k[n]
					}, a = e.kind === "jwk" ? await crypto.subtle.importKey("jwk", e.value, r, !1, ["verify"]) : await crypto.subtle.importKey("spki", e.value, r, !1, ["verify"]);
					c = await crypto.subtle.verify({
						name: "RSA-PSS",
						saltLength: t / 8
					}, a, i, o);
				} else {
					let t = A[n], r = {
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
			u(R, !1), X(), Z(), Q();
		}
	}, ve = (e, t = !0) => {
		let n = E[e];
		n && (a.value = n.token, w.value = n.key || "", N.value = "utf8", ge(), t && n.key && _e());
	}, $ = () => G ? JSON.stringify({
		header: G.header,
		payload: G.payload
	}, null, 2) : "";
	a.addEventListener("input", () => {
		de(), ye();
	});
	let ye = o(ge, 110);
	w.addEventListener("input", de), N.addEventListener("change", de), t("[data-jwt-payload-tab]", n).forEach((e) => e.addEventListener("click", () => {
		W = e.dataset.jwtPayloadTab, J();
	})), x.addEventListener("change", () => {
		x.value && ve(x.value, !0), x.value = "";
	}), S.addEventListener("click", () => {
		a.value = "", w.value = "", ge(), a.focus();
	}), C.addEventListener("click", async () => {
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
	}), R.addEventListener("click", _e), w.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), _e());
	}), a.addEventListener("keydown", (e) => {
		(e.metaKey || e.ctrlKey) && e.key === "Enter" && (e.preventDefault(), ge());
	}), le.addEventListener("click", async () => {
		if (!G) return;
		let e = await s(JSON.stringify(G.header, null, 2));
		e && ee(le, r("Copied", "已复制")), q(e ? "ok" : "error", e ? r("Header copied", "已复制 header") : r("Copy failed", "复制失败"));
	}), V.addEventListener("click", async () => {
		if (!G) return;
		let e = await s(JSON.stringify(G.payload, null, 2));
		e && ee(V, r("Copied", "已复制")), q(e ? "ok" : "error", e ? r("Payload copied", "已复制 payload") : r("Copy failed", "复制失败"));
	}), H.addEventListener("click", async () => {
		if (!G) return;
		let e = await s($());
		q(e ? "ok" : "error", e ? r("Decoded JSON copied", "已复制解码 JSON") : r("Copy failed", "复制失败"));
	}), U.addEventListener("click", () => {
		G && (c("decoded-jwt.json", $(), "application/json"), q("ok", r("Download started", "已开始下载")));
	}), J(), g.innerHTML = \`<span class="tw-token-empty">\${i(r("header.payload.signature", "header.payload.signature"))}</span>\`, E.hs256 && (a.value = E.hs256.token, w.value = E.hs256.key, ge());
}
//#endregion
//#region src/ui/tools/base64.js
var z = {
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
function B(e) {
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
			bytes: g(c),
			mime: i,
			isDataUri: a
		};
	} catch {
		throw Error(r("Input is not valid Base64.", "输入不是有效的 Base64。"));
	}
}
function V(n) {
	let i = t("[data-b64-mode]", n), u = t("[data-b64-direction]", n), d = e("[data-b64-direction-group]", n), f = e("[data-b64-text-panel]", n), m = e("[data-b64-file-panel]", n), g = e("[data-b64-input]", n), _ = e("[data-b64-output]", n), te = e("[data-b64-input-title]", n), ne = e("[data-b64-output-title]", n), re = e("[data-b64-input-meta]", n), ie = e("[data-b64-output-meta]", n), v = e("[data-b64-alert]", n), y = e("[data-b64-alert-text]", n), b = e("[data-b64-status]", n), x = e("[data-b64-status-text]", n), S = e("[data-b64-stats]", n), C = e("[data-b64-urlsafe]", n), w = e("[data-b64-wrap]", n), ae = e("[data-b64-swap]", n), T = e("[data-b64-copy]", n), E = e("[data-b64-download]", n), D = e("[data-b64-paste]", n), O = e("[data-b64-clear]", n), k = e("[data-b64-drop]", n), A = e("[data-b64-file]", n), j = e("[data-b64-file-result]", n), M = e("[data-b64-file-empty]", n), N = e("[data-b64-file-output]", n), P = e("[data-b64-file-name]", n), F = e("[data-b64-file-type]", n), I = e("[data-b64-thumb]", n), L = e("[data-b64-copy-file]", n), oe = e("[data-b64-copy-uri]", n), se = e("[data-b64-download-file]", n), ce = e("[data-b64-decode-input]", n), R = e("[data-b64-decode-file]", n), V = e("[data-b64-decode-result]", n), H = "text", U = "encode", W = null, G = (e, t) => {
		b.classList.toggle("is-ok", e === "ok"), b.classList.toggle("is-error", e === "error"), x.textContent = t;
	}, K = (e) => {
		if (!e) {
			v.hidden = !0, y.textContent = "";
			return;
		}
		v.hidden = !1, y.textContent = e;
	}, q = () => {
		i.forEach((e) => {
			let t = e.dataset.b64Mode === H;
			e.classList.toggle("is-active", t), e.setAttribute("aria-selected", t ? "true" : "false");
		}), u.forEach((e) => {
			let t = e.dataset.b64Direction === U;
			e.classList.toggle("is-active", t), e.setAttribute("aria-pressed", t ? "true" : "false");
		}), d.hidden = H === "file", f.hidden = H !== "text", m.hidden = H !== "file";
		let e = H === "text" && U === "decode";
		C.disabled = e, w.disabled = e, H === "text" && (te.textContent = U === "encode" ? r("Plain text", "原始文本") : r("Base64 input", "Base64 输入"), ne.textContent = U === "encode" ? r("Base64 output", "Base64 输出") : r("Decoded text", "解码文本"), g.placeholder = U === "encode" ? r("Type or paste text — Chinese and emoji are supported.", "输入或粘贴文本，支持中文和 emoji。") : r("Paste Base64, Base64URL, or a data: URI with ;base64.", "粘贴 Base64、Base64URL 或带 ;base64 的 data: URI。"), _.placeholder = U === "encode" ? r("Base64 appears here", "Base64 会显示在这里") : r("Decoded text appears here", "解码文本会显示在这里"));
	}, J = () => {
		let e = g.value;
		if (K(""), !e.trim()) {
			_.value = "", re.textContent = "", ie.textContent = "", S.textContent = "", G("idle", U === "encode" ? r("Waiting for text", "等待输入文本") : r("Waiting for Base64", "等待输入 Base64"));
			return;
		}
		try {
			if (U === "encode") {
				let t = new TextEncoder().encode(e), n = h(t);
				C.checked && (n = n.replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "")), w.checked && (n = B(n)), _.value = n;
				let i = Array.from(e).length;
				re.textContent = r(\`\${i} chars · \${a(t.length)}\`, \`\${i} 字符 · \${a(t.length)}\`), ie.textContent = r(\`\${n.length} chars\`, \`\${n.length} 字符\`), S.textContent = r(\`\${a(t.length)} → \${n.length} Base64 chars\`, \`\${a(t.length)} → \${n.length} 个 Base64 字符\`), G("ok", t.length ? r("Encoded in your browser", "已在浏览器本地编码") : r("Waiting for text", "等待输入文本"));
			} else {
				let t = le(e, !0), n = "";
				if (t.bytes.length) try {
					n = new TextDecoder("utf-8", { fatal: !0 }).decode(t.bytes);
				} catch {
					throw Error(r("Decoded bytes are not valid UTF-8 text. Switch to File mode and use “Decode Base64 to a file” for binary data.", "解码结果不是有效的 UTF-8 文本。二进制数据请切换到「文件」模式，使用「Base64 解码为文件」。"));
				}
				_.value = n, re.textContent = r(\`\${e.replace(/\\s+/g, "").length} Base64 chars\`, \`\${e.replace(/\\s+/g, "").length} 个 Base64 字符\`), ie.textContent = r(\`\${Array.from(n).length} chars · \${a(t.bytes.length)}\`, \`\${Array.from(n).length} 字符 · \${a(t.bytes.length)}\`), S.textContent = r(\`\${a(t.bytes.length)} decoded text\`, \`解码出 \${a(t.bytes.length)} 文本\`), G("ok", r("Decoded in your browser", "已在浏览器本地解码"));
			}
		} catch (e) {
			_.value = "", ie.textContent = "", S.textContent = "", K(e?.message || String(e)), G("error", U === "encode" ? r("Encoding failed", "编码失败") : r("Invalid Base64", "Base64 无效"));
		}
	}, Y = o(J, 70), X = async (e) => {
		if (K(""), V.textContent = "", e) {
			if (e.size > 20971520) {
				K(r(\`File is too large (\${a(e.size)}). Limit is 20 MB.\`, \`文件过大（\${a(e.size)}），上限 20 MB。\`)), G("error", r("File too large", "文件过大"));
				return;
			}
			try {
				let t = await e.arrayBuffer(), n = new Uint8Array(t), i = h(n), o = i;
				if (C.checked && (o = o.replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "")), w.checked && (o = B(o)), W = {
					file: e,
					bytes: n,
					standard: i,
					encoded: o,
					mime: e.type || "application/octet-stream"
				}, N.value = o, P.textContent = e.name, F.textContent = \`\${e.type || r("unknown type", "未知类型")} · \${a(e.size)} · \${o.length} Base64 chars\`, I.innerHTML = "", (e.type || "").startsWith("image/")) {
					let e = document.createElement("img");
					e.alt = "", e.src = \`data:\${W.mime};base64,\${i}\`, I.appendChild(e);
				} else {
					let t = document.createElement("span");
					t.className = "tw-file-glyph", t.textContent = (e.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase(), I.appendChild(t);
				}
				j.hidden = !1, M.hidden = !0, S.textContent = r(\`\${a(e.size)} → \${o.length} Base64 chars\`, \`\${a(e.size)} → \${o.length} 个 Base64 字符\`), G("ok", r(\`\${e.name} encoded in your browser\`, \`已在浏览器本地编码 \${e.name}\`));
			} catch (e) {
				K(e?.message || String(e)), G("error", r("Could not read file", "无法读取文件"));
			}
		}
	};
	i.forEach((e) => e.addEventListener("click", () => {
		H = e.dataset.b64Mode, q(), H === "text" && J();
	})), u.forEach((e) => e.addEventListener("click", () => {
		U = e.dataset.b64Direction, K(""), q(), J();
	})), g.addEventListener("input", Y), C.addEventListener("change", () => {
		H === "text" && J(), W && X(W.file);
	}), w.addEventListener("change", () => {
		H === "text" && J(), W && X(W.file);
	}), ae.addEventListener("click", () => {
		H === "text" && (_.value && (g.value = _.value), U = U === "encode" ? "decode" : "encode", K(""), q(), J());
	}), T.addEventListener("click", async () => {
		if (!_.value) return;
		let e = await s(_.value);
		e && ee(T, r("Copied", "已复制")), G(e ? "ok" : "error", e ? r("Result copied", "已复制结果") : r("Copy failed", "复制失败"));
	}), E.addEventListener("click", () => {
		_.value && (c(U === "encode" ? "encoded.txt" : "decoded.txt", _.value, "text/plain;charset=utf-8"), G("ok", r("Download started", "已开始下载")));
	}), D.addEventListener("click", async () => {
		try {
			if (U === "encode" && navigator.clipboard?.readText) {
				let e = await navigator.clipboard.readText();
				if (e) {
					g.value = e, J();
					return;
				}
			}
			g.focus(), G("idle", r("Press Cmd/Ctrl+V in the input", "请在输入框按 Cmd/Ctrl+V"));
		} catch {
			g.focus(), G("idle", r("Clipboard blocked — press Cmd/Ctrl+V instead", "剪贴板权限受限，请直接按 Cmd/Ctrl+V"));
		}
	}), O.addEventListener("click", () => {
		H === "text" ? (g.value = "", _.value = "", K(""), J(), g.focus()) : (W = null, N.value = "", j.hidden = !0, M.hidden = !1, ce.value = "", V.textContent = "", K(""), S.textContent = "", G("idle", r("Waiting for a file", "等待选择文件")), A.value = "");
	}), k.addEventListener("click", () => A.click()), k.addEventListener("keydown", (e) => {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), A.click());
	}), A.addEventListener("change", async () => {
		let e = A.files?.[0];
		e && await X(e), A.value = "";
	}), p(n, async (e) => {
		e && (H = "file", q(), await X(e));
	}), L.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(W.encoded);
		G(e ? "ok" : "error", e ? r("Base64 copied", "已复制 Base64") : r("Copy failed", "复制失败"));
	}), oe.addEventListener("click", async () => {
		if (!W) return;
		let e = await s(\`data:\${W.mime};base64,\${W.standard}\`);
		G(e ? "ok" : "error", e ? r("Data URI copied", "已复制 Data URI") : r("Copy failed", "复制失败"));
	}), se.addEventListener("click", () => {
		W && (c(\`\${W.file.name}.base64.txt\`, W.encoded, "text/plain;charset=utf-8"), G("ok", r("Download started", "已开始下载")));
	}), R.addEventListener("click", () => {
		K(""), V.textContent = "";
		try {
			let e = le(ce.value, !0);
			if (!e.bytes.length) throw Error(r("Paste Base64 or a data URI first.", "请先粘贴 Base64 或 data URI。"));
			let t = (e.mime, e.mime), n = z[t] || "bin";
			l(\`\${e.isDataUri ? "decoded-from-data-uri" : "decoded"}.\${n}\`, new Blob([e.bytes], { type: t })), V.textContent = r(\`Downloaded \${a(e.bytes.length)} as \${n.toUpperCase()}\`, \`已下载 \${a(e.bytes.length)}，格式 \${n.toUpperCase()}\`), S.textContent = r(\`\${a(e.bytes.length)} decoded → file\`, \`\${a(e.bytes.length)} 已解码为文件\`), G("ok", r("File decoded in your browser", "已在浏览器本地解码为文件"));
		} catch (e) {
			K(e?.message || String(e)), G("error", r("Could not decode file", "无法解码文件"));
		}
	}), q(), J();
}
//#endregion
//#region src/ui/tools-app.js
function H() {
	document.querySelectorAll("[data-tool-root]").forEach((e) => {
		let t = e.dataset.tool;
		try {
			t === "json" ? x(e) : t === "regex" ? T(e) : t === "jwt" ? R(e) : t === "base64" && V(e);
		} catch (e) {
			console.error("Tool failed to initialize:", t, e);
		}
	});
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", H, { once: !0 }) : H();
//#endregion
`;