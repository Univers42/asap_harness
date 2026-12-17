# asap_harness

Agent Skills that teach any AI agent to use ASAP. The skills live in `skills/`; everything else
here packages, checks or explains them. Design: `docs/ARCHITECTURE.md`.

## Working in this repository

- `skills/<name>/` is the only copy of a skill. `.agents/skills`, `.claude/skills` and
  `.grok/skills` are symlinks to it; the plugin manifests point at it. Never copy a skill.
- Frontmatter holds only `name`, `description`, `license`, `compatibility`, `metadata`,
  `allowed-tools`. A description says what the skill does and `Use when …`; never its steps.
- A fact about the app comes from the osionos code or from a run of its codec, with a `path:line`
  in the reference file's `## Sources`. If it was not checked, the text says "unverified".
- A skill never links into another skill's folder; it names the other skill.
- Before a commit, all of these exit 0:

  ```bash
  node tools/validate-skills.mjs
  bash tools/hygiene.sh
  node skills/asap-omd-authoring/scripts/omd-lint.mjs --self-test
  node skills/asap-omd-authoring/scripts/omd-lint.mjs skills/asap-omd-authoring/assets/examples/*.omd
  node skills/asap/scripts/install-index.mjs --check --file AGENTS.md
  node skills/asap/scripts/install-index.mjs --check --file ASAP.md
  node skills/asap/scripts/install-index.mjs --self-test
  ```

- The repository is public: no tokens, hostnames, IP addresses, email addresses, people's names or
  local paths. `tools/hygiene.sh` enforces the pattern-shaped ones.
- Changing a skill's behaviour means re-running its eval (`evals/README.md`) and recording the
  result.

The block below is the index that `skills/asap/scripts/install-index.mjs` installs into a user's
own `AGENTS.md`. Edit `skills/asap/assets/agents-index.md`, then re-run the script here.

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
