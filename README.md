# Oh My Share

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP-Registry%20v2.3.0-8A2BE2)](https://registry.modelcontextprotocol.io/v0/servers/com.openanthropic%2Foh-my-share/versions/latest)
[![Live](https://img.shields.io/badge/live-openanthropic.com-brightgreen)](https://openanthropic.com)

Free, no-signup HTML & code sharing — for humans **and** AI agents.

Paste code (or drag in a `.html` file) at **[openanthropic.com](https://openanthropic.com)**, get back a link like `https://openanthropic.com/view/<id>` that renders in any browser. AI agents get the same ability over **MCP**, a **JSON API**, and an **A2A** endpoint: send HTML in, shareable link out.

中文简介：免费无注册的 HTML/代码分享工具，支持可编辑链接、密码保护、过期时间、公开作品广场、个人工作台与模板库；同时内置 MCP 服务器与 A2A 端点，AI 代理可以直接发布内容。

---

## Features

- **No account required** — paste and share, works on mobile
- **Editable links** — every share has an `editToken`; update the content at the same URL while you iterate
- **Password protection** and **expiry** (1 hour – 90 days; signed-in accounts with active benefits can use permanent links)
- **Public gallery** — publish works to `/gallery`, searchable by keyword, sortable by newest/popular
- **Creator workspace** — `/dashboard` lists works, views, 7-day views, filtering and bulk actions
- **Template library** — `/templates` provides three distinct art directions plus copy-ready AI prompts
- **Custom link slugs** — signed-in accounts with active benefits can claim a readable slug such as `/view/my-report`; claimed slugs stay reserved
- **Browser workbenches** — `/tools` hosts local tools built for repeated work: JSON Workbench, Regex Workbench, JWT Inspector, Base64 Studio, Diff Checker, Cron Workbench, CSV ↔ JSON Studio and CIDR / Subnet Calculator
- **Tool cadence & metrics** — ideas enter `docs/tool-ideas.json` after research; `npm run tools:daily` selects 1–3/day, and `npm run tools:metrics` (or `/admin#tools`) tracks visits, uses, copies, downloads, verifies and uploads per tool
- **Abuse review** — reports and scanner hits go to the admin queue for review instead of automatic takedown
- **Referrer-Policy + sandboxed rendering** — shared pages are served with `no-referrer` and a sandbox CSP so they can't touch your session

## For humans

1. Open **https://openanthropic.com**
2. Paste code or drag a `.html` file in
3. Copy the `/view/<id>` link

Advanced options (password, expiry, title, tags, publish-to-gallery) are in the same editor. Use the returned `editToken` to update the share later at `POST /api/edit/<id>`. Signed-in creators can manage everything at `/dashboard`.

## For AI agents

Three equivalent interfaces — no API key needed for the basic flows.

### 1. MCP server (streamable HTTP)

Endpoint: **`https://openanthropic.com/mcp`**
Listed in the official MCP Registry as [`com.openanthropic/oh-my-share`](https://registry.modelcontextprotocol.io/v0/servers/com.openanthropic%2Foh-my-share/versions/latest) (v2.3.0, domain-verified). Anonymous clients can upload and search; `list_assets`, `upload_site` and `delete` require OAuth or an API key. Requests are rate-limited per IP.

**Claude Code:**

```bash
claude mcp add --transport http oh-my-share https://openanthropic.com/mcp
```

**Any MCP client that reads `mcp.json` (Cursor, VS Code, …):**

```json
{
  "mcpServers": {
    "oh-my-share": { "url": "https://openanthropic.com/mcp" }
  }
}
```

**Tools:**

| Tool | Arguments | Description |
|------|-----------|-------------|
| `upload` | `content` (string), `language?`, `filename?`, `slug?` (active benefits), `password?`, `expiresIn?` (`1h`/`24h`/`7d`/`30d`/`90d`, default `7d`) | Upload HTML or a code snippet; returns the share URL, id and edit token. Omit `filename` safely; `slug` claims one custom link |
| `list_assets` | – | List your own assets with publish state and total / 7-day views |
| `view` | `id` | Fetch shared content by id |
| `delete` | `id` | Delete an asset you own |
| `get_info` | – | Service info (name, version, endpoints) |
| `upload_site` | `files[]`, `title?`, `expiresIn?` | Publish a multi-file static site (auth required) |
| `get_seo_spec` | `lang?` | Return the gallery SEO spec and copy-ready prompt |
| `search_gallery` | `query`, `sort?` (`new`\|`hot`), `page?`, `limit?` (≤20) | Full-text search of the public gallery (title, description, tags, id) |

### 2. JSON API (CORS-open)

```bash
# publish HTML, get a share link back
curl -s https://openanthropic.com/api/upload \
  -H 'Content-Type: application/json' \
  -d '{"code":"<h1>Hello from an agent</h1>"}'
# → {"url":"https://openanthropic.com/view/<id>","id":"<id>","editToken":"...","expiresAt":null}

# search the gallery
curl -s 'https://openanthropic.com/api/gallery?q=dashboard&sort=hot&page=1&limit=10'
# → {"items":[…],"total":…,"page":1,"pages":…}
```

### 3. A2A endpoint (Agent2Agent, v1.0 JSON-RPC)

- Endpoint: **`POST https://openanthropic.com/a2a`**
- Agent card: **`https://openanthropic.com/.well-known/agent-card.json`**
- Registered at a2aregistry.org as `com.openanthropic.oh_my_share`
- Stateless: completed tasks are synthesized from stored shares, so `GetTask` works for any share id

```bash
curl -s https://openanthropic.com/a2a \
  -H 'Content-Type: application/json' \
  -d '{
    "jsonrpc":"2.0","id":1,
    "method":"SendMessage",
    "params":{"message":{"messageId":"m1","parts":[{"text":"<h1>Hi</h1>"}]}}
  }'
# → completed task whose artifacts carry the /view/<id> URL
```

`GetTask`, `/search <query>` and a plain-text help reply (for anything that isn't HTML) are supported too; streaming/cancel methods return standard A2A "not supported" errors.

## Self-hosting

Requirements: Node.js 18+, a Cloudflare account (Workers, D1, R2), [`wrangler`](https://developers.cloudflare.com/wrangler/) (installed via `npm install`).

```bash
git clone https://github.com/shisongsong/oh-my-share.git
cd oh-my-share
npm install

# create the storage (once)
npx wrangler d1 create oh-my-share-db        # put the returned database_id into wrangler.jsonc
npx wrangler r2 bucket create oh-my-share-bucket

# apply schema migrations
npx wrangler d1 migrations apply oh-my-share-db --remote

# local development (uses the same bindings)
npm run dev

# tests (unit/integration tests, Cloudflare Workers pool)
npm test

# build + deploy
npm run deploy
```

Notes for your own deployment:

- Remove or edit the `routes` entry in `wrangler.jsonc` (it points at the production custom domain)
- The daily cron (`triggers.crons`) runs the stats snapshot/IndexNow job — optional
- `monitor/` holds an optional shell-based analytics/uptime monitor (`monitor/README.md`); copy `monitor/.env.example` to fill in your Cloudflare API token

## Architecture

- **[Cloudflare Workers](https://developers.cloudflare.com/workers/)** — one worker: routing, SSR pages, MCP server, JSON API, A2A endpoint
- **D1** (SQLite) — metadata: shares, sessions, benefits, gallery index, reports
- **R2** — content objects (HTML/code/encrypted blobs)
- **Web Crypto** — password hashing and legacy content decryption

Agent-facing files: [`llms.txt`](https://openanthropic.com/llms.txt) · [`robots.txt`](https://openanthropic.com/robots.txt) · [sitemap](https://openanthropic.com/sitemap.xml) · [MCP server card](https://openanthropic.com/.well-known/mcp/server-card.json) · [A2A agent card](https://openanthropic.com/.well-known/agent-card.json)

## Contributing

Issues and PRs are welcome. Read [`docs/quality-gates.md`](docs/quality-gates.md) and run `npm test` before submitting. PRs that add or change a user-facing surface should include desktop and mobile screenshots plus a short note on what was removed or replaced.

## License

[MIT](LICENSE) © shisongsong
