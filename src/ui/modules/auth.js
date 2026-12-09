import { state } from './state.js';
import { t } from './i18n.js';
import { get, post } from './api.js';

export async function loadCurrentUser() {
  try {
    const data = await get('/api/auth/me');
    state.user = data.user;
    state.canEncrypt = data.canEncrypt === true;
    state.canUseLongExpiry = data.canUseLongExpiry === true;
  } catch {
    state.user = null;
    state.canEncrypt = false;
    state.canUseLongExpiry = false;
  }
  renderAccount();
}

export function renderAccount() {
  const accountButton = document.getElementById('accountBtn');
  const authView = document.getElementById('authView');
  const accountView = document.getElementById('accountView');

  if (state.user) {
    accountButton.textContent = state.user.email;
    authView.hidden = true;
    accountView.hidden = false;
    document.getElementById('accountEmail').textContent = state.user.email;
    const inviteInput = document.getElementById('inviteUrl');
    if (inviteInput) {
      const invite = new URL('/', location.origin);
      invite.searchParams.set('auth', 'register');
      invite.searchParams.set('ref', state.user.id);
      invite.searchParams.set('utm_source', 'invite');
      invite.searchParams.set('utm_medium', 'account');
      inviteInput.value = invite.toString();
    }
  } else {
    accountButton.textContent = t('accountBtn');
    authView.hidden = false;
    accountView.hidden = true;
  }
  const folderGate = document.getElementById('folderGate');
  const folderSigned = document.getElementById('folderSigned');
  if (folderGate && folderSigned) {
    folderGate.hidden = !!state.user;
    folderSigned.hidden = !state.user;
  }

  updateEncryptionControls();
  updateExpiryOptions();
  window.refreshGenerateButton?.();
  
  if (window.updateUpgradeVisibility) {
    window.updateUpgradeVisibility(state.canEncrypt);
  }
}

export function updateEncryptionControls() {
  const toggle = document.getElementById('encryptToggle');
  const status = document.getElementById('encryptStatus');
  const details = document.getElementById('encryptDetails');
  const passphrase = document.getElementById('passphraseInput');

  toggle.disabled = !state.canEncrypt;

  if (!state.user) {
    status.textContent = t('encryptSignIn');
  } else if (!state.canEncrypt) {
    status.textContent = t('encryptPaidRequired');
  } else {
    status.textContent = t('encryptReady');
  }

  if (!state.canEncrypt) toggle.checked = false;
  details.hidden = !toggle.checked;
  passphrase.hidden = !toggle.checked || document.getElementById('keyMode').value !== 'passphrase';
}

function updateExpiryOptions() {
  const select = document.getElementById('expirySelect');
  if (!select) return;
  const paid = state.canUseLongExpiry === true;
  for (const option of select.querySelectorAll('[data-paid-only]')) {
    option.hidden = !paid;
    option.disabled = !paid;
  }
  if (!paid && (select.value === '0' || select.value === '2592000')) {
    select.value = '604800';
  }
  const hint = document.getElementById('expiryHint');
  if (hint) hint.hidden = paid;
}

export function updateAuthMode() {
  const register = state.authMode === 'register';
  document.getElementById('authModeTitle').textContent = register ? t('registerTitle') : t('loginTitle');
  document.getElementById('authSubmit').textContent = register ? t('registerSubmit') : t('loginSubmit');
  document.getElementById('authModeSwitch').textContent = register ? t('switchToLogin') : t('switchToRegister');
  document.getElementById('authPassword').autocomplete = register ? 'new-password' : 'current-password';
}

export async function submitAuth(event) {
  event.preventDefault();
  const button = document.getElementById('authSubmit');
  const message = document.getElementById('authMessage');

  button.disabled = true;
  message.textContent = '';

  try {
    const body = {
      email: document.getElementById('authEmail').value,
      password: document.getElementById('authPassword').value,
    };
    if (state.authMode === 'register') {
      const ref = new URLSearchParams(location.search).get('ref');
      if (ref) body.ref = ref;
    }
    const data = await post('/api/auth/' + state.authMode, body);
    state.user = data.user;
    state.canEncrypt = false;
    state.canUseLongExpiry = false;
    await loadCurrentUser();
    document.getElementById('authPassword').value = '';
    const next = new URLSearchParams(location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//')) {
      window.location.href = next;
    } else {
      closeAccountModal();
    }
  } catch (error) {
    message.textContent = error.message || t('authError');
  } finally {
    button.disabled = false;
  }
}

export async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  state.user = null;
  state.canEncrypt = false;
  state.canUseLongExpiry = false;
  renderAccount();
}

export function openAccountModal() {
  if (state.user) {
    window.location.href = '/dashboard';
    return;
  }
  document.getElementById('accountModal').classList.add('active');
}

export function closeAccountModal() {
  document.getElementById('accountModal').classList.remove('active');
  document.getElementById('authMessage').textContent = '';
}

export function initAuth() {
  document.getElementById('accountBtn').addEventListener('click', () => {
    if (state.user) {
      window.location.href = '/dashboard';
      return;
    }
    openAccountModal();
  });
  document.getElementById('accountClose').addEventListener('click', closeAccountModal);
  document.getElementById('authForm').addEventListener('submit', submitAuth);
  document.getElementById('authModeSwitch').addEventListener('click', () => {
    state.authMode = state.authMode === 'login' ? 'register' : 'login';
    updateAuthMode();
    document.getElementById('authMessage').textContent = '';
  });
  document.getElementById('logoutBtn').addEventListener('click', logout);
  document.getElementById('copyInviteBtn').addEventListener('click', copyInvite);
  document.getElementById('shareInviteBtn').addEventListener('click', shareInvite);
  document.getElementById('encryptToggle').addEventListener('change', updateEncryptionControls);
  document.getElementById('keyMode').addEventListener('change', updateEncryptionControls);
  document.getElementById('accountModal').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeAccountModal();
  });

  const folderSignin = document.getElementById('folderSignin');
  if (folderSignin) {
    folderSignin.addEventListener('click', () => {
      state.authMode = 'register';
      updateAuthMode();
      openAccountModal();
    });
  }

  updateAuthMode();
  const requestedMode = new URLSearchParams(window.location.search).get('auth');
  loadCurrentUser().then(() => {
    if (!state.user && (requestedMode === 'register' || requestedMode === 'login')) {
      state.authMode = requestedMode;
      updateAuthMode();
      openAccountModal();
    }
  });
}

function inviteValue() {
  return document.getElementById('inviteUrl')?.value || '';
}

async function copyInvite() {
  const value = inviteValue();
  if (!value) return;
  const button = document.getElementById('copyInviteBtn');
  try {
    await navigator.clipboard.writeText(value);
    const label = button.textContent;
    button.textContent = t('copiedBtn');
    button.classList.add('copied');
    setTimeout(() => {
      button.textContent = label;
      button.classList.remove('copied');
    }, 1800);
  } catch {}
}

async function shareInvite() {
  const value = inviteValue();
  if (!value) return;
  if (navigator.share) {
    try {
      await navigator.share({ title: t('inviteTitle'), text: t('inviteHint'), url: value });
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }
  await copyInvite();
}
