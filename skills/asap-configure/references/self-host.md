# Self-hosting osionos with Docker Compose

Run the full ASAP (osionos) stack locally with Docker Compose and GNU Make. Nothing is installed
on the host beyond Docker, Make, git, curl and openssl; secrets are generated on first run.

## Contents

- [Prerequisites](#prerequisites)
- [Bring-up](#bring-up)
- [Local URLs](#local-urls)
- [Services and compose profiles](#services-and-compose-profiles)
- [Make targets](#make-targets)
- [Environment variables](#environment-variables)

## Prerequisites

| Requirement | Why |
| --- | --- |
| Docker 25+ with Compose v2 | Builds and runs every service in containers (`README.md:137`) |
| GNU Make, git, curl, openssl | Drives the build and generates local secrets and certs (`README.md:138`) |
| 8 GB RAM, 30 GB disk | Measured peak about 6.5 GB; images and cache take about 23 GB (`README.md:139`) |
| GitHub SSH key | Recursive clone uses SSH submodule URLs (`README.md:140`) |

## Bring-up

```bash
git clone --recursive <repo-ssh-url>
cd <repo-dir>
git checkout "$(git describe --tags --abbrev=0 origin/main)"
git submodule update --init --recursive
make all SKIP_SYNC=1
```

Expect 9 to 17 minutes on a cold machine (`README.md:96-105`). Open `https://localhost:4322`
afterward to create an account, or run `make demo-login` to print the generated local demo
credentials (`utils/mk/repo.mk:379-381`).

If the browser shows a certificate warning or the embedded whiteboard frame stays blank, trust the
local CA in your user browser store without sudo:

```bash
make certs-trust-user
```

Node-based tools (such as the stdio MCP server) calling `https://localhost:4000` need
`NODE_EXTRA_CA_CERTS` set to the local CA certificate.

## Local URLs

`make showcase` prints the live URLs for whichever containers are running (`scripts/showcase.sh:52-63`):

| Service | Default URL |
| --- | --- |
| Public website | `https://localhost:4322` |
| osionos editor | `https://localhost:3001` |
| osionos bridge | `https://localhost:4000` |
| Auth gateway | `https://localhost:8787/api/auth` |
| grobase BaaS (Kong TLS) | `https://localhost:8444` |
| LiveKit WebSocket | `wss://localhost:4000/livekit` |
| Mail / Calendar (opt-in) | `https://localhost:3002` / `https://localhost:3003` |
| Whiteboard (opt-in) | `https://localhost:3007` |
| Mailpit inbox / Grafana | `http://localhost:8025` / `http://localhost:3010` |

## Services and compose profiles

`docker-compose.yml` defines the core stack (`local-https-proxy`, `osionos-app`,
`osionos-bridge`, `auth-gateway`, `opposite-osiris-web`, `livekit`, `osionos-runner`) plus opt-in
services:

- **AI stack** (`--profile ai` and GPU/VLM variants): `osionos-ai`, `osionos-ai-db`,
  `osionos-ai-redis`, `osionos-ai-llm`, `osionos-ai-embed`, `osionos-ai-stt`, `osionos-ai-searxng`,
  `osionos-ai-sd`, `osionos-ai-guard`, `osionos-ai-vlm`, `osionos-ai-indexer`, `osionos-ai-jobs`
  (`docker-compose.yml:375-1123`).
- **Mail and Calendar** (`make mail-up`, `make calendar-up`): `mail`, `mail-bridge`, `calendar`,
  `calendar-bridge` (`docker-compose.yml:1144-1328`).
- **Whiteboard** (`make hydrawn-up`): `hydrawn-web`, `hydrawn-api`, `hydrawn-realtime`,
  `hydrawn-gateway`, `hydrawn-mongo`, `hydrawn-wasm` (`docker-compose.yml:1702-1864`).
- **Web IDE sandbox**: `osionos-ide-server`, `osionos-ide-socket-proxy` (off unless
  `OSIONOS_IDE_SANDBOX` and `OSIONOS_IDE_DOCKER_HOST` are set; `docker-compose.yml:1568-1699`).

## Make targets

Run `make help` for the full list. Key targets:

| Target | Purpose |
| --- | --- |
| `make all` | Generate secrets/certs, boot backend, migrate, boot frontends, healthcheck, showcase (`utils/mk/pipeline.mk:18`) |
| `make healthcheck` | Probe backend, website, editor, bridge and auth gateway (`utils/mk/app.mk:8`) |
| `make showcase` | Print all active local URLs and demo login (`utils/mk/app.mk:44`) |
| `make certs-trust-user` | Trust the local CA in Chrome/Firefox user stores without sudo (`utils/mk/certs.mk:59`) |
| `make mail-up` / `make calendar-up` / `make hydrawn-up` | Start opt-in Mail, Calendar or Whiteboard (`utils/mk/mail.mk:2`, `utils/mk/calendar.mk:15`, `utils/mk/hydrawn.mk:57`) |
| `make demo-login` | Print local demo email and generated password (`utils/mk/repo.mk:379`) |
| `make fclean` | Wipe workspace Docker state while keeping data volumes (`utils/mk/docker.mk:5`) |
| `make ffclean CONFIRM=1` | Wipe Docker state AND permanently delete all data volumes (`utils/mk/docker.mk:16`) |

Ask the user before `make fclean`. Never run `make ffclean CONFIRM=1` unless the user asked by name
for their data to be deleted: it removes every data volume. `make demo-login` prints a password into
your transcript, and `make certs-trust-user` adds a certificate authority to the user's browsers; run
either only when the user asks.

## Environment variables

Secrets are generated into `.env.local` on first run; never commit real values. Names below come
from `.env.example` and `apps/osionos/app/.env.example`:

### Required bridge and auth

| Name | Purpose |
| --- | --- |
| `OSIONOS_ALLOWED_ORIGIN` | Origin accepted by the osionos bridge API |
| `OSIONOS_APP_URL` | Browser-facing osionos app URL used in bridge redirects |
| `OSIONOS_APP_SESSION_SECRET` | Signs local app session tokens |
| `OSIONOS_IDE_TOKEN_SECRET` | Signs 15-minute IDE tokens (>=32 bytes, distinct from session secret) |
| `AUTH_LINK_SIGNING_KEY` | Signs confirm-email and reset-password links (>=32 chars) |
| `OSIONOS_BRIDGE_EMAIL_HASH_SALT` | Salts bridged email identities before persistence |
| `OSIONOS_BRIDGE_SHARED_SECRET` | Shared secret for auth gateway to bridge token handoff |

### Optional bridge and runtime

| Name | Purpose |
| --- | --- |
| `OSIONOS_BAAS_URL` | Internal backend URL (default `http://kong:8000` in Compose) |
| `OSIONOS_BRIDGE_PORT` | Port the bridge listens on (default `4000`) |
| `OSIONOS_BRIDGE_PERSISTENCE` | Bridge persistence mode (`auto`) |
| `OSIONOS_BRIDGE_REQUIRE_BAAS` | Fail startup if backend is unreachable |
| `OSIONOS_BRIDGE_REDIS_URL` | Redis URL for shared session/account state; empty uses in-memory store |
| `OSIONOS_BRIDGE_CLIENT_IP_HEADER` | Header read for client IP (e.g. `x-real-ip` from TLS proxy) |
| `OSIONOS_ADMIN_EMAILS` | Comma-separated emails granted account admin role |
| `OSIONOS_PAGE_STRICT_VERSION` | Reject content-bearing page PATCH without matching `baseVersion` |
| `OSIONOS_ACCOUNT_EXPORT_RUNNER` | `1` enables the account-export worker on this bridge |
| `APP_PORT` / `VITE_PORT` | Local port for the osionos app container (default `3001`) |

### Frontend build-time (`VITE_*`)

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | Bridge API URL reached by the browser |
| `VITE_PRISMATICA_URL` | Public website URL for auth redirects |
| `VITE_REQUIRE_BRIDGE_SESSION` | Require a bridge session before entering the editor |
| `VITE_OSIONOS_IDE_URL` | Origin of the IDE sandbox server; empty disables IDE |
| `VITE_BAAS_ENABLED` | Enable direct BaaS console features |
| `VITE_BAAS_URL` | BaaS gateway URL (note: `.env.example` lists a legacy port; Kong runs on the gateway port) |
| `VITE_BAAS_ANON_KEY` | Public anon key for browser BaaS requests |
| `VITE_BAAS_REALTIME_TOKEN` | Dev JWT for live-database WebSockets; without it views poll every 15 s |
| `VITE_ALLOW_OFFLINE_MODE` | Allow offline mode in the frontend |

### Optional integrations and auth policy

| Name | Purpose |
| --- | --- |
| `PUBLIC_OSIONOS_APP_URL` | Browser-exposed app URL override |
| `AUTH_EMAIL_DOMAIN_ALLOWLIST` | Comma-separated domains exempt from MX check |
| `AUTH_LOGIN_EMAIL_OTP` | Require 6-digit email OTP after password login |
| `AUTH_VERIFY_TOKEN_TTL_SEC` / `AUTH_RESET_TOKEN_TTL_SEC` | Email verification / password reset token TTLs in seconds |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | Credentials for LiveKit video rooms |
| `LIVEKIT_URL` / `LIVEKIT_CLIENT_URL` | Internal HTTP URL and browser-facing `wss://` URL for LiveKit |
| `HYDRAWN_HOST_PORT` | Loopback-only host port for the whiteboard (default `3007`) |
| `UNSPLASH_ACCESS_KEY` / `PIXABAY_API_KEY` | API keys for cover photo and video search (`PIXABAY_API` in root `.env.example`) |

## Sources

Paths are relative to the monorepo root unless prefixed with `apps/osionos/app/`.

- `README.md:96-105`, `README.md:133-140`
- `scripts/showcase.sh:52-63`
- `docker-compose.yml:13-1864`
- `utils/mk/pipeline.mk:18`, `utils/mk/app.mk:8-47`, `utils/mk/certs.mk:59`,
  `utils/mk/docker.mk:5-28`, `utils/mk/mail.mk:2`, `utils/mk/calendar.mk:15`,
  `utils/mk/hydrawn.mk:57`, `utils/mk/repo.mk:379-381`
- `.env.example:7-93`
- `apps/osionos/app/.env.example:7-113`
