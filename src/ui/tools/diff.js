import { $, $$, tr, escapeHtml, debounce, copyText, downloadText, readFileText, bindDrop, formatBytes, flash, trackTool } from './shared.js';

function myers(a, b) {
  const n = a.length;
  const m = b.length;
  if (!n) return b.map((_, j) => ({ type: 'insert', b: j }));
  if (!m) return a.map((_, i) => ({ type: 'delete', a: i }));
  const max = Math.min(n + m, 2000);
  const offset = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace = [null];
  let found = false;
  let dFound = 0;
  for (let d = 0; d <= max; d += 1) {
    if (d > 0) {
      const prev = new Int32Array(2 * d - 1);
      for (let k = -(d - 1); k <= d - 1; k += 2) prev[k + (d - 1)] = v[offset + k];
      trace.push(prev);
    }
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) x = v[offset + k + 1];
      else x = v[offset + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        found = true;
        dFound = d;
        break;
      }
    }
    if (found) break;
  }
  if (!found) {
    const fallback = [];
    for (let i = 0; i < n; i += 1) fallback.push({ type: 'delete', a: i });
    for (let j = 0; j < m; j += 1) fallback.push({ type: 'insert', b: j });
    return fallback;
  }
  const ops = [];
  let x = n;
  let y = m;
  for (let d = dFound; d >= 0; d -= 1) {
    if (d === 0) {
      while (x > 0 && y > 0) {
        x -= 1;
        y -= 1;
        ops.push({ type: 'equal', a: x, b: y });
      }
      break;
    }
    const vp = trace[d];
    const get = (k) => vp[k + (d - 1)];
    const k = x - y;
    let prevK;
    if (k === -d || (k !== d && get(k - 1) < get(k + 1))) prevK = k + 1;
    else prevK = k - 1;
    const prevX = get(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      x -= 1;
      y -= 1;
      ops.push({ type: 'equal', a: x, b: y });
    }
    if (x === prevX) {
      y -= 1;
      ops.push({ type: 'insert', b: y });
    } else {
      x -= 1;
      ops.push({ type: 'delete', a: x });
    }
  }
  return ops.reverse();
}

export function diffLines(a, b) {
  const n = a.length;
  const m = b.length;
  let start = 0;
  while (start < n && start < m && a[start] === b[start]) start += 1;
  let endA = n;
  let endB = m;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA -= 1;
    endB -= 1;
  }
  const ops = [];
  for (let i = 0; i < start; i += 1) ops.push({ type: 'equal', a: i, b: i });
  for (const op of myers(a.slice(start, endA), b.slice(start, endB))) {
    if (op.type === 'equal') ops.push({ type: 'equal', a: start + op.a, b: start + op.b });
    else if (op.type === 'delete') ops.push({ type: 'delete', a: start + op.a });
    else ops.push({ type: 'insert', b: start + op.b });
  }
  for (let k = 0; k < n - endA; k += 1) ops.push({ type: 'equal', a: endA + k, b: endB + k });
  return ops;
}

function tokenize(line) {
  return line.match(/\s+|[A-Za-z0-9_]+|[^\sA-Za-z0-9_]/gu) || [];
}

function tokenKey(token, ignoreCase) {
  return ignoreCase ? token.toLowerCase() : token;
}

function diffTokens(a, b, ignoreCase) {
  const n = a.length;
  const m = b.length;
  if (!n) return b.map((_, j) => ({ type: 'insert', b: j }));
  if (!m) return a.map((_, i) => ({ type: 'delete', a: i }));
  if (n * m > 1000000) {
    const fallback = [];
    for (let i = 0; i < n; i += 1) fallback.push({ type: 'delete', a: i });
    for (let j = 0; j < m; j += 1) fallback.push({ type: 'insert', b: j });
    return fallback;
  }
  const cols = m + 1;
  const dp = new Uint16Array((n + 1) * cols);
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (tokenKey(a[i], ignoreCase) === tokenKey(b[j], ignoreCase)) dp[i * cols + j] = dp[(i + 1) * cols + j + 1] + 1;
      else dp[i * cols + j] = Math.max(dp[(i + 1) * cols + j], dp[i * cols + j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (tokenKey(a[i], ignoreCase) === tokenKey(b[j], ignoreCase)) {
      ops.push({ type: 'equal', a: i, b: j });
      i += 1;
      j += 1;
    } else if (dp[(i + 1) * cols + j] >= dp[i * cols + j + 1]) {
      ops.push({ type: 'delete', a: i });
      i += 1;
    } else {
      ops.push({ type: 'insert', b: j });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ type: 'delete', a: i });
    i += 1;
  }
  while (j < m) {
    ops.push({ type: 'insert', b: j });
    j += 1;
  }
  return ops;
}

function wordDiff(oldLine, newLine, ignoreCase) {
  const ta = tokenize(oldLine);
  const tb = tokenize(newLine);
  const ops = diffTokens(ta, tb, ignoreCase);
  let oldHtml = '';
  let newHtml = '';
  for (const op of ops) {
    if (op.type === 'equal') {
      const value = escapeHtml(ta[op.a]);
      oldHtml += value;
      newHtml += value;
    } else if (op.type === 'delete') {
      oldHtml += `<span class="dw-word-del">${escapeHtml(ta[op.a])}</span>`;
    } else {
      newHtml += `<span class="dw-word-ins">${escapeHtml(tb[op.b])}</span>`;
    }
  }
  return { oldHtml, newHtml };
}

function normalizeLine(line, ignoreWhitespace, ignoreCase) {
  let value = line;
  if (ignoreWhitespace) value = value.replace(/[ \t]+/g, ' ').trim();
  if (ignoreCase) value = value.toLowerCase();
  return value;
}

export function buildDiffRows(linesA, linesB, { ignoreWhitespace = false, ignoreCase = false } = {}) {
  const normA = linesA.map((line) => normalizeLine(line, ignoreWhitespace, ignoreCase));
  const normB = linesB.map((line) => normalizeLine(line, ignoreWhitespace, ignoreCase));
  const ops = diffLines(normA, normB);
  const rows = [];
  let index = 0;
  let additions = 0;
  let deletions = 0;
  let blocks = 0;
  while (index < ops.length) {
    const op = ops[index];
    if (op.type === 'equal') {
      rows.push({
        type: 'equal',
        old: { n: op.a + 1, text: linesA[op.a] },
        new: { n: op.b + 1, text: linesB[op.b] },
      });
      index += 1;
      continue;
    }
    const dels = [];
    const ins = [];
    while (index < ops.length && ops[index].type !== 'equal') {
      if (ops[index].type === 'delete') dels.push(ops[index].a);
      else ins.push(ops[index].b);
      index += 1;
    }
    blocks += 1;
    const max = Math.max(dels.length, ins.length);
    for (let k = 0; k < max; k += 1) {
      const hasOld = k < dels.length;
      const hasNew = k < ins.length;
      if (hasOld && hasNew) {
        const oldLine = linesA[dels[k]];
        const newLine = linesB[ins[k]];
        const words = wordDiff(oldLine, newLine, ignoreCase);
        rows.push({
          type: 'change',
          old: { n: dels[k] + 1, text: oldLine, html: words.oldHtml },
          new: { n: ins[k] + 1, text: newLine, html: words.newHtml },
        });
        deletions += 1;
        additions += 1;
      } else if (hasOld) {
        rows.push({ type: 'delete', old: { n: dels[k] + 1, text: linesA[dels[k]] } });
        deletions += 1;
      } else {
        rows.push({ type: 'insert', new: { n: ins[k] + 1, text: linesB[ins[k]] } });
        additions += 1;
      }
    }
  }
  return { rows, stats: { additions, deletions, blocks, unchanged: rows.filter((row) => row.type === 'equal').length } };
}

export function buildPatch(rows) {
  const entries = [];
  let oldN = 1;
  let newN = 1;
  rows.forEach((row) => {
    if (row.type === 'equal') {
      entries.push({ type: 'equal', text: row.old.text, oldN, newN });
      oldN += 1;
      newN += 1;
    } else if (row.type === 'change') {
      entries.push({ type: 'delete', text: row.old.text, oldN, newN });
      entries.push({ type: 'insert', text: row.new.text, oldN, newN });
      oldN += 1;
      newN += 1;
    } else if (row.type === 'delete') {
      entries.push({ type: 'delete', text: row.old.text, oldN, newN });
      oldN += 1;
    } else {
      entries.push({ type: 'insert', text: row.new.text, oldN, newN });
      newN += 1;
    }
  });
  const isChanged = (entry) => entry.type !== 'equal';
  if (!entries.some(isChanged)) return '';
  const blocks = [];
  let i = 0;
  while (i < entries.length) {
    if (!isChanged(entries[i])) {
      i += 1;
      continue;
    }
    let start = i;
    while (start > 0 && !isChanged(entries[start - 1]) && start > i - 10) {
      if (entries.slice(Math.max(0, start - 1), i).filter((entry) => !isChanged(entry)).length > 3) break;
      start -= 1;
      if (entries.slice(start, i).filter((entry) => !isChanged(entry)).length >= 3) break;
    }
    let end = i;
    while (end < entries.length && isChanged(entries[end])) end += 1;
    const afterStart = end;
    let context = 0;
    while (end < entries.length && !isChanged(entries[end]) && context < 3) {
      end += 1;
      context += 1;
    }
    if (end === afterStart) end = afterStart;
    blocks.push([start, end]);
    i = end;
  }
  const merged = [];
  for (const block of blocks) {
    const last = merged[merged.length - 1];
    if (last && block[0] <= last[1]) last[1] = Math.max(last[1], block[1]);
    else merged.push([...block]);
  }
  const lines = ['--- original', '+++ modified'];
  for (const [from, to] of merged) {
    const hunkEntries = entries.slice(from, to);
    const oldCount = hunkEntries.filter((entry) => entry.type !== 'insert').length;
    const newCount = hunkEntries.filter((entry) => entry.type !== 'delete').length;
    const oldStart = hunkEntries.find((entry) => entry.type !== 'insert')?.oldN ?? hunkEntries[0].oldN;
    const newStart = hunkEntries.find((entry) => entry.type !== 'delete')?.newN ?? hunkEntries[0].newN;
    lines.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`);
    for (const entry of hunkEntries) {
      const sign = entry.type === 'equal' ? ' ' : entry.type === 'delete' ? '-' : '+';
      lines.push(`${sign}${entry.text}`);
    }
  }
  return lines.join('\n');
}

function makeSample() {
  return {
    a: 'service: oh-my-share\nversion: 1.5.0\nregion: auto\nfeatures:\n  - paste-html\n  - custom-slugs\n  - gallery\nlimits:\n  anonymous_ttl_days: 7\n  max_upload_mb: 2\ntimeout_seconds: 30\nretry: 2',
    b: 'service: oh-my-share\nversion: 1.6.0\nregion: auto\nfeatures:\n  - paste-html\n  - custom-slugs\n  - gallery\n  - tools-workbench\nlimits:\n  anonymous_ttl_days: 7\n  max_upload_mb: 2\ntimeout_seconds: 45\nretry: 3\nrelease_channel: stable',
  };
}

function lineCount(text) {
  if (!text) return 0;
  return text.split('\n').length;
}

function gutterHtml(count) {
  let html = '';
  for (let i = 1; i <= count; i += 1) html += `<span>${i}</span>`;
  return html;
}

export function initDiff(root) {
  const inputA = $('[data-dw-a]', root);
  const inputB = $('[data-dw-b]', root);
  const gutterA = $('[data-dw-a-gutter]', root);
  const gutterB = $('[data-dw-b-gutter]', root);
  const metaA = $('[data-dw-a-meta]', root);
  const metaB = $('[data-dw-b-meta]', root);
  const resultEl = $('[data-dw-result]', root);
  const emptyEl = $('[data-dw-empty]', root);
  const alert = $('[data-dw-alert]', root);
  const alertText = $('[data-dw-alert-text]', root);
  const status = $('[data-dw-status]', root);
  const statusText = $('[data-dw-status-text]', root);
  const statsEl = $('[data-dw-stats]', root);
  const ignoreWs = $('[data-dw-ignore-ws]', root);
  const ignoreCase = $('[data-dw-ignore-case]', root);
  const copyBtn = $('[data-dw-copy]', root);
  const downloadBtn = $('[data-dw-download]', root);
  const swapBtn = $('[data-dw-swap]', root);
  const sampleBtn = $('[data-dw-sample]', root);
  const clearBtn = $('[data-dw-clear]', root);
  const fileA = $('[data-dw-file-a]', root);
  const fileB = $('[data-dw-file-b]', root);
  const uploadA = $('[data-dw-upload-a]', root);
  const uploadB = $('[data-dw-upload-b]', root);
  const paneA = $('[data-dw-pane="a"]', root);
  const paneB = $('[data-dw-pane="b"]', root);

  let view = window.matchMedia('(max-width: 700px)').matches ? 'unified' : 'split';
  let rows = [];
  let currentPatch = '';
  let stats = { additions: 0, deletions: 0, blocks: 0, unchanged: 0 };

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };

  const syncScroll = (input, gutter) => {
    gutter.style.transform = `translateY(-${input.scrollTop}px)`;
  };

  const refreshGutters = () => {
    gutterA.innerHTML = gutterHtml(lineCount(inputA.value));
    gutterB.innerHTML = gutterHtml(lineCount(inputB.value));
    metaA.textContent = tr(`${lineCount(inputA.value)} lines · ${formatBytes(new TextEncoder().encode(inputA.value).length)}`, `${lineCount(inputA.value)} 行 · ${formatBytes(new TextEncoder().encode(inputA.value).length)}`);
    metaB.textContent = tr(`${lineCount(inputB.value)} lines · ${formatBytes(new TextEncoder().encode(inputB.value).length)}`, `${lineCount(inputB.value)} 行 · ${formatBytes(new TextEncoder().encode(inputB.value).length)}`);
    syncScroll(inputA, gutterA);
    syncScroll(inputB, gutterB);
  };

  const syncView = () => {
    $$('[data-dw-view]', root).forEach((btn) => {
      const active = btn.dataset.dwView === view;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    resultEl.classList.toggle('dw-split', view === 'split');
  };

  const renderResult = () => {
    if (!rows.length) {
      resultEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    if (view === 'split') {
      const html = rows.map((row) => {
        const oldCell = row.old
          ? `<div class="dw-cell dw-old"><span class="dw-ln">${row.old.n}</span><span class="dw-code ${row.type === 'equal' ? '' : 'dw-del'}">${row.type === 'equal' ? escapeHtml(row.old.text) : (row.old.html ?? escapeHtml(row.old.text))}</span></div>`
          : '<div class="dw-cell dw-old is-empty"><span class="dw-ln"></span><span class="dw-code"></span></div>';
        const newCell = row.new
          ? `<div class="dw-cell dw-new"><span class="dw-ln">${row.new.n}</span><span class="dw-code ${row.type === 'equal' ? '' : 'dw-ins'}">${row.type === 'equal' ? escapeHtml(row.new.text) : (row.new.html ?? escapeHtml(row.new.text))}</span></div>`
          : '<div class="dw-cell dw-new is-empty"><span class="dw-ln"></span><span class="dw-code"></span></div>';
        return `<div class="dw-row dw-row-${row.type}">${oldCell}${newCell}</div>`;
      }).join('');
      resultEl.innerHTML = `<div class="dw-split-view">${html}</div>`;
    } else {
      const html = rows.map((row) => {
        if (row.type === 'equal') return `<div class="dw-line dw-line-equal"><span class="dw-ln">${row.old.n}</span><span class="dw-sign"> </span><code>${escapeHtml(row.old.text)}</code></div>`;
        if (row.type === 'change') {
          return `<div class="dw-line dw-line-del"><span class="dw-ln">${row.old.n}</span><span class="dw-sign">-</span><code>${row.old.html}</code></div><div class="dw-line dw-line-ins"><span class="dw-ln">${row.new.n}</span><span class="dw-sign">+</span><code>${row.new.html}</code></div>`;
        }
        if (row.type === 'delete') return `<div class="dw-line dw-line-del"><span class="dw-ln">${row.old.n}</span><span class="dw-sign">-</span><code>${escapeHtml(row.old.text)}</code></div>`;
        return `<div class="dw-line dw-line-ins"><span class="dw-ln">${row.new.n}</span><span class="dw-sign">+</span><code>${escapeHtml(row.new.text)}</code></div>`;
      }).join('');
      resultEl.innerHTML = `<div class="dw-unified">${html}</div>`;
    }
  };

  const update = () => {
    const a = inputA.value;
    const b = inputB.value;
    refreshGutters();
    alert.hidden = true;
    const bytesA = new TextEncoder().encode(a).length;
    const bytesB = new TextEncoder().encode(b).length;
    if (bytesA > 2 * 1024 * 1024 || bytesB > 2 * 1024 * 1024 || lineCount(a) > 5000 || lineCount(b) > 5000) {
      rows = [];
      currentPatch = '';
      renderResult();
      alert.hidden = false;
      alertText.textContent = tr('Each side is limited to 2 MB and 5,000 lines to keep live comparison responsive.', '为保证实时对比流畅，每侧限制 2 MB 和 5,000 行。');
      statsEl.textContent = '';
      setStatus('error', tr('Input too large', '输入过大'));
      return;
    }
    if (!a && !b) {
      rows = [];
      currentPatch = '';
      renderResult();
      statsEl.textContent = '';
      setStatus('idle', tr('Waiting for two texts', '等待输入两段文本'));
      return;
    }
    const start = performance.now();
    const built = buildDiffRows(a.split('\n'), b.split('\n'), { ignoreWhitespace: ignoreWs.checked, ignoreCase: ignoreCase.checked });
    rows = built.rows;
    stats = built.stats;
    currentPatch = buildPatch(rows);
    const elapsed = Math.max(1, Math.round(performance.now() - start));
    renderResult();
    statsEl.textContent = tr(`+${stats.additions} -${stats.deletions} · ${stats.blocks} blocks · ${elapsed} ms`, `+${stats.additions} -${stats.deletions} · ${stats.blocks} 处差异 · ${elapsed} ms`);
    if (!stats.additions && !stats.deletions) setStatus('ok', tr('Identical — no differences', '内容完全一致'));
    else setStatus('ok', tr(`${stats.additions + stats.deletions} changed lines found`, `发现 ${stats.additions + stats.deletions} 行差异`));
  };

  const debouncedUpdate = debounce(update, 140);

  const loadSample = () => {
    const sample = makeSample();
    inputA.value = sample.a;
    inputB.value = sample.b;
    update();
    setStatus('ok', tr('Sample loaded', '已载入示例'));
  };

  const readInto = async (side, file) => {
    try {
      const text = await readFileText(file, 2 * 1024 * 1024);
      if (side === 'a') inputA.value = text;
      else inputB.value = text;
      update();
      trackTool(root, 'upload');
      setStatus('ok', tr(`Loaded ${file.name}`, `已载入 ${file.name}`));
    } catch (error) {
      alert.hidden = false;
      alertText.textContent = error?.message || String(error);
      setStatus('error', tr('Could not load file', '无法载入文件'));
    }
  };

  const copyPatch = async () => {
    if (!currentPatch) {
      setStatus('idle', tr('No differences to copy', '没有差异可复制'));
      return;
    }
    const ok = await copyText(currentPatch);
    if (ok) flash(copyBtn, tr('Copied', '已复制'));
    setStatus(ok ? 'ok' : 'error', ok ? tr('Unified patch copied', '已复制统一补丁') : tr('Copy failed', '复制失败'));
  };

  const downloadPatch = () => {
    if (!currentPatch) {
      setStatus('idle', tr('No differences to download', '没有差异可下载'));
      return;
    }
    downloadText('changes.patch', currentPatch, 'text/x-diff;charset=utf-8');
    setStatus('ok', tr('Download started', '已开始下载'));
  };

  inputA.addEventListener('input', () => {
    refreshGutters();
    debouncedUpdate();
  });
  inputB.addEventListener('input', () => {
    refreshGutters();
    debouncedUpdate();
  });
  inputA.addEventListener('scroll', () => syncScroll(inputA, gutterA), { passive: true });
  inputB.addEventListener('scroll', () => syncScroll(inputB, gutterB), { passive: true });
  root.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      debouncedUpdate.flush();
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      downloadPatch();
    }
  });
  $$('[data-dw-view]', root).forEach((btn) => btn.addEventListener('click', () => {
    view = btn.dataset.dwView;
    syncView();
    renderResult();
  }));
  ignoreWs.addEventListener('change', update);
  ignoreCase.addEventListener('change', update);
  copyBtn.addEventListener('click', copyPatch);
  downloadBtn.addEventListener('click', downloadPatch);
  swapBtn.addEventListener('click', () => {
    const a = inputA.value;
    inputA.value = inputB.value;
    inputB.value = a;
    update();
  });
  sampleBtn.addEventListener('click', loadSample);
  clearBtn.addEventListener('click', () => {
    inputA.value = '';
    inputB.value = '';
    update();
    inputA.focus();
  });
  uploadA.addEventListener('click', () => fileA.click());
  uploadB.addEventListener('click', () => fileB.click());
  fileA.addEventListener('change', async () => {
    const file = fileA.files?.[0];
    if (file) await readInto('a', file);
    fileA.value = '';
  });
  fileB.addEventListener('change', async () => {
    const file = fileB.files?.[0];
    if (file) await readInto('b', file);
    fileB.value = '';
  });
  bindDrop(paneA, (file) => readInto('a', file));
  bindDrop(paneB, (file) => readInto('b', file));

  syncView();
  if (inputA.value === '' && inputB.value === '') loadSample();
  else update();
}
