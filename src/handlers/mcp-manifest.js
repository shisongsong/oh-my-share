// Registry manifest at /.well-known/mcp.json.
//
// No MCP specification defines this path, but scanners, directories and
// agent-readiness tools probe it, and the body is the official registry
// server.json. Serving it costs one route and makes the server discoverable to
// clients that never read our docs. Keep it derived from server.json so the
// two cannot drift.
import manifest from '../../server.json';

export function handleMcpManifest() {
  return new Response(JSON.stringify(manifest, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
