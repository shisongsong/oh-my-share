import { $, $$, isZh, tr, escapeHtml, debounce, copyText, flash } from './shared.js';

function cidrError(code, message, messageZh) {
  return { ok: false, code, error: message, errorZh: messageZh };
}

function parseIpv4(raw) {
  const parts = raw.split('.');
  if (parts.length !== 4) return null;
  let value = 0n;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const n = Number(part);
    if (n > 255) return null;
    value = (value << 8n) | BigInt(n);
  }
  return value;
}

function parseIpv6(raw) {
  let text = raw.toLowerCase();
  if (text.includes('%')) return null;
  if (text.includes('.')) {
    const lastColon = text.lastIndexOf(':');
    if (lastColon < 0) return null;
    const v4 = parseIpv4(text.slice(lastColon + 1));
    if (v4 === null) return null;
    const hi = Number((v4 >> 16n) & 0xffffn).toString(16);
    const lo = Number(v4 & 0xffffn).toString(16);
    text = `${text.slice(0, lastColon + 1)}${hi}:${lo}`;
  }
  const halves = text.split('::');
  if (halves.length > 2) return null;
  const parseGroups = (part) => {
    if (!part) return [];
    return part.split(':').map((group) => (/^[0-9a-f]{1,4}$/.test(group) ? parseInt(group, 16) : null));
  };
  const left = parseGroups(halves[0]);
  const right = parseGroups(halves[1] ?? '');
  if (left.includes(null) || right.includes(null)) return null;
  let groups;
  if (halves.length === 2) {
    if (left.length + right.length >= 8) return null;
    groups = [...left, ...Array(8 - left.length - right.length).fill(0), ...right];
  } else {
    if (left.length !== 8) return null;
    groups = left;
  }
  let value = 0n;
  for (const group of groups) value = (value << 16n) | BigInt(group);
  return value;
}

export function parseIp(raw) {
  const text = String(raw ?? '').trim();
  if (!text || /[\s/]/.test(text)) return null;
  if (text.includes(':')) {
    const value = parseIpv6(text);
    return value === null ? null : { version: 6, value };
  }
  const value = parseIpv4(text);
  return value === null ? null : { version: 4, value };
}

function formatIpv4(value) {
  return [24n, 16n, 8n, 0n].map((shift) => Number((value >> shift) & 0xffn)).join('.');
}

function formatIpv6(value) {
  const groups = [];
  for (let i = 7; i >= 0; i -= 1) groups.push(Number((value >> BigInt(i * 16)) & 0xffffn).toString(16));
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < 8;) {
    if (groups[i] !== '0') {
      i += 1;
      continue;
    }
    let j = i;
    while (j < 8 && groups[j] === '0') j += 1;
    if (j - i > bestLen) {
      bestStart = i;
      bestLen = j - i;
    }
    i = j;
  }
  if (bestLen < 2) return groups.join(':');
  const left = groups.slice(0, bestStart).join(':');
  const right = groups.slice(bestStart + bestLen).join(':');
  return `${left}::${right}`;
}

function formatIp(version, value) {
  return version === 4 ? formatIpv4(value) : formatIpv6(value);
}

function formatExpanded(version, value) {
  if (version === 4) return formatIpv4(value);
  const groups = [];
  for (let i = 7; i >= 0; i -= 1) groups.push((Number((value >> BigInt(i * 16)) & 0xffffn)).toString(16).padStart(4, '0'));
  return groups.join(':');
}

export function formatBigInt(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function buildResult(version, address, prefix) {
  const bits = version === 4 ? 32 : 128;
  const full = (1n << BigInt(bits)) - 1n;
  const hostMask = prefix === 0 ? full : (1n << BigInt(bits - prefix)) - 1n;
  const mask = full ^ hostMask;
  const network = address & mask;
  const last = network | hostMask;
  const total = 1n << BigInt(bits - prefix);
  let firstHost;
  let lastHost;
  let usableHosts;
  if (version === 4) {
    if (prefix === 32) {
      firstHost = network;
      lastHost = last;
      usableHosts = 1n;
    } else if (prefix === 31) {
      firstHost = network;
      lastHost = last;
      usableHosts = 2n;
    } else {
      firstHost = network + 1n;
      lastHost = last - 1n;
      usableHosts = total - 2n;
    }
  } else {
    firstHost = network;
    lastHost = last;
    usableHosts = total;
  }
  const networkText = formatIp(version, network);
  const binary = network
    ? Array.from({ length: bits }, (_, index) => ((network >> BigInt(bits - 1 - index)) & 1n).toString()).join('')
    : '0'.repeat(bits);
  const hex = version === 4
    ? `0x${network.toString(16).padStart(8, '0')}`
    : network.toString(16).padStart(32, '0').replace(/(.{4})(?=.)/g, '$1 ');
  return {
    ok: true,
    version,
    bits,
    prefix,
    hostBits: bits - prefix,
    addressValue: address,
    networkValue: network,
    lastValue: last,
    maskValue: mask,
    hostMaskValue: hostMask,
    address: formatIp(version, address),
    cidr: `${networkText}/${prefix}`,
    network: networkText,
    last: formatIp(version, last),
    broadcast: version === 4 ? formatIp(version, last) : null,
    netmask: formatIp(version, mask),
    wildcard: formatIp(version, hostMask),
    firstHost: formatIp(version, firstHost),
    lastHost: formatIp(version, lastHost),
    totalAddresses: total,
    usableHosts,
    expanded: version === 4 ? formatIpv4(address) : formatExpanded(6, address),
    binary,
    hex,
  };
}

export function parseCidr(input) {
  const text = String(input ?? '').trim();
  if (!text) return cidrError('empty', 'Enter a CIDR block such as 192.168.1.0/24.', '请输入 CIDR 网段，例如 192.168.1.0/24。');
  if (text.length > 200) return cidrError('too-long', 'Input is too long to be a valid CIDR block.', '输入过长，不是有效的 CIDR 网段。');
  const parts = text.split('/');
  if (parts.length > 2) return cidrError('format', 'Use one "/" between the address and prefix length.', '地址和前缀长度之间只能有一个「/」。');
  const addressText = parts[0].trim();
  if (!addressText) return cidrError('empty-address', 'Enter an IPv4 or IPv6 address before the prefix.', '请在「/」前输入 IPv4 或 IPv6 地址。');
  const version = addressText.includes(':') ? 6 : 4;
  const bits = version === 4 ? 32 : 128;
  if (addressText.includes('%')) return cidrError('zone', 'Zone IDs (%eth0) are not supported. Remove the zone suffix.', '不支持区域 ID（%eth0），请去掉 % 后缀。');
  if (version === 4 && addressText.split('.').some((part) => part.length > 1 && part.startsWith('0'))) {
    return cidrError('leading-zero', 'IPv4 octets with leading zeros are ambiguous. Use 192.168.1.1, not 192.168.01.1.', 'IPv4 每段不能有前导零，请写 192.168.1.1 而不是 192.168.01.1。');
  }
  const address = version === 4 ? parseIpv4(addressText) : parseIpv6(addressText);
  if (address === null) {
    return cidrError('invalid-address', 'Enter a valid IPv4 or IPv6 address.', '请输入有效的 IPv4 或 IPv6 地址。');
  }
  let prefix = bits;
  if (parts.length === 2) {
    const prefixText = parts[1].trim();
    if (!/^\d+$/.test(prefixText)) return cidrError('invalid-prefix', `/ Prefix length must be an integer from 0 to ${bits}.`, `/ 前缀长度必须是 0–${bits} 的整数。`);
    prefix = Number(prefixText);
    if (prefix < 0 || prefix > bits) return cidrError('prefix-range', `Prefix must be 0–${bits} for IPv${version}.`, `IPv${version} 的前缀长度必须在 0–${bits} 之间。`);
  }
  return buildResult(version, address, prefix);
}

export function ipInCidr(ipText, cidrInput) {
  const parsed = typeof cidrInput === 'string' ? parseCidr(cidrInput) : cidrInput;
  if (!parsed?.ok) return { ok: false, error: parsed?.error || 'Enter a valid CIDR block first.', errorZh: parsed?.errorZh || '请先输入有效的 CIDR 网段。' };
  const text = String(ipText ?? '').trim();
  if (!text) return { ok: false, error: 'Enter an IP address to check.', errorZh: '请输入要检查的 IP 地址。' };
  if (text.includes('/')) return { ok: false, error: 'Enter a single IP address without a prefix.', errorZh: '请输入单个 IP 地址，不要带前缀长度。' };
  const ip = parseIp(text);
  if (!ip) return { ok: false, error: 'Enter a valid IPv4 or IPv6 address.', errorZh: '请输入有效的 IPv4 或 IPv6 地址。' };
  if (ip.version !== parsed.version) {
    return {
      ok: true,
      inside: false,
      versionMismatch: true,
      version: ip.version,
      cidr: parsed.cidr,
      message: 'IPv4 and IPv6 addresses cannot be compared directly.',
      messageZh: 'IPv4 与 IPv6 地址不能直接比较。',
    };
  }
  const inside = (ip.value & parsed.maskValue) === parsed.networkValue;
  return { ok: true, inside, versionMismatch: false, version: ip.version, address: formatIp(ip.version, ip.value), cidr: parsed.cidr };
}

export function splitCidr(cidrInput, newPrefix, limit = 16) {
  const parsed = typeof cidrInput === 'string' ? parseCidr(cidrInput) : cidrInput;
  if (!parsed?.ok) return { ok: false, error: parsed?.error || 'Enter a valid CIDR block first.', errorZh: parsed?.errorZh || '请先输入有效的 CIDR 网段。' };
  const prefix = Number(newPrefix);
  if (!Number.isInteger(prefix)) return cidrError('invalid-split-prefix', 'New prefix must be an integer.', '新前缀长度必须是整数。');
  if (prefix < parsed.prefix) return cidrError('split-too-small', `New prefix must be at least /${parsed.prefix}.`, `新前缀不能小于 /${parsed.prefix}。`);
  if (prefix > parsed.bits) return cidrError('split-too-large', `New prefix must be at most /${parsed.bits}.`, `新前缀不能大于 /${parsed.bits}。`);
  const total = 1n << BigInt(prefix - parsed.prefix);
  const blockSize = 1n << BigInt(parsed.bits - prefix);
  const cap = Math.max(1, Math.min(Number(limit) || 16, 64));
  const subnets = [];
  for (let i = 0n; i < total && subnets.length < cap; i += 1n) {
    subnets.push(buildResult(parsed.version, parsed.networkValue + i * blockSize, prefix));
  }
  return {
    ok: true,
    subnets,
    total,
    totalFormatted: formatBigInt(total),
    newPrefix: prefix,
    truncated: total > BigInt(subnets.length),
  };
}

export function buildSnippets(parsed) {
  if (!parsed?.ok) return { nginx: '', iptables: '', cloud: '' };
  return {
    nginx: `allow ${parsed.cidr};`,
    iptables: `${parsed.version === 4 ? 'iptables' : 'ip6tables'} -A INPUT -s ${parsed.cidr} -j ACCEPT`,
    cloud: `Direction: Inbound\nProtocol: TCP\nPort: 443\nSource: ${parsed.cidr}`,
  };
}

function summaryRows(result) {
  if (result.version === 4) {
    return [
      ['Address family', 'IPv4'],
      ['CIDR (network)', result.cidr],
      ['Network address', result.network],
      ['Broadcast address', result.broadcast],
      ['Netmask', result.netmask],
      ['Wildcard mask', result.wildcard],
      ['First usable host', result.firstHost],
      ['Last usable host', result.lastHost],
      ['Usable hosts', formatBigInt(result.usableHosts)],
      ['Total addresses', formatBigInt(result.totalAddresses)],
    ];
  }
  return [
    ['Address family', 'IPv6'],
    ['CIDR (network)', result.cidr],
    ['Network address', result.network],
    ['Last address (no broadcast)', result.last],
    ['Prefix mask', result.netmask],
    ['Host mask', result.wildcard],
    ['Prefix length', `/${result.prefix}`],
    ['Host bits', String(result.hostBits)],
    ['Total addresses', formatBigInt(result.totalAddresses)],
    ['Broadcast', 'Not used in IPv6'],
  ];
}

function summaryLabelsZh(key) {
  return {
    'Address family': '地址族',
    'CIDR (network)': 'CIDR（网络地址）',
    'Network address': '网络地址',
    'Broadcast address': '广播地址',
    'Netmask': '子网掩码',
    'Wildcard mask': '通配符掩码',
    'First usable host': '第一个可用主机',
    'Last usable host': '最后一个可用主机',
    'Usable hosts': '可用主机数',
    'Total addresses': '地址总数',
    'Last address (no broadcast)': '最后地址（无广播）',
    'Prefix mask': '前缀掩码',
    'Host mask': '主机掩码',
    'Prefix length': '前缀长度',
    'Host bits': '主机位数',
    'Broadcast': '广播地址',
  }[key] || key;
}

function summaryValueZh(value) {
  if (value === 'Not used in IPv6') return 'IPv6 不使用广播地址';
  if (value === 'IPv4') return 'IPv4';
  if (value === 'IPv6') return 'IPv6';
  return value;
}

function sampleValues() {
  return [
    ['192.168.1.0/24', '192.168.1.0/24'],
    ['10.0.0.0/8', '10.0.0.0/8'],
    ['172.16.0.0/12', '172.16.0.0/12'],
    ['192.168.1.128/25', '192.168.1.128/25'],
    ['203.0.113.0/24', '203.0.113.0/24'],
    ['198.51.100.64/26', '198.51.100.64/26'],
    ['2001:db8::/32', '2001:db8::/32'],
    ['2001:db8:abcd::/48', '2001:db8:abcd::/48'],
    ['fd00::/8', 'fd00::/8'],
    ['::/0', '::/0'],
  ];
}

export function initSubnet(root) {
  const input = $('[data-sb-input]', root);
  const alert = $('[data-sb-alert]', root);
  const alertText = $('[data-sb-alert-text]', root);
  const summaryEl = $('[data-sb-summary]', root);
  const summaryEmpty = $('[data-sb-summary-empty]', root);
  const binaryEl = $('[data-sb-binary]', root);
  const binaryEmpty = $('[data-sb-binary-empty]', root);
  const splitPrefixInput = $('[data-sb-split-prefix]', root);
  const splitList = $('[data-sb-split-list]', root);
  const splitEmpty = $('[data-sb-split-empty]', root);
  const splitMeta = $('[data-sb-split-meta]', root);
  const splitError = $('[data-sb-split-error]', root);
  const splitCopyAll = $('[data-sb-split-copy]', root);
  const checkInput = $('[data-sb-check-ip]', root);
  const checkResult = $('[data-sb-check-result]', root);
  const status = $('[data-sb-status]', root);
  const statusText = $('[data-sb-status-text]', root);
  const statsEl = $('[data-sb-stats]', root);
  const presetSelect = $('[data-sb-preset]', root);
  const copyCidrBtn = $('[data-sb-copy-cidr]', root);
  const clearBtn = $('[data-sb-clear]', root);
  const zh = () => isZh();

  let parsed = null;
  let snippets = { nginx: '', iptables: '', cloud: '' };
  let splitRows = [];

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };
  const showAlert = (message) => {
    alert.hidden = !message;
    alertText.textContent = message || '';
  };

  const renderSummary = () => {
    if (!parsed) {
      summaryEl.innerHTML = '';
      summaryEmpty.hidden = false;
      return;
    }
    summaryEmpty.hidden = true;
    summaryEl.innerHTML = summaryRows(parsed).map(([label, value]) => {
      const shownLabel = zh() ? summaryLabelsZh(label) : label;
      const shownValue = zh() ? summaryValueZh(value) : value;
      return `<div class="sb-card"><span class="sb-card-label">${escapeHtml(shownLabel)}</span><strong class="sb-card-value">${escapeHtml(shownValue)}</strong></div>`;
    }).join('');
  };

  const renderBinary = () => {
    if (!parsed) {
      binaryEl.innerHTML = '';
      binaryEmpty.hidden = false;
      return;
    }
    binaryEmpty.hidden = true;
    const bits = parsed.binary.split('').map((bit, index) => `<span class="${index < parsed.prefix ? 'sb-bit-net' : 'sb-bit-host'}">${bit}</span>`).join('');
    const item = zh() ? '网络位' : 'network bits';
    const host = zh() ? '主机位' : 'host bits';
    binaryEl.innerHTML = `<div class="sb-bit-row"><span class="sb-bit-label">${zh() ? '前缀 / 网络位' : 'Prefix / network'} · /${parsed.prefix}</span><div class="sb-bits" aria-label="${escapeHtml(`${item} ${parsed.prefix} ${host} ${parsed.hostBits}`)}">${bits}</div></div>
      <div class="sb-meta-row"><span><b>${zh() ? '网络位' : 'Network bits'}</b> ${parsed.prefix}</span><span><b>${zh() ? '主机位' : 'Host bits'}</b> ${parsed.hostBits}</span><span><b>Hex</b> <code>${escapeHtml(parsed.hex)}</code></span></div>
      <div class="sb-expanded"><span class="sb-bit-label">${parsed.version === 4 ? (zh() ? '点分十进制' : 'Dotted decimal') : (zh() ? '完整展开' : 'Expanded')}</span><code>${escapeHtml(parsed.expanded)}</code></div>`;
  };

  const renderSplit = () => {
    if (!parsed) {
      splitList.innerHTML = '';
      splitEmpty.hidden = false;
      splitMeta.textContent = '';
      splitError.textContent = '';
      splitRows = [];
      return;
    }
    const value = Number(splitPrefixInput.value);
    const split = splitCidr(parsed, value, 16);
    if (!split.ok) {
      splitRows = [];
      splitList.innerHTML = '';
      splitEmpty.hidden = false;
      splitMeta.textContent = '';
      splitError.textContent = zh() ? split.errorZh : split.error;
      splitCopyAll.disabled = true;
      return;
    }
    splitError.textContent = '';
    splitRows = split.subnets;
    splitMeta.textContent = zh()
      ? `共 ${split.totalFormatted} 个子网${split.truncated ? '，显示前 16 个' : ''}`
      : `${split.totalFormatted} subnets${split.truncated ? ', showing first 16' : ''}`;
    splitEmpty.hidden = splitRows.length > 0;
    splitCopyAll.disabled = splitRows.length === 0;
    splitList.innerHTML = splitRows.map((subnet, index) => `<li class="sb-split-item"><span class="sb-split-index">${String(index + 1).padStart(2, '0')}</span><div class="sb-split-main"><code>${escapeHtml(subnet.cidr)}</code><span>${escapeHtml(subnet.version === 4 ? `${subnet.firstHost} – ${subnet.lastHost}` : `${subnet.network} – ${subnet.last}`)}</span></div><button type="button" class="tw-mini-btn" data-sb-copy-subnet="${escapeHtml(subnet.cidr)}" data-track="copy">${zh() ? '复制' : 'Copy'}</button></li>`).join('');
  };

  const renderCheck = () => {
    const text = checkInput.value.trim();
    if (!text || !parsed) {
      checkResult.className = 'sb-check-result is-muted';
      checkResult.textContent = parsed ? (zh() ? '输入一个 IP 检查是否属于上面的网段。' : 'Enter an IP to check membership in this CIDR.') : '';
      return;
    }
    const checked = ipInCidr(text, parsed);
    if (!checked.ok) {
      checkResult.className = 'sb-check-result is-error';
      checkResult.textContent = zh() ? checked.errorZh : checked.error;
    } else if (checked.versionMismatch) {
      checkResult.className = 'sb-check-result is-warn';
      checkResult.textContent = zh() ? checked.messageZh : checked.message;
    } else if (checked.inside) {
      checkResult.className = 'sb-check-result is-ok';
      checkResult.textContent = zh() ? `在范围内：${checked.address} 属于 ${checked.cidr}` : `Inside: ${checked.address} belongs to ${checked.cidr}`;
    } else {
      checkResult.className = 'sb-check-result is-error';
      checkResult.textContent = zh() ? `不在范围内：${checked.address} 不属于 ${checked.cidr}` : `Outside: ${checked.address} is not in ${checked.cidr}`;
    }
  };

  const renderSnippets = () => {
    $$('[data-sb-snippet]', root).forEach((el) => {
      el.textContent = snippets[el.dataset.sbSnippet] || '';
    });
    $$('[data-sb-copy-snippet]', root).forEach((btn) => {
      btn.disabled = !snippets[btn.dataset.sbCopySnippet];
    });
  };

  const applyParsed = (next, { keepSplit = false } = {}) => {
    parsed = next;
    if (!parsed) {
      renderSummary();
      renderBinary();
      renderSplit();
      renderCheck();
      snippets = { nginx: '', iptables: '', cloud: '' };
      renderSnippets();
      statsEl.textContent = '';
      return;
    }
    showAlert('');
    renderSummary();
    renderBinary();
    snippets = buildSnippets(parsed);
    renderSnippets();
    if (!keepSplit) {
      splitPrefixInput.min = String(parsed.prefix);
      splitPrefixInput.max = String(parsed.bits);
      splitPrefixInput.value = String(Math.min(parsed.prefix + 1, parsed.bits));
    }
    renderSplit();
    renderCheck();
    const summary = parsed.version === 4
      ? zh() ? `IPv4 · /${parsed.prefix} · ${formatBigInt(parsed.usableHosts)} 个可用主机` : `IPv4 · /${parsed.prefix} · ${formatBigInt(parsed.usableHosts)} usable hosts`
      : zh() ? `IPv6 · /${parsed.prefix} · ${formatBigInt(parsed.totalAddresses)} 个地址（无广播）` : `IPv6 · /${parsed.prefix} · ${formatBigInt(parsed.totalAddresses)} addresses (no broadcast)`;
    statsEl.textContent = zh() ? `网络位 ${parsed.prefix} · 主机位 ${parsed.hostBits}` : `Network bits ${parsed.prefix} · Host bits ${parsed.hostBits}`;
    setStatus('ok', summary);
  };

  const update = ({ keepSplit = false } = {}) => {
    const text = input.value.trim();
    if (!text) {
      parsed = null;
      showAlert('');
      applyParsed(null);
      setStatus('idle', zh() ? '输入 CIDR 开始计算' : 'Enter a CIDR block to calculate');
      return;
    }
    const result = parseCidr(text);
    if (!result.ok) {
      showAlert(zh() ? result.errorZh : result.error);
      applyParsed(null);
      setStatus('error', zh() ? 'CIDR 无效' : 'Invalid CIDR');
      return;
    }
    applyParsed(result, { keepSplit });
  };

  const debouncedUpdate = debounce(() => update(), 120);

  const copyCidr = async () => {
    if (!parsed) {
      setStatus('error', zh() ? '请先修正 CIDR' : 'Fix the CIDR block first');
      return;
    }
    const ok = await copyText(parsed.cidr);
    if (ok) flash(copyCidrBtn, zh() ? '已复制' : 'Copied');
    setStatus(ok ? 'ok' : 'error', ok ? (zh() ? `已复制 ${parsed.cidr}` : `Copied ${parsed.cidr}`) : (zh() ? '复制失败' : 'Copy failed'));
  };

  input.addEventListener('input', debouncedUpdate);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      debouncedUpdate.flush();
    }
  });
  root.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      copyCidr();
    }
  });
  presetSelect.addEventListener('change', () => {
    if (!presetSelect.value) return;
    input.value = presetSelect.value;
    presetSelect.value = '';
    update();
    input.focus();
  });
  copyCidrBtn.addEventListener('click', copyCidr);
  clearBtn.addEventListener('click', () => {
    input.value = '';
    checkInput.value = '';
    update();
    input.focus();
  });
  splitPrefixInput.addEventListener('input', () => {
    if (!parsed) return;
    renderSplit();
  });
  splitCopyAll.addEventListener('click', async () => {
    if (!splitRows.length) return;
    const text = splitRows.map((subnet) => subnet.cidr).join('\n');
    const ok = await copyText(text);
    if (ok) flash(splitCopyAll, zh() ? '已复制' : 'Copied');
    setStatus(ok ? 'ok' : 'error', ok ? (zh() ? '已复制子网列表' : 'Subnet list copied') : (zh() ? '复制失败' : 'Copy failed'));
  });
  root.addEventListener('click', async (event) => {
    const snippetBtn = event.target.closest('[data-sb-copy-snippet]');
    if (snippetBtn) {
      const key = snippetBtn.dataset.sbCopySnippet;
      const text = snippets[key];
      if (!text) return;
      const ok = await copyText(text);
      if (ok) flash(snippetBtn, zh() ? '已复制' : 'Copied');
      setStatus(ok ? 'ok' : 'error', ok ? (zh() ? '已复制配置片段' : 'Snippet copied') : (zh() ? '复制失败' : 'Copy failed'));
      return;
    }
    const subnetBtn = event.target.closest('[data-sb-copy-subnet]');
    if (subnetBtn) {
      const ok = await copyText(subnetBtn.dataset.sbCopySubnet);
      if (ok) {
        subnetBtn.textContent = zh() ? '已复制' : 'Copied';
        window.setTimeout(() => { if (subnetBtn.isConnected) subnetBtn.textContent = zh() ? '复制' : 'Copy'; }, 1300);
      }
      setStatus(ok ? 'ok' : 'error', ok ? (zh() ? `已复制 ${subnetBtn.dataset.sbCopySubnet}` : `Copied ${subnetBtn.dataset.sbCopySubnet}`) : (zh() ? '复制失败' : 'Copy failed'));
    }
  });
  checkInput.addEventListener('input', debounce(renderCheck, 100));

  input.value = '192.168.1.0/24';
  update();
}
