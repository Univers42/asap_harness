# Sources

## Pinned code

Every ASAP behaviour in this harness is verified against these pinned versions.

| Component | Version / Commit | Date |
| --- | --- | --- |
| `osionos` (`develop`) | `78365f49f` | 2026-12-17 |
| `Univers42/markdown-engine` | `2919679` | 2026-12-17 |
| ASAP Local | `0.6.106` | 2026-12-17 |
| `Univers42/asap` (`develop`, desktop edition under `apps/osionos-electron`) | `91b8b84da` | 2026-12-17 |

## Open standards and tooling

| Source | Date | What we took from it |
| --- | --- | --- |
| https://agentskills.io/specification | fetched 2026-12-17 | Core `SKILL.md` frontmatter fields, 1,024-char description cap, 500-line / 5,000-token body budget |
| https://agentskills.io/skill-creation/best-practices | fetched 2026-12-17 | One-level-deep references, gotchas in `SKILL.md`, explicit load triggers |
| https://agentskills.io/skill-creation/optimizing-descriptions | fetched 2026-12-17 | 20-query trigger evals (60/40 split, 3 runs each) |
| https://agentskills.io/skill-creation/evaluating-skills | fetched 2026-12-17 | `evals.json` (`assertions`) schema and workspace layout |
| https://agentskills.io/skill-creation/using-scripts | fetched 2026-12-17 | Non-interactive scripts, `--help`, structured stdout, bounded output |
| https://agentskills.io/client-implementation/adding-skills-support | fetched 2026-12-17 | `.agents/skills/` cross-client convention and catalog budget |
| https://github.com/agentskills/agentskills | 2026-11-04 | `skills-ref` reference validator behaviour |
| https://agents.md/ | fetched 2026-12-17 | `AGENTS.md` standard, directory precedence, Aider and Gemini CLI workarounds |
| https://github.com/vercel-labs/skills | fetched 2026-12-17 | `npx skills add` discovery rules (`skills/*/SKILL.md`) and symlink default |
| https://agent-plugins.org | fetched 2026-12-17 | Agent Plugins standard overview (full schema not yet verified) |

## Anthropic sources

| Source | Date | What we took from it |
| --- | --- | --- |
| https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview | fetched 2026-12-17 | Strict 6-key frontmatter enforcement for claude.ai and Skills API |
| https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices | fetched 2026-12-17 | Third-person descriptions, degrees of freedom, TOC on references > 100 lines |
| https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise | fetched 2026-12-17 | Risk tiers, multi-tier testing, no hardcoded credentials or remote code fetch |
| https://code.claude.com/docs/en/skills | fetched 2026-12-17 | `.claude/skills/` discovery, 1,536-char listing cap, 5,000-token compaction survival |
| https://code.claude.com/docs/en/memory | fetched 2026-12-17 | `CLAUDE.md` `@AGENTS.md` import rule and < 200-line target |
| https://code.claude.com/docs/en/plugins-reference | fetched 2026-12-17 | `.claude-plugin/plugin.json` schema and reserved plugin names |
| https://code.claude.com/docs/en/plugins/marketplace-reference.md | fetched 2026-12-17 | `.claude-plugin/marketplace.json` schema and version-conflict rule |
| https://code.claude.com/docs/en/best-practices | fetched 2026-12-17 | Deterministic rules belong in scripts or hooks, not prose emphasis |
| https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills | 2026-03-03 | Capability uplift vs encoded preference; `grading.json` viewer schema |
| https://github.com/anthropics/skills | fetched 2026-12-17 | `skill-creator` eval schemas (`expectations`, `timing.json`, `benchmark.json`) |
| https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills | 2025-10-16 | Progressive disclosure as core design principle |
| https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents | 2025-09-29 | Smallest set of high-signal tokens; canonical examples over edge-case lists |
| https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents | 2026-01-09 | Clean per-trial environments, `pass@k` vs `pass^k`, transcript review |
| https://www.anthropic.com/engineering/april-23-postmortem | 2026-04-23 | Re-run evals on every change to always-on instructions or descriptions |
| https://resources.anthropic.com/hubfs/The-Complete-Guide-to-Building-Skill-for-Claude.pdf | 2026-01-29 (date second-hand) | No `README.md` inside skill folders; case-sensitive `SKILL.md` |

## Cross-vendor sources

| Source | Date | What we took from it |
| --- | --- | --- |
| https://learn.chatgpt.com/docs/agent-configuration/agents-md | fetched 2026-12-17 | Codex `AGENTS.md` walk order and 32 KiB `project_doc_max_bytes` cap |
| https://learn.chatgpt.com/docs/build-skills | fetched 2026-12-17 | Codex `.agents/skills` scan, 2% skill-list cap, omitted descriptions since 0.176.0 |
| https://developers.openai.com/plugins/build/plugins | fetched 2026-12-17 | Codex reading `.claude-plugin/marketplace.json` and Agent Plugins overview |
| https://openai.com/index/harness-engineering/ | 2026-02-11 | ~100-line `AGENTS.md` as map into `docs/`, mechanical linters with remediation text |
| https://geminicli.com/docs/cli/gemini-md/ | fetched 2026-12-17 | Gemini CLI `context.fileName` setting in `.gemini/settings.json` |
| https://geminicli.com/docs/cli/skills/ | fetched 2026-12-17 | Gemini CLI `.agents/skills` and `.gemini/skills` precedence |
| https://geminicli.com/docs/extensions/reference/ | fetched 2026-12-17 | `gemini-extension.json` schema (`contextFileName`, `name`, `version`) |
| https://antigravity.google/docs/customization-discovery/ | fetched 2026-12-17 | Antigravity `.agents/` layout, `AGENTS.md` + `GEMINI.md` cumulative load |
| https://antigravity.google/docs/plugins/ | fetched 2026-12-17 | Antigravity `plugin.json` and `agy plugin install` |
| https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions | fetched 2026-12-17 | Copilot `AGENTS.md` and `.github/instructions/` support |
| https://docs.github.com/en/copilot/concepts/agents/about-agent-skills | fetched 2026-12-17 | Copilot `.github/skills`, `.claude/skills`, `.agents/skills` discovery |
| https://blog.github.com/changelog/2026-04-16-manage-agent-skills-with-github-cli/ | 2026-04-16 (second-hand summary) | `gh skill install` detecting `skills/*/SKILL.md` |
| https://docs.grok.com/build/agents-window/rules | fetched 2026-12-17 | Cursor -> Grok Build redirect, `AGENTS.md`, `.grok/rules/`, 500-line rule limit |
| https://docs.grok.com/build/agents-window/skills | fetched 2026-12-17 | `.grok/skills/`, `.agents/skills/`, `.cursor/skills/`, `.claude/skills/` |
| https://opencode.ai/docs/skills/ | fetched 2026-12-17 | opencode `.agents/skills`, `.claude/skills`, `.opencode/skills` |
| https://opencode.ai/docs/rules/ | fetched 2026-12-17 | opencode `AGENTS.md` precedence and `opencode.json` `instructions` |
| https://docs.devin.ai/desktop/ | fetched 2026-12-17 | Windsurf -> Devin Desktop redirect, `.agents/skills/`, `AGENTS.md` |
| https://kiro.dev/docs/skills/ | fetched 2026-12-17 | Kiro `.kiro/skills/` and `.agents/skills/` (CLI >= 3.7.1) |

## Practitioner rules (15 adopted design rules)

| Source | Date | What we took from it |
| --- | --- | --- |
| https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals | 2026-01-27 | Compressed routing index in `AGENTS.md` (56% uninvoked skills vs 100% with index) |
| https://www.humanlayer.dev/blog/writing-a-good-claude-md | 2025-11-25 | Keep always-on instructions small; use deterministic linters over prose |
| https://www.aihero.dev/a-complete-guide-to-agents-md | 2026-01-18 | Small `AGENTS.md` with pointers to `docs/` and verification commands |
| https://www.aihero.dev/how-to-kill-the-bloat-in-claude-codes-system-prompt | 2026-07-07 | Budget and measure always-on token cost |
| https://github.com/mattpocock/skills | fetched 2026-12-17 | Router skill pattern and `GLOSSARY` terminology discipline |
| https://github.com/obra/superpowers (`writing-skills`) | v7.0.2 | Test-first red/green/refactor skill authoring and script verification |
| https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/ | ~2026-03-17 (repost 2026-06-03) | Gotchas sections seeded from real failures; `config.json` setup pattern |
| https://blog.github.com/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/ | 2025-11-25 | Positive phrasing by default; short explicit never-list for irreversible actions |
| https://addyosmani.com/blog/good-spec/ | 2026-01-13 | Three-tier boundaries (always / ask first / never) and concrete examples |
| https://mariozechner.at/posts/2025-11-30-pi-coding-agent/ | 2025-11-30 | Keep harness token overhead minimal and vendor-neutral |
| https://ghuntley.com/ralph/ | 2025-07-14 | Checkable completion criteria at the end of authoring workflows |
| https://dev.to/danielsogl/skills-without-evals-are-just-markdown-and-hope-3a71 | 2026-05-01 (year inferred) | Ship evals alongside every skill and prune instructions that fail to beat baseline |
| https://dev.to/edysilva/stop-putting-best-practices-in-skills-3pof | ~2026-04-10 (second-hand) | Omit generic best practices; encode only model-missing project facts |
| https://howborisusesclaudecode.com/ | 2026 (second-hand compilation) | Grow gotchas from observed agent mistakes |
| https://www.pixelsham.com/2026/01/27/andrej-karpathy-a-few-random-notes-from-claude-coding-quite-a-bit-last-few-weeks/ | 2026-01-27 (repost) | Give agents verifiable targets (linters, tests) and report command output |
