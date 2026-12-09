import { buildSeoPrompt, buildSeoSpec, SEO_SPEC_VERSION } from '../seo-spec.js';

function language(request) {
  const value = new URL(request.url).searchParams.get('lang');
  return value === 'zh' ? 'zh' : 'en';
}

export function handleSeoSpec(request) {
  const origin = new URL(request.url).origin;
  const lang = language(request);
  const spec = buildSeoSpec(origin, lang);
  return new Response(spec, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

export function handleSeoSpecApi(request) {
  const origin = new URL(request.url).origin;
  const lang = language(request);
  const body = {
    version: SEO_SPEC_VERSION,
    specUrl: `${origin}/seo-spec?lang=${lang}`,
    promptUrl: `${origin}/api/seo-spec?lang=${lang}`,
    spec: buildSeoSpec(origin, lang),
    prompt: buildSeoPrompt(origin, lang),
  };
  return new Response(JSON.stringify(body), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
