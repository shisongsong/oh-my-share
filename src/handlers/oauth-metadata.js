// RFC 9728 / MCP authorization discovery.
//
// MCP clients that talk to https://openanthropic.com/mcp look for protected
// resource metadata in this order (spec 2025-11-25+, RFC 9728 §3):
//   1. /.well-known/oauth-protected-resource/mcp   <- path inserted before the endpoint path
//   2. /.well-known/oauth-protected-resource
// Only the fallback existed, so a strict client either failed discovery or
// rejected the document: RFC 9728 §3.3 says `resource` must be identical to the
// MCP endpoint URL the client used, and this used to advertise the bare origin.
export function handleOAuthProtectedResource(request) {
  const origin = new URL(request.url).origin;

  const metadata = {
    // The canonical MCP endpoint, not the site root.
    resource: `${origin}/mcp`,
    resource_name: 'Oh My Share',
    authorization_servers: [origin],
    scopes_supported: ['upload', 'manage', 'read'],
    bearer_methods_supported: ['header'],
    resource_documentation: `${origin}/mcp-guide`,
  };

  return new Response(JSON.stringify(metadata), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      // Public discovery document: browser-based MCP clients and validators
      // must be able to read it.
      'Access-Control-Allow-Origin': '*',
    },
  });
}
