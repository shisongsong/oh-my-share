import { t } from './i18n.js';

export function initSeoPrompt() {
  const button = document.getElementById('copySeoPrompt');
  if (!button) return;

  button.addEventListener('click', async () => {
    const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
    const original = button.textContent;
    button.disabled = true;
    try {
      const response = await fetch('/api/seo-spec?lang=' + encodeURIComponent(lang), {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('spec unavailable');
      const data = await response.json();
      await navigator.clipboard.writeText(data.prompt);
      button.textContent = t('seoAgentCopied');
      button.classList.add('copied');
      setTimeout(() => {
        button.textContent = original;
        button.classList.remove('copied');
      }, 1800);
    } catch {
      button.textContent = t('errCopy');
      setTimeout(() => { button.textContent = original; }, 1800);
    } finally {
      button.disabled = false;
    }
  });
}
