# Bridge HTTP API and PAT lifecycle

Integrations call the bridge HTTP API at `https://<your-asap-url>/api/*` (or
`http://localhost:4000/api/*` in local development) using `Authorization: Bearer <token>`.
ASAP Local does not expose this HTTP server over the network.

## Page routes reachable with a PAT (`osio_pat_…`)

Only these 7 routes (`PAT_ROUTES`) accept a personal access token; every other route answers
`403 pat_route_not_allowed`:

| Method and path | Permission | Notes |
| --- | --- | --- |
| `GET /api/workspaces` | `pages:read` | Returns `_id, id, name, slug, role` only |
| `GET /api/pages/all?workspaceId=` | `pages:read` | Metadata-only list (no `content`), masked per row |
| `GET /api/pages/:uuid` | `pages:read` | Full page masked to token attributes |
| `POST /api/pages` | `pages:write` | Create `{workspaceId, title, content, parentPageId?, icon?, cover?}` |
| `PATCH /api/pages/:uuid` | `pages:write` | Partial update; `baseVersion` control field; `archivedAt` archives |
| `POST /api/pages/:uuid/blocks` | `pages:write` | Atomic append `{blocks, idempotencyKey, afterBlockId?}` |
| `POST /api/pages/from-markdown` | `pages:write` | Import Markdown as a new page; `201` |

## Route rules and limits

- **`PATCH /api/pages/:uuid`**: sending any attribute outside the token's write mask refuses the
  entire request with `403 pat_forbidden_attribute`. `baseVersion` is allowed as a control field;
  a stale `baseVersion` returns `409 version_conflict` with `details` masked to the token's read
  mask. `contentVersion` is not in `PAT_RESOURCES.pages.attributes`, so PAT reads omit it. Over
  raw HTTP, a `PATCH` with `baseVersion: 9007199254740991` (no page reaches that version) answers
  `409` with `details.version` and `details.content`; merge against that content and resend with
  that version (workaround derived from code, not run against a live bridge). Never step through
  version numbers until one is accepted.
- **`POST /api/pages/:uuid/blocks`**: body keys are restricted to `blocks`, `idempotencyKey`
  (`^[A-Za-z0-9_-]{8,128}$`), and `afterBlockId`. Each block needs a string `id`; the `blocks`
  list must be non-empty; an archived page answers `404`. Limits: `100` blocks and `256 KiB` per
  call.
- **`POST /api/pages/from-markdown`**: accepts `{workspaceId, markdown, title?, parentPageId?}`.
  `markdown` is capped at `64 KiB` UTF-8 (`413 markdown_too_large`), `title` at `200` UTF-16
  units, and total JSON body at `512 KiB`. Rate limit: `20` burst, refilling at `1` per `3 s`
  per user. Not idempotent: retrying creates a duplicate page.

```bash
curl -sS -X POST "https://<your-asap-url>/api/pages/from-markdown" \
  -H "Authorization: Bearer $OSIONOS_MCP_TOKEN" -H 'Content-Type: application/json' \
  --data '{"workspaceId":"<uuid>","title":"Notes","markdown":"## Heading\n\nText"}'
```

The answer is `201 {id, title, blockCount, version}`; do not resend after a timeout, list pages
first.
- **Session-only routes (no PAT access)**: `DELETE /api/pages/:id` (hard delete of page and
  descendants), `GET /api/pages/search` (content search), `/api/account/tokens*`, `/api/databases*`,
  `/api/media*`, and `/api/preferences`.

## Personal access token lifecycle (`osio_pat_…`)

- **Minting and revoking**: in the app (Settings -> Developer -> Personal access tokens). Creating a
  token and 'Revoke all tokens' need a sign-in within the last 10 minutes (`requireSudo`); revoking
  one token does not. A PAT can never reach these routes.
- **Kinds**: `classic` (`pages:read`, `pages:write`) or `fine_grained` (`resource: "pages"`,
  explicit `attributes[]` from the 23-field pinned vocabulary, `permissions: ["read" | "write"]`).
  Give an agent both `pages:read` and `pages:write`: a write-only token cannot read a page back,
  and its write answers carry no version. A fine-grained token for `osionos_create_page` needs
  `workspaceId`, `title`, and `content` in its write attributes (plus `parentPageId`, `icon`,
  `cover` if sent). Page ids on PAT routes must be UUIDs; anything else is
  `403 pat_route_not_allowed`.
- **Limits**: name `1..64` chars, expiry required (max `365` days), `50` live tokens per user
  (`PAT_LIVE_LIMIT`), `10` token creations per minute (`CREATE_LIMIT`). The secret is shown once;
  the server stores only its SHA-256 hash.
- **Runtime**: each request exchanges the PAT for a `120 s` internal session
  (`PAT_SESSION_TTL_SECONDS`). Default rate limit is `120` requests per minute
  (`DEFAULT_RATE_LIMIT`).

## Error codes

`version_conflict` and `markdown_too_large` arrive in the body's `code` field; PAT refusals arrive
in its `error` field.

| Status / code | Meaning |
| --- | --- |
| `401 pat_invalid` | Token is invalid, revoked, or expired |
| `403 pat_route_not_allowed` | Route is not in `PAT_ROUTES` |
| `403 pat_scope_denied` | Token lacks `pages:read` or `pages:write` |
| `403 pat_forbidden_attribute` | Write payload names an attribute outside the token's mask |
| `409 version_conflict` | Stale `baseVersion`; re-read `details` and merge |
| `413 markdown_too_large` | `from-markdown` payload exceeds `64 KiB` UTF-8 |
| `422 pat_invalid_body` | Request body is not a JSON object |
| `429 pat_rate_limited` | Rate limit exceeded (`120`/min per client address, with `Retry-After`) |
| `503 pat_unavailable` | Token lookup unavailable; retry later |

## Sources

- `osionos: scripts/bridge-pat-middleware.mjs:52-61,89-145,291`
- `osionos: scripts/bridge-pat-permissions.mjs:54-84,186-196`
- `osionos: scripts/bridge-pat-store.mjs:39-65`
- `osionos: scripts/bridge-account-tokens.mjs:14-57,248-277`
- `osionos: scripts/bridge-pages-from-markdown.mjs:17-62,96-99`
- `osionos: scripts/bridge-api.mjs:4751-4757,4797-4885,4922-4926,5381-5386`
- `osionos: scripts/osionos-mcp-api.mjs:42-49`
