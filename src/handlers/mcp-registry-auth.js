// Domain-ownership proof for the official MCP Registry
// (https://registry.modelcontextprotocol.io).
//
// `mcp-publisher login http --domain openanthropic.com` asks this URL for the
// public half of the signing key. It is a public key only — the matching
// private key stays outside the repository.
const PROOF = 'v=MCPv1; k=ed25519; p=3DU4vc2jvmhXfpC/cxF5qjB+QXBDS4g+Yap9CjKVD7M=';

export function handleMcpRegistryAuth() {
  return new Response(PROOF, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
