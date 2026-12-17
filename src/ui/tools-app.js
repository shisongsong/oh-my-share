import { initJson } from './tools/json.js';
import { initRegex } from './tools/regex.js';
import { initJwt } from './tools/jwt.js';
import { initBase64 } from './tools/base64.js';
import { initDiff } from './tools/diff.js';
import { initCron } from './tools/cron.js';
import { initCsv } from './tools/csv.js';
import { initSubnet } from './tools/subnet.js';
import { trackTool } from './tools/shared.js';

function boot() {
  document.querySelectorAll('[data-tool-root]').forEach((root) => {
    const tool = root.dataset.tool;
    try {
      if (tool === 'json') initJson(root);
      else if (tool === 'regex') initRegex(root);
      else if (tool === 'jwt') initJwt(root);
      else if (tool === 'base64') initBase64(root);
      else if (tool === 'diff') initDiff(root);
      else if (tool === 'cron') initCron(root);
      else if (tool === 'csv') initCsv(root);
      else if (tool === 'subnet') initSubnet(root);
      if (root.dataset.tool) {
        let used = false;
        const noteUse = () => {
          if (used) return;
          used = true;
          trackTool(root, 'use');
        };
        root.addEventListener('pointerdown', noteUse, { capture: true, once: true });
        root.addEventListener('keydown', noteUse, { capture: true, once: true });
        root.addEventListener('input', noteUse, { capture: true, once: true });
        root.addEventListener('click', (event) => {
          const target = event.target.closest('[data-track]');
          if (target?.dataset.track) trackTool(root, target.dataset.track);
        });
      }
    } catch (error) {
      console.error('Tool failed to initialize:', tool, error);
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
