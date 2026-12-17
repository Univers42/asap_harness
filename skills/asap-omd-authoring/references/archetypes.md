# ASAP page archetypes

Pick the closest archetype below and start from its skeleton. An `.omd` file cannot create a
database: embed `sys:my-tasks` or `sys:my-pages` (served in both editions), or an existing database
id from ASAP (the `asap-databases` skill says how to find one). `sys:my-activity` works in the hosted
app only.

## 1. Dashboard or home

Team home or overview: scope with `{{TODAY}}`, `osidb` view, 2-column grid, `warning` callout.

````markdown
---
cover: "linear-gradient(135deg, #1e3a5f 0%, #3b6e8f 100%)"
icon: "🏠"
title: "Team home"
---

Weekly hub for Project Atlas. Today is {{TODAY}}.

## My work

```osidb
{
  "databaseId": "sys:my-tasks",
  "recordLimit": 8
}
```

## Areas

:::columns {layout=grid cols=2}
:::column
### Plan

Roadmap and quarterly goals.
:::

:::column
### Build

Handbook and runbooks.
:::
:::

> [!warning] Open risks
> Check release blockers before Friday freeze.
````

## 2. Project README

Tool or repository landing page: summary, `info` requirements, Quick start, config table, FAQ.

````markdown
---
icon: "🧭"
title: "Atlas CLI"
---

Atlas turns a folder of Markdown notes into a static site for users installing and running it.

> [!info] Requirements
> Node 20 or later and Git 2.40 or later.

## Quick start

1. Install the package globally.

1. Build and preview locally.

```bash
npm install --global atlas-cli
atlas build --serve
```

## Configuration

| Key | Default | Meaning |
| :--- | :--- | :--- |
| `output` | `public` | Output directory |
| `drafts` | `false` | Include `_` files |

> [>] Can I deploy to GitHub Pages?
	Yes. Set `output` to `docs`.
````

## 3. Meeting notes

Recurring syncs. Store Date and Status in `properties` so they show in the page header and as `{{page.date}}`.

````markdown
---
icon: "🗓️"
properties: [{"key":"date","label":"Date","type":"date","value":"2026-12-14"},{"key":"status","label":"Status","type":"select","value":"Final"}]
title: "Product sync, 14 December 2026"
---

Weekly sync for Project Atlas. Goal: confirm the pilot date.

## Agenda

1. Pilot scope (Ada).

## Decisions

> [!success] Agreed
> - Pilot starts 5 January with 10% of new workspaces.

## Action items

- [ ] Ada: share updated invite copy by 16 December.

- [x] Dana: gather top three support questions.

##> Raw notes
	Ada: drop-off is highest on the invite step.

Next sync: 21 December 2026.
````

## 4. Project brief or spec

Proposals and RFCs: summary + `info` status, Problem, Options table, `success` Decision, Design
(`mermaid`), Risks (`warning`), Open questions.

````markdown
---
icon: "📐"
properties: [{"key":"owner","label":"Owner","type":"text","value":"Ada"},{"key":"status","label":"Status","type":"select","value":"Draft"}]
title: "Brief: Offline export"
---

Proposal to export pages offline without network access.

> [!info] Status
> Owner: Ada. Target: Q1 2027.

## Problem

Users on flights cannot export workspaces to `.omd`.

## Options

| Option | Gain | Cost | Verdict |
| :--- | :--- | :--- | :--- |
| Local worker | Fast, offline | Extra bundle | Selected |
| Server zip | Small client | Needs network | Rejected |

> [!success] Decision
> Use the local worker for single-workspace exports.

## Design

```mermaid
flowchart LR
  Store --> Serializer --> ZipFile
```

> [!warning] Risk
> Large media folders may hit browser memory limits.

## Open questions

- [ ] Confirm the 50 MiB warning threshold.
````

## 5. Wiki or knowledge-base article

How-tos and concepts: summary, `info` prerequisites, numbered steps, worked example, toggles.

````markdown
---
icon: "📘"
properties: [{"key":"verified","label":"Verified","type":"date","value":"2026-12-14"}]
title: "Configure local backups"
---

How to back up an ASAP Local workspace folder safely.

> [!info] Before you start
> Close ASAP Local or wait for idle before copying files.

## Steps

1. Locate your workspace folder under Documents.

1. Run a read-only archive command.

```bash
tar --create --gzip --file atlas-backup.tar.gz ~/Documents/ASAP/Atlas
```

## Troubleshooting

> [>] Archive fails with permission denied
	Check that no other sync tool holds a lock on `.omd` files.
````

## 6. Tracker backed by a database

Task or issue trackers. An `.omd` file only shows a database; it cannot make one. Put the id of a
tracker that exists in ASAP in place of `sys:my-tasks`, which is a read-only list of the reader's
own tasks. To create the tracker itself, use the `asap-databases` skill.

````markdown
---
icon: "📋"
title: "Release tracker"
---

Your open tasks for the Atlas release.

> [!info] Workflow
> Move a task to Doing when work starts, and to Done after review.

## Tasks

```osidb
{
  "databaseId": "sys:my-tasks",
  "recordLimit": 12
}
```
````

## 7. Weekly journal

Recurring template (`template: true`, `recurrence: {"every": "week"}`).

````markdown
---
icon: "📓"
recurrence: {"every":"week"}
template: true
title: "Weekly journal"
---

Reflection for the week of {{TODAY}}.

## Wins

- Shipped the new onboarding checklist.

> [!tip] Prompt
> What is the one bottleneck to remove next week?
````

## 8. Onboarding guide

New teammates: `info` start here, first-day checklist, people grid, tools table, FAQ.

````markdown
---
icon: "👋"
title: "New hire onboarding"
---

Welcome to Project Atlas. Follow this checklist during your first week.

> [!info] Start here
> Complete the first-day checklist before joining team standup.

## First day

- [ ] Set up your local development environment.

## People to know

:::columns {layout=grid cols=2}
:::column
### Ada

Engineering lead. Ask about architecture.
:::

:::column
### Chen

Product manager. Ask about priorities.
:::
:::

## Tools

| Tool | Purpose | Access |
| :--- | :--- | :--- |
| ASAP | Docs and tasks | Workspace invite |
| Git | Source control | Repo member |

> [>] Where do I ask questions?
	Post in the team channel or ask your buddy.
````

## Sources

- `src/data/templates/catalogue/index.ts:1-116`
- `src/data/templates/catalogue/shells/shellIndex.ts:12-51`
- `src/data/templates/catalogue/shells/workspaceShells.ts:1-78`
- `src/data/templates/classNotes.ts:1-57`
- `src/widgets/database-view/model/sysDataSources.ts:60-148`

Skeletons are authored for this skill; each passed the real osionos codec and `node scripts/omd-lint.mjs` (2026-12-17).
