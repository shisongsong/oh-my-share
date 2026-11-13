import { normalizePath } from './traffic.js';

// Fired by the inline engagement script in every page shell. Only counts a
// render once the tab stayed visible for 5s or the reader scrolled, which is
// what separates a person from a page fetcher.
export async function handleRenderBeacon(request, env) {
  const headers = {
    'Access-Control-Allow-Origin': 'https://openanthropic.com',
    'Cache-Control': 'no-store',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...headers, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' },
    });
  }

  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers });
  }

  try {
    const body = (await request.text()).slice(0, 200).trim();
    const path = normalizePath(body.startsWith('/') ? body.split('?')[0] : '/other');
    const day = new Date().toISOString().slice(0, 10);
    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO page_renders (day, path, count) VALUES (?, ?, 1)
         ON CONFLICT(day, path) DO UPDATE SET count = count + 1`
      )
        .bind(day, path)
        .run()
        .catch(() => null);
    }
  } catch {
    // A beacon must never surface an error to the page.
  }

  return new Response(null, { status: 204, headers });
}

export const RENDER_BEACON_SCRIPT = `<script>(function(){var sent=0;function send(){if(sent)return;sent=1;try{navigator.sendBeacon("/api/beacon",location.pathname)}catch(e){}}if(document.visibilityState==="visible"){setTimeout(function(){if(document.visibilityState==="visible")send()},5000)}document.addEventListener("scroll",send,{once:true,passive:true});})();</script>`;
