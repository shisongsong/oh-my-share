export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function isZh() {
  return (document.documentElement.lang || '').toLowerCase().startsWith('zh');
}

export function tr(en, zh) {
  return isZh() ? zh : en;
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function debounce(fn, wait = 100) {
  let timer = 0;
  const debounced = (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), wait);
  };
  debounced.flush = (...args) => {
    window.clearTimeout(timer);
    fn(...args);
  };
  return debounced;
}

export async function copyText(text) {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

export function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function flash(button, label, duration = 1300) {
  if (!button) return;
  if (!button.dataset.originalLabel) button.dataset.originalLabel = button.textContent;
  button.textContent = label;
  window.clearTimeout(Number(button.dataset.flashTimer) || 0);
  const timer = window.setTimeout(() => {
    if (button.isConnected) button.textContent = button.dataset.originalLabel;
  }, duration);
  button.dataset.flashTimer = String(timer);
}

export function setButtonBusy(button, busy) {
  if (!button) return;
  button.disabled = busy;
  button.setAttribute('aria-busy', busy ? 'true' : 'false');
}

export function readFileText(file, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error(tr('No file selected.', '没有选择文件。')));
    if (file.size > maxBytes) {
      return reject(new Error(tr(`File is too large (${formatBytes(file.size)}). Limit is ${formatBytes(maxBytes)}.`, `文件过大（${formatBytes(file.size)}），上限 ${formatBytes(maxBytes)}。`)));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(tr('Could not read the file.', '无法读取文件。')));
    reader.readAsText(file);
  });
}

export function lineNumbers(count) {
  let out = '';
  for (let i = 1; i <= count; i += 1) out += `<span>${i}</span>`;
  return out;
}

export function bindDrop(root, onFile) {
  let depth = 0;
  const hasFiles = (event) => Array.from(event.dataTransfer?.types || []).includes('Files');
  root.addEventListener('dragenter', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth += 1;
    root.classList.add('is-dragging');
  });
  root.addEventListener('dragover', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  });
  root.addEventListener('dragleave', (event) => {
    if (!hasFiles(event)) return;
    depth = Math.max(0, depth - 1);
    if (depth === 0) root.classList.remove('is-dragging');
  });
  root.addEventListener('drop', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth = 0;
    root.classList.remove('is-dragging');
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  });
}

export function base64UrlToBytes(part) {
  const clean = String(part).replace(/-/g, '+').replace(/_/g, '/');
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function bytesToBase64Url(bytes) {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function encodeBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function decodeBase64(text) {
  const binary = atob(String(text));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

const TRACK_TOOL_SLUGS = {
  json: 'json-formatter',
  regex: 'regex-tester',
  jwt: 'jwt-decoder',
  base64: 'base64-encoder',
  diff: 'diff-checker',
  cron: 'cron-generator',
  csv: 'csv-to-json',
  subnet: 'subnet-calculator',
};

export function trackTool(root, event) {
  try {
    const tool = TRACK_TOOL_SLUGS[root?.dataset?.tool] || root?.dataset?.toolSlug || root?.dataset?.tool;
    if (!tool) return;
    const payload = JSON.stringify({ tool, event });
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon('/api/tool-event', new Blob([payload], { type: 'application/json' }));
      if (ok) return;
    }
    fetch('/api/tool-event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
  } catch {
    // analytics must never affect the tool
  }
}
