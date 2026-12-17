# Local stdio MCP server (`osionos-mcp-server.mjs`)

The stdio MCP server (`scripts/osionos-mcp-server.mjs`) exposes 10 tools over stdio for hosted or
self-hosted web deployments. It cannot reach ASAP Local because ASAP Local opens no network port.
The osionos repository has no licence; run `osionos-mcp-server.mjs` from your own checkout and do
not copy or vendor it.

## Environment variables and token model

- `OSIONOS_MCP_TOKEN`: personal access token with prefix `osio_pat_` (`^osio_pat_[A-Za-z0-9_-]{43}$`).
  If set to a malformed value, the server prints an error and exits `1` on startup. If unset,
  startup succeeds and the first authenticated call fails.
- `OSIONOS_MCP_JWT`: fallback unscoped bridge session JWT (lacks PAT scope masks and route
  restrictions; prefer `OSIONOS_MCP_TOKEN`).
- `OSIONOS_MCP_BRIDGE_URL`, `OSIONOS_MCP_API_URL`: bridge base URL (default
  `http://localhost:${OSIONOS_BRIDGE_PORT:-4000}`). For a hosted or self-hosted instance, set both
  `OSIONOS_MCP_API_URL` and `OSIONOS_MCP_BRIDGE_URL` to the app's origin, e.g.
  `https://<your-asap-url>`, with no `/api` suffix: the server adds `/api/...` itself.
  `http://localhost:4000` is only the bridge of a local development stack.
- `OSIONOS_API_URL`, `VITE_API_URL`, `NOTION_API_URL`: fallback API URL candidates probed via
  `/api/auth/bridge/health` and `/health`.
- `NODE_EXTRA_CA_CERTS`: local CA PEM path when connecting to a local TLS proxy.

## The 10 tools

Every tool returns one JSON text block truncated to `60 000` characters (`TEXT_LIMIT`). Large
pages may truncate mid-JSON. If `osionos_read_page` output is cut (the JSON does not close), you
have not seen the whole page: never send `text` or `content` to `osionos_update_page` for it,
since the replacement would delete everything past the cut. Append with `osionos_append_to_page`,
or ask the user to edit the page in the app.

| Tool | Input schema | Output / behaviour |
| --- | --- | --- |
| `osionos_status` | none | `{ok, bridge, api, auth, note}`; no auth needed |
| `osionos_describe_app` | `includeWorkspace=true`, `includeExamples=true`, `pageLimit=20` (1..50) | `{app, blockSchema, slashCommands, workspace, exampleContent}` |
| `osionos_list_workspaces` | none | `{workspaces}` (PAT keeps `_id, id, name, slug, role`) |
| `osionos_list_pages` | `workspaceId`, `query?`, `limit=50` (1..100) | `{workspaceId, count, pages}`; includes archived |
| `osionos_search_pages` | `query`, `workspaceId?`, `limit=25` (1..100) | `{query, count, pages}`; matches titles only (reads `/api/pages/all`) |
| `osionos_read_page` | `pageId` | `{page, blocks}`; `blocks: null` if token lacks read |
| `osionos_create_page` | `workspaceId`, `title="Untitled"`, `text?`, `content?`, `parentPageId?`, `icon?`, `cover?` | `{created, page}`; `content` overrides `text` |
| `osionos_update_page` | `pageId`, `title?`, `icon?`, `cover?`, `text?`, `content?`, `baseVersion?` | `{updated, page}`; `text`/`content` fails with a PAT (see below) |
| `osionos_append_to_page` | `pageId`, `text`, `blockType?` | `{appendedBlocks, version, content}`; over 100 blocks is several appends (failure part-way leaves first batches in place, check page before retrying); `blockType` applies only when `text` is one line |
| `osionos_archive_page` | `pageId` | `{archived, result}`; sets `archivedAt` (no MCP tool restores it) |

## Content and error behaviour

- **26 allowed block types**: `paragraph`, `heading_1`..`heading_6`, `bulleted_list`,
  `numbered_list`, `to_do`, `toggle`, `image`, `video`, `audio`, `file`, `code`, `quote`,
  `callout`, `equation`, `layout`, `column_list`, `column`, `divider`, `table_block`,
  `database_inline`, `database_full_page`. Unknown types are coerced to `paragraph`.
- **`text` line parser**: MCP `text` is one block per line. Every blank line becomes an empty
  paragraph, so write `text` with no blank lines between blocks (this differs from `.omd` files,
  which require a blank line between blocks). It handles headings, flat lists, todos, quotes, `---`,
  fenced code, pipe tables, and slash directives (`/callout`, `/columns`, `/equation`, `/layout`,
  `/image`, `/database-inline`). Indented list items are flattened, `> [!NOTE]` becomes a quote,
  and `/toggle` gets no children. Inline marks (`**bold**`, `*italic*`, `` `code` ``) are stored as
  typed and render formatted. For nesting, callouts, or columns send `content` blocks; for a whole
  Markdown document use `POST /api/pages/from-markdown`.
- **`baseVersion` and `409` with a PAT**: `osionos_update_page` refuses `text` or `content` without
  `baseVersion`. With a PAT, replacing page content through MCP fails today: the PAT read mask
  drops `contentVersion` so `osionos_read_page` never returns it, and the `409` of a stale
  `baseVersion` carries the version only in `details`, which the MCP server does not pass on. Add
  blocks with `osionos_append_to_page`, or change `title`, `icon`, or `cover` with
  `osionos_update_page` without `text`/`content`. Over raw HTTP, a `PATCH` with
  `baseVersion: 9007199254740991` (no page reaches that version) answers `409` with
  `details.version` and `details.content`; merge against that content and resend with that version
  (workaround derived from code, not run against a live bridge). Never step through version numbers
  until one is accepted.
- **Restoring an archived page**: no MCP tool restores an archived page; the user restores it in
  the app (More -> Archived files -> Restore), or an HTTP client sends `PATCH /api/pages/<id>`
  with `{"archivedAt": null}`.
- **PAT errors**: `pat_invalid`, `pat_route_not_allowed`, `pat_scope_denied`,
  `pat_forbidden_attribute`, `pat_no_workspace`, `pat_unavailable` (8 s fetch timeout).

## Client registration snippets

Clone the osionos repository, run `pnpm install` in it (Node 22), and replace `<OSIONOS_CHECKOUT>`
with its absolute path; the server is `<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs`. Export
`OSIONOS_MCP_TOKEN` in your shell. Each client snippet below is unverified against live client docs.

Claude Code (`.mcp.json`, unverified):

```json
{
  "mcpServers": {
    "osionos": {
      "type": "stdio",
      "command": "node",
      "args": ["<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs"],
      "env": {
        "OSIONOS_MCP_BRIDGE_URL": "${OSIONOS_MCP_BRIDGE_URL:-https://<your-asap-url>}",
        "OSIONOS_MCP_API_URL": "${OSIONOS_MCP_API_URL:-https://<your-asap-url>}",
        "OSIONOS_MCP_TOKEN": "${OSIONOS_MCP_TOKEN}"
      }
    }
  }
}
```

OpenAI Codex (`~/.codex/config.toml` or `.codex/config.toml`, unverified):

```toml
[mcp_servers.osionos]
command = "node"
args = ["<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs"]
env_vars = ["OSIONOS_MCP_TOKEN"]

[mcp_servers.osionos.env]
OSIONOS_MCP_BRIDGE_URL = "https://<your-asap-url>"
OSIONOS_MCP_API_URL = "https://<your-asap-url>"
```

Gemini CLI (`~/.gemini/settings.json` or `.gemini/settings.json`, unverified; Antigravity keeps MCP
servers in its own `mcp_config.json`, not this file (unverified; check its docs)):

```json
{
  "mcpServers": {
    "osionos": {
      "command": "node",
      "args": ["<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs"],
      "env": {
        "OSIONOS_MCP_TOKEN": "$OSIONOS_MCP_TOKEN",
        "OSIONOS_MCP_BRIDGE_URL": "http://localhost:4000",
        "OSIONOS_MCP_API_URL": "http://localhost:4000"
      }
    }
  }
}
```

Cursor (`.cursor/mcp.json` or `~/.cursor/mcp.json`, unverified):

```json
{
  "mcpServers": {
    "osionos": {
      "type": "stdio",
      "command": "node",
      "args": ["<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs"],
      "env": {
        "OSIONOS_MCP_TOKEN": "${env:OSIONOS_MCP_TOKEN}",
        "OSIONOS_MCP_BRIDGE_URL": "http://localhost:4000",
        "OSIONOS_MCP_API_URL": "http://localhost:4000"
      }
    }
  }
}
```

VS Code (`.vscode/mcp.json`, unverified):

```json
{
  "inputs": [
    { "id": "osionos-token", "type": "promptString", "description": "ASAP PAT", "password": true }
  ],
  "servers": {
    "osionos": {
      "type": "stdio",
      "command": "node",
      "args": ["<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs"],
      "env": {
        "OSIONOS_MCP_TOKEN": "${input:osionos-token}",
        "OSIONOS_MCP_BRIDGE_URL": "http://localhost:4000",
        "OSIONOS_MCP_API_URL": "http://localhost:4000"
      }
    }
  }
}
```

opencode (`opencode.jsonc`, V2 `mcp.servers` schema, unverified; older versions placed servers under
`mcp`):

```jsonc
{
  "mcp": {
    "servers": {
      "osionos": {
        "type": "local",
        "command": ["node", "<OSIONOS_CHECKOUT>/scripts/osionos-mcp-server.mjs"],
        "environment": {
          "OSIONOS_MCP_TOKEN": "{env:OSIONOS_MCP_TOKEN}",
          "OSIONOS_MCP_BRIDGE_URL": "http://localhost:4000",
          "OSIONOS_MCP_API_URL": "http://localhost:4000"
        }
      }
    }
  }
}
```

## Sources

- `osionos: package.json:6-8`
- `osionos: scripts/osionos-mcp-server.mjs:20-56,129-142,194-210,420-484,530-794`
- `osionos: scripts/osionos-mcp-api.mjs:31-69,108-115,146-185`
- `osionos: scripts/bridge-pat-permissions.mjs:56-84`
- `osionos: scripts/bridge-api.mjs:4751-4757`
