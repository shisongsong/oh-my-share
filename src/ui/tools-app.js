import { initJson } from './tools/json.js';
import { initRegex } from './tools/regex.js';
import { initJwt } from './tools/jwt.js';
import { initBase64 } from './tools/base64.js';

function boot() {
  document.querySelectorAll('[data-tool-root]').forEach((root) => {
    const tool = root.dataset.tool;
    try {
      if (tool === 'json') initJson(root);
      else if (tool === 'regex') initRegex(root);
      else if (tool === 'jwt') initJwt(root);
      else if (tool === 'base64') initBase64(root);
    } catch (error) {
      console.error('Tool failed to initialize:', tool, error);
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
