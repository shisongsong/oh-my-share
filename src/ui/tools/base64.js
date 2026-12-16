import { $, $$, tr, copyText, downloadText, downloadBlob, debounce, bindDrop, formatBytes, encodeBase64, decodeBase64, flash } from './shared.js';

const MIME_EXT = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg',
  'application/pdf': 'pdf', 'application/json': 'json', 'text/plain': 'txt', 'text/html': 'html', 'text/css': 'css',
  'application/javascript': 'js', 'text/javascript': 'js', 'application/zip': 'zip', 'audio/mpeg': 'mp3', 'video/mp4': 'mp4',
};

function wrap76(text) {
  const clean = text.replace(/\s+/g, '');
  return clean.replace(/(.{76})/g, '$1\n').replace(/\n$/, '');
}

function decodeBase64Strict(raw, allowDataUri = true) {
  let text = String(raw ?? '').trim();
  let mime = 'application/octet-stream';
  let isDataUri = false;
  if (allowDataUri && /^data:/i.test(text)) {
    const comma = text.indexOf(',');
    if (comma < 0) throw new Error(tr('Data URI is missing a comma before the payload.', 'Data URI 缺少分隔 payload 的逗号。'));
    const meta = text.slice(5, comma);
    const parts = meta.split(';');
    mime = parts[0] || 'text/plain';
    isDataUri = true;
    const base64Flag = parts.slice(1).some((part) => part.toLowerCase() === 'base64');
    const body = text.slice(comma + 1);
    if (!base64Flag) {
      try {
        return { bytes: new TextEncoder().encode(decodeURIComponent(body)), mime, isDataUri };
      } catch {
        throw new Error(tr('Data URI payload is not valid percent-encoding.', 'Data URI 的 payload 不是有效的百分号编码。'));
      }
    }
    text = body;
  }
  const clean = text.replace(/\s+/g, '');
  if (!clean) return { bytes: new Uint8Array(), mime, isDataUri };
  const bad = clean.search(/[^A-Za-z0-9+/_=-]/);
  if (bad >= 0) {
    throw new Error(tr(`Invalid Base64 character "${clean[bad]}" at position ${bad + 1}.`, `第 ${bad + 1} 个字符「${clean[bad]}」不是有效的 Base64。`));
  }
  if (/=/.test(clean.slice(0, -2)) || clean.indexOf('=') !== -1 && /[^=]/.test(clean.slice(clean.indexOf('=')))) {
    throw new Error(tr('Padding "=" is only allowed at the end of Base64.', '填充符「=」只能出现在 Base64 末尾。'));
  }
  let normalized = clean.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  if (normalized.length % 4 === 1) {
    throw new Error(tr('Base64 length is invalid (a single trailing character has no complete byte).', 'Base64 长度无效（末尾单个字符无法组成完整字节）。'));
  }
  normalized += '='.repeat((4 - (normalized.length % 4)) % 4);
  try {
    return { bytes: decodeBase64(normalized), mime, isDataUri };
  } catch {
    throw new Error(tr('Input is not valid Base64.', '输入不是有效的 Base64。'));
  }
}

export function initBase64(root) {
  const modeBtns = $$('[data-b64-mode]', root);
  const dirBtns = $$('[data-b64-direction]', root);
  const dirGroup = $('[data-b64-direction-group]', root);
  const textPanel = $('[data-b64-text-panel]', root);
  const filePanel = $('[data-b64-file-panel]', root);
  const input = $('[data-b64-input]', root);
  const output = $('[data-b64-output]', root);
  const inputTitle = $('[data-b64-input-title]', root);
  const outputTitle = $('[data-b64-output-title]', root);
  const inputMeta = $('[data-b64-input-meta]', root);
  const outputMeta = $('[data-b64-output-meta]', root);
  const alert = $('[data-b64-alert]', root);
  const alertText = $('[data-b64-alert-text]', root);
  const status = $('[data-b64-status]', root);
  const statusText = $('[data-b64-status-text]', root);
  const stats = $('[data-b64-stats]', root);
  const urlSafeCheck = $('[data-b64-urlsafe]', root);
  const wrapCheck = $('[data-b64-wrap]', root);
  const swapBtn = $('[data-b64-swap]', root);
  const copyBtn = $('[data-b64-copy]', root);
  const downloadBtn = $('[data-b64-download]', root);
  const pasteBtn = $('[data-b64-paste]', root);
  const clearBtn = $('[data-b64-clear]', root);
  const drop = $('[data-b64-drop]', root);
  const fileInput = $('[data-b64-file]', root);
  const fileResult = $('[data-b64-file-result]', root);
  const fileEmpty = $('[data-b64-file-empty]', root);
  const fileOutput = $('[data-b64-file-output]', root);
  const fileNameEl = $('[data-b64-file-name]', root);
  const fileTypeEl = $('[data-b64-file-type]', root);
  const thumbEl = $('[data-b64-thumb]', root);
  const copyFileBtn = $('[data-b64-copy-file]', root);
  const copyUriBtn = $('[data-b64-copy-uri]', root);
  const downloadFileBtn = $('[data-b64-download-file]', root);
  const decodeInput = $('[data-b64-decode-input]', root);
  const decodeFileBtn = $('[data-b64-decode-file]', root);
  const decodeResult = $('[data-b64-decode-result]', root);

  let mode = 'text';
  let direction = 'encode';
  let fileState = null;

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };

  const showAlert = (message) => {
    if (!message) {
      alert.hidden = true;
      alertText.textContent = '';
      return;
    }
    alert.hidden = false;
    alertText.textContent = message;
  };

  const syncUI = () => {
    modeBtns.forEach((btn) => {
      const active = btn.dataset.b64Mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    dirBtns.forEach((btn) => {
      const active = btn.dataset.b64Direction === direction;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    dirGroup.hidden = mode === 'file';
    textPanel.hidden = mode !== 'text';
    filePanel.hidden = mode !== 'file';
    const decoding = mode === 'text' && direction === 'decode';
    urlSafeCheck.disabled = decoding;
    wrapCheck.disabled = decoding;
    if (mode === 'text') {
      inputTitle.textContent = direction === 'encode' ? tr('Plain text', '原始文本') : tr('Base64 input', 'Base64 输入');
      outputTitle.textContent = direction === 'encode' ? tr('Base64 output', 'Base64 输出') : tr('Decoded text', '解码文本');
      input.placeholder = direction === 'encode'
        ? tr('Type or paste text — Chinese and emoji are supported.', '输入或粘贴文本，支持中文和 emoji。')
        : tr('Paste Base64, Base64URL, or a data: URI with ;base64.', '粘贴 Base64、Base64URL 或带 ;base64 的 data: URI。');
      output.placeholder = direction === 'encode' ? tr('Base64 appears here', 'Base64 会显示在这里') : tr('Decoded text appears here', '解码文本会显示在这里');
    }
  };

  const updateText = () => {
    const raw = input.value;
    showAlert('');
    if (!raw.trim()) {
      output.value = '';
      inputMeta.textContent = '';
      outputMeta.textContent = '';
      stats.textContent = '';
      setStatus('idle', direction === 'encode' ? tr('Waiting for text', '等待输入文本') : tr('Waiting for Base64', '等待输入 Base64'));
      return;
    }
    try {
      if (direction === 'encode') {
        const bytes = new TextEncoder().encode(raw);
        let encoded = encodeBase64(bytes);
        if (urlSafeCheck.checked) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        if (wrapCheck.checked) encoded = wrap76(encoded);
        output.value = encoded;
        const inChars = Array.from(raw).length;
        inputMeta.textContent = tr(`${inChars} chars · ${formatBytes(bytes.length)}`, `${inChars} 字符 · ${formatBytes(bytes.length)}`);
        outputMeta.textContent = tr(`${encoded.length} chars`, `${encoded.length} 字符`);
        stats.textContent = tr(`${formatBytes(bytes.length)} → ${encoded.length} Base64 chars`, `${formatBytes(bytes.length)} → ${encoded.length} 个 Base64 字符`);
        setStatus('ok', bytes.length ? tr('Encoded in your browser', '已在浏览器本地编码') : tr('Waiting for text', '等待输入文本'));
      } else {
        const result = decodeBase64Strict(raw, true);
        let decoded = '';
        if (result.bytes.length) {
          try {
            decoded = new TextDecoder('utf-8', { fatal: true }).decode(result.bytes);
          } catch {
            throw new Error(tr('Decoded bytes are not valid UTF-8 text. Switch to File mode and use “Decode Base64 to a file” for binary data.', '解码结果不是有效的 UTF-8 文本。二进制数据请切换到「文件」模式，使用「Base64 解码为文件」。'));
          }
        }
        output.value = decoded;
        inputMeta.textContent = tr(`${raw.replace(/\s+/g, '').length} Base64 chars`, `${raw.replace(/\s+/g, '').length} 个 Base64 字符`);
        outputMeta.textContent = tr(`${Array.from(decoded).length} chars · ${formatBytes(result.bytes.length)}`, `${Array.from(decoded).length} 字符 · ${formatBytes(result.bytes.length)}`);
        stats.textContent = tr(`${formatBytes(result.bytes.length)} decoded text`, `解码出 ${formatBytes(result.bytes.length)} 文本`);
        setStatus('ok', tr('Decoded in your browser', '已在浏览器本地解码'));
      }
    } catch (error) {
      output.value = '';
      outputMeta.textContent = '';
      stats.textContent = '';
      showAlert(error?.message || String(error));
      setStatus('error', direction === 'encode' ? tr('Encoding failed', '编码失败') : tr('Invalid Base64', 'Base64 无效'));
    }
  };

  const debouncedText = debounce(updateText, 70);

  const fileToBase64 = async (file) => {
    showAlert('');
    decodeResult.textContent = '';
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      showAlert(tr(`File is too large (${formatBytes(file.size)}). Limit is 20 MB.`, `文件过大（${formatBytes(file.size)}），上限 20 MB。`));
      setStatus('error', tr('File too large', '文件过大'));
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const standard = encodeBase64(bytes);
      let encoded = standard;
      if (urlSafeCheck.checked) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      if (wrapCheck.checked) encoded = wrap76(encoded);
      fileState = { file, bytes, standard, encoded, mime: file.type || 'application/octet-stream' };
      fileOutput.value = encoded;
      fileNameEl.textContent = file.name;
      fileTypeEl.textContent = `${file.type || tr('unknown type', '未知类型')} · ${formatBytes(file.size)} · ${encoded.length} Base64 chars`;
      thumbEl.innerHTML = '';
      if ((file.type || '').startsWith('image/')) {
        const img = document.createElement('img');
        img.alt = '';
        img.src = `data:${fileState.mime};base64,${standard}`;
        thumbEl.appendChild(img);
      } else {
        const glyph = document.createElement('span');
        glyph.className = 'tw-file-glyph';
        glyph.textContent = (file.name.split('.').pop() || 'FILE').slice(0, 4).toUpperCase();
        thumbEl.appendChild(glyph);
      }
      fileResult.hidden = false;
      fileEmpty.hidden = true;
      stats.textContent = tr(`${formatBytes(file.size)} → ${encoded.length} Base64 chars`, `${formatBytes(file.size)} → ${encoded.length} 个 Base64 字符`);
      setStatus('ok', tr(`${file.name} encoded in your browser`, `已在浏览器本地编码 ${file.name}`));
    } catch (error) {
      showAlert(error?.message || String(error));
      setStatus('error', tr('Could not read file', '无法读取文件'));
    }
  };

  modeBtns.forEach((btn) => btn.addEventListener('click', () => {
    mode = btn.dataset.b64Mode;
    syncUI();
    if (mode === 'text') updateText();
  }));
  dirBtns.forEach((btn) => btn.addEventListener('click', () => {
    direction = btn.dataset.b64Direction;
    showAlert('');
    syncUI();
    updateText();
  }));
  input.addEventListener('input', debouncedText);
  urlSafeCheck.addEventListener('change', () => {
    if (mode === 'text') updateText();
    if (fileState) fileToBase64(fileState.file);
  });
  wrapCheck.addEventListener('change', () => {
    if (mode === 'text') updateText();
    if (fileState) fileToBase64(fileState.file);
  });
  swapBtn.addEventListener('click', () => {
    if (mode !== 'text') return;
    if (output.value) input.value = output.value;
    direction = direction === 'encode' ? 'decode' : 'encode';
    showAlert('');
    syncUI();
    updateText();
  });
  copyBtn.addEventListener('click', async () => {
    if (!output.value) return;
    const ok = await copyText(output.value);
    if (ok) flash(copyBtn, tr('Copied', '已复制'));
    setStatus(ok ? 'ok' : 'error', ok ? tr('Result copied', '已复制结果') : tr('Copy failed', '复制失败'));
  });
  downloadBtn.addEventListener('click', () => {
    if (!output.value) return;
    if (direction === 'encode') downloadText('encoded.txt', output.value, 'text/plain;charset=utf-8');
    else downloadText('decoded.txt', output.value, 'text/plain;charset=utf-8');
    setStatus('ok', tr('Download started', '已开始下载'));
  });
  pasteBtn.addEventListener('click', async () => {
    try {
      if (direction === 'encode' && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          input.value = text;
          updateText();
          return;
        }
      }
      input.focus();
      setStatus('idle', tr('Press Cmd/Ctrl+V in the input', '请在输入框按 Cmd/Ctrl+V'));
    } catch {
      input.focus();
      setStatus('idle', tr('Clipboard blocked — press Cmd/Ctrl+V instead', '剪贴板权限受限，请直接按 Cmd/Ctrl+V'));
    }
  });
  clearBtn.addEventListener('click', () => {
    if (mode === 'text') {
      input.value = '';
      output.value = '';
      showAlert('');
      updateText();
      input.focus();
    } else {
      fileState = null;
      fileOutput.value = '';
      fileResult.hidden = true;
      fileEmpty.hidden = false;
      decodeInput.value = '';
      decodeResult.textContent = '';
      showAlert('');
      stats.textContent = '';
      setStatus('idle', tr('Waiting for a file', '等待选择文件'));
      fileInput.value = '';
    }
  });
  drop.addEventListener('click', () => fileInput.click());
  drop.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (file) await fileToBase64(file);
    fileInput.value = '';
  });
  bindDrop(root, async (file) => {
    if (file) {
      mode = 'file';
      syncUI();
      await fileToBase64(file);
    }
  });
  copyFileBtn.addEventListener('click', async () => {
    if (!fileState) return;
    const ok = await copyText(fileState.encoded);
    setStatus(ok ? 'ok' : 'error', ok ? tr('Base64 copied', '已复制 Base64') : tr('Copy failed', '复制失败'));
  });
  copyUriBtn.addEventListener('click', async () => {
    if (!fileState) return;
    const uri = `data:${fileState.mime};base64,${fileState.standard}`;
    const ok = await copyText(uri);
    setStatus(ok ? 'ok' : 'error', ok ? tr('Data URI copied', '已复制 Data URI') : tr('Copy failed', '复制失败'));
  });
  downloadFileBtn.addEventListener('click', () => {
    if (!fileState) return;
    downloadText(`${fileState.file.name}.base64.txt`, fileState.encoded, 'text/plain;charset=utf-8');
    setStatus('ok', tr('Download started', '已开始下载'));
  });
  decodeFileBtn.addEventListener('click', () => {
    showAlert('');
    decodeResult.textContent = '';
    try {
      const result = decodeBase64Strict(decodeInput.value, true);
      if (!result.bytes.length) throw new Error(tr('Paste Base64 or a data URI first.', '请先粘贴 Base64 或 data URI。'));
      const mime = result.mime === 'application/octet-stream' ? result.mime : result.mime;
      const ext = MIME_EXT[mime] || 'bin';
      const baseName = result.isDataUri ? 'decoded-from-data-uri' : 'decoded';
      downloadBlob(`${baseName}.${ext}`, new Blob([result.bytes], { type: mime }));
      decodeResult.textContent = tr(`Downloaded ${formatBytes(result.bytes.length)} as ${ext.toUpperCase()}`, `已下载 ${formatBytes(result.bytes.length)}，格式 ${ext.toUpperCase()}`);
      stats.textContent = tr(`${formatBytes(result.bytes.length)} decoded → file`, `${formatBytes(result.bytes.length)} 已解码为文件`);
      setStatus('ok', tr('File decoded in your browser', '已在浏览器本地解码为文件'));
    } catch (error) {
      showAlert(error?.message || String(error));
      setStatus('error', tr('Could not decode file', '无法解码文件'));
    }
  });

  syncUI();
  updateText();
}
