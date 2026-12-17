# ASAP

The asap_harness index, loaded by the Gemini CLI extension. Generated: edit `skills/asap/assets/agents-index.md`, then run `node skills/asap/scripts/install-index.mjs --file ASAP.md`.

<!-- asap-harness:begin -->
## ASAP (osionos)

ASAP is a workspace app made of pages, blocks and databases; its code base is called osionos.
Editions: the hosted web app, and ASAP Local, a desktop app whose workspace is a folder of `.omd`
page files. Skills from Univers42/asap_harness cover it; load the one that fits the job:

| Job | Skill |
| --- | --- |
| What ASAP is, where a feature, menu or default shortcut lives, which skill to use | `asap` |
| Write, convert, fix or review a page file (`.omd`) | `asap-omd-authoring` |
| Choose blocks, callouts, columns, embeds, page shells | `asap-components` |
| Databases, views, properties, formulas, dashboards | `asap-databases` |
| Change ASAP from code: workspace folder, MCP, HTTP API | `asap-automation` |
| Install, update, self-host, settings, themes, rebinding shortcuts, flags | `asap-configure` |

Rules that hold even without opening a skill:

- `.omd` front matter is one `key: <JSON>` per line: `title: "Roadmap"`, not `title: Roadmap`.
  One bad line and the app ignores all of it.
- Never start an `.omd` body with `---`. Put one blank line between every two blocks, list items
  included; write every numbered item as `1.`.
- Two `$` on one line become a formula: write `USD 1,200`.
- No HTML blocks: a toggle (`> [>] Summary`, children indented with one TAB) replaces `<details>`,
  a pipe table replaces `<table>`, `![alt](https://…)` replaces `<img>`.
- An `.omd` cannot create a database: embed an existing one, or `sys:my-tasks` / `sys:my-pages`.
- Check every page you write: `node <asap-omd-authoring folder>/scripts/omd-lint.mjs page.omd`,
  then fix and re-run until it prints `clean`.
- Archive pages, never delete them. Append blocks rather than replace a page's content; a
  replacement needs `baseVersion` (see `asap-automation`), and a 409 means never guess a version.
- A personal access token is shown once and never goes into a file that is committed.
<!-- asap-harness:end -->
