import { getCurrentUser } from '../auth.js';
import { getBenefitUntil } from '../entitlements.js';
import { I18N, resolveLang } from '../i18n.js';
import { renderDocument } from '../ui/render-document.js';
import { renderNav, accountActionHtml } from '../ui/theme.js';

const BASE_URL = 'https://openanthropic.com';

const COPY = {
  zh: {
    kicker: '你的空间',
    title: '工作台',
    lead: '管理作品、链接和发布状态。搜索、筛选、排序都在一个页面完成，不再挤在账户弹窗里。',
    newUpload: '上传新作品',
    benefits: '查看权益',
    invite: '邀请好友',
    logout: '退出登录',
    total: '作品',
    published: '已发布',
    views: '总访问',
    benefit: '权益有效至',
    benefitExpired: '权益已过期',
    noBenefit: '未开通',
    assets: '作品',
    assetsHint: '最近 100 个由你登录后上传的作品',
    search: '搜索标题、文件、ID 或标签',
    filterAll: '全部',
    filterPublished: '已发布',
    filterDraft: '未发布',
    filterExpired: '已过期',
    sortNewest: '最新创建',
    sortOldest: '最早创建',
    sortViews: '访问最多',
    sortName: '按名称',
    empty: '还没有作品',
    emptyHint: '上传第一个 HTML 页面，链接会出现在这里。',
    emptyCta: '去上传',
    noResults: '没有符合条件的作品',
    copy: '复制链接',
    copied: '链接已复制',
    manage: '管理',
    publish: '发布',
    unpublish: '取消发布',
    delete: '删除',
    deleting: '删除中…',
    deleteConfirm: '确定删除这个作品吗？删除后无法恢复。',
    deleted: '作品已删除',
    publishFailed: '操作失败，请稍后重试',
    site: '多文件站点',
    file: 'HTML 页面',
    viewsUnit: '次访问',
    last7d: '近 7 天',
    created: '创建于',
    expires: '有效期至',
    permanent: '永久',
    expired: '已过期',
    password: '密码保护',
    draft: '未发布',
    selectAll: '全选',
    selected: '已选',
    bulkPublish: '批量发布',
    bulkUnpublish: '批量取消发布',
    bulkDelete: '批量删除',
    bulkDeleteConfirm: '确定删除选中的作品吗？删除后无法恢复。',
    bulkDone: '已处理 {ok} 个',
    bulkPartial: '已处理 {ok} 个，{failed} 个失败',
    bulkWorking: '正在处理…',
    selectOne: '选择这个作品',
    publishedLabel: '已发布',
    siteLabel: '站点',
    limit: '最多显示最近 100 个作品',
  },
  en: {
    kicker: 'Your space',
    title: 'Workspace',
    lead: 'Manage works, links and publishing in one place. Search, filter and sort without squeezing assets into an account modal.',
    newUpload: 'New upload',
    benefits: 'Benefits',
    invite: 'Invite a friend',
    logout: 'Sign out',
    total: 'Works',
    published: 'Published',
    views: 'Total views',
    benefit: 'Benefits until',
    benefitExpired: 'Benefits expired',
    noBenefit: 'Not active',
    assets: 'Works',
    assetsHint: 'Your most recent 100 signed-in uploads',
    search: 'Search title, file, ID or tags',
    filterAll: 'All',
    filterPublished: 'Published',
    filterDraft: 'Draft',
    filterExpired: 'Expired',
    sortNewest: 'Newest',
    sortOldest: 'Oldest',
    sortViews: 'Most viewed',
    sortName: 'Name',
    empty: 'No works yet',
    emptyHint: 'Upload your first HTML page and its link will appear here.',
    emptyCta: 'Upload now',
    noResults: 'No works match these filters',
    copy: 'Copy link',
    copied: 'Link copied',
    manage: 'Manage',
    publish: 'Publish',
    unpublish: 'Unpublish',
    delete: 'Delete',
    deleting: 'Deleting…',
    deleteConfirm: 'Delete this work? This cannot be undone.',
    deleted: 'Work deleted',
    publishFailed: 'Action failed. Try again.',
    site: 'Multi-file site',
    file: 'HTML page',
    viewsUnit: 'views',
    last7d: 'Last 7d',
    created: 'Created',
    expires: 'Expires',
    permanent: 'Permanent',
    expired: 'Expired',
    password: 'Password',
    draft: 'Draft',
    selectAll: 'Select all',
    selected: 'selected',
    bulkPublish: 'Publish selected',
    bulkUnpublish: 'Unpublish selected',
    bulkDelete: 'Delete selected',
    bulkDeleteConfirm: 'Delete the selected works? This cannot be undone.',
    bulkDone: 'Processed {ok}',
    bulkPartial: 'Processed {ok}; {failed} failed',
    bulkWorking: 'Working...',
    selectOne: 'Select this work',
    publishedLabel: 'Published',
    siteLabel: 'Site',
    limit: 'Showing up to the latest 100 works',
  },
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(timestamp, lang) {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp * 1000));
}

function formatNumber(value, lang) {
  return new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US').format(Number(value) || 0);
}

const DASHBOARD_CSS = `
.ws-main { max-width: 1120px; margin: 0 auto; padding: clamp(36px, 7vw, 72px) var(--space-5) var(--space-16); }
.ws-kicker { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--color-terracotta); margin-bottom: var(--space-2); }
.ws-head { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--space-5); margin-bottom: var(--space-6); flex-wrap: wrap; }
.ws-title { font-family: var(--font-display); font-size: clamp(32px, 5vw, 48px); line-height: 1.08; letter-spacing: -.025em; margin: 0 0 var(--space-2); }
.ws-lead { max-width: 650px; margin: 0; color: var(--color-text-secondary); font-size: 15px; line-height: 1.7; }
.ws-head-actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.ws-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 38px; padding: 0 13px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); background: var(--color-surface); color: var(--color-text); font: inherit; font-size: 12.5px; font-weight: 700; text-decoration: none; cursor: pointer; white-space: nowrap; transition: background var(--duration-fast) ease, border-color var(--duration-fast) ease, color var(--duration-fast) ease; }
.ws-btn:hover { background: var(--color-fill); border-color: var(--color-text-tertiary); }
.ws-btn:disabled { opacity: .45; cursor: not-allowed; }
.ws-btn-primary { background: var(--color-text); border-color: var(--color-text); color: var(--paper); }
.ws-btn-primary:hover { background: var(--color-terracotta); border-color: var(--color-terracotta); color: #fff; }
.ws-btn-danger:hover { border-color: var(--color-danger); color: var(--color-danger); }
.ws-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-3); margin-bottom: var(--space-6); }
.ws-stat { min-height: 96px; padding: var(--space-4); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); box-shadow: var(--shadow-card); }
.ws-stat-label { display: block; color: var(--color-text-tertiary); font-size: 12px; margin-bottom: 7px; }
.ws-stat-value { font-family: var(--font-display); font-size: clamp(22px, 3vw, 30px); line-height: 1.1; letter-spacing: -.02em; }
.ws-stat-date { font-size: 16px; }
.ws-stat-link { color: var(--color-link); font-size: 12px; text-decoration: none; }
.ws-stat-link:hover { text-decoration: underline; }
.ws-panel { border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: color-mix(in srgb, var(--color-surface) 72%, transparent); box-shadow: var(--shadow-card); overflow: hidden; }
.ws-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); padding: var(--space-5) var(--space-5) var(--space-4); border-bottom: 1px solid var(--color-hairline); flex-wrap: wrap; }
.ws-panel-title { margin: 0 0 4px; font-size: 18px; font-weight: 700; }
.ws-panel-hint { margin: 0; color: var(--color-text-tertiary); font-size: 12.5px; }
.ws-count { display: inline-flex; align-items: center; min-height: 24px; padding: 0 9px; border-radius: var(--radius-pill); background: var(--color-fill); color: var(--color-text-secondary); font-size: 12px; font-weight: 700; }
.ws-toolbar { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--color-hairline); background: var(--color-surface-2); }
.ws-select-all { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 11px; border: 1px solid var(--color-hairline); border-radius: var(--radius-pill); color: var(--color-text-secondary); font-size: 12px; font-weight: 700; cursor: pointer; user-select: none; }
.ws-select-all input { accent-color: var(--color-accent); }
.ws-search { flex: 1 1 250px; width: auto; min-width: 0; min-height: 38px; padding: 0 13px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); background: var(--color-input); color: var(--color-text); font: inherit; font-size: 13px; }
.ws-search:focus, .ws-select:focus { outline: none; border-color: var(--color-accent); box-shadow: var(--shadow-glow); }
.ws-select { flex: 0 0 auto; width: auto; min-height: 38px; padding: 0 32px 0 12px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); background: var(--color-input); color: var(--color-text); font: inherit; font-size: 12.5px; cursor: pointer; }
.ws-bulk { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; padding: 9px var(--space-5); border-bottom: 1px solid var(--color-hairline); background: rgba(79,107,82,.075); color: var(--color-text-secondary); font-size: 12px; }
.ws-bulk[hidden] { display: none; }
.ws-bulk strong { color: var(--color-text); }
.ws-check { display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px; margin-right: 2px; flex: none; }
.ws-check input { width: 15px; height: 15px; accent-color: var(--color-accent); cursor: pointer; }
.ws-grid { display: grid; gap: var(--space-3); padding: var(--space-4); }
.ws-card { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-4); padding: var(--space-4); border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: var(--color-surface); transition: border-color var(--duration-fast) ease, box-shadow var(--duration-fast) ease; }
.ws-card[hidden] { display: none; }
.ws-card:hover { border-color: var(--color-hairline-strong); box-shadow: var(--shadow-card-hover); }
.ws-card-main { min-width: 0; }
.ws-card-top { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-bottom: 8px; }
.ws-kind { color: var(--color-text-tertiary); font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; }
.ws-badge { display: inline-flex; align-items: center; min-height: 21px; padding: 0 8px; border-radius: var(--radius-pill); background: var(--color-fill); color: var(--color-text-secondary); font-size: 11px; font-weight: 700; }
.ws-badge.published { background: rgba(79,107,82,.12); color: var(--color-accent-strong); }
.ws-badge.expired { background: var(--error-bg); color: var(--color-danger); }
.ws-badge.password { background: rgba(168,121,47,.12); color: var(--color-ochre); }
.ws-card-title { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-text); font-family: var(--font-display); font-size: 18px; font-weight: 600; text-decoration: none; }
.ws-card-title:hover { color: var(--color-link); }
.ws-meta { display: flex; flex-wrap: wrap; gap: 8px 12px; margin-top: 7px; color: var(--color-text-tertiary); font-size: 12px; }
.ws-meta span { display: inline-flex; align-items: center; gap: 5px; }
.ws-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.ws-tag { padding: 2px 7px; border-radius: var(--radius-pill); background: var(--color-fill); color: var(--color-text-secondary); font-size: 10.5px; }
.ws-card-actions { display: flex; align-content: flex-start; justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
.ws-empty { padding: var(--space-10) var(--space-5); text-align: center; }
.ws-empty h3 { margin: 0 0 var(--space-2); font-size: 18px; }
.ws-empty p { margin: 0 0 var(--space-4); color: var(--color-text-secondary); font-size: 13px; }
.ws-no-results { display: none; padding: var(--space-8) var(--space-5); text-align: center; color: var(--color-text-tertiary); font-size: 13px; }
.ws-panel-foot { padding: 0 var(--space-5) var(--space-4); color: var(--color-text-tertiary); font-size: 11.5px; }
.ws-toast { position: fixed; left: 50%; bottom: 24px; z-index: 300; transform: translate(-50%, 12px); opacity: 0; pointer-events: none; padding: 10px 15px; border-radius: var(--radius-pill); background: var(--color-text); color: var(--paper); font-size: 13px; font-weight: 600; box-shadow: var(--shadow-modal); transition: opacity var(--duration-fast) ease, transform var(--duration-fast) ease; }
.ws-toast.show { opacity: 1; transform: translate(-50%, 0); }
.ws-toast.error { background: var(--color-danger); color: #fff; }
@media (max-width: 760px) {
  .ws-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ws-card { grid-template-columns: 1fr; }
  .ws-card-actions { justify-content: flex-start; }
}
@media (max-width: 460px) {
  .ws-head-actions { width: 100%; }
  .ws-head-actions .ws-btn { flex: 1 1 auto; }
  .ws-toolbar { padding: var(--space-3); }
  .ws-search, .ws-select { flex: 1 1 100%; width: 100%; }
}
`;

const DASHBOARD_JS = String.raw`
(() => {
  const root = document.querySelector('[data-workspace]');
  if (!root) return;
  const grid = root.querySelector('[data-asset-grid]');
  const search = root.querySelector('[data-search]');
  const status = root.querySelector('[data-filter-status]');
  const sort = root.querySelector('[data-sort]');
  const empty = root.querySelector('[data-empty]');
  const noResults = root.querySelector('[data-no-results]');
  const visibleCount = root.querySelector('[data-visible-count]');
  const selectAll = root.querySelector('[data-select-all]');
  const bulkBar = root.querySelector('[data-bulkbar]');
  const selectedCount = root.querySelector('[data-selected-count]');
  const toast = root.querySelector('[data-toast]');
  let toastTimer = 0;

  const cards = () => Array.from(root.querySelectorAll('[data-asset-card]'));
  const selected = () => cards().filter((card) => card.querySelector('[data-select]')?.checked);
  const visible = () => cards().filter((card) => !card.hidden);

  function syncSelection() {
    const picked = selected();
    if (bulkBar) bulkBar.hidden = picked.length === 0;
    if (selectedCount) selectedCount.textContent = String(picked.length);
    const candidates = visible();
    if (selectAll) {
      const all = candidates.length > 0 && candidates.every((card) => card.querySelector('[data-select]')?.checked);
      selectAll.checked = all;
      selectAll.indeterminate = !all && candidates.some((card) => card.querySelector('[data-select]')?.checked);
    }
  }

  function showToast(message, error) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle('error', !!error);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function updateStats() {
    const list = cards();
    const published = list.filter((card) => card.dataset.published === '1').length;
    const views = list.reduce((sum, card) => sum + (Number(card.dataset.views) || 0), 0);
    const total = root.querySelector('[data-stat-total]');
    const pub = root.querySelector('[data-stat-published]');
    const visit = root.querySelector('[data-stat-views]');
    const totalCount = root.querySelector('[data-total-count]');
    if (total) total.textContent = String(list.length);
    if (pub) pub.textContent = String(published);
    if (visit) visit.textContent = new Intl.NumberFormat(document.documentElement.lang || 'en').format(views);
    if (totalCount) totalCount.textContent = String(list.length);
  }

  function applyFilters() {
    const query = (search?.value || '').trim().toLowerCase();
    const wanted = status?.value || 'all';
    let shown = 0;
    for (const card of cards()) {
      const matchesText = !query || (card.dataset.search || '').includes(query);
      const matchesStatus = wanted === 'all' || card.dataset.status === wanted;
      card.hidden = !(matchesText && matchesStatus);
      if (!card.hidden) shown += 1;
    }
    if (visibleCount) visibleCount.textContent = String(shown);
    if (empty) empty.hidden = cards().length > 0;
    if (noResults) noResults.hidden = shown > 0 || cards().length === 0;
    syncSelection();
  }

  function sortCards() {
    if (!grid || !sort) return;
    const mode = sort.value;
    cards().sort((a, b) => {
      if (mode === 'oldest') return Number(a.dataset.created) - Number(b.dataset.created);
      if (mode === 'views') return Number(b.dataset.views) - Number(a.dataset.views);
      if (mode === 'name') return (a.dataset.title || '').localeCompare(b.dataset.title || '');
      return Number(b.dataset.created) - Number(a.dataset.created);
    }).forEach((card) => grid.appendChild(card));
    applyFilters();
  }

  async function readError(response) {
    try {
      const data = await response.json();
      return data.error || 'Request failed';
    } catch {
      return 'Request failed';
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.appendChild(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      return copied;
    }
  }

  root.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || !grid) return;
    const card = button.closest('[data-asset-card]');
    if (!card) return;
    const id = card.dataset.id;
    const action = button.dataset.action;

    if (action === 'copy') {
      const copied = await copyText(card.dataset.url);
      showToast(copied ? (button.dataset.copied || 'Copied') : 'Copy failed', !copied);
      return;
    }

    if (action === 'publish') {
      const next = card.dataset.published !== '1';
      const label = button.dataset.label;
      button.disabled = true;
      try {
        const response = await fetch('/api/assets/' + encodeURIComponent(id) + '/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ published: next }),
        });
        if (!response.ok) throw new Error(await readError(response));
        card.dataset.published = next ? '1' : '0';
        card.dataset.status = next ? 'published' : 'draft';
        const badge = card.querySelector('[data-status-badge]');
        if (badge) {
          badge.textContent = next ? card.dataset.labelPublished : card.dataset.labelDraft;
          badge.className = 'ws-badge ' + (next ? 'published' : '');
        }
        button.textContent = next ? (button.dataset.labelUnpublish || 'Unpublish') : (button.dataset.labelPublish || 'Publish');
        showToast(next ? (button.dataset.labelPublished || 'Published') : (button.dataset.labelDraft || 'Draft'));
        updateStats();
        applyFilters();
      } catch (error) {
        showToast(error.message || button.dataset.labelFailed || 'Action failed', true);
      } finally {
        button.disabled = false;
        button.dataset.label = label || '';
      }
      return;
    }

    if (action === 'delete') {
      const confirmed = window.confirm(button.dataset.confirm || 'Delete this work? This cannot be undone.');
      if (!confirmed) return;
      button.disabled = true;
      button.textContent = button.dataset.labelDeleting || 'Deleting...';
      try {
        const response = await fetch('/api/assets/' + encodeURIComponent(id), { method: 'DELETE' });
        if (!response.ok) throw new Error(await readError(response));
        card.remove();
        if (cards().length === 0) {
          window.location.reload();
          return;
        }
        showToast(button.dataset.labelDeleted || 'Work deleted');
        updateStats();
        applyFilters();
      } catch (error) {
        button.disabled = false;
        button.textContent = button.dataset.label || 'Delete';
        showToast(error.message || 'Delete failed', true);
      }
    }
  });

  root.querySelector('[data-logout]')?.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/';
  });

  root.addEventListener('change', (event) => {
    if (event.target.matches('[data-select]')) {
      syncSelection();
      return;
    }
    if (event.target.matches('[data-select-all]')) {
      const checked = event.target.checked;
      visible().forEach((card) => {
        const box = card.querySelector('[data-select]');
        if (box) box.checked = checked;
      });
      syncSelection();
    }
  });

  root.addEventListener('click', async (event) => {
    const bulk = event.target.closest('[data-bulk-action]');
    if (!bulk) return;
    const cardsToApply = selected();
    if (!cardsToApply.length) return;
    const action = bulk.dataset.bulkAction;
    if (action === 'delete' && !window.confirm(bulkBar.dataset.labelDeleteConfirm || 'Delete selected works?')) return;
    const buttons = Array.from(bulkBar.querySelectorAll('button'));
    buttons.forEach((button) => { button.disabled = true; });
    showToast(bulkBar.dataset.labelWorking || 'Working...');
    let ok = 0;
    let failed = 0;
    for (const card of cardsToApply) {
      try {
        const endpoint = action === 'delete'
          ? '/api/assets/' + encodeURIComponent(card.dataset.id)
          : '/api/assets/' + encodeURIComponent(card.dataset.id) + '/publish';
        const response = await fetch(endpoint, {
          method: action === 'delete' ? 'DELETE' : 'POST',
          headers: action === 'delete' ? {} : { 'Content-Type': 'application/json' },
          body: action === 'delete' ? undefined : JSON.stringify({ published: action === 'publish' }),
        });
        if (response.ok) ok += 1;
        else failed += 1;
      } catch {
        failed += 1;
      }
    }
    const template = failed
      ? (bulkBar.dataset.labelPartial || 'Processed {ok}; {failed} failed')
      : (bulkBar.dataset.labelDone || 'Processed {ok}');
    showToast(template.replace('{ok}', String(ok)).replace('{failed}', String(failed)), failed > 0);
    setTimeout(() => window.location.reload(), 700);
  });

  search?.addEventListener('input', applyFilters);
  status?.addEventListener('change', applyFilters);
  sort?.addEventListener('change', sortCards);
  updateStats();
  applyFilters();
})();
`;

function renderAssetCard(asset, copy, lang, now) {
  const expired = asset.expires_at && asset.expires_at <= now;
  const published = Boolean(asset.published_at);
  const isSite = asset.kind === 'site';
  const title = asset.title || asset.filename || asset.id;
  const status = expired ? 'expired' : published ? 'published' : 'draft';
  const statusText = expired ? copy.expired : published ? copy.publishedLabel : isSite ? copy.siteLabel : copy.draft;
  const statusClass = expired ? 'expired' : published ? 'published' : '';
  const tags = (asset.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean);
  const manageUrl = asset.edit_token
    ? `/manage/${encodeURIComponent(asset.id)}?token=${encodeURIComponent(asset.edit_token)}`
    : `/view/${encodeURIComponent(asset.id)}`;
  const expiryText = !asset.expires_at
    ? copy.permanent
    : expired
      ? copy.expired
      : formatDate(asset.expires_at, lang);
  const canPublish = !isSite && !expired && !asset.password_hash && !asset.encrypted;
  const publishButton = isSite
    ? ''
    : published
      ? `<button class="ws-btn" type="button" data-action="publish" data-label-publish="${esc(copy.publish)}" data-label-unpublish="${esc(copy.unpublish)}" data-label-failed="${esc(copy.publishFailed)}" data-label-published="${esc(copy.publishedLabel)}" data-label-draft="${esc(copy.draft)}">${esc(copy.unpublish)}</button>`
      : `<button class="ws-btn" type="button" data-action="publish" data-label-publish="${esc(copy.publish)}" data-label-unpublish="${esc(copy.unpublish)}" data-label-failed="${esc(copy.publishFailed)}" data-label-published="${esc(copy.publishedLabel)}" data-label-draft="${esc(copy.draft)}"${canPublish ? '' : ' disabled'}>${esc(copy.publish)}</button>`;

  return `<article class="ws-card" data-asset-card
    data-id="${esc(asset.id)}"
    data-status="${status}"
    data-published="${published ? '1' : '0'}"
    data-created="${Number(asset.created_at) || 0}"
    data-views="${Number(asset.views) || 0}"
    data-views7d="${Number(asset.views_7d) || 0}"
    data-title="${esc(title.toLowerCase())}"
    data-search="${esc([title, asset.filename, asset.id, asset.tags].filter(Boolean).join(' ').toLowerCase())}"
    data-url="${esc(asset.url)}"
    data-label-published="${esc(copy.publishedLabel)}"
    data-label-draft="${esc(copy.draft)}">
  <div class="ws-card-main">
    <div class="ws-card-top">
      <label class="ws-check"><input type="checkbox" data-select aria-label="${esc(copy.selectOne)}"></label>
      <span class="ws-kind">${esc(isSite ? copy.site : copy.file)}</span>
      <span class="ws-badge ${statusClass}" data-status-badge>${esc(statusText)}</span>
      ${asset.password_hash ? `<span class="ws-badge password">${esc(copy.password)}</span>` : ''}
    </div>
    <a class="ws-card-title" href="${esc(asset.url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>
    <div class="ws-meta">
      <span>${formatNumber(asset.views, lang)} ${esc(copy.viewsUnit)}</span>
      <span>${esc(copy.last7d)} ${formatNumber(asset.views_7d, lang)}</span>
      <span>${esc(copy.created)} ${formatDate(asset.created_at, lang)}</span>
      <span>${esc(copy.expires)} ${esc(expiryText)}</span>
    </div>
    ${tags.length ? `<div class="ws-tags">${tags.map((tag) => `<span class="ws-tag">${esc(tag)}</span>`).join('')}</div>` : ''}
  </div>
  <div class="ws-card-actions">
    <a class="ws-btn ws-btn-primary" href="${esc(manageUrl)}">${esc(copy.manage)}</a>
    <button class="ws-btn" type="button" data-action="copy" data-copied="${esc(copy.copied)}">${esc(copy.copy)}</button>
    ${publishButton}
    <button class="ws-btn ws-btn-danger" type="button" data-action="delete" data-label="${esc(copy.delete)}" data-label-deleting="${esc(copy.deleting)}" data-label-deleted="${esc(copy.deleted)}" data-confirm="${esc(copy.deleteConfirm)}">${esc(copy.delete)}</button>
  </div>
</article>`;
}

export async function handleDashboardPage(request, env) {
  const lang = resolveLang(request);
  const t = I18N[lang] || I18N.en;
  const copy = COPY[lang] || COPY.en;
  const viewer = await getCurrentUser(request, env);

  if (!viewer) {
    const target = new URL('/', request.url);
    if (lang === 'zh') target.searchParams.set('lang', 'zh');
    target.searchParams.set('auth', 'login');
    target.searchParams.set('next', '/dashboard');
    return Response.redirect(target.toString(), 302);
  }

  const now = Math.floor(Date.now() / 1000);
  let assets = [];
  try {
    const result = await env.DB.prepare(
      `SELECT f.id, f.kind, f.filename, f.encrypted, f.title, f.description, f.tags,
              f.created_at, f.edit_token, f.published_at, f.password_hash, f.expires_at,
              (SELECT COUNT(*) FROM visits v WHERE v.file_id = f.id) AS views,
              (SELECT COUNT(*) FROM visits v7 WHERE v7.file_id = f.id AND v7.visited_at >= ?) AS views_7d
         FROM files f
        WHERE f.owner_id = ?
        ORDER BY f.created_at DESC, f.id DESC
        LIMIT 100`
    ).bind(now - 7 * 86400, viewer.id).all();
    assets = result.results || [];
  } catch (error) {
    console.error('Dashboard assets failed:', error);
  }

  const benefitUntil = await getBenefitUntil(env, viewer.id);
  const benefitExpired = !benefitUntil || benefitUntil <= now;
  const benefitText = !benefitUntil
    ? copy.noBenefit
    : benefitExpired
      ? copy.benefitExpired
      : formatDate(benefitUntil, lang);
  const totalViews = assets.reduce((sum, asset) => sum + (Number(asset.views) || 0), 0);
  const publishedCount = assets.filter((asset) => Number(asset.published_at) > 0).length;
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '/dashboard',
    `<a class="lang-switch" href="/dashboard?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>
      ${accountActionHtml(t, viewer)}`
  );

  const cards = assets.map((asset) => renderAssetCard(asset, copy, lang, now)).join('');
  const body = `<main class="ws-main" data-workspace>
  <header class="ws-head">
    <div>
      <p class="ws-kicker">${esc(copy.kicker)}</p>
      <h1 class="ws-title">${esc(copy.title)}</h1>
      <p class="ws-lead">${esc(copy.lead)}</p>
      <p class="option-hint">${esc(viewer.email || '')}</p>
    </div>
    <div class="ws-head-actions">
      <a class="ws-btn ws-btn-primary" href="/">${esc(copy.newUpload)}</a>
      <a class="ws-btn" href="/benefits">${esc(copy.benefits)}</a>
      <a class="ws-btn" href="/invite">${esc(copy.invite)}</a>
      <button class="ws-btn" type="button" data-logout>${esc(copy.logout)}</button>
    </div>
  </header>

  <section class="ws-stats" aria-label="${esc(copy.title)}">
    <div class="ws-stat"><span class="ws-stat-label">${esc(copy.total)}</span><strong class="ws-stat-value" data-stat-total>${assets.length}</strong></div>
    <div class="ws-stat"><span class="ws-stat-label">${esc(copy.published)}</span><strong class="ws-stat-value" data-stat-published>${publishedCount}</strong></div>
    <div class="ws-stat"><span class="ws-stat-label">${esc(copy.views)}</span><strong class="ws-stat-value" data-stat-views>${formatNumber(totalViews, lang)}</strong></div>
    <div class="ws-stat"><span class="ws-stat-label">${esc(copy.benefit)}</span><strong class="ws-stat-value ws-stat-date">${esc(benefitText)}</strong>${benefitExpired ? `<a class="ws-stat-link" href="/benefits">${esc(copy.benefits)}</a>` : ''}</div>
  </section>

  <section class="ws-panel">
    <div class="ws-panel-head">
      <div>
        <h2 class="ws-panel-title">${esc(copy.assets)}</h2>
        <p class="ws-panel-hint">${esc(copy.assetsHint)}</p>
      </div>
      <span class="ws-count"><span data-visible-count>${assets.length}</span> / <span data-total-count>${assets.length}</span></span>
    </div>
    <div class="ws-toolbar">
      <input class="ws-search" type="search" data-search placeholder="${esc(copy.search)}" aria-label="${esc(copy.search)}">
      <label class="ws-select-all"><input type="checkbox" data-select-all>${esc(copy.selectAll)}</label>
      <select class="ws-select" data-filter-status aria-label="${esc(copy.filterAll)}">
        <option value="all">${esc(copy.filterAll)}</option>
        <option value="published">${esc(copy.filterPublished)}</option>
        <option value="draft">${esc(copy.filterDraft)}</option>
        <option value="expired">${esc(copy.filterExpired)}</option>
      </select>
      <select class="ws-select" data-sort aria-label="${esc(copy.sortNewest)}">
        <option value="newest">${esc(copy.sortNewest)}</option>
        <option value="oldest">${esc(copy.sortOldest)}</option>
        <option value="views">${esc(copy.sortViews)}</option>
        <option value="name">${esc(copy.sortName)}</option>
      </select>
    </div>
    <div class="ws-bulk" data-bulkbar hidden data-label-done="${esc(copy.bulkDone)}" data-label-partial="${esc(copy.bulkPartial)}" data-label-working="${esc(copy.bulkWorking)}" data-label-delete-confirm="${esc(copy.bulkDeleteConfirm)}">
      <strong data-selected-count>0</strong> ${esc(copy.selected)}
      <button class="ws-btn" type="button" data-bulk-action="publish">${esc(copy.bulkPublish)}</button>
      <button class="ws-btn" type="button" data-bulk-action="unpublish">${esc(copy.bulkUnpublish)}</button>
      <button class="ws-btn ws-btn-danger" type="button" data-bulk-action="delete">${esc(copy.bulkDelete)}</button>
    </div>
    ${cards ? `<div class="ws-grid" data-asset-grid>${cards}</div>` : `<div class="ws-empty" data-empty><h3>${esc(copy.empty)}</h3><p>${esc(copy.emptyHint)}</p><a class="ws-btn ws-btn-primary" href="/">${esc(copy.emptyCta)}</a></div>`}
    <div class="ws-no-results" data-no-results>${esc(copy.noResults)}</div>
    <div class="ws-panel-foot">${esc(copy.limit)}</div>
  </section>
  <div class="ws-toast" data-toast role="status" aria-live="polite"></div>
</main>`;

  const html = renderDocument({
    lang,
    title: `${copy.title} - Oh My Share`,
    description: copy.lead,
    robots: 'noindex,nofollow',
    canonical: `${BASE_URL}/dashboard`,
    hreflangPath: '/dashboard',
    styles: [DASHBOARD_CSS],
    nav,
    body,
    scripts: [DASHBOARD_JS],
  });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      Vary: 'Accept-Language, Cookie',
    },
  });
}
