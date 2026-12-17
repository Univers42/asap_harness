---
name: asap-configure
description: "Installs, updates and self-hosts ASAP (osionos), and manages its settings, appearance, keyboard shortcuts, feature flags, AI provider and page import/export. Use when the user asks to install or upgrade ASAP Local, run their own osionos instance, change settings or themes, rebind shortcuts, toggle osio flags, configure an AI provider, or import or export pages, templates or an appearance backup."
license: MIT
metadata:
  verified-against: "osionos develop 78365f49f, ASAP Local 0.6.106 (2026-12-17)"
---

# asap-configure

Install, update and self-host ASAP — the desktop app is ASAP Local, its code base is osionos —
and manage everything outside page content: settings, appearance, keyboard shortcuts, feature
flags, the AI provider, and import/export. Every claim here was checked against the pinned
versions in the frontmatter; the reference files carry the line citations. For what ASAP is,
load the `asap` skill; for writing `.omd` pages, `asap-omd-authoring`.

## Gotchas

1. **Pre-releases are not code-signed.** macOS refuses the first launch until System Settings →
   Privacy & Security → **Open Anyway**; Windows SmartScreen says "Windows protected your PC"
   (**More info → Run anyway**). With Smart App Control on, Windows blocks the installer and the
   app with no "run anyway" at all. `SHA256SUMS.txt` proves only that the download was not
   corrupted; `gh attestation verify <file> -R Univers42/asap` is the provenance check both
   installers skip (the in-app Update button does run it).
2. **No Intel Macs.** `install.sh` stops with "ASAP Local has no build for Intel Macs".
3. **An agent cannot change settings or appearance through the API.** The personal-access-token
   allow-list holds exactly seven page routes — no preferences, no theme, no AI provider. Write
   a ThemeDoc JSON or an appearance backup file and have the user import it in Settings (see
   [references/themes.md](references/themes.md)).
4. **Theme values are grammar-checked field by field.** `url(`, `var(`, `expression(`, `;`,
   `{`, `}`, `<`, `>`, `\`, `!`, `@` are rejected per key, so one bad value costs that key
   only. Caps: 24 custom themes, name ≤ 48 chars, ≤ 200 keys per group, value ≤ 160 chars,
   document ≤ 12 288 bytes.
5. **Feature flags resolve URL → localStorage → env → default**, except three flags that ignore
   URL and localStorage: `osio.profile.page` and `osio.layout.modes` in production builds, and
   `osio.publish.containers` in every build — only a build with `VITE_OSIO_*` changes them. Several
   useful flags ship off (`osio.profile.page`, `osio.collab.shared`, `osio.comments`,
   `osio.ai.images`, `osio.account.delete`).
6. **ZIP import is pages only and capped:** up to 2000 files of 32 MB each; media inside the
   ZIP is skipped (single media files go to the asset library). CSV, PDF and Word cards are
   disabled ("Not available yet", no server route), as is every third-party importer tile —
   there is no Notion importer.
7. **Uninstall leaves traces.** No uninstall script ships. On Windows the installer adds the
   app folder to the user PATH and that entry stays behind after removal.
8. **"Newest release" reads only the 10 latest releases** (`install.sh` parses the releases
   feed); pin `ASAP_VERSION` (or `$env:ASAP_VERSION`) to reach an older one. Both installers
   verify SHA-256 only, never attestation.

## Editions

| | Hosted web | ASAP Local (macOS arm64, Windows x64, Linux x64) | Self-hosted stack |
| --- | --- | --- | --- |
| Install | none — it is a URL | `install.sh` / `install.ps1` (see [references/install-local.md](references/install-local.md)) | `make all SKIP_SYNC=1` with Docker Compose (see [references/self-host.md](references/self-host.md)) |
| Server-only settings (notifications, contacts, moderation, mail & calendar, people, AI agents, AI skills, AI memory, developer, machines, public pages, permissions, billing, plans, workspace apps) | shown | hidden; Connections stays and lists the desktop apps | shown; opt-in modules (AI, Mail, Calendar, Whiteboard) need flags/profiles |
| AI provider | Settings › AI connections (bring your own key) | provider presets; saving shows a desktop confirmation dialog | Settings › AI connections or `--profile ai` env config |
| Data | the hosted workspace | workspace folder (`.omd` files) and app data on this computer | local Docker volumes (Postgres, Redis, object store) |

## Install and update

One command per OS; env vars, release assets, data folders and troubleshooting in
[references/install-local.md](references/install-local.md):

```bash
curl -fsSL https://raw.githubusercontent.com/Univers42/asap/main/install.sh | sh
```

```powershell
irm https://raw.githubusercontent.com/Univers42/asap/main/install.ps1 | iex
```

Do not run these on your own: they download and run a script from the `main` branch, and the
Linux `.deb` path calls `sudo`. Show the command to the user and run it only when they ask.

macOS (Apple silicon) and Linux (`.deb` by default; `ASAP_FORMAT=appimage` runs without sudo),
Windows 10/11 x64. Update from the **Update** button in the app's top bar, or re-run the
installer with `ASAP_VERSION=x.y.z`.

## Self-host

`make all SKIP_SYNC=1` in the monorepo checkout, then open `https://localhost:4322`
(9 to 17 minutes on a cold machine). Requirements, ports, checks, service names and env var
names in [references/self-host.md](references/self-host.md).

## Settings, shortcuts, flags, AI

`mod+,` (Cmd+, on macOS) opens Settings; search by anchor (`#theme-json`,
`#keyboard-shortcuts`, `#personal-access-tokens`, `#import-content`, …). Sections, rebindable
shortcuts, the `osio.*` flag table and the AI provider presets are in
[references/settings.md](references/settings.md).

## Themes and appearance

Themes are ThemeDoc JSON documents — 13 palettes, 8 accents, 27 shipped themes — with a JSON
editor, a WCAG AA contrast warning, and an appearance backup export/import in
[references/themes.md](references/themes.md).

## Import and export

Pages import from `.md`, `.markdown`, `.html`, `.json`, `.txt` and `.zip`; export to markdown,
HTML, PDF or JSON — one file, or `<title>.zip` when there are several. For Obsidian vaults or
folders of `.md` files (ZIP import vs converting to `.omd`), formats, caps and templates, see
[references/import-export.md](references/import-export.md).

## References

| Read | When |
| --- | --- |
| [references/install-local.md](references/install-local.md) | installing, updating or removing ASAP Local, or finding its data folders |
| [references/self-host.md](references/self-host.md) | running osionos on your own machine: make targets, ports, env vars |
| [references/settings.md](references/settings.md) | settings sections and anchors, shortcuts, feature flags, AI provider |
| [references/themes.md](references/themes.md) | ThemeDoc JSON, palettes, contrast, appearance backup import/export |
| [references/import-export.md](references/import-export.md) | importing pages, ZIPs, Obsidian vaults / `.md` folders and media; export formats; templates |
