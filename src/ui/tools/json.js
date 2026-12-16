import { $, $$, tr, escapeHtml, formatBytes, debounce, copyText, downloadText, readFileText, bindDrop, lineNumbers, flash } from './shared.js';

export function highlightJson(raw) {
  const text = String(raw ?? '');
  const re = /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*")(\s*:)?|\b(?:true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  let out = '';
  let last = 0;
  let match;
  while ((match = re.exec(text)) !== null) {
    out += escapeHtml(text.slice(last, match.index));
    const token = match[0];
    if (match[1]) {
      out += `<span class="${match[2] ? 'tok-key' : 'tok-string'}">${escapeHtml(match[1])}</span>`;
      if (match[2]) out += `<span class="tok-punct">${escapeHtml(match[2])}</span>`;
    } else if (token === 'true' || token === 'false') {
      out += `<span class="tok-bool">${token}</span>`;
    } else if (token === 'null') {
      out += `<span class="tok-null">${token}</span>`;
    } else {
      out += `<span class="tok-number">${token}</span>`;
    }
    last = match.index + token.length;
  }
  out += escapeHtml(text.slice(last));
  return out;
}

function makeSample() {
  return JSON.stringify({
    service: 'Oh My Share',
    version: 2,
    billing: { active: true, plan: 'free' },
    tools: [
      { id: 'json', name: 'JSON Workbench', local: true },
      { id: 'regex', name: 'Regex Workbench', local: true },
      { id: 'jwt', name: 'JWT Inspector', local: true },
      { id: 'base64', name: 'Base64 Studio', local: true },
    ],
    limits: { maxSizeMb: 8, keyboardShortcuts: true },
    meta: { updated: '2026-01-01T00:00:00Z', tags: ['developer', 'browser', 'private'] },
  }, null, 2);
}

function sortDeep(value) {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') {
    const out = {};
    Object.keys(value).sort((a, b) => a.localeCompare(b)).forEach((key) => { out[key] = sortDeep(value[key]); });
    return out;
  }
  return value;
}

function measure(value) {
  let keys = 0;
  let depth = 0;
  const visit = (node, level) => {
    if (Array.isArray(node)) {
      depth = Math.max(depth, level);
      node.forEach((item) => visit(item, level + 1));
      return;
    }
    if (node && typeof node === 'object') {
      depth = Math.max(depth, level);
      const entries = Object.entries(node);
      keys += entries.length;
      entries.forEach(([, item]) => visit(item, level + 1));
      return;
    }
    depth = Math.max(depth, level);
  };
  visit(value, 1);
  return { keys, depth };
}

function parseErrorInfo(error, source) {
  const message = String(error?.message || error || 'Invalid JSON');
  let line = 0;
  let column = 0;
  let position = -1;
  const lineCol = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineCol) {
    line = Number(lineCol[1]);
    column = Number(lineCol[2]);
  }
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) position = Number(posMatch[1]);
  if ((!line || !column) && position >= 0) {
    const before = source.slice(0, Math.min(position, source.length));
    const rows = before.split('\n');
    line = rows.length;
    column = rows[rows.length - 1].length + 1;
  }
  if (position < 0 && line > 0) {
    const rows = source.split('\n');
    let offset = 0;
    for (let i = 0; i < Math.min(line - 1, rows.length); i += 1) offset += rows[i].length + 1;
    position = offset + Math.max(0, column - 1);
  }
  if (!line) {
    line = 1;
    column = 1;
    position = 0;
  }
  return { message, line, column, position };
}

function typeLabel(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function valueClass(value) {
  if (value === null) return 'tok-null';
  if (typeof value === 'string') return 'tok-string';
  if (typeof value === 'number') return 'tok-number';
  if (typeof value === 'boolean') return 'tok-bool';
  return '';
}

function primitiveText(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  return String(value);
}

export function initJson(root) {
  const input = $('[data-json-input]', root);
  const highlight = $('[data-json-highlight]', root);
  const gutter = $('[data-json-gutter]', root);
  const inputMeta = $('[data-json-input-meta]', root);
  const output = $('[data-json-output]', root);
  const outputScroll = $('[data-json-output-scroll]', root);
  const outGutter = $('[data-json-out-gutter]', root);
  const codeEmpty = $('[data-json-code-empty]', root);
  const codeView = $('[data-json-code-view]', root);
  const treeView = $('[data-json-tree-view]', root);
  const tree = $('[data-json-tree]', root);
  const treeEmpty = $('[data-json-tree-empty]', root);
  const treeMeta = $('[data-json-tree-meta]', root);
  const filterInput = $('[data-json-filter]', root);
  const alert = $('[data-json-alert]', root);
  const alertText = $('[data-json-alert-text]', root);
  const alertJump = $('[data-json-jump]', root);
  const status = $('[data-json-status]', root);
  const statusText = $('[data-json-status-text]', root);
  const stats = $('[data-json-stats]', root);
  const fileInput = $('[data-json-file]', root);
  const copyBtn = $('[data-json-copy]', root);
  const downloadBtn = $('[data-json-download]', root);
  const formatBtn = $('[data-json-format]', root);
  const sampleBtn = $('[data-json-sample]', root);
  const clearBtn = $('[data-json-clear]', root);
  const uploadBtn = $('[data-json-upload-btn]', root);
  const pasteBtn = $('[data-json-paste]', root);
  const indentSelect = $('[data-json-indent]', root);
  const sortCheck = $('[data-json-sort]', root);

  let mode = 'pretty';
  let view = 'code';
  let outputText = '';
  let parsedValue;
  let hasValue = false;
  let lastError = null;
  let treeCount = 0;
  let treeTruncated = false;

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };

  const syncInputScroll = () => {
    highlight.parentElement.scrollTop = input.scrollTop;
    highlight.parentElement.scrollLeft = input.scrollLeft;
    gutter.style.transform = `translateY(-${input.scrollTop}px)`;
  };

  const syncOutputScroll = () => {
    outGutter.style.transform = `translateY(-${outputScroll.scrollTop}px)`;
  };

  const markInputError = (line) => {
    $$('span', gutter).forEach((span) => {
      span.classList.toggle('is-error-line', Boolean(line) && Number(span.textContent) === line);
    });
  };

  const renderInputHighlight = () => {
    const text = input.value;
    highlight.innerHTML = highlightJson(text);
    const lines = text.split('\n').length;
    gutter.innerHTML = lineNumbers(lines);
    inputMeta.textContent = tr(`${lines} ${lines === 1 ? 'line' : 'lines'} · ${formatBytes(new TextEncoder().encode(text).length)}`, `${lines} 行 · ${formatBytes(new TextEncoder().encode(text).length)}`);
    syncInputScroll();
    if (lastError) markInputError(lastError.line);
  };

  const syncView = () => {
    $$('[data-json-view]', root).forEach((btn) => {
      const active = btn.dataset.jsonView === view;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    codeView.hidden = view !== 'code';
    treeView.hidden = view !== 'tree';
  };

  const syncMode = () => {
    $$('[data-json-mode]', root).forEach((btn) => {
      const active = btn.dataset.jsonMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };

  const treeRow = (key, value, depth) => {
    const indent = `style="--depth:${depth}"`;
    return `<div class="tw-tree-row" ${indent}><span class="tw-tree-key">${escapeHtml(key)}</span><span class="tok-punct">:</span><span class="tw-tree-val ${valueClass(value)}">${escapeHtml(primitiveText(value))}</span><span class="tw-tree-type">${typeLabel(value)}</span><button type="button" class="tw-tree-copy" data-tree-copy="${escapeHtml(typeof value === 'string' ? value : JSON.stringify(value))}" title="${escapeHtml(tr('Copy value', '复制值'))}" aria-label="${escapeHtml(tr('Copy value', '复制值'))}">⧉</button></div>`;
  };

  const subtreeMatches = (key, value, needle) => {
    if (String(key).toLowerCase().includes(needle)) return true;
    if (value === null || typeof value !== 'object') return String(value).toLowerCase().includes(needle);
    const entries = Array.isArray(value) ? value.map((item, index) => [index, item]) : Object.entries(value);
    return entries.some(([childKey, childValue]) => subtreeMatches(childKey, childValue, needle));
  };

  const renderTreeNode = (key, value, depth, needle) => {
    if (treeCount > 5000) {
      treeTruncated = true;
      return '';
    }
    if (value !== null && typeof value === 'object') {
      const entries = Array.isArray(value)
        ? value.map((item, index) => [index, item])
        : Object.entries(value);
      const keyMatches = !needle || String(key).toLowerCase().includes(needle);
      const visible = !needle || keyMatches
        ? entries
        : entries.filter(([childKey, childValue]) => subtreeMatches(childKey, childValue, needle));
      if (needle && !keyMatches && !visible.length) return '';
      treeCount += 1;
      if (treeCount > 5000) {
        treeTruncated = true;
        return '';
      }
      const isArray = Array.isArray(value);
      const open = depth < 2 ? ' open' : '';
      const children = visible.map(([childKey, childValue]) => renderTreeNode(childKey, childValue, depth + 1, needle)).join('');
      return `<details class="tw-tree-node"${open}><summary><span class="tw-tree-key">${escapeHtml(key)}</span><span class="tw-tree-bracket">${isArray ? '[ ]' : '{ }'}</span><span class="tw-tree-type">${isArray ? `${entries.length} items` : `${entries.length} keys`}</span></summary><div class="tw-tree-children">${children}</div></details>`;
    }
    if (needle && !String(key).toLowerCase().includes(needle) && !String(value).toLowerCase().includes(needle)) return '';
    treeCount += 1;
    if (treeCount > 5000) {
      treeTruncated = true;
      return '';
    }
    return treeRow(key, value, depth);
  };

  const renderTree = () => {
    if (!hasValue) {
      tree.innerHTML = '';
      treeEmpty.hidden = false;
      treeMeta.textContent = '';
      return;
    }
    const needle = filterInput.value.trim().toLowerCase();
    treeCount = 0;
    treeTruncated = false;
    const html = renderTreeNode('$', parsedValue, 0, needle);
    tree.innerHTML = html || `<div class="tw-tree-no-match">${escapeHtml(tr('No keys or values match the filter.', '没有匹配的键或值。'))}</div>`;
    treeEmpty.hidden = true;
    const info = measure(parsedValue);
    treeMeta.textContent = treeTruncated
      ? tr('Tree truncated at 5,000 nodes — use Code view for everything.', '树视图最多显示 5,000 个节点，完整内容请用代码视图。')
      : tr(`${info.keys} keys · depth ${info.depth}`, `${info.keys} 个键 · 深度 ${info.depth}`);
  };

  const renderOutput = () => {
    output.innerHTML = outputText ? highlightJson(outputText) : '';
    outGutter.innerHTML = outputText ? lineNumbers(outputText.split('\n').length) : '';
    codeEmpty.hidden = Boolean(outputText);
    codeEmpty.textContent = tr('Formatted JSON appears here', '格式化后的 JSON 会显示在这里');
    outputScroll.scrollTop = 0;
    outputScroll.scrollLeft = 0;
    outGutter.style.transform = 'translateY(0)';
  };

  const clearResult = () => {
    outputText = '';
    hasValue = false;
    parsedValue = undefined;
    renderOutput();
    renderTree();
  };

  const update = () => {
    const raw = input.value;
    lastError = null;
    alert.hidden = true;
    renderInputHighlight();
    const bytes = new TextEncoder().encode(raw).length;
    if (!raw.trim()) {
      clearResult();
      stats.textContent = '';
      setStatus('idle', tr('Waiting for JSON', '等待输入 JSON'));
      markInputError(0);
      return;
    }
    if (bytes > 8 * 1024 * 1024) {
      clearResult();
      markInputError(0);
      alert.hidden = false;
      alertText.textContent = tr('Input is larger than 8 MB. Trim it or split the document to keep live formatting responsive.', '输入超过 8 MB。请精简或拆分文档，避免页面卡顿。');
      alertJump.hidden = true;
      stats.textContent = formatBytes(bytes);
      setStatus('error', tr('Input too large', '输入过大'));
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      parsedValue = sortCheck.checked ? sortDeep(parsed) : parsed;
      hasValue = true;
      let indent = indentSelect.value === 'tab' ? '\t' : Number(indentSelect.value);
      if (mode === 'minify') indent = 0;
      outputText = JSON.stringify(parsedValue, null, indent);
      lastError = null;
      renderOutput();
      renderTree();
      const info = measure(parsedValue);
      const outBytes = new TextEncoder().encode(outputText).length;
      const lines = outputText.split('\n').length;
      stats.textContent = tr(`${info.keys} keys · depth ${info.depth} · ${formatBytes(outBytes)} · ${lines} lines`, `${info.keys} 个键 · 深度 ${info.depth} · ${formatBytes(outBytes)} · ${lines} 行`);
      setStatus('ok', mode === 'minify' ? tr('Valid JSON · minified', 'JSON 有效 · 已压缩') : tr('Valid JSON · formatted', 'JSON 有效 · 已格式化'));
    } catch (error) {
      clearResult();
      lastError = parseErrorInfo(error, raw);
      markInputError(lastError.line);
      alert.hidden = false;
      alertText.textContent = tr(`Invalid JSON at line ${lastError.line}, column ${lastError.column} — ${lastError.message}`, `JSON 无效：第 ${lastError.line} 行第 ${lastError.column} 列 — ${lastError.message}`);
      alertJump.hidden = false;
      stats.textContent = '';
      setStatus('error', tr(`Invalid JSON · line ${lastError.line}, column ${lastError.column}`, `JSON 无效 · 第 ${lastError.line} 行第 ${lastError.column} 列`));
    }
  };

  const debouncedUpdate = debounce(update, 90);

  const jumpToError = () => {
    if (!lastError) return;
    const pos = Math.max(0, Math.min(lastError.position, input.value.length));
    input.focus();
    input.setSelectionRange(pos, pos);
    const lineHeight = parseFloat(getComputedStyle(input).lineHeight) || 21;
    input.scrollTop = Math.max(0, (lastError.line - 4) * lineHeight);
    syncInputScroll();
  };

  input.addEventListener('input', () => {
    renderInputHighlight();
    debouncedUpdate();
  });
  input.addEventListener('scroll', syncInputScroll, { passive: true });
  input.addEventListener('keydown', (event) => {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      mode = 'pretty';
      syncMode();
      update();
    } else if (event.shiftKey && event.key.toLowerCase() === 'm') {
      event.preventDefault();
      mode = 'minify';
      syncMode();
      update();
    } else if (event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (outputText) {
        downloadText(mode === 'minify' ? 'minified.json' : 'formatted.json', outputText, 'application/json');
        setStatus('ok', tr('Download started', '已开始下载'));
      }
    }
  });
  outputScroll.addEventListener('scroll', syncOutputScroll, { passive: true });

  $$('[data-json-mode]', root).forEach((btn) => btn.addEventListener('click', () => {
    mode = btn.dataset.jsonMode;
    syncMode();
    update();
  }));
  $$('[data-json-view]', root).forEach((btn) => btn.addEventListener('click', () => {
    view = btn.dataset.jsonView;
    syncView();
    if (view === 'tree') renderTree();
  }));
  indentSelect.addEventListener('change', update);
  sortCheck.addEventListener('change', update);
  formatBtn.addEventListener('click', () => {
    mode = 'pretty';
    syncMode();
    update();
    setStatus(hasValue ? 'ok' : 'error', hasValue ? tr('Formatted', '已格式化') : statusText.textContent);
  });
  alertJump.addEventListener('click', jumpToError);
  copyBtn.addEventListener('click', async () => {
    if (!outputText) return;
    const ok = await copyText(outputText);
    if (ok) {
      flash(copyBtn, tr('Copied', '已复制'));
      setStatus('ok', tr('Result copied', '已复制结果'));
    } else {
      setStatus('error', tr('Copy failed — select the result and copy manually', '复制失败，请手动选择结果复制'));
    }
  });
  downloadBtn.addEventListener('click', () => {
    if (!outputText) return;
    downloadText(mode === 'minify' ? 'minified.json' : 'formatted.json', outputText, 'application/json');
    setStatus('ok', tr('Download started', '已开始下载'));
  });
  sampleBtn.addEventListener('click', () => {
    input.value = makeSample();
    mode = 'pretty';
    syncMode();
    update();
    setStatus('ok', tr('Sample loaded', '已载入示例'));
  });
  clearBtn.addEventListener('click', () => {
    input.value = '';
    filterInput.value = '';
    update();
    input.focus();
  });
  uploadBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      input.value = await readFileText(file);
      update();
      setStatus('ok', tr(`Loaded ${file.name}`, `已载入 ${file.name}`));
    } catch (error) {
      setStatus('error', error.message);
    } finally {
      fileInput.value = '';
    }
  });
  pasteBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          input.value = text;
          update();
          setStatus('ok', tr('Pasted from clipboard', '已从剪贴板粘贴'));
          return;
        }
      }
      input.focus();
      setStatus('idle', tr('Press Cmd/Ctrl+V in the editor', '请按 Cmd/Ctrl+V 粘贴'));
    } catch {
      input.focus();
      setStatus('idle', tr('Clipboard access blocked — press Cmd/Ctrl+V instead', '剪贴板权限受限，请直接按 Cmd/Ctrl+V'));
    }
  });
  $('[data-json-tree]', root).addEventListener('click', async (event) => {
    const button = event.target.closest('[data-tree-copy]');
    if (!button) return;
    const ok = await copyText(button.dataset.treeCopy || '');
    setStatus(ok ? 'ok' : 'error', ok ? tr('Value copied', '已复制值') : tr('Copy failed', '复制失败'));
  });
  filterInput.addEventListener('input', debounce(renderTree, 120));
  bindDrop(root, async (file) => {
    try {
      input.value = await readFileText(file);
      update();
      setStatus('ok', tr(`Loaded ${file.name}`, `已载入 ${file.name}`));
    } catch (error) {
      setStatus('error', error.message);
    }
  });

  syncMode();
  syncView();
  if (!input.value.trim()) input.value = makeSample();
  update();
}
