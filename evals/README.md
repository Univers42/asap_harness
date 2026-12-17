# Evals

The skills were written test-first: the failures AI agents make without them came first, and
each rule in `asap-omd-authoring` answers one of those failures. This folder holds the tasks, the
runners and the results, so every number below can be reproduced.

## What is measured

| Eval | Question | Runner |
| --- | --- | --- |
| Page files (`omd/`) | Does an agent write `.omd` pages that ASAP reads correctly, with and without the harness? | `omd/run.sh`, scored by `omd/score.sh` |
| Lint parity (`codec/`) | When the lint says a page is clean, does the real codec agree? | `codec/parity.sh` |
| Triggers (`triggers/`) | Does the agent load the right skill from its description alone? | `triggers/run.sh` |

### Page-file runs

Five tasks (`omd/tasks/`): a project README, meeting notes with prices, a math article, an
onboarding guide, and a GitHub README to convert. Tasks 4 and 5 were written after the skill and
never used while writing it; they check that the skill generalises.

Each run gives an AI CLI the same prompt, which never names a skill, in an empty folder:

| Condition | Folder holds |
| --- | --- |
| A | nothing |
| B | one example `.omd` page |
| G1 | the skills, in the agent's own skill folders (`.agents/skills`, `.claude/skills`) |
| G2 | G1 plus the index that `skills/asap/scripts/install-index.mjs` writes into `AGENTS.md` |

A page is scored twice:

- **codec**: the real osionos codec reads the page, saves it, reads it again. `PASS` means the
  front matter parsed, the blocks survived the round trip, no raw syntax was left over, and the
  page renders the same after the app saves it. This is the verdict that counts.
- **lint**: the number of findings from `omd-lint.mjs`, design rules included (alt text, heading
  order, code languages).

## Results

Runs of 2026-12-17. "claude" is Claude Code on Haiku; the other CLIs ran their free default
models. Codec = pages the real codec rates `PASS`; lint = pages with zero findings.

| Condition | Runs | CLIs | Codec PASS | Lint clean |
| --- | ---: | --- | ---: | ---: |
| A, no harness (before the skills) | 12 | codex, agy, opencode, claude | 2 | 0 |
| B, one example page | 12 | codex, agy, opencode, claude | 3 | 2 |
| A, no harness (held-out tasks, copilot) | 9 | agy, copilot, claude | 0 | 0 |
| G1, skills only | 9 | agy, copilot, claude | 9 | 9 |
| G2, skills + index | 20 | agy, opencode, copilot, claude | 20 | 20 |

On the two held-out tasks alone: G1 + G2 11/11 `PASS`, A 0/6.

The failures without the harness were the ones the skill now names first: front matter that
is not JSON or missing (title and icon lost), tight lists, prices read as math, `<details>` HTML
shown as code, and quote attributions merged into the quote.

**Lint parity**, 33 pages from these runs:

| | codec PASS | codec WARN or FAIL |
| --- | ---: | ---: |
| lint clean | 16 | 0 |
| lint finding | 1 | 16 |

A clean lint never hid a codec failure on these pages; one finding flagged a page the codec
accepted. The lint gained four rules after these runs (callout blank line, paragraph escape,
`+++` front matter, property and recurrence values), each checked against the real codec on a
probe page; the runs above were scored with the earlier rule set.

## Reproduce

```bash
# one run: CLI = codex | agy | gemini | opencode | copilot | claude
bash evals/omd/run.sh claude G2 t1-readme /tmp/asap-evals

# score a folder of runs (lint always; the real codec when OSIONOS_APP is set)
OSIONOS_APP=/path/to/osionos bash evals/omd/score.sh /tmp/asap-evals

# lint versus codec on any pages
OSIONOS_APP=/path/to/osionos bash evals/codec/parity.sh /tmp/asap-evals/*/*/page.omd

# skill triggering (Claude Code)
bash evals/triggers/run.sh 3
```

`OSIONOS_APP` points at a checkout of the osionos app (Node 22.6 or later). The osionos
repository has no licence, so the harness never copies its codec; `codec/run.sh` imports it from
your checkout, read-only.

## Limits

- Each CLI runs its vendor's default model on the day of the run; a model change moves the numbers.
- Five tasks and one run per cell: a cell is an example, not a rate. The totals are the signal.
- The codec verdict proves the page survives ASAP's own read and save. It does not prove the page
  looks good; the lint's design rules and the skill's checklist cover that, and neither replaces
  opening the page in ASAP.
