const PLACEMENT = /^[a-z0-9_-]{1,32}$/;

export async function handleBadgeRedirect(request, env, ctx) {
  const url = new URL(request.url);
  const placement = (url.searchParams.get('placement') || 'shared').toLowerCase();
  const safePlacement = PLACEMENT.test(placement) ? placement : 'shared';
  const target = new URL('/', url);

  target.searchParams.set('utm_source', 'badge');
  target.searchParams.set('utm_medium', safePlacement);
  if (url.searchParams.get('auth') === 'register') {
    target.searchParams.set('auth', 'register');
  }
  const lang = url.searchParams.get('lang');
  if (lang === 'zh' || lang === 'en') {
    target.searchParams.set('lang', lang);
  }

  if (env?.DB) {
    const day = new Date().toISOString().slice(0, 10);
    const activated = request.headers.get('sec-fetch-user') === '?1' ? 1 : 0;
    const write = env.DB.prepare(
      `INSERT INTO badge_clicks (day, placement, user_activated, count)
       VALUES (?, ?, ?, 1)
       ON CONFLICT(day, placement, user_activated) DO UPDATE SET count = count + 1`
    )
      .bind(day, safePlacement, activated)
      .run()
      .catch(() => null);

    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(write);
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: target.toString(),
      'Cache-Control': 'no-store',
    },
  });
}
