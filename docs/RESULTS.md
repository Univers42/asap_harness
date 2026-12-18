# Results: does the harness make agents better at ASAP?

The same agents were run on the same tasks twice, once with the asap_harness skills installed and
once without them. Every run was graded by a program, not by eye. Measured 2026-12-17. The method,
every run and the commands to reproduce them are in [evals/README.md](../evals/README.md).

![Pass rates with and without the skills](images/scores.png)

| Measurement | Without skills | With skills | Grader |
|---|---:|---:|---|
| Pages that survive the real osionos codec round trip (5 AI CLIs) | 2/12 | 29/29 | `evals/codec` |
| Held-out codec tasks, written after the skill was frozen | n/a | 11/11 | `evals/codec` |
| Waza, `.omd` page authoring (Copilot SDK) | 0/5 | 5/5 | file + lint + codec |
| Waza, facts about using ASAP | 4/10 | 10/10 | regex on the answer |
| Waza, the right skill loads for a request | n/a | 22/22 (score 0.98) | `skill_invocation` |
| Claude Code (Haiku), the right skill loads | n/a | 64/66 | `evals/triggers/run.sh` |

## In the app

The meeting-notes task, opened in ASAP Local 0.6.110. Without the skills the agent wrote plain
Markdown with no front matter. ASAP has no title to show, so the page opens as "Untitled", read-only,
with no content:

![Page written without the skills: Untitled, read-only, locked](images/app-without-skills.png)

With the skills the agent wrote JSON front matter with an icon and typed properties. ASAP shows the
title, the icon, a real date field, the attendees and the status:

![Page written with the skills: title, icon, date, attendees and status](images/app-with-skills.png)

The two files side by side:

![The two page sources](images/source.png)

## Waza output

[Microsoft Waza](https://github.com/microsoft/waza) 0.42.5, `--baseline` mode, which runs each task
with and without the skills:

![Waza skill impact analysis](images/waza.png)

The one knowledge miss (k08) was a real gap: the agent called the action "Archive". The skill now
names the menu label "Move to Trash", and k08 passed 3 of 3 on the rerun.

## What these numbers do not show

- Sample sizes are small: 5 page tasks and 10 knowledge questions per Waza run, one trial each.
- Waza ran on one executor (Copilot SDK, model `auto`). Other models may score differently.
- The trigger evals have no "without skills" column: without the skills there is nothing to load.
- ASAP Local 0.6.110 shows an empty body for every page opened from a file, including a hand-written
  control page, so the in-app screenshots show the header and properties only. The codec round trip
  above checks the body.
