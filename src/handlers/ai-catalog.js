// /.well-known/ai-catalog.json
//
// Answers "which MCP servers does this domain run?" for crawlers that do not
// know any endpoint in advance. Each entry points at a Server Card; the card
// itself may live anywhere, which is why the catalog exists.
//
// Observed in the edge logs on 2026-11-19: nine 404s a day from agents probing
// this path, against a site that already speaks MCP — the document was simply
// missing.
import { buildServerCard } from './mcp-server-card-standard.js';

export function handleAiCatalog(request) {
  const origin = new URL(request.url).origin;
  const card = buildServerCard(origin);

  const catalog = {
    specVersion: '1.0',
    entries: [
      {
        identifier: `urn:air:openanthropic.com:mcp:oh-my-share`,
        type: 'application/mcp-server-card+json',
        url: `${origin}/mcp/server-card`,
        name: card.title || card.name,
        description: card.description,
      },
    ],
  };

  return new Response(JSON.stringify(catalog, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
