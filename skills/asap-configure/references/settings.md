# Settings, shortcuts, feature flags and AI provider

Open Settings with `mod+,` (Cmd+, on macOS, Ctrl+, elsewhere) or the sidebar Settings entry.
Search finds any section or anchor by label, id or keyword.

## Contents

- [Settings sections](#settings-sections)
- [Feature flags](#feature-flags)
- [Keyboard shortcuts and automations](#keyboard-shortcuts-and-automations)
- [AI provider settings](#ai-provider-settings)

## Settings sections

Sections live in `SETTINGS_SECTIONS`. In ASAP Local, `SERVER_ONLY_SECTIONS` hides the 15
server-only sections listed below (`sections.ts:210-217`).

| Group | Section (`id`) | Key anchors | Local? |
| --- | --- | --- | --- |
| Account | Profile (`profile`) | `public-profile`, `account-security`, `sessions`, `user-id`, `danger` (flag-gated) | Yes |
| Account | Notifications (`notifications`) | `in-app-notifications`, `slack-notifications`, `discord-notifications`, `email-notifications` | Hidden |
| Account | Connections (`connections`) | `my-connections`, `discover-connections` (desktop apps in Local) | Yes |
| Account | Contacts (`contacts`) | `presence-status`, `connections`, `reports` | Hidden |
| Account | Moderation (`moderation`) | `blocked-users`, `interaction-limits` | Hidden |
| Account | Mail & Calendar (`mail_calendar`) | `connected-emails`, `connected-calendars` | Hidden |
| Preferences | Appearance (`appearance`) | `appearance`, `style`, `color`, `layout`, `file-icons`, `backgrounds`, `theme-tokens`, `theme-json`, `appearance-backup`, `about` | Yes |
| Preferences | Motion (`motion`) | `motion-page`, `motion-overlay`, `motion-speed`, `motion-easing`, `motion-press`, `motion-drag` | Yes |
| Preferences | Editing (`editing`) | `input-options`, `accessibility`, `language-time`, `desktop-app` | Yes |
| Preferences | Privacy (`privacy`) | `privacy` | Yes |
| Preferences | Accessibility & voice (`accessibility_voice`) | `accessibility-voice` | Yes |
| Workspace | General (`general`) | `workspace-settings` (variables / `env.json`), `export`, `analytics`, `danger-zone`, `workspace-id` | Yes |
| Workspace | People (`people`) | `people` | Hidden |
| Workspace | Import (`import`) | `import-content`, `third-party-imports` | Yes |
| Workspace | Page settings (`page_settings`) | `style`, `actions`, `page-switches`, `history-connections` | Yes |
| Workspace | Keyboard shortcuts (`shortcuts`) | `keyboard-shortcuts` | Yes |
| Features | Assistant (`ai`) | `ai-overview`, `ai-usage`, `osionos-ai`, `ai-routing`, `ai-privacy` | Yes |
| Features | AI agents (`ai_agents`), AI skills (`ai_skills`), AI memory (`ai_memory`) | `ai-agents`, `ai-skills`, `ai-memory` | Hidden |
| Features | AI connections (`ai_connections`) | `ai-connections`, `mcp-servers`, `ai-access-tokens` | Yes |
| Features | ASAP MCP (`mcp`) | `osionos-mcp` (client-side UI catalogue only) | Yes |
| Features | Developer (`developer`) | `personal-access-tokens`, `authorized-apps`, `ssh-gpg-keys` | Hidden |
| Features | Machines (`machines`) | `machines` | Hidden |
| Features | Databases (`databases`) | `attach-database` (when `isH6AttachServed` is true) | Conditional |
| Features | Published pages (`public_pages`) | `public-pages` | Hidden |
| Features | Uploads (`library`) | `library` | Yes |
| Access | Teamspaces (`teamspaces`) | `teams`, `teamspaces` | Yes |
| Access | Apps (`workspace_apps`) | `app-requests`, `share-app` | Hidden |
| Access | Permissions (`permissions`), Billing (`billing`), Explore plans (`plans`) | `access-matrix`, `policy-conditions`, `view-as`, `billing`, `plans` | Hidden |

Note: `Settings › ASAP MCP` (`id: "mcp"`) is a client-side catalogue stored in localStorage;
tokens are minted in **Developer › Personal access tokens** (`osio_pat_…`) or **AI connections
› AI access tokens** (`osn_pat_…`).

## Feature flags

Flags resolve in order: URL query (`?osio.flag=1` or `=0`) → `localStorage` (`osio.flag`) →
build-time env (`VITE_OSIO_*`) → default (`featureFlags.ts:47-55`).

In production builds (`MODE === "production"`), `osio.profile.page`, `osio.layout.modes` and
`osio.publish.containers` ignore URL and `localStorage` overrides and read only `VITE_OSIO_*`
(`featureFlags.ts:72-75, 266-278`).

| Flag | Default | Controls |
| --- | --- | --- |
| `osio.canvas.v2` | On | Free-frame canvas V2 builder |
| `osio.blockselect` | On | Rubber-band multi-block selection and context menu |
| `osio.automations` | On | Data-driven keyboard shortcut dispatcher |
| `osio.db.server` | On | Postgres persistence for user-created databases |
| `osio.search.unified` | On | Chat message hits in `mod+k` launcher |
| `osio.favorites` | On | Sidebar Favorites section |
| `osio.capture` | On | Quick capture to daily note |
| `osio.tasks` | On | Task due dates and My Tasks view |
| `osio.backlinks` | On | Inline `[[page]]` backlinks panel |
| `osio.whiteboard` | On | Whiteboard tab and inline block (also needs `VITE_WHITEBOARD_APP_URL`) |
| `osio.panezoom` | On | Per-pane zoom shortcuts (`mod+=`, `mod+-`, `mod+0`) |
| `osio.themes` | On | Custom JSON themes and theme editor tab |
| `osio.profile.template` | Off | Admin-authored, data-bound profile template |
| `osio.profile.page` | Off | Profile as a page (env-only in production) |
| `osio.collab.shared` | Off | Live co-presence (requires isolated realtime namespace) |
| `osio.collab.fastsend` | Off | Fast realtime block send (250 ms idle bypass) |
| `osio.push` | Off | Browser Web Push notifications |
| `osio.comments` | Off | Page comments button and panel |
| `osio.sqlrun` | Off | Read-only SQL runner in `sql` code blocks (also needs server flags) |
| `osio.publish` | Off | Publish page to `/p/:token` (also needs `OSIONOS_PUBLISH_ENABLED`) |
| `osio.publish.containers` | Off | Columns and block style on published pages (env-only in production) |
| `osio.layout.modes` | Off | Container grid/layout modes and cell regions (env-only in production) |
| `osio.ai.images` | Off | `/imagine` image generation block |
| `osio.ai.channel` | Off | `@AI` draft answers in text channels |
| `osio.account.delete` | Off | Delete my account row in Profile |

## Keyboard shortcuts and automations

When `osio.automations` is on, Settings › Keyboard shortcuts (`#keyboard-shortcuts`) lets users
rebind, toggle, add or export keyboard shortcuts (`sections.ts:161-165`).

- `mod` means Cmd on macOS and Ctrl on Windows/Linux (`defaultAutomations.ts:8`).
- Contexts (`when`): `always`, `notInText`, `editorFocused`, `blockSelectionActive`,
  `inTextEntry`, `textFullySelectedOrHasBlockSelection`, `hasBlockSelection`.
- Chords are supported (for example `mod+k mod+o` opens a folder; `mod+k mod+z` toggles Zen mode).
  Keep a modifier on the second key when the first key opens a text input (`defaultAutomations.ts:53-57`).
- Inline formatting shortcuts (`bold`, `italic`, `underline`, `inline-code`, `link`) ship disabled
  in `DEFAULT_AUTOMATIONS` so the editor's native handlers stay active; users can enable or rebind
  them in the manager (`defaultAutomations.ts:8-10, 71-75`).

## AI provider settings

- **Hosted / self-hosted web:** Settings › AI connections lets users bring their own key (stored
  encrypted on the server) or connect OpenRouter via OAuth. An agent cannot write provider keys
  through any PAT route.
- **ASAP Local:** Settings › AI connections configures a single local provider stored in the main
  process (`ai-provider.json`, sealed in `userData`). Saving opens a native confirmation dialog
  that defaults to Cancel, so an agent cannot set or change the provider key.
- Shipped presets in `PROVIDER_PRESETS` (`providerPresets.ts:21-32`):

| Preset | Wire | Default base URL |
| --- | --- | --- |
| OpenAI | `openai` | `https://api.openai.com/v1` |
| Anthropic | `anthropic` | `https://api.anthropic.com` |
| OpenRouter | `openai` | `https://openrouter.ai/api/v1` |
| Google Gemini | `openai` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| Groq | `openai` | `https://api.groq.com/openai/v1` |
| Mistral | `openai` | `https://api.mistral.ai/v1` |
| DeepSeek | `openai` | `https://api.deepseek.com/v1` |
| Ollama (local) | `openai` | `http://localhost:11434/v1` |
| LM Studio (local) | `openai` | `http://localhost:1234/v1` |
| Other | `openai` | custom URL |

## Sources

Paths are relative to `apps/osionos/app/`.

- `src/features/settings/model/sections.ts:53-217`
- `src/features/settings/model/preferenceSections.ts:10-54`
- `src/features/settings/model/aiSections.ts:11-51`
- `src/features/settings/model/accessSections.ts:23-64`
- `src/shared/config/featureFlags.ts:17-287`
- `src/features/automations/model/defaultAutomations.ts:8-76`
- `src/features/settings/ai/providerPresets.ts:21-38`
