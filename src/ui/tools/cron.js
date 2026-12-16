import { $, $$, tr, escapeHtml, debounce, copyText, flash } from './shared.js';

const ALIASES = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

const MONTH_NAMES = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const DOW_NAMES = { SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 };

const FIELD_DEFS = [
  { key: 'minute', min: 0, max: 59, labelEn: 'Minute', labelZh: '分钟', names: null, range: '0–59' },
  { key: 'hour', min: 0, max: 23, labelEn: 'Hour', labelZh: '小时', names: null, range: '0–23' },
  { key: 'dom', min: 1, max: 31, labelEn: 'Day of month', labelZh: '日', names: null, range: '1–31' },
  { key: 'month', min: 1, max: 12, labelEn: 'Month', labelZh: '月', names: MONTH_NAMES, range: '1–12' },
  { key: 'dow', min: 0, max: 7, labelEn: 'Weekday', labelZh: '星期', names: DOW_NAMES, range: '0–7' },
];

const MONTH_SHORT_EN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOW_SHORT_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function fieldError(def, messageEn, messageZh, zh) {
  return `${zh ? def.labelZh : def.labelEn}: ${zh ? messageZh : messageEn}`;
}

function parseValue(raw, def, zh) {
  const text = raw.trim();
  if (!text) return { error: fieldError(def, 'value is empty', '值不能为空', zh) };
  if (/^\d+$/.test(text)) {
    const value = Number(text);
    if (value < def.min || value > def.max) return { error: fieldError(def, `must be ${def.range}`, `必须在 ${def.range} 之间`, zh) };
    return { value };
  }
  if (def.names && /^[a-z]+$/i.test(text)) {
    const value = def.names[text.toUpperCase()];
    if (value === undefined) return { error: fieldError(def, `unknown name "${text}"`, `未知名称「${text}」`, zh) };
    return { value };
  }
  return { error: fieldError(def, `"${text}" is not a number${def.names ? ' or name' : ''}`, `「${text}」不是有效数字${def.names ? '或名称' : ''}`, zh) };
}

function parseField(raw, def, zh) {
  const values = new Set();
  for (const part of raw.split(',')) {
    if (!part) return { error: fieldError(def, 'empty list item', '列表项不能为空', zh) };
    const slash = part.split('/');
    if (slash.length > 2) return { error: fieldError(def, 'too many "/" separators', '"/" 分隔符过多', zh) };
    const base = slash[0];
    let step = 1;
    if (slash.length === 2) {
      if (!/^\d+$/.test(slash[1]) || Number(slash[1]) < 1) return { error: fieldError(def, 'step must be a positive integer', '步长必须是正整数', zh) };
      step = Number(slash[1]);
    }
    let start;
    let end;
    if (base === '*') {
      start = def.min;
      end = def.max;
    } else if (base.includes('-')) {
      const bounds = base.split('-');
      if (bounds.length !== 2) return { error: fieldError(def, 'range must look like a-b', '范围格式应为 a-b', zh) };
      const a = parseValue(bounds[0], def, zh);
      if (a.error) return { error: a.error };
      const b = parseValue(bounds[1], def, zh);
      if (b.error) return { error: b.error };
      if (a.value > b.value) return { error: fieldError(def, 'range start must be <= end', '范围起点不能大于终点', zh) };
      start = a.value;
      end = b.value;
    } else {
      const a = parseValue(base, def, zh);
      if (a.error) return { error: a.error };
      start = a.value;
      end = slash.length === 2 ? def.max : a.value;
    }
    for (let value = start; value <= end; value += step) {
      values.add(def.key === 'dow' && value === 7 ? 0 : value);
    }
  }
  if (!values.size) return { error: fieldError(def, 'no matching values', '没有匹配值', zh) };
  return { raw, wildcard: raw === '*', values: [...values].sort((a, b) => a - b) };
}

export function parseCron(expression, { zh = false } = {}) {
  const source = String(expression ?? '').trim().toLowerCase();
  if (!source) return { ok: false, error: zh ? '请输入 cron 表达式。' : 'Enter a cron expression.', field: 0 };
  if (source.startsWith('@')) {
    if (source === '@reboot') return { ok: false, error: zh ? '@reboot 不是时间表，无法计算下次运行时间。' : '@reboot is not a schedule and has no next run time.', field: 0 };
    const alias = ALIASES[source];
    if (!alias) return { ok: false, error: zh ? `不支持的特殊表达式「${source}」。` : `Unsupported special expression "${source}".`, field: 0 };
    const tokens = alias.split(' ');
    const fields = {};
    FIELD_DEFS.forEach((def, index) => {
      const parsed = parseField(tokens[index], def, zh);
      if (parsed.error) throw new Error(parsed.error);
      fields[def.key] = parsed;
    });
    return { ok: true, source, normalized: alias, tokens, alias: source, fields };
  }
  const tokens = source.split(/\s+/);
  if (tokens.length !== 5) {
    return { ok: false, error: zh ? `需要 5 个字段（分 时 日 月 周），现在是 ${tokens.length} 个。` : `Expected 5 fields (minute hour day month weekday), got ${tokens.length}.`, field: -1 };
  }
  const fields = {};
  for (let i = 0; i < FIELD_DEFS.length; i += 1) {
    const parsed = parseField(tokens[i], FIELD_DEFS[i], zh);
    if (parsed.error) return { ok: false, error: parsed.error, field: i };
    fields[FIELD_DEFS[i].key] = parsed;
  }
  return { ok: true, source, normalized: tokens.join(' '), tokens, alias: '', fields };
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function compressNumbers(values) {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const parts = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i <= sorted.length; i += 1) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
      continue;
    }
    if (start === prev) parts.push(String(start));
    else if (prev === start + 1) parts.push(`${start}, ${prev}`);
    else parts.push(`${start}–${prev}`);
    start = sorted[i];
    prev = sorted[i];
  }
  return parts.join(', ');
}

function formatValues(values, kind, zh) {
  if (kind === 'dow') return compressNumbers(values).split('–').length && values.join(',') === '1,2,3,4,5'
    ? (zh ? '周一至周五' : 'Monday through Friday')
    : values.map((value) => (zh ? DOW_SHORT_ZH[value] : DOW_SHORT_EN[value])).join(', ');
  if (kind === 'month') return values.map((value) => (zh ? `${value}月` : MONTH_SHORT_EN[value])).join(', ');
  return compressNumbers(values);
}

export function describeCron(parsed, { zh = false } = {}) {
  const { minute, hour, dom, month, dow } = parsed.fields;
  const minAll = minute.values.length === 60;
  const hourAll = hour.values.length === 24;
  const minStep = /^\*\/(\d+)$/.exec(minute.raw);
  const hourStep = /^\*\/(\d+)$/.exec(hour.raw);
  let time = '';
  if (minAll && hourAll) time = zh ? '每分钟' : 'Every minute';
  else if (minStep && hourAll) time = zh ? `每 ${minStep[1]} 分钟` : `Every ${minStep[1]} minutes`;
  else if (minAll && hourStep) time = zh ? `每 ${hourStep[1]} 小时，每分钟` : `Every minute every ${hourStep[1]} hours`;
  else if (minAll && !hourAll) time = zh ? `每分钟，在 ${formatValues(hour.values, 'hour', zh)} 时` : `Every minute during hour ${formatValues(hour.values, 'hour', zh)}`;
  else if (minStep && hourStep) time = zh ? `每 ${hourStep[1]} 小时，每 ${minStep[1]} 分钟` : `Every ${minStep[1]} minutes every ${hourStep[1]} hours`;
  else if (minStep && !hourAll) time = zh ? `每 ${minStep[1]} 分钟，在 ${formatValues(hour.values, 'hour', zh)} 时` : `Every ${minStep[1]} minutes during hour ${formatValues(hour.values, 'hour', zh)}`;
  else if (hourStep && minute.values.length === 1) time = zh ? `每 ${hourStep[1]} 小时的第 ${minute.values[0]} 分钟` : `Every ${hourStep[1]} hours at minute ${minute.values[0]}`;
  else if (hourStep) time = zh ? `每 ${hourStep[1]} 小时的第 ${formatValues(minute.values, 'minute', zh)} 分钟` : `Every ${hourStep[1]} hours at minutes ${formatValues(minute.values, 'minute', zh)}`;
  else if (hourAll) {
    time = minute.values.length === 1
      ? (zh ? `每小时的第 ${minute.values[0]} 分钟` : `Every hour at minute ${minute.values[0]}`)
      : (zh ? `每小时的第 ${formatValues(minute.values, 'minute', zh)} 分钟` : `At minutes ${formatValues(minute.values, 'minute', zh)} past every hour`);
  } else if (minute.values.length === 1 && hour.values.length === 1) {
    time = zh ? `每天 ${pad(hour.values[0])}:${pad(minute.values[0])}` : `At ${pad(hour.values[0])}:${pad(minute.values[0])}`;
  } else if (minute.values.length * hour.values.length <= 4) {
    const combos = [];
    hour.values.forEach((h) => minute.values.forEach((m) => combos.push(`${pad(h)}:${pad(m)}`)));
    time = `${zh ? '在 ' : 'At '}${combos.join(', ')}`;
  } else {
    time = zh ? `在 ${formatValues(hour.values, 'hour', zh)} 时的第 ${formatValues(minute.values, 'minute', zh)} 分钟` : `At minute ${formatValues(minute.values, 'minute', zh)} past hour ${formatValues(hour.values, 'hour', zh)}`;
  }

  const parts = [time];
  if (dom.wildcard && dow.wildcard) {
    // no day restriction
  } else if (!dom.wildcard && dow.wildcard) {
    parts.push(zh ? `每月 ${formatValues(dom.values, 'dom', zh)} 日` : `on day ${formatValues(dom.values, 'dom', zh)} of the month`);
  } else if (dom.wildcard && !dow.wildcard) {
    parts.push(zh ? `在 ${formatValues(dow.values, 'dow', zh)}` : `on ${formatValues(dow.values, 'dow', zh)}`);
  } else {
    parts.push(zh ? `当月日匹配 ${formatValues(dom.values, 'dom', zh)} 或星期匹配 ${formatValues(dow.values, 'dow', zh)}（cron 的 OR 规则）` : `on day ${formatValues(dom.values, 'dom', zh)} of the month or ${formatValues(dow.values, 'dow', zh)} (cron OR rule)`);
  }
  if (!month.wildcard) parts.push(zh ? `在 ${formatValues(month.values, 'month', zh)}` : `in ${formatValues(month.values, 'month', zh)}`);
  return parts.join(zh ? '，' : ' ');
}

export function hasOrRule(parsed) {
  return !parsed.fields.dom.wildcard && !parsed.fields.dow.wildcard;
}

export function nextRuns(parsed, count = 8, timezone = 'local', from = new Date()) {
  const { minute, hour, dom, month, dow } = parsed.fields;
  const utc = timezone === 'utc';
  const monthSet = new Set(month.values);
  const domSet = new Set(dom.values);
  const dowSet = new Set(dow.values);
  const base = new Date(from.getTime());
  const startY = utc ? base.getUTCFullYear() : base.getFullYear();
  const startM = utc ? base.getUTCMonth() : base.getMonth();
  const startD = utc ? base.getUTCDate() : base.getDate();
  const runs = [];
  const maxDays = 366 * 5;
  for (let offset = 0; offset <= maxDays; offset += 1) {
    let y;
    let m;
    let d;
    let weekday;
    if (utc) {
      const day = new Date(Date.UTC(startY, startM, startD + offset, 12));
      y = day.getUTCFullYear();
      m = day.getUTCMonth();
      d = day.getUTCDate();
      weekday = day.getUTCDay();
    } else {
      const day = new Date(startY, startM, startD + offset, 12);
      y = day.getFullYear();
      m = day.getMonth();
      d = day.getDate();
      weekday = day.getDay();
    }
    if (!monthSet.has(m + 1)) continue;
    const domMatch = domSet.has(d);
    const dowMatch = dowSet.has(weekday);
    const dayMatch = dom.wildcard && dow.wildcard
      ? true
      : dom.wildcard
        ? dowMatch
        : dow.wildcard
          ? domMatch
          : domMatch || dowMatch;
    if (!dayMatch) continue;
    for (const h of hour.values) {
      for (const min of minute.values) {
        const date = utc ? new Date(Date.UTC(y, m, d, h, min, 0, 0)) : new Date(y, m, d, h, min, 0, 0);
        if (date.getTime() > from.getTime()) {
          runs.push(date);
          if (runs.length >= count) return runs;
        }
      }
    }
  }
  return runs;
}

function humanDuration(ms, zh) {
  const abs = Math.abs(ms);
  const units = [
    [365 * 864e5, 'year', '年'],
    [30 * 864e5, 'month', '个月'],
    [864e5, 'day', '天'],
    [36e5, 'hour', '小时'],
    [6e4, 'minute', '分钟'],
    [1e3, 'second', '秒'],
  ];
  for (const [size, en, cn] of units) {
    if (abs >= size || size === 1e3) {
      const amount = Math.max(1, Math.round(abs / size));
      return zh ? `${amount} ${cn}` : `${amount} ${en}${amount === 1 ? '' : 's'}`;
    }
  }
  return zh ? '0 秒' : '0 seconds';
}

function relativeFuture(date, now, zh) {
  const diff = date.getTime() - now.getTime();
  if (diff < 1000) return zh ? '马上' : 'now';
  return zh ? `${humanDuration(diff, true)}后` : `in ${humanDuration(diff, false)}`;
}

function runParts(date, timezone, zh) {
  const utc = timezone === 'utc';
  const y = utc ? date.getUTCFullYear() : date.getFullYear();
  const m = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const d = utc ? date.getUTCDate() : date.getDate();
  const h = utc ? date.getUTCHours() : date.getHours();
  const min = utc ? date.getUTCMinutes() : date.getMinutes();
  let weekday;
  try {
    weekday = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { weekday: 'short', timeZone: utc ? 'UTC' : undefined }).format(date);
  } catch {
    weekday = '';
  }
  return { iso: `${y}-${pad(m)}-${pad(d)} ${pad(h)}:${pad(min)}`, weekday };
}

export function initCron(root) {
  const input = $('[data-cw-input]', root);
  const fieldsEl = $('[data-cw-fields]', root);
  const descEl = $('[data-cw-desc]', root);
  const noteEl = $('[data-cw-note]', root);
  const runsEl = $('[data-cw-runs]', root);
  const emptyEl = $('[data-cw-empty]', root);
  const alert = $('[data-cw-alert]', root);
  const alertText = $('[data-cw-alert-text]', root);
  const status = $('[data-cw-status]', root);
  const statusText = $('[data-cw-status-text]', root);
  const stats = $('[data-cw-stats]', root);
  const zoneEl = $('[data-cw-zone]', root);
  const countEl = $('[data-cw-count]', root);
  const presetSelect = $('[data-cw-preset]', root);
  const timezoneSelect = $('[data-cw-timezone]', root);
  const copyBtn = $('[data-cw-copy]', root);
  const copyRunsBtn = $('[data-cw-copy-runs]', root);
  const clearBtn = $('[data-cw-clear]', root);
  const zh = document.documentElement.lang.toLowerCase().startsWith('zh');
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local';
  const localOption = timezoneSelect.querySelector('option[value="local"]');
  if (localOption) localOption.textContent = zh ? `本地时间（${localZone}）` : `Local time (${localZone})`;

  let current = null;

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };

  const renderFields = (parsed, errorField = -1) => {
    const tokens = parsed?.tokens || input.value.trim().toLowerCase().split(/\s+/);
    const sourceTokens = parsed?.alias ? tokens : tokens;
    fieldsEl.innerHTML = FIELD_DEFS.map((def, index) => {
      const token = parsed ? sourceTokens[index] : (input.value.trim().split(/\s+/)[index] || '');
      const isError = errorField === index;
      return `<button type="button" class="cw-field${isError ? ' is-error' : ''}" data-cw-field="${index}" title="${escapeHtml(zh ? `点击选中第 ${index + 1} 个字段` : `Click to select field ${index + 1}`)}"><span class="cw-field-label">${escapeHtml(zh ? def.labelZh : def.labelEn)}</span><code>${escapeHtml(token || '—')}</code><span class="cw-field-range">${def.range}</span></button>`;
    }).join('');
  };

  const selectField = (index) => {
    const raw = input.value;
    const tokens = raw.trim().split(/\s+/);
    if (tokens.length !== 5 || tokens[0].startsWith('@')) {
      input.focus();
      return;
    }
    let offset = raw.length - raw.trimStart().length;
    for (let i = 0; i < index; i += 1) {
      const next = raw.indexOf(tokens[i], offset);
      offset = next + tokens[i].length;
      while (offset < raw.length && /\s/.test(raw[offset])) offset += 1;
    }
    const start = offset;
    const end = start + (tokens[index]?.length || 0);
    input.focus();
    input.setSelectionRange(start, end);
  };

  const renderRuns = (runs, timezone) => {
    const now = new Date();
    runsEl.innerHTML = runs.map((date, index) => {
      const parts = runParts(date, timezone, zh);
      return `<li class="cw-run"><span class="cw-run-idx">${String(index + 1).padStart(2, '0')}</span><time datetime="${escapeHtml(date.toISOString())}">${escapeHtml(parts.iso)} <span class="cw-weekday">${escapeHtml(parts.weekday)}</span></time><span class="cw-rel">${escapeHtml(relativeFuture(date, now, zh))}</span></li>`;
    }).join('');
    countEl.textContent = runs.length ? (zh ? `接下来 ${runs.length} 次` : `Next ${runs.length} runs`) : '';
  };

  const update = () => {
    const parsed = parseCron(input.value, { zh });
    alert.hidden = true;
    noteEl.textContent = '';
    if (!parsed.ok) {
      current = null;
      renderFields(null, parsed.field);
      alert.hidden = false;
      alertText.textContent = parsed.error;
      descEl.textContent = zh ? '修正表达式后查看含义。' : 'Fix the expression to see its meaning.';
      descEl.classList.add('is-muted');
      noteEl.textContent = '';
      runsEl.innerHTML = '';
      emptyEl.hidden = false;
      emptyEl.textContent = zh ? '表达式有效后会列出接下来 8 次运行时间。' : 'Next 8 run times appear when the expression is valid.';
      countEl.textContent = '';
      stats.textContent = '';
      setStatus('error', zh ? 'cron 表达式无效' : 'Invalid cron expression');
      return;
    }
    current = parsed;
    renderFields(parsed);
    descEl.classList.remove('is-muted');
    descEl.textContent = describeCron(parsed, { zh });
    noteEl.textContent = hasOrRule(parsed)
      ? (zh ? '注意：当「日」和「星期」都受限时，标准 cron 使用 OR 规则——满足任一条件就会运行。' : 'Note: when both day-of-month and weekday are restricted, standard cron uses OR semantics — either match triggers a run.')
      : '';
    const timezone = timezoneSelect.value;
    const zoneLabel = timezone === 'utc' ? 'UTC' : localZone;
    zoneEl.textContent = zoneLabel;
    const runs = nextRuns(parsed, 8, timezone);
    renderRuns(runs, timezone);
    if (!runs.length) {
      emptyEl.hidden = false;
      emptyEl.textContent = zh ? '未来 5 年内没有匹配的运行时间。' : 'No matching run time in the next 5 years.';
      stats.textContent = '';
      setStatus('ok', zh ? '表达式有效，但未来 5 年没有运行' : 'Valid, but no runs within 5 years');
      return;
    }
    emptyEl.hidden = true;
    const relative = relativeFuture(runs[0], new Date(), zh);
    stats.textContent = zh ? `${parsed.normalized} · ${zoneLabel}` : `${parsed.normalized} · ${zoneLabel}`;
    setStatus('ok', zh ? `下一次：${relative}` : `Next run: ${relative}`);
  };

  const debouncedUpdate = debounce(update, 110);
  input.addEventListener('input', debouncedUpdate);
  fieldsEl.addEventListener('click', (event) => {
    const field = event.target.closest('[data-cw-field]');
    if (field) selectField(Number(field.dataset.cwField));
  });
  presetSelect.addEventListener('change', () => {
    if (presetSelect.value) {
      input.value = presetSelect.value;
      presetSelect.value = '';
      update();
      input.focus();
    }
  });
  timezoneSelect.addEventListener('change', update);
  root.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      debouncedUpdate.flush();
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      copyBtn.click();
    }
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(input.value.trim());
    if (ok) flash(copyBtn, zh ? '已复制' : 'Copied');
    setStatus(ok ? 'ok' : 'error', ok ? (zh ? '已复制 cron 表达式' : 'Cron expression copied') : (zh ? '复制失败' : 'Copy failed'));
  });
  copyRunsBtn.addEventListener('click', async () => {
    if (!current) return;
    const timezone = timezoneSelect.value;
    const runs = nextRuns(current, 8, timezone);
    if (!runs.length) {
      setStatus('idle', zh ? '没有可复制的时间' : 'No run times to copy');
      return;
    }
    const text = runs.map((date) => {
      const parts = runParts(date, timezone, zh);
      return `${parts.iso} ${parts.weekday}`;
    }).join('\n');
    const ok = await copyText(text);
    setStatus(ok ? 'ok' : 'error', ok ? (zh ? '已复制接下来 8 次时间' : 'Next 8 runs copied') : (zh ? '复制失败' : 'Copy failed'));
  });
  clearBtn.addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });


  update();
}
