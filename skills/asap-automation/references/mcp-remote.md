# Remote MCP endpoint (`POST /api/ai/mcp`)

The `osionos-ai` service exposes a stateless Streamable HTTP MCP endpoint at
`POST /api/ai/mcp`. It is off by default and requires `OSIONOS_AI_PAT=on` on the AI service.

## Transport and guards

- **POST-only**: `POST /api/ai/mcp` accepts one JSON-RPC message per request. `GET` and
  `DELETE` return `405 method_not_allowed`; JSON-RPC batch arrays are refused `400`.
- **Host and Origin**: `OSIONOS_AI_MCP_ALLOWED_HOSTS` defaults to loopback; any request with an
  `Origin` header is refused `403` when `OSIONOS_AI_MCP_ALLOWED_ORIGINS` is empty. A client
  reaching the service by a public name gets `403 host_not_allowed` until the operator adds that
  name to `OSIONOS_AI_MCP_ALLOWED_HOSTS`; with `OSIONOS_AI_PUBLIC_MODE=on` loopback is not allowed
  either, and `write_approval` is refused at mint and stripped on every call.
- **Rate limits and lane**: `60` calls a minute per token and `120` per user; at most `20` live AI
  tokens per user; `read_page` returns the first `12 000` characters (`TOOL_PAGE_CHARS`).
  Approval lane: `OSIONOS_AI_MCP_PENDING_PER_TOKEN` (default `20` pending approvals),
  `OSIONOS_AI_MCP_WRITES_PER_MINUTE` (default `10`), and `OSIONOS_AI_MCP_APPROVAL_TTL_MINUTES`
  (default `60`, range `1..1440`).
- **Workspace access**: a token reaches only workspaces with a live `members` row; the user's
  private workspace is not reachable.

## The `osn_pat_…` token family

This is a separate credential system from `osio_pat_…` tokens:

- **Prefix and format**: `osn_pat_` followed by 43 base64url characters
  (`^osn_pat_[A-Za-z0-9_-]{43}$`). Sent only in `Authorization: Bearer <token>` (query-string
  tokens are refused). Store in `OSIONOS_PAT`.
- **Minting**: in the app under Settings -> AI connections -> AI access tokens. Requires a
  session signed in within the last 10 minutes (`MINT_WINDOW_MS`), limited to 5 mints/minute.
- **Payload**: `{name (<=64), scopes: ["read" | "write_approval"], workspaceIds (1..50), expiresInDays (1..365, default 30)}`.
  The secret is shown once; only its SHA-256 hash is stored.

## Tools by scope (8 total in code)

The registry in code exposes 3 read tools and 5 write tools (note: `docs/ai/mcp.md` mentions 4
write tools, but `WRITE_TOOLS` registers 5, including `update_page_settings`):

| Scope | Tool | Behaviour |
| --- | --- | --- |
| `read` | `search_workspace` | Search pages in scoped workspaces |
| `read` | `read_page` | Read page text (truncated at `TOOL_PAGE_CHARS`) |
| `read` | `graph_neighbors` | Read page link graph neighbours |
| `write_approval` | `create_page` | Propose creating a page |
| `write_approval` | `rename_page` | Propose renaming a page |
| `write_approval` | `update_page_settings` | Propose toggling page display settings |
| `write_approval` | `archive_page` | Propose archiving a page |
| `write_approval` | `add_blocks` | Propose appending 1..50 text-only blocks |

- **Owner-approved proposals**: write tools never mutate pages directly. Each call records an
  approval and returns `Approval <id> is waiting: the user must approve it in osionos. Nothing has
  been written yet.`
- **Text blocks only**: `add_blocks` allows `paragraph`, `heading_1`..`heading_6`,
  `bulleted_list`, `numbered_list`, `to_do`, `toggle`, `code`, `quote`, and `callout`. Media and
  database blocks are excluded to prevent URL-based data exfiltration. Existing text cannot be
  rewritten and pages cannot be deleted.

## Client example (Claude Code `.mcp.json`)

```json
{
  "mcpServers": {
    "osionos-remote": {
      "type": "http",
      "url": "https://<your-ai-host>/api/ai/mcp",
      "headers": {
        "Authorization": "Bearer ${OSIONOS_PAT}"
      }
    }
  }
}
```

## Sources

- `osionos: services/osionos-ai/src/routes/mcp.ts:12-75`
- `osionos: services/osionos-ai/src/mcp/guard.ts:53-55`
- `osionos: services/osionos-ai/src/config.ts:169-179,599,612`
- `osionos: services/osionos-ai/src/rateLimit.ts:175-204`
- `osionos: services/osionos-ai/src/pat/token.ts:15-35`
- `osionos: services/osionos-ai/src/pat/repo.ts:55-58`
- `osionos: services/osionos-ai/src/routes/accessTokens.ts:29-53,110`
- `osionos: services/osionos-ai/src/mcp/tools.ts:34-72,109-151`
- `osionos: services/osionos-ai/src/tools/readTools.ts:26,132,194,205-227,245`
- `osionos: services/osionos-ai/src/tools/graphTools.ts:200`
- `osionos: services/osionos-ai/src/tools/writeTools.ts:234,274,309,336,409,462`
- `osionos: services/osionos-ai/src/tools/blockTypes.ts:44-66`
