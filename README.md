# asap_harness

`asap_harness` teaches any AI agent to use ASAP (the product; its code base is called osionos):
writing page files, choosing blocks, building databases, driving the app from code, and
configuring it. It is plain Markdown and Node scripts with no dependencies, so it works the same in
Claude Code, Codex, Gemini CLI / Antigravity, Copilot, Cursor, opencode and any agent that reads
[Agent Skills](https://agentskills.io) or `AGENTS.md`.

It has three layers, each loaded only when needed:

1. **An index** (about 30 lines) that you install into your project's `AGENTS.md`. Agents read it
   every turn, so they know which skill to open even when they would not have picked it themselves.
2. **Six skills** under `skills/`. An agent sees only their names and descriptions until a task
   needs one.
3. **References, examples and scripts** inside each skill, read on demand.

## Skills

| Skill | Job |
| --- | --- |
| `asap` | Orients the agent: editions, concepts, where a feature or shortcut lives, workspace practice, the index installer |
| `asap-omd-authoring` | Writes and checks `.omd` page files, with a zero-dependency lint |
| `asap-components` | Picks the right block, embed, section or page shell, and styles it |
| `asap-databases` | Builds and embeds databases, views, properties, formulas and dashboards |
| `asap-automation` | Changes ASAP from a program: workspace files, MCP (stdio and remote), the HTTP API |
| `asap-configure` | Installs, updates, self-hosts and themes ASAP; settings, flags, import and export |

## Install

Each command below installed the six skills from this GitHub repository on 2026-12-17.

| Agent | Command |
| --- | --- |
| Any (50+ agents) | `npx skills add Univers42/asap_harness` |
| Claude Code | `claude plugin marketplace add Univers42/asap_harness` then `claude plugin install asap@asap-harness` |
| Codex | `codex plugin marketplace add Univers42/asap_harness` then `codex plugin add asap@asap-harness` |
| Copilot CLI | `copilot plugin marketplace add Univers42/asap_harness` then `copilot plugin install asap@asap-harness` |
| Gemini CLI | `gemini extensions install https://github.com/Univers42/asap_harness` |

Agents that read neither skills nor plugins (chat apps, Aider, Devin) are covered in
[docs/COMPATIBILITY.md](docs/COMPATIBILITY.md), with `node tools/bundle.mjs` to make one file to upload.

Then install the index into the project where you work with ASAP:

```bash
node <skills-folder>/asap/scripts/install-index.mjs --file AGENTS.md
```

It writes a marked block and replaces it on the next run. Claude Code reads `AGENTS.md` only through
an `@AGENTS.md` line in `CLAUDE.md`; Gemini CLI reads `GEMINI.md` unless `context.fileName` lists
`AGENTS.md`. Without the index, the skills still work but load less often.

## Try it

1. "Write an ASAP page `Project Atlas.omd` in my workspace folder: a project brief with a callout,
   a two-column summary and a task checklist. Lint it."
2. "Plan an ASAP database for release milestones with status, owner and due date, and a board
   view grouped by status."
3. "Connect this agent to my hosted ASAP through the stdio MCP server and append today's notes to
   the page Weekly sync."

## Check a page file

```bash
node skills/asap-omd-authoring/scripts/omd-lint.mjs page.omd     # Node 18+, offline
```

The lint catches the constructs ASAP misreads, drops or rewrites (each rule has a self-test case). It is a
pattern check, not the app's parser: [evals/README.md](evals/README.md) shows how often it agrees with
the real codec.

## Evidence

On five page-writing tasks across five AI CLIs, pages written without the harness passed the real
osionos codec 2 times in 12. With the skills, 29 of 29 passed, including the 11 runs of the two tasks
written after the skill. Run again through Microsoft's [Waza](https://github.com/microsoft/waza) on
the Copilot SDK, the skills took page files from 0/5 to 5/5 and answers to ASAP questions from 4/10 to
10/10, and Copilot loaded the right skill for 22 of 22 requests. Charts, Waza output and in-app
screenshots: [docs/RESULTS.md](docs/RESULTS.md). Method, every run and the limits:
[evals/README.md](evals/README.md).

![Pass rates with and without the skills](docs/images/scores.png)

## What it does not do

- It does not ship ASAP's code. osionos has no licence, so the codec check in `evals/` runs against
  your own osionos checkout.
- Behaviour the skills could not confirm in code is marked "unverified" where it appears.
- The skills target osionos `develop` 78365f49f and ASAP Local 0.6.106. A newer app may differ.

## Contributing

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) is the design; [AGENTS.md](AGENTS.md) holds the rules and
the gate commands.

## License

MIT. See [LICENSE](LICENSE).
