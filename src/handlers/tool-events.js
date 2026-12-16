import { TOOL_LIST } from './tools-content.js';
import { checkRateLimit, getClientIp, json } from '../security.js';

const TOOL_SLUGS = new Set(TOOL_LIST.map((tool) => tool.slug));
const TOOL_EVENT_TYPES = new Set(['use', 'copy', 'download', 'verify', 'upload']);

export function isValidToolEvent(tool, event) {
  return TOOL_SLUGS.has(String(tool || '')) && TOOL_EVENT_TYPES.has(String(event || ''));
}

export async function handleToolEvent(request, env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405, { Allow: 'POST', 'Cache-Control': 'no-store' });
  }
  const userAgent = request.headers.get('User-Agent') || '';
  if (/bot|crawl|spider|slurp/i.test(userAgent)) return new Response(null, { status: 204 });
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) return json({ error: 'Forbidden' }, 403);
    } catch {
      return json({ error: 'Forbidden' }, 403);
    }
  }
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.includes('application/json')) return json({ error: 'Unsupported media type' }, 415);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  const tool = String(body?.tool || '');
  const event = String(body?.event || '');
  if (!isValidToolEvent(tool, event)) return json({ error: 'Unknown tool event' }, 400);
  const database = env.DB;
  if (!database) return new Response(null, { status: 204 });
  const limit = await checkRateLimit(env, getClientIp(request), 'tool-event', 240, 3600);
  if (!limit.allowed) return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  const day = new Date().toISOString().slice(0, 10);
  await database
    .prepare(
      `INSERT INTO tool_events (day, tool, event, count) VALUES (?, ?, ?, 1)
       ON CONFLICT(day, tool, event) DO UPDATE SET count = count + 1`
    )
    .bind(day, tool, event)
    .run()
    .catch(() => null);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
