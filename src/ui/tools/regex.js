import { $, $$, tr, escapeHtml, debounce, copyText, flash } from './shared.js';

const EXAMPLES = {
  date: {
    pattern: '(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})',
    flags: 'g',
    text: 'Invoice 1042 issued 2026-10-23, due 2026-11-22.\nInvoice 1043 issued 2026-12-01, due 2026-12-31.',
    replacement: '$<month>/$<day>/$<year>',
  },
  email: {
    pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}',
    flags: 'gi',
    text: 'Contact sales@example.com or support.team@help.example.org.\nIgnore info at example dot com and invalid@.',
    replacement: '[$&]',
  },
  url: {
    pattern: 'https?:\\/\\/[^\\s<>"\']+',
    flags: 'gi',
    text: 'Docs: https://openanthropic.com/tools\nStatus: http://localhost:8787/tools?lang=zh\nNot a URL: ftp://example.com',
    replacement: '<$&>',
  },
  ipv4: {
    pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b',
    flags: 'g',
    text: 'Gateway 192.168.1.1, DNS 8.8.8.8, bad 999.1.1.1 and 10.0.0.256.\nLocal 127.0.0.1.',
    replacement: '[redacted]',
  },
  uuid: {
    pattern: '\\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\b',
    flags: 'gi',
    text: 'Request c0a6ae74-563e-40c1-9ae8-bf60f1dc0fdc failed.\nRetry 31abd616-30d7-4675-a957-beff279c05b2 succeeded.',
    replacement: 'UUID($&)',
  },
  log: {
    pattern: '^(?<level>INFO|WARN|ERROR)\\s+(?<time>\\S+)\\s+(?<msg>.+)$',
    flags: 'gm',
    text: '2026-03-14T09:12:04Z INFO order 10482 shipped\n2026-03-14T09:13:01Z WARN payment retry 10483\n2026-03-14T09:14:22Z ERROR gateway timeout 10500',
    replacement: '[$<level>] $<msg>',
  },
};

function workerBody() {
  self.onmessage = (event) => {
    const { id, pattern, flags, text, replacement } = event.data;
    try {
      const re = new RegExp(pattern, flags);
      const matches = [];
      const push = (match) => {
        const groups = [];
        for (let i = 1; i < match.length; i += 1) groups.push(match[i]);
        matches.push({
          index: match.index,
          end: match.index + match[0].length,
          value: match[0],
          groups,
          named: match.groups ? { ...match.groups } : null,
        });
      };
      let truncated = false;
      let match;
      if (flags.includes('g')) {
        let guard = 0;
        while ((match = re.exec(text)) !== null) {
          push(match);
          guard += 1;
          if (match[0] === '') re.lastIndex += 1;
          if (guard >= 1000) {
            truncated = true;
            break;
          }
          if (guard > 100000) break;
        }
      } else {
        match = re.exec(text);
        if (match) push(match);
      }
      let replaceResult = null;
      let replaceError = null;
      try {
        const replaceRe = new RegExp(pattern, flags);
        replaceResult = text.replace(replaceRe, replacement ?? '');
      } catch (error) {
        replaceError = String(error?.message || error);
      }
      const namedKeys = matches.find((item) => item.named) ? Object.keys(matches.find((item) => item.named).named) : [];
      self.postMessage({ id, ok: true, matches, truncated, namedKeys, replaceResult, replaceError });
    } catch (error) {
      self.postMessage({ id, ok: false, error: String(error?.message || error) });
    }
  };
}

const WORKER_SOURCE = `(${workerBody.toString()})();`;

function highlightText(text, matches) {
  if (!matches.length) return escapeHtml(text);
  let out = '';
  let last = 0;
  matches.forEach((match, index) => {
    const start = Math.max(last, Math.min(match.index, text.length));
    const end = Math.max(start, Math.min(match.end, text.length));
    out += escapeHtml(text.slice(last, start));
    if (end === start) {
      out += `<mark class="re-hl re-hl-zero re-hl-${index % 4}"></mark>`;
    } else {
      out += `<mark class="re-hl re-hl-${index % 4}">${escapeHtml(text.slice(start, end))}</mark>`;
    }
    last = end;
  });
  out += escapeHtml(text.slice(last));
  return out;
}

export function initRegex(root) {
  const pattern = $('[data-re-pattern]', root);
  const text = $('[data-re-text]', root);
  const highlight = $('[data-re-highlight]', root);
  const backdrop = highlight.closest('.tw-re-backdrop');
  const replacement = $('[data-re-replacement]', root);
  const alert = $('[data-re-alert]', root);
  const alertText = $('[data-re-alert-text]', root);
  const matchesEl = $('[data-re-matches]', root);
  const matchesEmpty = $('[data-re-matches-empty]', root);
  const summaryEl = $('[data-re-summary]', root);
  const replaceOutput = $('[data-re-replace-output]', root);
  const replaceEmpty = $('[data-re-replace-empty]', root);
  const status = $('[data-re-status]', root);
  const statusText = $('[data-re-status-text]', root);
  const stats = $('[data-re-stats]', root);
  const countEl = $('[data-re-count]', root);
  const exampleSelect = $('[data-re-example]', root);
  const copyCodeBtn = $('[data-re-copy-code]', root);
  const copyMatchesBtn = $('[data-re-copy-matches]', root);
  const copyReplaceBtn = $('[data-re-copy-replace]', root);
  const clearBtn = $('[data-re-clear]', root);
  const sampleBtn = $('[data-re-sample]', root);

  let worker = null;
  let workerUrl = '';
  let workerBusy = false;
  let runSeq = 0;
  let timer = 0;
  let activeTab = 'matches';
  let currentMatches = [];
  let currentNamedKeys = [];
  let currentTruncated = false;
  let currentReplace = '';
  let hasReplaceResult = false;
  let lastError = '';

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };

  const getFlags = () => $$('[data-re-flag]', root).filter((btn) => btn.getAttribute('aria-pressed') === 'true').map((btn) => btn.dataset.reFlag).join('');

  const syncFlags = () => {
    const flags = getFlags();
    $$('[data-re-flag]', root).forEach((btn) => {
      const on = flags.includes(btn.dataset.reFlag);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  const syncTabs = () => {
    $$('[data-re-tab]', root).forEach((btn) => {
      const active = btn.dataset.reTab === activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('[data-re-panel]', root).forEach((panel) => { panel.hidden = panel.dataset.rePanel !== activeTab; });
  };

  const syncScroll = () => {
    backdrop.scrollTop = text.scrollTop;
    backdrop.scrollLeft = text.scrollLeft;
  };

  const renderEmpty = (message) => {
    matchesEmpty.hidden = false;
    matchesEmpty.textContent = message;
  };

  const renderMatches = () => {
    if (!currentMatches.length) {
      matchesEl.innerHTML = '';
      renderEmpty(tr('No matches — adjust the pattern or test string.', '没有匹配，调整模式或测试文本。'));
      summaryEl.textContent = tr('0 matches', '0 个匹配');
      return;
    }
    const shown = currentMatches.slice(0, 200);
    matchesEl.innerHTML = shown.map((match, index) => {
      const groupRows = [];
      match.groups.forEach((value, groupIndex) => {
        groupRows.push(`<div class="tw-group"><span class="tw-group-label">#${groupIndex + 1}</span><code>${escapeHtml(value === undefined ? 'undefined' : value === null ? 'null' : JSON.stringify(value))}</code></div>`);
      });
      if (match.named) {
        Object.entries(match.named).forEach(([name, value]) => {
          groupRows.push(`<div class="tw-group tw-group-named"><span class="tw-group-label">$&lt;${escapeHtml(name)}&gt;</span><code>${escapeHtml(value === undefined ? 'undefined' : value === null ? 'null' : JSON.stringify(value))}</code></div>`);
        });
      }
      const emptyValue = match.value === '';
      return `<article class="tw-match" data-re-match="${index}">
        <button type="button" class="tw-match-index re-hl-${index % 4}" data-re-goto="${match.index}" title="${escapeHtml(tr('Select in test string', '在测试文本中选中'))}">${index + 1}</button>
        <div class="tw-match-body">
          <div class="tw-match-main"><code class="tw-match-value${emptyValue ? ' is-empty' : ''}">${emptyValue ? escapeHtml(tr('(empty match)', '（空匹配）')) : escapeHtml(match.value)}</code><span class="tw-match-pos">${match.index}–${match.end}</span></div>
          ${groupRows.length ? `<div class="tw-groups">${groupRows.join('')}</div>` : ''}
        </div>
      </article>`;
    }).join('');
    matchesEmpty.hidden = true;
    const label = currentTruncated ? `${currentMatches.length}+` : String(currentMatches.length);
    summaryEl.textContent = tr(`${label} matches${currentTruncated ? ' · capped at 1,000' : ''}`, `${label} 个匹配${currentTruncated ? ' · 最多显示 1,000 个' : ''}`);
    if (shown.length < currentMatches.length) {
      matchesEl.insertAdjacentHTML('beforeend', `<p class="tw-note">${escapeHtml(tr(`Showing the first 200 of ${currentMatches.length} matches.`, `显示前 200 个匹配，共 ${currentMatches.length} 个。`))}</p>`);
    }
  };

  const renderReplace = () => {
    const html = currentReplace ?? '';
    replaceOutput.textContent = html;
    hasReplaceResult = html.length > 0;
    replaceEmpty.hidden = hasReplaceResult;
    replaceEmpty.textContent = tr('Replaced text appears here.', '替换后的文本会显示在这里。');
  };

  const applyResult = (data, elapsed) => {
    alert.hidden = true;
    lastError = '';
    currentMatches = data.matches;
    currentNamedKeys = data.namedKeys || [];
    currentTruncated = Boolean(data.truncated);
    currentReplace = data.replaceResult;
    highlight.innerHTML = highlightText(text.value, currentMatches);
    renderMatches();
    renderReplace();
    const countLabel = currentTruncated ? `${currentMatches.length}+` : String(currentMatches.length);
    countEl.textContent = tr(`${countLabel} ${countLabel === '1' ? 'match' : 'matches'}`, `${countLabel} 个匹配`);
    stats.textContent = tr(`${countLabel} matches · ${elapsed} ms`, `${countLabel} 个匹配 · ${elapsed} ms`);
    setStatus('ok', currentMatches.length ? tr(`Matched in ${elapsed} ms`, `${elapsed} ms 完成匹配`) : tr('No matches', '没有匹配'));
    if (data.replaceError) {
      alert.hidden = false;
      alertText.textContent = data.replaceError;
    }
  };

  const applyError = (message) => {
    lastError = message;
    currentMatches = [];
    currentNamedKeys = [];
    currentTruncated = false;
    currentReplace = '';
    highlight.innerHTML = escapeHtml(text.value);
    renderMatches();
    renderReplace();
    countEl.textContent = tr('0 matches', '0 个匹配');
    stats.textContent = '';
    alert.hidden = false;
    alertText.textContent = message;
    setStatus('error', tr('Invalid regular expression', '正则表达式无效'));
  };

  const terminateWorker = () => {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (workerUrl) {
      URL.revokeObjectURL(workerUrl);
      workerUrl = '';
    }
    workerBusy = false;
  };

  const ensureWorker = () => {
    if (worker) return worker;
    workerUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
    worker = new Worker(workerUrl);
    worker.onmessage = (event) => {
      const data = event.data;
      if (!data || data.id !== runSeq) return;
      window.clearTimeout(timer);
      workerBusy = false;
      const elapsed = Math.max(1, Math.round(performance.now() - runStarted));
      if (data.ok) applyResult(data, elapsed);
      else applyError(data.error);
    };
    worker.onerror = () => {
      window.clearTimeout(timer);
      workerBusy = false;
      applyError(tr('Regex engine failed to run.', '正则引擎运行失败。'));
    };
    return worker;
  };

  let runStarted = performance.now();

  const run = () => {
    const flags = getFlags();
    const payload = {
      id: 0,
      pattern: pattern.value,
      flags,
      text: text.value,
      replacement: replacement.value,
    };
    if (workerBusy) terminateWorker();
    const active = ensureWorker();
    runSeq += 1;
    payload.id = runSeq;
    runStarted = performance.now();
    window.clearTimeout(timer);
    workerBusy = true;
    setStatus('idle', tr('Testing…', '测试中…'));
    timer = window.setTimeout(() => {
      if (runSeq !== payload.id) return;
      terminateWorker();
      applyError(tr('Pattern took longer than 1 second and was stopped — possible catastrophic backtracking. Simplify or anchor the pattern.', '模式运行超过 1 秒已被中止，可能存在灾难性回溯。请简化或加锚点。'));
    }, 1000);
    active.postMessage(payload);
  };

  const debouncedRun = debounce(run, 110);

  const loadExample = (name) => {
    const example = EXAMPLES[name];
    if (!example) return;
    pattern.value = example.pattern;
    $$('[data-re-flag]', root).forEach((btn) => {
      const on = example.flags.includes(btn.dataset.reFlag);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('is-on', on);
    });
    text.value = example.text;
    replacement.value = example.replacement;
    highlight.innerHTML = escapeHtml(text.value);
    run();
    syncScroll();
  };

  const selectMatch = (index) => {
    const match = currentMatches.find((item) => item.index === index);
    if (!match) return;
    text.focus();
    text.setSelectionRange(match.index, match.end);
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight) || 22;
    const before = text.value.slice(0, match.index);
    const line = before.split('\n').length;
    text.scrollTop = Math.max(0, (line - 3) * lineHeight);
    syncScroll();
  };

  const jsSnippet = () => {
    const flags = getFlags();
    const literal = pattern.value.replace(/\//g, '\\/').replace(/\n/g, '\\n');
    const re = `/${literal}/${flags}`;
    if (flags.includes('g')) {
      return `const re = ${re};\nconst matches = [...text.matchAll(re)];\nconst result = text.replace(re, ${JSON.stringify(replacement.value)});`;
    }
    return `const re = ${re};\nconst match = re.exec(text);\nconst result = text.replace(re, ${JSON.stringify(replacement.value)});`;
  };

  pattern.addEventListener('input', debouncedRun);
  text.addEventListener('input', () => {
    highlight.innerHTML = escapeHtml(text.value);
    debouncedRun();
  });
  text.addEventListener('scroll', syncScroll, { passive: true });
  replacement.addEventListener('input', debouncedRun);
  $$('[data-re-flag]', root).forEach((btn) => btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', on ? 'false' : 'true');
    btn.classList.toggle('is-on', !on);
    syncFlags();
    run();
  }));
  $$('[data-re-tab]', root).forEach((btn) => btn.addEventListener('click', () => {
    activeTab = btn.dataset.reTab;
    syncTabs();
  }));
  exampleSelect.addEventListener('change', () => {
    if (exampleSelect.value) loadExample(exampleSelect.value);
    exampleSelect.value = '';
  });
  sampleBtn.addEventListener('click', () => loadExample('date'));
  clearBtn.addEventListener('click', () => {
    pattern.value = '';
    text.value = '';
    replacement.value = '';
    highlight.innerHTML = '';
    syncScroll();
    run();
    pattern.focus();
  });
  matchesEl.addEventListener('click', (event) => {
    const target = event.target.closest('[data-re-goto]');
    if (target) selectMatch(Number(target.dataset.reGoto));
  });
  $$('[data-re-insert]', root).forEach((btn) => btn.addEventListener('click', () => {
    const token = btn.dataset.reInsert || '';
    const start = pattern.selectionStart ?? pattern.value.length;
    const end = pattern.selectionEnd ?? pattern.value.length;
    pattern.value = pattern.value.slice(0, start) + token + pattern.value.slice(end);
    const cursor = start + token.length;
    pattern.focus();
    pattern.setSelectionRange(cursor, cursor);
    run();
  }));
  pattern.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      run();
    }
  });
  copyCodeBtn.addEventListener('click', async () => {
    const ok = await copyText(jsSnippet());
    if (ok) {
      flash(copyCodeBtn, tr('Copied', '已复制'));
      setStatus('ok', tr('JavaScript snippet copied', '已复制 JavaScript 代码'));
    } else setStatus('error', tr('Copy failed', '复制失败'));
  });
  copyMatchesBtn.addEventListener('click', async () => {
    const ok = await copyText(JSON.stringify(currentMatches.map((item) => ({ index: item.index, end: item.end, value: item.value, groups: item.groups, named: item.named })), null, 2));
    setStatus(ok ? 'ok' : 'error', ok ? tr('Matches copied as JSON', '已复制匹配结果 JSON') : tr('Copy failed', '复制失败'));
  });
  copyReplaceBtn.addEventListener('click', async () => {
    const ok = await copyText(currentReplace ?? '');
    setStatus(ok ? 'ok' : 'error', ok ? tr('Replaced text copied', '已复制替换结果') : tr('Copy failed', '复制失败'));
  });

  syncFlags();
  syncTabs();
  replacement.value = replacement.value || '$<month>/$<day>/$<year>';
  highlight.innerHTML = escapeHtml(text.value);
  run();
}
