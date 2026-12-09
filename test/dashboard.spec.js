import {
  applyD1Migrations,
  createExecutionContext,
  env,
  waitOnExecutionContext,
} from 'cloudflare:test';
import { beforeAll, describe, expect, it } from 'vitest';
import worker from '../src';

const migrationFiles = import.meta.glob('../migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
});

beforeAll(async () => {
  const names = Object.keys(migrationFiles).sort((a, b) => {
    const number = (name) => parseInt(name.split('/').pop().split('_')[0], 10);
    return number(a) - number(b);
  });
  await applyD1Migrations(
    env.DB,
    names.map((name) => ({
      name: name.split('/').pop(),
      queries: migrationFiles[name]
        .split(';')
        .map((query) => query.trim())
        .filter(Boolean),
    }))
  );
});

async function fetchWorker(request) {
  const context = createExecutionContext();
  const response = await worker.fetch(request, env, context);
  await waitOnExecutionContext(context);
  return response;
}

describe('Workspace dashboard', () => {
  it('redirects signed-out visitors to sign in', async () => {
    const response = await fetchWorker(new Request('http://example.com/dashboard'));

    expect(response.status).toBe(302);
    const target = new URL(response.headers.get('location'));
    expect(target.pathname).toBe('/');
    expect(target.searchParams.get('auth')).toBe('login');
    expect(target.searchParams.get('next')).toBe('/dashboard');
  });

  it('renders assets as full-page workspace cards, not in the account modal', async () => {
    const email = `workspace-${Date.now()}@test.com`;
    const register = await fetchWorker(
      new Request('http://example.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'http://example.com' },
        body: JSON.stringify({ email, password: 'Passw0rd123' }),
      })
    );
    expect(register.status).toBe(201);
    const cookie = (register.headers.get('set-cookie') || '').split(';')[0];

    const upload = await fetchWorker(
      new Request('http://example.com/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://example.com',
          Cookie: cookie,
        },
        body: JSON.stringify({
          code: '<!doctype html><title>Workspace work</title><h1>workspace body</h1>',
          title: 'Workspace work',
          tags: 'dashboard,test',
        }),
      })
    );
    expect(upload.status).toBe(200);
    const { id } = await upload.json();

    const response = await fetchWorker(
      new Request('http://example.com/dashboard?lang=zh', {
        headers: { Cookie: cookie, 'Accept-Language': 'zh-CN' },
      })
    );
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('data-workspace');
    expect(html).toContain('工作台');
    expect(html).toContain('Workspace work');
    expect(html).toContain(`data-id="${id}"`);
    expect(html).toContain('data-views7d=');
    expect(html).toContain('data-select-all');
    expect(html).toContain('data-bulkbar');
    expect(html).toContain(`/manage/${id}?token=`);
    expect(html).not.toContain('id="assetList"');
    expect(html).toContain('noindex,nofollow');
  });
});


describe('Template library', () => {
  it('lists templates with previews and links', async () => {
    const response = await fetchWorker(new Request('http://example.com/templates?lang=zh'));
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('模板库');
    expect(html).toContain('复制 AI 定制提示词');
    expect(html).toContain('data-copy-template=');
    expect(html).toContain('id="template-prompts"');
    expect(html).toContain('TEMPLATE HTML START');
    expect(html).toContain('srcdoc=');
    expect(html).toContain('/templates/report');
  });

  it('prefills the home editor from a template', async () => {
    const response = await fetchWorker(new Request('http://example.com/?template=report&lang=zh'));
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="panel-code" class="upload-panel active"');
    expect(html).toContain('运营周报 / Signal');
    expect(html).toContain('noindex, nofollow');
    expect(html).not.toContain('id="remixedFrom"');
  });

  it('serves a standalone template preview', async () => {
    const response = await fetchWorker(new Request('http://example.com/templates/report'));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    expect(await response.text()).toContain('Operations review');
  });
});


describe("Home surface guardrails", () => {
  it("does not ship retired badge, encryption or upgrade surfaces", async () => {
    const response = await fetchWorker(new Request("http://example.com/?lang=zh"));
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).not.toContain("badge-showcase");
    expect(html).not.toContain("badge_demo");
    expect(html).not.toContain("encryptToggle");
    expect(html).not.toContain("upgradeModal");
    expect(html).toContain("data-i18n=\"heroSubtitle\"");
  });
});
