import { state } from './modules/state.js';
import { applyLang, toggleLang } from './modules/i18n.js';
import { initAuth } from './modules/auth.js';
import { initUpload } from './modules/upload.js';
import { initTabs, initCopyButton, initUpgradeModal } from './modules/ui.js';
import { initShare } from './modules/share.js';
import { initSeoPrompt } from './modules/seo-prompt.js';
import { initWebMcp } from './modules/webmcp.js';
import { initGreeting } from './modules/greeting.js';

window.toggleLang = toggleLang;

applyLang(state.lang);
initAuth();
initUpload();
initTabs();
initGreeting();
initCopyButton();
initUpgradeModal();
initShare();
initSeoPrompt();
initWebMcp();

if (window.updatePricingDisplay) {
  window.updatePricingDisplay(state.lang);
}

// Clean up OAuth success parameter from URL
if (window.location.search.includes('oauth_success')) {
  window.history.replaceState({}, '', window.location.pathname);
}
