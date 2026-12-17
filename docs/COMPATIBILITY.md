# Agent compatibility and installation

This page records what each coding agent loads from `asap_harness`, how to install the harness
for that agent, and whether the path was probed locally or taken from vendor documentation.

## Repository layout

`skills/` holds the canonical skill folders. Symlinks expose the same files at `.agents/skills`,
`.claude/skills`, and `.grok/skills`. `AGENTS.md` holds the always-on routing index and core
invariants. `CLAUDE.md` imports `@AGENTS.md`, and `.gemini/settings.json` sets
`context.fileName` to `["AGENTS.md"]`.

On Windows without symlink support, install with `npx skills add Univers42/asap_harness --copy`.

## Install table

| Agent | Install command | What loads afterwards | Checked |
| --- | --- | --- | --- |
| Universal (`npx skills`) | `npx skills add Univers42/asap_harness` (add `-a <agent>`, `-g`, or `--copy` on Windows) | Skill catalog (`name` + `description`); copy the `asap` routing index into your project `AGENTS.md` | `npx skills add Univers42/asap_harness --list`: 6 skills (2026-12-17) |
| GitHub CLI (`gh skill`) | `gh skill install Univers42/asap_harness [skill] --agent <id> [--scope project\|user]` (`gh` >= 2.90.0) | Skill catalog only | from vendor docs |
| Claude Code | `claude plugin marketplace add Univers42/asap_harness` then `claude plugin install asap@asap-harness` (or commit `extraKnownMarketplaces` + `enabledPlugins` in `.claude/settings.json`) | Namespaced skills `/asap:<skill>`; plugin-root `CLAUDE.md`/`AGENTS.md` are not loaded, so copy the routing block into your project `AGENTS.md` | installed from GitHub and `claude plugin validate` (2026-12-17) |
| Claude.ai / Claude API | Zip each `skills/<name>/` folder (the folder at the zip root, `SKILL.md` inside it) and upload it in Settings > Capabilities or via `/v1/skills` | Uploaded skill only; API runtime has no network access | from vendor docs |
| OpenAI Codex | `codex plugin marketplace add Univers42/asap_harness` then `codex plugin add asap@asap-harness` (or `npx skills add Univers42/asap_harness -a codex`) | Skill list (names and locations; descriptions omitted by default since 0.176.0) + user `AGENTS.md` | installed from GitHub (2026-12-17): 6 skills |
| Gemini CLI | `gemini extensions install https://github.com/Univers42/asap_harness` (or `gemini skills install <git-url>`) | Extension `ASAP.md` context, the index alone (`gemini-extension.json`) + skills catalog | installed from GitHub (2026-12-17): `ASAP.md` + 6 skills loaded |
| Antigravity (`agy` / App) | `npx skills add Univers42/asap_harness -a antigravity` (or clone into workspace `.agents/skills`) | Skills catalog + workspace `AGENTS.md` | from vendor docs |
| GitHub Copilot CLI | `copilot plugin marketplace add Univers42/asap_harness` then `copilot plugin install asap@asap-harness` (a direct `copilot plugin install <repo>` works but is deprecated) | Plugin skills (reads `.claude-plugin/`) | installed from GitHub (2026-12-17): 6 skills |
| Copilot (VS Code / cloud agent) | `gh skill install Univers42/asap_harness --agent github-copilot --scope project` (or commit `.agents/skills`) | Skills + root `AGENTS.md` | from vendor docs |
| Cursor / Grok Build | Customize > "From GitHub Repository" (plugin) or `npx skills add Univers42/asap_harness -a cursor`; CLI `grok` reads `.grok/skills` and `.agents/skills` | Skills + `AGENTS.md` | from vendor docs |
| opencode | `npx skills add Univers42/asap_harness -a opencode` | Skills via `skill` tool + `AGENTS.md` | from vendor docs |
| Windsurf / Devin, Amp, Kiro, Cline, Roo, Goose, Junie, Droid, Vibe | `npx skills add Univers42/asap_harness -a <id>` | Skills + `AGENTS.md` where supported | from vendor docs |
| Aider | No skills support; add `read: [AGENTS.md]` to `.aider.conf.yml` and pass needed `skills/*/SKILL.md` paths via `--read` | `AGENTS.md` and explicitly read files | from vendor docs |
| Chat apps (ChatGPT Projects, Gemini Gems, claude.ai) | Run `node tools/bundle.mjs` and upload `dist/<skill>.md` or `dist/asap-harness.md` | Flattened single-file skill + reference text | local script; the bundle has no scripts or example files, so the lint cannot run there |

## Compatibility matrix

| Agent | Reads `AGENTS.md` | Own instruction file | Project skill dirs | User skill dirs | Plugin / extension manifests | Project MCP config | Limits & caveats | Checked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Code | Since v2.1.277 only if no `CLAUDE.md` exists | `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/` | `.claude/skills` (does not read `.agents/skills`) | `~/.claude/skills` | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` | `.mcp.json` (`mcpServers`) | Target `CLAUDE.md` < 200 lines; skill listing caps desc at 1,536 chars | probed locally (2026-12-17) |
| Claude.ai / API | No | n/a | Zip upload / `/v1/skills` | n/a | n/a | n/a | Only 6 spec frontmatter keys allowed; `name` <= 64; no network on API | from vendor docs |
| OpenAI Codex | Yes | `AGENTS.override.md` | `.agents/skills` (cwd to repo root) | `~/.agents/skills`, `/etc/codex/skills` | `plugin.json` (Agent Plugins), `.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json`, `.claude-plugin/marketplace.json` | `.codex/config.toml` (`[mcp_servers]`, trusted only) | 32 KiB `project_doc_max_bytes`; skill list 2% of context window | from vendor docs |
| Gemini CLI | Via `context.fileName` in `.gemini/settings.json` | `GEMINI.md` | `.gemini/skills`, `.agents/skills` | `~/.gemini/skills`, `~/.agents/skills` | `gemini-extension.json` | `.gemini/settings.json` (`mcpServers`) | Default reads `GEMINI.md` only | from vendor docs |
| Antigravity (`agy` / App) | Yes (always-on) | `GEMINI.md`, `.agents/rules/*.md` | `.agents/skills` | `~/.agents/skills`, `~/.gemini/config/skills`, `~/.gemini/antigravity-cli/skills` | `plugin.json`, `.antigravity-plugin/plugin.json` | `.agents/mcp_config.json` (`serverUrl`) | Rule file 24,000 bytes; always-on budget 20k tokens | from vendor docs |
| GitHub Copilot | Yes | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, root `CLAUDE.md`/`GEMINI.md` | `.github/skills`, `.claude/skills`, `.agents/skills` | `~/.copilot/skills`, `~/.agents/skills` | CLI: `plugin.json`, `.github/plugin/*`, `.claude-plugin/*` | `.mcp.json` / `.vscode/mcp.json` (unverified) | VS Code Local harness deprecated (Feb 2027) | from vendor docs |
| Cursor / Grok Build (Agents Window) | Yes (root + nested) | `.cursor/rules/*.mdc` | `.agents/skills`, `.cursor/skills` | `~/.agents/skills`, `~/.cursor/skills` | `.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`, root `plugin.json` | `.cursor/mcp.json` (`mcpServers`) | Rules < 500 lines | from vendor docs |
| Grok Build CLI (`grok`) | Yes | `.grok/rules/*.md`, `CLAUDE.md`, `.claude/rules` | `.grok/skills`, `.agents/skills`, `.cursor/skills`, `.claude/skills`, `.codex/skills` | `~/.grok/skills`, `~/.agents/skills`, `~/.claude/skills`, `~/.codex/skills` | `.grok/plugins/`, root `plugin.json` | `config.toml` `[mcp_servers]` + `.cursor/mcp.json` | Name changed from Cursor in late 2026; both paths supported | from vendor docs |
| opencode | Yes (`CLAUDE.md` fallback) | `opencode.json` `instructions[]` | `.opencode/skills`, `.claude/skills`, `.agents/skills` | `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills` | JS plugins only (no skill manifest) | `opencode.json` `mcp` (unverified) | Skill ID comes from directory name | from vendor docs |
| Windsurf / Devin Desktop | Yes | `.devin/rules/*.md` (legacy `.windsurf`) | `.devin/skills`, `.agents/skills`, `.windsurf/skills` | `~/.config/devin/skills`, `~/.agents/skills` | Separate Devin plugins | n/a | Redirected from Windsurf docs | from vendor docs |
| Amp | Yes (`CLAUDE.md` fallback) | n/a | `.agents/skills`, `.claude/skills` | `~/.config/agents/skills`, `~/.agents/skills`, `~/.claude/skills` | Amp JS plugins | Amp MCP settings | Precedence conflicts across sources | from vendor docs (partial) |
| Kiro | Unverified | `.kiro/steering` (unverified path) | `.kiro/skills`, `.agents/skills` (CLI >= 3.7.1) | `~/.kiro/skills`, `~/.agents/skills` | Powers | n/a | `name` <= 64, `description` <= 1,024 | from vendor docs |
| Cline | Yes (auto-detect) | `.clinerules/` | `.cline/skills`, `.clinerules/skills`, `.claude/skills` (`.agents/skills` unofficial) | `~/.cline/skills` | n/a | n/a | May need Skills enabled in Settings > Features | from search summary |
| Roo Code | Yes (`AGENT.md` fallback) | `.roo/rules/` | `.roo/skills`, `.agents/skills` | `~/.roo/skills`, `~/.agents/skills` | n/a | n/a | `.agents/skills` status disputed in third-party notes | from search summary |
| Continue | Yes (PR #7717, undocumented) | `.continue/rules/` | `.continue/skills` | `~/.continue/skills` | n/a | n/a | Unverified against live Continue release | from search summary |
| Aider | No (requires `read:`) | `CONVENTIONS.md` via `read:` | None | None | n/a | n/a | Use `read: [AGENTS.md]` in `.aider.conf.yml` | from vendor docs |
| JetBrains Junie | Yes (default) | `.junie/guidelines.md` (legacy), `.junie/rules/` | `.junie/skills`, `.agents/skills` | `~/.junie/skills`, `~/.agents/skills` | n/a | n/a | Also JetBrains AI Assistant skills | from search summary |
| Factory Droid | Yes (nested) | n/a | `.factory/skills`, `.agents/skills`, `.agent/skills` | `~/.factory/skills`, `~/.agents/skills` | `.factory-plugin/plugin.json`, `.factory-plugin/marketplace.json` | n/a | Community-documented plugin layout | from search summary |
| Mistral Vibe | Yes (lazy nested) | `~/.vibe/AGENTS.md` | `.vibe/skills`, `.agents/skills` (trusted) | `~/.vibe/skills`, `~/.agents/skills` (disputed) | n/a | `~/.vibe/config.toml` | Flat discovery; `description` <= 1,024 | from search summary |
| Goose | Yes (`CONTEXT_FILE_NAMES`) | `.goosehints` | `.agents/skills`, `.goose/skills`, `.claude/skills` | `~/.agents/skills`, `~/.claude/skills`, `~/.config/goose/skills` | Extensions | n/a | Needs Summon / Skills extension | from search summary |

## Known gaps and conflicts

- **Gemini CLI vs Antigravity CLI**: Google pages disagree on which tiers retain Gemini CLI access
  after June 2026. This repository supports both via `gemini-extension.json` and `.agents/skills`.
- **`gh skill` Gemini agent ID**: GitHub's changelog uses `gemini`, while `gh-skill/SKILL.md` uses
  `gemini-cli`.
- **Unverified vendor details**: Kiro steering paths and `AGENTS.md` support, opencode `mcp` vs
  `mcp.servers` schema, and VS Code `.vscode/mcp.json` were not
  verified directly against live installations.
- **Not shipped yet**: root `plugin.json` (Agent Plugins 1.0.0) is omitted until the full schema
  is verified against `agent-plugins.org`.
