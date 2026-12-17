import { $, $$, isZh, tr, escapeHtml, debounce, copyText, downloadText, readFileText, bindDrop, formatBytes, flash, trackTool } from './shared.js';

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 200000;
const PREVIEW_ROWS = 100;
const PREVIEW_COLS = 30;
const DELIMITERS = [',', ';', '\t', '|'];
const DELIMITER_LABELS = { ',': 'Comma (,)', ';': 'Semicolon (;)', '\t': 'Tab', '|': 'Pipe (|)' };
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

function csvError(code, message, messageZh, extra = {}) {
  return { code, message, messageZh, ...extra };
}

export function detectDelimiter(text) {
  const sample = String(text || '').slice(0, 64 * 1024);
  let best = ',';
  let bestScore = 0;
  for (const delimiter of DELIMITERS) {
    let inQuotes = false;
    const counts = [0];
    for (let i = 0; i < sample.length && counts.length <= 25; i += 1) {
      const ch = sample[i];
      if (ch === '"') {
        if (inQuotes && sample[i + 1] === '"') i += 1;
        else inQuotes = !inQuotes;
      } else if (!inQuotes) {
        if (ch === delimiter) counts[counts.length - 1] += 1;
        else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && sample[i + 1] === '\n') i += 1;
          counts.push(0);
        }
      }
    }
    const meaningful = counts.filter((count, index) => !(index === counts.length - 1 && count === 0));
    if (!meaningful.length || meaningful[0] === 0) continue;
    const consistent = meaningful.filter((count) => count === meaningful[0]).length / meaningful.length;
    const score = meaningful[0] * consistent;
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

export function parseCsv(text, { delimiter = 'auto', trim = false, maxRows = MAX_ROWS } = {}) {
  const raw = String(text ?? '').replace(/^\uFEFF/, '');
  const chosen = delimiter === 'auto' || !DELIMITERS.includes(delimiter) ? detectDelimiter(raw) : delimiter;
  if (!raw.trim()) return { ok: true, rows: [], delimiter: chosen, warnings: [], warningCount: 0 };

  const rows = [];
  let row = [];
  let field = '';
  let fieldQuoted = false;
  let inQuotes = false;
  let justClosed = false;
  let line = 1;
  let col = 1;
  let quoteLine = 1;
  let quoteCol = 1;
  let i = 0;

  const pushField = () => {
    row.push(trim ? field.trim() : field);
    field = '';
    fieldQuoted = false;
  };
  const tooMany = () => rows.length > maxRows + 1;

  while (i < raw.length) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          field += '"';
          i += 2;
          col += 2;
        } else {
          inQuotes = false;
          justClosed = true;
          i += 1;
          col += 1;
        }
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && raw[i + 1] === '\n') i += 2;
        else i += 1;
        field += '\n';
        line += 1;
        col = 1;
      } else {
        field += ch;
        i += 1;
        col += 1;
      }
      continue;
    }

    if (justClosed) {
      if (ch === chosen || ch === '\n' || ch === '\r') {
        justClosed = false;
      } else if (ch === ' ' || ch === '\t') {
        i += 1;
        col += 1;
        continue;
      } else {
        return {
          ok: false,
          delimiter: chosen,
          error: csvError('after-quote', `Line ${line}, column ${col}: unexpected character "${ch}" after a closing quote.`, `第 ${line} 行第 ${col} 列：引号结束后出现意外字符「${ch}」。`, { line, column: col }),
        };
      }
    }

    if (ch === '"' && !fieldQuoted && (field === '' || (trim && field.trim() === ''))) {
      if (trim) field = '';
      inQuotes = true;
      fieldQuoted = true;
      quoteLine = line;
      quoteCol = col;
      i += 1;
      col += 1;
    } else if (ch === chosen) {
      pushField();
      i += 1;
      col += 1;
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && raw[i + 1] === '\n') i += 2;
      else i += 1;
      const blank = row.length === 0 && field === '' && !fieldQuoted;
      if (!blank) {
        pushField();
        rows.push(row);
        row = [];
        if (tooMany()) {
          return {
            ok: false,
            delimiter: chosen,
            error: csvError('too-many-rows', `Too many rows. The limit is ${maxRows.toLocaleString('en-US')} rows.`, `行数过多，上限为 ${maxRows.toLocaleString('en-US')} 行。`),
          };
        }
      }
      line += 1;
      col = 1;
    } else {
      field += ch;
      i += 1;
      col += 1;
    }
  }

  if (inQuotes) {
    return {
      ok: false,
      delimiter: chosen,
      error: csvError('unterminated-quote', `Unterminated quoted field (started at line ${quoteLine}, column ${quoteCol}).`, `引号未闭合（从第 ${quoteLine} 行第 ${quoteCol} 列开始）。`, { line: quoteLine, column: quoteCol }),
    };
  }
  if (row.length > 0 || field !== '' || fieldQuoted) {
    pushField();
    rows.push(row);
    if (tooMany()) {
      return {
        ok: false,
        delimiter: chosen,
        error: csvError('too-many-rows', `Too many rows. The limit is ${maxRows.toLocaleString('en-US')} rows.`, `行数过多，上限为 ${maxRows.toLocaleString('en-US')} 行。`),
      };
    }
  }

  const warnings = [];
  let warningCount = 0;
  if (rows.length) {
    const expected = rows[0].length;
    for (let r = 1; r < rows.length; r += 1) {
      if (rows[r].length !== expected) {
        warningCount += 1;
        if (warnings.length < 20) warnings.push({ row: r + 1, expected, fields: rows[r].length });
      }
    }
  }
  return { ok: true, rows, delimiter: chosen, warnings, warningCount };
}

function parseNumeric(text) {
  if (!/^-?(0|[1-9]\d*)(\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  if (!Number.isFinite(value)) return null;
  if (text.includes('.')) {
    const digits = text.replace(/[-.]/g, '').replace(/^0+/, '').length;
    if (digits > 15 || Math.abs(value) > 1e15) return null;
    return value;
  }
  return Number.isSafeInteger(value) ? value : null;
}

function numericishReason(values) {
  const allIntegerLike = values.every((value) => /^[+-]?\d+$/.test(value));
  if (allIntegerLike) {
    if (values.some((value) => /^[+-]?0\d/.test(value))) return 'leading-zero';
    if (values.some((value) => value.replace(/^[+-]/, '').length > 15)) return 'large-number';
  }
  return values.every((value) => /^[+-]?\d+(\.\d+)?$/.test(value)) ? 'precision' : 'mixed';
}

function inferColumnType(values, forced = false) {
  if (forced) return { type: 'string', reason: 'forced' };
  const nonEmpty = values.filter((value) => value !== '');
  if (!nonEmpty.length) return { type: 'empty', reason: 'empty' };
  if (nonEmpty.every((value) => /^(true|false)$/i.test(value))) return { type: 'boolean', reason: 'boolean' };
  if (nonEmpty.every((value) => parseNumeric(value) !== null)) return { type: 'number', reason: 'number' };
  const looksNumeric = nonEmpty.every((value) => /^[+-]?\d+(\.\d+)?$/.test(value));
  return { type: 'string', reason: looksNumeric ? numericishReason(nonEmpty) : 'text' };
}

function uniqueName(base, used) {
  let candidate = base;
  let n = 2;
  while (used.has(candidate)) {
    candidate = `${base}_${n}`;
    n += 1;
  }
  used.add(candidate);
  return candidate;
}

function normalizeHeaders(cells) {
  const used = new Set();
  return cells.map((cell, index) => {
    const raw = String(cell ?? '').trim();
    return uniqueName(raw || `column_${index + 1}`, used);
  });
}

function setNested(target, name, value) {
  const segments = name.split('.').filter(Boolean);
  if (segments.length < 2 || segments.some((segment) => FORBIDDEN_KEYS.has(segment))) {
    target[name] = value;
    return;
  }
  let cursor = target;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const segment = segments[i];
    if (cursor[segment] === null || typeof cursor[segment] !== 'object' || Array.isArray(cursor[segment])) {
      cursor[segment] = {};
    }
    cursor = cursor[segment];
  }
  cursor[segments[segments.length - 1]] = value;
}

export function csvToJson(text, options = {}) {
  const {
    delimiter = 'auto',
    header = true,
    trim = false,
    inferTypes = true,
    emptyAsNull = false,
    nested = false,
    lineDelimited = false,
    stringColumns = [],
    maxRows = MAX_ROWS,
  } = options;
  const parsed = parseCsv(text, { delimiter, trim, maxRows });
  if (!parsed.ok) return parsed;
  const rows = parsed.rows;
  if (!rows.length) {
    return { ok: true, data: [], json: lineDelimited ? '' : '[]', headers: [], columns: [], delimiter: parsed.delimiter, rowCount: 0, warnings: [], warningCount: 0 };
  }
  const used = new Set();
  const first = rows[0];
  const headers = normalizeHeaders(header ? first : first.map((_, index) => `column_${index + 1}`));
  headers.forEach((name) => used.add(name));
  const dataRows = header ? rows.slice(1) : rows;
  const expectedWidth = first.length;
  for (const row of dataRows) {
    for (let i = headers.length; i < row.length; i += 1) headers.push(uniqueName(`column_${i + 1}`, used));
  }
  const forced = new Set(stringColumns);
  const columns = headers.map((name, index) => {
    const values = dataRows.map((row) => row[index] ?? '');
    const auto = inferTypes ? inferColumnType(values) : { type: 'string', reason: 'text' };
    const isForced = forced.has(name);
    const inferred = isForced ? { type: 'string', reason: 'forced' } : auto;
    return { name, ...inferred, autoType: auto.type, autoReason: auto.reason, forced: isForced };
  });
  const data = dataRows.map((row) => {
    const out = {};
    headers.forEach((name, index) => {
      const raw = row[index] ?? '';
      const column = columns[index];
      let value;
      if (raw === '') value = emptyAsNull ? null : '';
      else if (column.type === 'number') value = parseNumeric(raw) ?? raw;
      else if (column.type === 'boolean') value = raw.toLowerCase() === 'true';
      else value = raw;
      if (nested) setNested(out, name, value);
      else out[name] = value;
    });
    return out;
  });
  const json = lineDelimited ? data.map((row) => JSON.stringify(row)).join('\n') : JSON.stringify(data, null, 2);
  const warnings = parsed.warnings.map((warning) => ({ ...warning, expected: expectedWidth }));
  return {
    ok: true,
    data,
    json,
    headers,
    columns,
    delimiter: parsed.delimiter,
    rowCount: dataRows.length,
    warnings,
    warningCount: parsed.warningCount,
  };
}

export function csvEscape(value, delimiter = ',') {
  const text = String(value ?? '');
  if (text.includes(delimiter) || text.includes('"') || text.includes('\n') || text.includes('\r')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function flattenInto(value, prefix, out) {
  if (!isPlainObject(value)) {
    out.set(prefix, value);
    return;
  }
  const keys = Object.keys(value);
  if (!keys.length && prefix) {
    out.set(prefix, '');
    return;
  }
  for (const key of keys) {
    const path = prefix ? `${prefix}.${key}` : key;
    const child = value[key];
    if (isPlainObject(child)) flattenInto(child, path, out);
    else out.set(path, child);
  }
}

function locateJsonError(text) {
  let i = 0;
  const n = text.length;
  const fail = () => ({ ok: false, position: Math.min(i, n) });
  const ws = () => { while (i < n && /\s/.test(text[i])) i += 1; };
  const parseString = () => {
    if (text[i] !== '"') return false;
    i += 1;
    while (i < n) {
      const ch = text[i];
      i += 1;
      if (ch === '"') return true;
      if (ch === '\\') {
        const esc = text[i];
        if (esc === undefined) return false;
        i += 1;
        if (esc === 'u') {
          for (let k = 0; k < 4; k += 1) {
            if (!/[0-9a-fA-F]/.test(text[i] ?? '')) return false;
            i += 1;
          }
        } else if (!'"\\/bfnrt'.includes(esc)) return false;
      } else if (ch < ' ') return false;
    }
    return false;
  };
  const parseNumber = () => {
    const match = text.slice(i).match(/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/);
    if (!match) return false;
    i += match[0].length;
    return true;
  };
  const parseValue = () => {
    ws();
    const ch = text[i];
    if (ch === '"') return parseString();
    if (ch === '{') {
      i += 1;
      ws();
      if (text[i] === '}') { i += 1; return true; }
      while (true) {
        if (text[i] !== '"' || !parseString()) return false;
        ws();
        if (text[i] !== ':') return false;
        i += 1;
        if (!parseValue()) return false;
        ws();
        if (text[i] === '}') { i += 1; return true; }
        if (text[i] !== ',') return false;
        i += 1;
        ws();
      }
    }
    if (ch === '[') {
      i += 1;
      ws();
      if (text[i] === ']') { i += 1; return true; }
      while (true) {
        if (!parseValue()) return false;
        ws();
        if (text[i] === ']') { i += 1; return true; }
        if (text[i] !== ',') return false;
        i += 1;
      }
    }
    for (const literal of ['true', 'false', 'null']) {
      if (text.startsWith(literal, i)) { i += literal.length; return true; }
    }
    if (ch === '-' || (ch >= '0' && ch <= '9')) return parseNumber();
    return false;
  };
  if (!parseValue()) return fail();
  ws();
  return i === n ? { ok: true } : fail();
}

function jsonParseError(error, text) {
  const message = String(error?.message || error);
  const located = locateJsonError(text);
  let position = located.ok ? null : located.position;
  if (position === null) {
    const posMatch = message.match(/position (\d+)/i);
    if (posMatch) position = Number(posMatch[1]);
    else if (/end of (json )?input/i.test(message)) position = text.length;
  }
  let line = 1;
  let column = 1;
  if (position !== null) {
    const before = text.slice(0, position);
    const lines = before.split('\n');
    line = lines.length;
    column = lines[lines.length - 1].length + 1;
  } else {
    const lineMatch = message.match(/line (\d+) column (\d+)/i);
    if (lineMatch) {
      line = Number(lineMatch[1]);
      column = Number(lineMatch[2]);
    }
  }
  const detail = (/is not valid JSON/i.test(message) ? message.split(/,\s*"/)[0] : message.replace(/ in JSON at position \d+.*$/i, '')).trim();
  return csvError('invalid-json', `Invalid JSON at line ${line}, column ${column}: ${detail}`, `JSON 语法错误（第 ${line} 行，第 ${column} 列）：${detail}`, { line, column });
}

function parseJsonRows(text) {
  const trimmed = String(text ?? '').replace(/^\uFEFF/, '').trim();
  if (!trimmed) return { ok: true, rows: [] };
  let value;
  try {
    value = JSON.parse(trimmed);
  } catch (error) {
    const lines = trimmed.split(/\r?\n/).filter((line) => line.trim());
    if (lines.length > 1) {
      const rows = [];
      let allObjects = true;
      for (const line of lines) {
        try {
          const item = JSON.parse(line);
          if (!isPlainObject(item)) {
            allObjects = false;
            break;
          }
          rows.push(item);
        } catch {
          allObjects = false;
          break;
        }
      }
      if (allObjects) return { ok: true, rows };
    }
    return { ok: false, error: jsonParseError(error, trimmed) };
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      if (!isPlainObject(value[i])) {
        return {
          ok: false,
          error: csvError('invalid-shape', `Item ${i + 1} is not an object. Every array item must be an object.`, `第 ${i + 1} 项不是对象；数组中的每一项都必须是对象。`),
        };
      }
    }
    return { ok: true, rows: value };
  }
  if (isPlainObject(value)) return { ok: true, rows: [value] };
  return {
    ok: false,
    error: csvError('invalid-shape', 'JSON must be an object or an array of objects.', 'JSON 必须是对象，或由对象组成的数组。'),
  };
}

export function jsonToCsv(text, { delimiter = ',', nested = true, maxRows = MAX_ROWS } = {}) {
  const chosen = DELIMITERS.includes(delimiter) ? delimiter : ',';
  const parsed = parseJsonRows(text);
  if (!parsed.ok) return parsed;
  const rows = parsed.rows;
  if (rows.length > maxRows) {
    return {
      ok: false,
      error: csvError('too-many-rows', `Too many rows. The limit is ${maxRows.toLocaleString('en-US')} rows.`, `行数过多，上限为 ${maxRows.toLocaleString('en-US')} 行。`),
    };
  }
  if (!rows.length) return { ok: true, csv: '', columns: [], rowCount: 0, delimiter: chosen };
  const flatRows = [];
  const columns = [];
  const seen = new Set();
  for (const row of rows) {
    const flat = new Map();
    if (nested) {
      flattenInto(row, '', flat);
    } else {
      for (const [key, value] of Object.entries(row)) flat.set(key, value);
    }
    flatRows.push(flat);
    for (const key of flat.keys()) {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    }
  }
  if (!columns.length) return { ok: true, csv: '', columns: [], rowCount: rows.length, delimiter: chosen };
  const cellText = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return JSON.stringify(value);
  };
  const lines = [columns.map((key) => csvEscape(key, chosen)).join(chosen)];
  for (const flat of flatRows) {
    lines.push(columns.map((key) => csvEscape(cellText(flat.get(key)), chosen)).join(chosen));
  }
  return { ok: true, csv: `${lines.join('\r\n')}\r\n`, columns, rowCount: rows.length, delimiter: chosen };
}

export function csvColumnLabel(column, zh) {
  const labels = zh
    ? { number: '数字', boolean: '布尔', string: '文本', empty: '空列' }
    : { number: 'number', boolean: 'boolean', string: 'string', empty: 'empty' };
  return labels[column.type] || 'string';
}

export function csvColumnTitle(column, zh) {
  if (column.reason === 'forced') return zh ? '已强制为文本（点击切回自动）' : 'Forced to text (click to return to auto)';
  if (column.reason === 'leading-zero') return zh ? '保留为文本：存在前导零（如邮编或编号）' : 'Kept as text: leading zeros (ZIP codes / IDs)';
  if (column.reason === 'large-number') return zh ? '保留为文本：整数可能超出安全精度' : 'Kept as text: integer may exceed safe precision';
  if (column.reason === 'precision') return zh ? '保留为文本：小数位数过多' : 'Kept as text: too many decimal digits';
  if (column.reason === 'mixed') return zh ? '文本：该列同时包含数字和非数字内容' : 'Text: column mixes numeric and non-numeric values';
  if (column.reason === 'empty') return zh ? '该列为空；空单元格可输出为空字符串或 null' : 'Empty column; empty cells stay "" or null';
  if (column.reason === 'text') return zh ? '保留为文本（未强制转换）' : 'Kept as text (auto)';
  return zh ? '点击强制为文本' : 'Click to force this column to text';
}

function sampleCsv() {
  return `id,zip,plan,seats,active,version,note,joined
1001,02134,Team,12,true,1.5.0,"Workspace ""North"", floor 2",2026-01-15
1002,10001,Free,1,false,2.0.0,"Line one
Line two",2026-02-02
1003,94107,Team,25,true,2.1.0,,2026-03-11`;
}

function sampleJson() {
  return `[
  {
    "id": 1001,
    "customer": { "name": "Ada", "plan": "Team" },
    "tags": ["vip", "beta"],
    "active": true
  },
  {
    "id": 1002,
    "customer": { "name": "Lin", "plan": "Free" },
    "tags": [],
    "active": false,
    "note": "line, with comma"
  }
]`;
}

export function initCsv(root) {
  const input = $('[data-cv-input]', root);
  const alert = $('[data-cv-alert]', root);
  const alertText = $('[data-cv-alert-text]', root);
  const warningsBox = $('[data-cv-warnings]', root);
  const inputTitle = $('[data-cv-input-title]', root);
  const inputMeta = $('[data-cv-input-meta]', root);
  const output = $('[data-cv-output]', root);
  const outputEmpty = $('[data-cv-empty]', root);
  const codeView = $('[data-cv-code-view]', root);
  const previewView = $('[data-cv-preview-view]', root);
  const colsBox = $('[data-cv-cols]', root);
  const tableWrap = $('[data-cv-table-wrap]', root);
  const table = $('[data-cv-table]', root);
  const tableEmpty = $('[data-cv-table-empty]', root);
  const status = $('[data-cv-status]', root);
  const statusText = $('[data-cv-status-text]', root);
  const statsEl = $('[data-cv-stats]', root);
  const fileInput = $('[data-cv-file]', root);
  const uploadBtn = $('[data-cv-upload]', root);
  const sampleBtn = $('[data-cv-sample]', root);
  const clearBtn = $('[data-cv-clear]', root);
  const pasteBtn = $('[data-cv-paste]', root);
  const runBtn = $('[data-cv-run]', root);
  const copyBtn = $('[data-cv-copy]', root);
  const downloadBtn = $('[data-cv-download]', root);
  const delimiterSelect = $('[data-cv-delimiter]', root);
  const headerCheck = $('[data-cv-header]', root);
  const trimCheck = $('[data-cv-trim]', root);
  const inferCheck = $('[data-cv-infer]', root);
  const emptyNullCheck = $('[data-cv-empty-null]', root);
  const nestedCheck = $('[data-cv-nested]', root);
  const jsonNestedCheck = $('[data-cv-json-nested]', root);
  const csvOptions = $('[data-cv-csv-opts]', root);
  const jsonOptions = $('[data-cv-json-opts]', root);

  let direction = 'csv2json';
  let view = 'code';
  let outputText = '';
  let lastSample = sampleCsv();
  let forcedColumns = new Set();
  let previewColumns = [];
  let previewRows = [];
  let columnMeta = [];

  const zh = () => isZh();
  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };
  const showAlert = (message) => {
    alert.hidden = !message;
    alertText.textContent = message || '';
  };
  const currentDelimiter = () => delimiterSelect.value;
  const byteLength = (text) => new TextEncoder().encode(text).length;

  const setView = (next) => {
    view = next;
    $$('[data-cv-view]', root).forEach((btn) => {
      const active = btn.dataset.cvView === view;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    codeView.hidden = view !== 'code';
    previewView.hidden = view !== 'preview';
  };

  const setDirection = (next, loadSample = true) => {
    direction = next;
    $$('[data-cv-dir]', root).forEach((btn) => {
      const active = btn.dataset.cvDir === direction;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const csvMode = direction === 'csv2json';
    csvOptions.hidden = !csvMode;
    jsonOptions.hidden = csvMode;
    inputTitle.textContent = csvMode ? tr('CSV input', 'CSV 输入') : tr('JSON input', 'JSON 输入');
    input.placeholder = csvMode ? tr('Paste CSV or TSV here…', '在这里粘贴 CSV 或 TSV…') : tr('Paste a JSON array, object or JSON Lines…', '粘贴 JSON 数组、对象或 JSON Lines…');
    inputMeta.textContent = '';
    forcedColumns = new Set();
    if (loadSample) {
      const sample = csvMode ? sampleCsv() : sampleJson();
      if (!input.value || input.value === lastSample) input.value = sample;
      lastSample = sample;
    }
    setView('code');
    update();
  };

  const renderPreview = () => {
    if (!previewColumns.length || !previewRows.length) {
      table.innerHTML = '';
      tableEmpty.hidden = false;
      tableWrap.hidden = false;
      return;
    }
    tableEmpty.hidden = true;
    const shownCols = previewColumns.slice(0, PREVIEW_COLS);
    const shownRows = previewRows.slice(0, PREVIEW_ROWS);
    const head = shownCols.map((name, index) => {
      const meta = direction === 'csv2json' ? columnMeta[index] : null;
      const typeLabel = meta ? `<small>${escapeHtml(csvColumnLabel(meta, zh()))}${meta.forced ? ' · forced' : ''}</small>` : '';
      return `<th scope="col">${escapeHtml(name)}${typeLabel}</th>`;
    }).join('');
    const body = shownRows.map((row) => `<tr>${shownCols.map((_, index) => {
      const value = row[index];
      const meta = direction === 'csv2json' ? columnMeta[index] : null;
      if (value === null || value === undefined) return '<td><span class="cv-null">null</span></td>';
      const text = String(value);
      if (value === '') return '<td><span class="cv-null">—</span></td>';
      const cls = meta && meta.type === 'number' && typeof value === 'number' ? 'cv-num' : meta && meta.type === 'boolean' ? 'cv-bool' : '';
      return `<td><span class="${cls}">${escapeHtml(text)}</span></td>`;
    }).join('')}</tr>`).join('');
    table.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
    const more = [];
    if (previewRows.length > PREVIEW_ROWS) more.push(tr(`first ${PREVIEW_ROWS} of ${previewRows.length} rows`, `前 ${PREVIEW_ROWS} / ${previewRows.length} 行`));
    if (previewColumns.length > PREVIEW_COLS) more.push(tr(`${PREVIEW_COLS} of ${previewColumns.length} columns`, `前 ${PREVIEW_COLS} / ${previewColumns.length} 列`));
    tableEmpty.hidden = true;
    tableWrap.title = more.join(' · ');
  };

  const renderCols = () => {
    if (!columnMeta.length) {
      colsBox.innerHTML = '';
      return;
    }
    if (direction === 'csv2json') {
      colsBox.innerHTML = columnMeta.map((column, index) => {
        const title = csvColumnTitle(column, zh());
        const canToggle = !inferCheck.checked || column.forced || column.autoType !== 'string';
        const label = `<span>${escapeHtml(column.name)}</span><b>${escapeHtml(csvColumnLabel(column, zh()))}${column.forced ? ' · forced' : ''}</b>`;
        if (!canToggle) return `<span class="cv-col-chip is-static" title="${escapeHtml(title)}">${label}</span>`;
        return `<button type="button" class="cv-col-chip${column.forced ? ' is-forced' : ''}" data-cv-col-index="${index}" title="${escapeHtml(title)}" aria-pressed="${column.forced ? 'true' : 'false'}">${label}</button>`;
      }).join('');
    } else {
      colsBox.innerHTML = columnMeta.map((name) => `<span class="cv-col-chip is-static"><span>${escapeHtml(name)}</span></span>`).join('');
    }
  };

  const renderResult = (result) => {
    if (!result.ok) {
      showAlert(zh() ? result.error?.messageZh || result.error?.message : result.error?.message);
      warningsBox.hidden = true;
      outputText = '';
      output.textContent = '';
      outputEmpty.hidden = false;
      previewColumns = [];
      previewRows = [];
      columnMeta = [];
      renderCols();
      renderPreview();
      statsEl.textContent = '';
      setStatus('error', tr('Could not convert input', '无法转换输入'));
      return;
    }
    showAlert('');
    if (result.warningCount) {
      const first = result.warnings.slice(0, 3).map((w) => tr(`Row ${w.row}: expected ${w.expected} fields, found ${w.fields}`, `第 ${w.row} 行：期望 ${w.expected} 列，实际 ${w.fields} 列`)).join(' · ');
      warningsBox.hidden = false;
      warningsBox.textContent = `${first}${result.warningCount > 3 ? tr(` · +${result.warningCount - 3} more`, ` · 还有 ${result.warningCount - 3} 条`) : ''}`;
    } else {
      warningsBox.hidden = true;
    }
    if (direction === 'csv2json') {
      outputText = result.json;
      columnMeta = result.columns;
      previewColumns = result.headers;
      previewRows = result.data.map((row) => result.headers.map((name) => row[name]));
      statsEl.textContent = tr(`${result.rowCount} rows · ${result.headers.length} columns · delimiter ${DELIMITER_LABELS[result.delimiter] || result.delimiter}`, `${result.rowCount} 行 · ${result.headers.length} 列 · 分隔符 ${DELIMITER_LABELS[result.delimiter] || result.delimiter}`);
    } else {
      outputText = result.csv;
      columnMeta = result.columns;
      const parsed = parseCsv(result.csv, { delimiter: result.delimiter });
      previewColumns = result.columns;
      previewRows = parsed.ok ? parsed.rows.slice(1) : [];
      statsEl.textContent = tr(`${result.rowCount} rows · ${result.columns.length} columns · delimiter ${DELIMITER_LABELS[result.delimiter] || result.delimiter}`, `${result.rowCount} 行 · ${result.columns.length} 列 · 分隔符 ${DELIMITER_LABELS[result.delimiter] || result.delimiter}`);
    }
    output.textContent = outputText;
    outputEmpty.hidden = Boolean(outputText);
    renderCols();
    renderPreview();
    if (view !== 'code') return;
    setStatus('ok', result.warningCount ? tr('Converted with row warnings', '已转换，但有行警告') : tr('Converted locally', '已在本地完成转换'));
  };

  const update = () => {
    const text = input.value;
    const bytes = byteLength(text);
    inputMeta.textContent = tr(`${text ? text.split(/\r?\n/).length : 0} lines · ${formatBytes(bytes)}`, `${text ? text.split(/\r?\n/).length : 0} 行 · ${formatBytes(bytes)}`);
    if (bytes > MAX_BYTES) {
      renderResult({ ok: false, error: csvError('too-large', `Input is ${formatBytes(bytes)}. The limit is ${formatBytes(MAX_BYTES)}.`, `输入为 ${formatBytes(bytes)}，上限为 ${formatBytes(MAX_BYTES)}。`) });
      return;
    }
    if (!text.trim()) {
      outputText = '';
      output.textContent = '';
      outputEmpty.hidden = false;
      previewColumns = [];
      previewRows = [];
      columnMeta = [];
      renderCols();
      renderPreview();
      showAlert('');
      warningsBox.hidden = true;
      statsEl.textContent = tr('0 rows', '0 行');
      setStatus('idle', tr('Paste CSV or JSON to start', '粘贴 CSV 或 JSON 开始转换'));
      return;
    }
    if (direction === 'csv2json') {
      const result = csvToJson(text, {
        delimiter: currentDelimiter(),
        header: headerCheck.checked,
        trim: trimCheck.checked,
        inferTypes: inferCheck.checked,
        emptyAsNull: emptyNullCheck.checked,
        nested: nestedCheck.checked,
        stringColumns: [...forcedColumns],
      });
      renderResult(result);
    } else {
      const result = jsonToCsv(text, {
        delimiter: currentDelimiter(),
        nested: jsonNestedCheck.checked,
      });
      renderResult(result);
    }
  };

  const debouncedUpdate = debounce(update, 160);

  const loadSample = () => {
    input.value = direction === 'csv2json' ? sampleCsv() : sampleJson();
    lastSample = input.value;
    forcedColumns = new Set();
    update();
    setStatus('ok', tr('Sample loaded', '已载入示例'));
  };

  const readFile = async (file) => {
    try {
      const text = await readFileText(file, MAX_BYTES);
      input.value = text;
      update();
      trackTool(root, 'upload');
      setStatus('ok', tr(`Loaded ${file.name}`, `已载入 ${file.name}`));
    } catch (error) {
      renderResult({ ok: false, error: csvError('read-error', error?.message || String(error), error?.message || String(error)) });
    }
  };

  const copyOutput = async () => {
    if (!outputText) {
      setStatus('error', tr('Nothing to copy yet', '还没有可复制的结果'));
      return;
    }
    const ok = await copyText(outputText);
    if (ok) flash(copyBtn, tr('Copied', '已复制'));
    setStatus(ok ? 'ok' : 'error', ok ? tr('Output copied', '已复制结果') : tr('Copy failed', '复制失败'));
  };

  const downloadOutput = () => {
    if (!outputText) {
      setStatus('error', tr('Nothing to download yet', '还没有可下载的结果'));
      return;
    }
    if (direction === 'csv2json') {
      const jsonl = $('[data-cv-format="jsonl"]', root)?.classList.contains('is-active');
      downloadText(jsonl ? 'data.jsonl' : 'data.json', outputText, jsonl ? 'application/x-ndjson;charset=utf-8' : 'application/json;charset=utf-8');
    } else {
      downloadText('data.csv', outputText, 'text/csv;charset=utf-8');
    }
    setStatus('ok', tr('Download started', '已开始下载'));
  };

  const pasteInput = async () => {
    try {
      if (!navigator.clipboard?.readText) throw new Error(tr('Clipboard access is unavailable.', '无法访问剪贴板。'));
      const text = await navigator.clipboard.readText();
      input.value = text;
      update();
      input.focus();
    } catch (error) {
      setStatus('error', error?.message || tr('Could not paste', '粘贴失败'));
      input.focus();
    }
  };

  $$('[data-cv-dir]', root).forEach((btn) => btn.addEventListener('click', () => setDirection(btn.dataset.cvDir)));
  $$('[data-cv-view]', root).forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.cvView)));
  $$('[data-cv-format]', root).forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-cv-format]', root).forEach((other) => {
      const active = other === btn;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    update();
  }));
  colsBox.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-cv-col-index]');
    if (!chip || direction !== 'csv2json') return;
    const column = columnMeta[Number(chip.dataset.cvColIndex)];
    if (!column) return;
    if (forcedColumns.has(column.name)) forcedColumns.delete(column.name);
    else forcedColumns.add(column.name);
    update();
  });

  input.addEventListener('input', debouncedUpdate);
  input.addEventListener('scroll', () => {});
  input.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      debouncedUpdate.flush();
    }
  });
  root.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      downloadOutput();
    }
  });
  delimiterSelect.addEventListener('change', update);
  headerCheck.addEventListener('change', update);
  trimCheck.addEventListener('change', update);
  inferCheck.addEventListener('change', update);
  emptyNullCheck.addEventListener('change', update);
  nestedCheck.addEventListener('change', update);
  jsonNestedCheck.addEventListener('change', update);
  runBtn.addEventListener('click', () => debouncedUpdate.flush());
  copyBtn.addEventListener('click', copyOutput);
  downloadBtn.addEventListener('click', downloadOutput);
  pasteBtn.addEventListener('click', pasteInput);
  sampleBtn.addEventListener('click', loadSample);
  clearBtn.addEventListener('click', () => {
    input.value = '';
    forcedColumns = new Set();
    update();
    input.focus();
  });
  uploadBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (file) await readFile(file);
    fileInput.value = '';
  });
  bindDrop(root, readFile);

  input.value = sampleCsv();
  lastSample = input.value;
  setDirection('csv2json', false);
}
