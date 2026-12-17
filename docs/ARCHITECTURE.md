# Architecture of asap_harness

asap_harness teaches any AI agent to use ASAP: what the app is, how to configure it, how to use
its components, and how to write `.omd` page files that open correctly and read well. ASAP is the
product; its code base is called osionos. Nothing here is tied to one AI vendor.

This page records the design and the reason for each choice. The sources are listed in
[SOURCES.md](SOURCES.md); which agent loads what is in [COMPATIBILITY.md](COMPATIBILITY.md).

## What it is not

- Not documentation of the osionos code base for its developers. It documents behaviour a user of
  the app, or an agent acting for one, depends on.
- Not a copy of osionos code. The osionos repository has no licence, so the harness describes the
  format and ships clean-room tools; it never vendors osionos source.
- Not a sandbox. The skills tell an agent what is safe (archive, not delete; `baseVersion` on
  replace); the app's own permissions are the boundary.

## How an agent loads it

An agent pays for context on every turn, so the harness is built in four layers, each loaded only
when the one before it points there.

| Layer | What | When it loads | Budget |
| --- | --- | --- | --- |
| 1. Index | `AGENTS.md`, or the snippet the `asap` skill installs into a user's own `AGENTS.md` | every turn | under 8 KB |
| 2. Catalogue | the `name` and `description` of each skill | every turn, by the agent's skill loader | 6 skills, each description under 1 024 chars |
| 3. Skill body | one `SKILL.md` | when a task matches its description | under 500 lines, about 5 000 tokens |
| 4. References, scripts, assets | `references/*.md`, `scripts/*.mjs`, `assets/` | when the body points at them for the step at hand | no limit, one level deep |

Layer 1 exists because skills alone are not reliable: in Vercel's eval a skill was never invoked
in 56% of cases, while a compressed index in `AGENTS.md` scored 100%. ASAP is unknown to every
model, so the index carries the facts an agent must not guess (the file format's two fatal rules,
which skill to open for which job, how to check a file) and the skills carry the procedures.

## Layout

```
AGENTS.md                      layer 1: the index, also what this repo's contributors read
CLAUDE.md                      one line, @AGENTS.md (Claude Code reads AGENTS.md only without a CLAUDE.md)
.gemini/settings.json          Gemini CLI: read AGENTS.md as the context file
skills/                        the canonical skills, one folder each
  asap/                        router: what ASAP is, which skill does what, workspace practice
  asap-omd-authoring/          write .omd page files: syntax, design, archetypes, lint
  asap-components/             the block and embed catalogue, when to use each, in-app use
  asap-databases/              databases, views, properties, formulas, dashboards
  asap-automation/             drive the app: page files, MCP, HTTP API, safety rules
  asap-configure/              install and update, self-hosting, settings, themes, shortcuts
.agents/skills -> ../skills    every agent except Claude Code reads this path
.claude/skills -> ../skills    Claude Code reads only this path (measured, 2.1.351)
.grok/skills -> ../skills      Grok Build reads this path
.claude-plugin/                Claude Code plugin and marketplace manifests
gemini-extension.json          Gemini CLI extension manifest; loads ASAP.md, never the contributor AGENTS.md
ASAP.md                        layer 1 alone, generated from skills/asap/assets/agents-index.md
evals/                         baseline and with-skill runs, trigger queries, graders
tools/                         repo checks: skill spec, links, size budgets, public hygiene
docs/                          this page, sources, compatibility, contributing
```

`skills/` is the one source. The three symlinks and the manifests point at it; nothing is copied.
On Windows without symlink support, install with `npx skills add ... --copy`.

## The skills

| Skill | Job | Opens when the request is about |
| --- | --- | --- |
| `asap` | Orients the agent: editions, concepts, the feature map, which skill to load, workspace practice, installing the index | ASAP or osionos in general, or no other skill fits |
| `asap-omd-authoring` | Writes and checks `.omd` files | a page file, a README or note or wiki page meant for ASAP, an ASAP Local folder |
| `asap-components` | Picks the right block, embed, section or page shell | which block to use, slash menu items, callouts, columns, embeds |
| `asap-databases` | Builds and embeds databases, views, properties, formulas, dashboards | a tracker, a table of records, a board, a chart, a formula |
| `asap-automation` | Changes ASAP from a program | MCP tools, tokens, the HTTP API, writing into a workspace folder |
| `asap-configure` | Installs, updates, hosts and themes ASAP | install, update, self-host, settings, theme JSON, shortcuts, feature flags |

Six skills, not more: every skill costs its name and description in every turn, and Codex drops
skills past about 2% of the context window.

## Rules every skill follows

Each rule names the failure it prevents.

1. **Spec frontmatter only.** `name`, `description`, and where needed `license`, `compatibility`,
   `metadata`, `allowed-tools`. claude.ai and the Skills API reject any other key; Claude Code
   accepts them silently, so `tools/validate-skills.mjs` is the gate, not the agent.
2. **The description is a trigger.** One sentence on what the skill does, then `Use when` with the
   words a user types. It never lists the steps: an agent that reads a step list in the
   description follows it and skips the body.
3. **Facts are measured, not recalled.** Every rule about the app traces to the code or to a run of
   the real codec, pinned to the app commit in [SOURCES.md](SOURCES.md). An unverified behaviour is
   written as unverified.
4. **A check beats a sentence.** What can be checked mechanically ships as a script
   (`omd-lint.mjs`), and the skill says when to run it and how to read its output.
5. **Gotchas first.** The traps measured on the real codec sit near the top of the skill body.
   After context compaction only the first 5 000 tokens of a skill survive in Claude Code.
6. **References one level deep.** `SKILL.md` links to `references/x.md`; reference files do not
   send the agent on to a third file.
7. **Skills stand alone.** A skill never points at another skill's files by path, because an agent
   may install one skill without the others. It names the other skill instead.
8. **The core is vendor-neutral.** Bash, Node and plain files are the tools. MCP, plugins and hooks
   are adapters an agent may use when present; no skill depends on them.
9. **Public by default.** No tokens, hostnames, IP addresses, email addresses, people's names or
   deployment details. `tools/hygiene.sh` scans every file before a commit.
10. **Plain words.** No filler, no sales language. Say what a feature does not do.

## Checking a page file: three tiers

| Tier | Tool | What it proves | Needs |
| --- | --- | --- | --- |
| 1 | `skills/asap-omd-authoring/scripts/omd-lint.mjs` | front matter exactly as the codec reads it; the measured traps, with line numbers and fixes | Node 18+, nothing else |
| 2 | the MIT `Univers42/markdown-engine` at a pinned commit | the exact block tree | a checkout of the engine |
| 3 | the real osionos codec (`evals/codec/`) | the round trip: what the app saves equals what it read | a local osionos checkout |

Tier 1 is what every agent runs. Its body rules are line patterns, not a parse; the lint says so
in its header and the parity test in `evals/` measures how often it agrees with tier 3.

## How the skills were tested

Skills are written the way code is written test-first (Jesse Vincent's method, Anthropic's
evaluation-driven development):

1. **Red.** Four AI CLIs (Codex, Antigravity/Gemini, opencode, Claude Haiku) wrote the same three
   pages with no harness, then with one example file beside them. The real codec and the lint
   scored every file. The failures they made are the gotchas the skill opens with.
2. **Green.** The same runs with the harness installed through each agent's own skill directory.
3. **Refactor.** New failures became new rules or new lint checks, then the runs were repeated.

The tasks, the scores and the commands to reproduce them are in [evals/](../evals/README.md).

## Keeping it true

ASAP changes weekly. When osionos changes the codec or the markdown engine:

1. Re-run the probes in `evals/codec/` against the new app commit.
2. Re-run `evals/codec/parity.sh` so tier 1 still agrees with tier 3.
3. Update the pinned commit in [SOURCES.md](SOURCES.md) and the skill text that changed.

Every component encodes an assumption about what models get wrong today. Re-test them when models
change, and delete what is no longer needed.
