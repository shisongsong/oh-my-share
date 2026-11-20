// SEP-2127 Server Card: the document a client reads before connecting.
//
// The reserved location is `<streamable-http-url>/server-card`, i.e.
// https://openanthropic.com/mcp/server-card — NOT a /.well-known path. Our
// legacy /.well-known/mcp/server-card.json stays for the links that already
// point at it, but it is a richer, pre-standard shape; this one follows the
// extension: $schema, name, description and version are required, `name` must
// be reverse-DNS with exactly one slash, and a card must not list tools.
//
// Name, version, description and repository come from server.json, the same
// file the MCP registry publishes, so the card cannot drift from the manifest.
import manifest from '../../server.json';

// Must equal what /mcp really accepts (SUPPORTED_VERSIONS in handlers/mcp.js).
// Claiming a revision the server rejects would steer clients the wrong way.
const SUPPORTED_PROTOCOL_VERSIONS = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'];

const CARD_SCHEMA = 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json';

export function buildServerCard(origin) {
  return {
    $schema: CARD_SCHEMA,
    name: manifest.name,
    description: manifest.description,
    version: manifest.version,
    title: manifest.title,
    websiteUrl: manifest.websiteUrl,
    repository: manifest.repository,
    remotes: [{ type: 'streamable-http', url: `${origin}/mcp` }],
    supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
  };
}

export function handleStandardServerCard(request) {
  const origin = new URL(request.url).origin;
  const body = JSON.stringify(buildServerCard(origin), null, 2);
  const etag = `"mcp-server-card-${manifest.version}"`;

  const ifNoneMatch = (request.headers.get('if-none-match') || '').replace(/^W\//, '');
  if (ifNoneMatch && ifNoneMatch === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/mcp-server-card+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      ETag: etag,
      // Browser-based MCP clients come from other origins.
      'Access-Control-Allow-Origin': '*',
    },
  });
}
