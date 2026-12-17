---
name: asap-omd-authoring
description: "Writes and checks ASAP page files (.omd), the format ASAP (osionos) uses for a page on disk, so a page opens with its title, icon and blocks intact and reads well in every theme. Use when asked to write, draft, convert, fix or review an ASAP or osionos page or .omd file (a note, README, wiki or knowledge-base article, meeting notes, a team home page), or to turn Markdown into a page in an ASAP Local workspace folder. Not for sending pages through MCP or the HTTP API (use asap-automation) or for building databases or dashboards (use asap-databases)."
license: MIT
metadata:
  verified-against: "osionos develop 78365f49f, markdown-engine 2919679, ASAP Local 0.6.106 (2026-12-17)"
---

# Writing ASAP page files (.omd)

An `.omd` file is one ASAP page: a front-matter block of `key: <JSON>` lines, then a body in the
osionos Markdown dialect. ASAP Local treats a folder of them as a workspace, and the web app imports
and exports them. Every rule below was measured by running the app's own codec on real files.
This skill does not create databases (an `.omd` can only embed an existing one) and does not cover
sending pages over MCP or HTTP.

## Two rules that lose a whole page

1. **Front-matter values are JSON.** Write `title: "Roadmap"`, never `title: Roadmap`. One line that
   is not `key: <JSON>` makes the app ignore the whole front matter (title and icon gone), and its
   next save erases it from the file.
2. **Never open the body with `---`.** A body whose first block is a divider, with another divider
   later, loses everything between the two.

## Gotchas

Plain Markdown habits that ASAP reads differently. The lint (below) catches each one.

| You write | ASAP does | Write instead |
| --- | --- | --- |
| `$1,200 and $850` on one line | any two `$` on a line become a formula | `USD 1,200`, or one price per line (`\$` does not help) |
| list items on adjacent lines | rewrites them with blank lines; an attached folder opens the page read-only | one blank line between list items |
| `2.`, `3.` in a numbered list | rewritten; the app numbers items itself | `1.` for every item |
| a quote with a second line (attribution) | lines merge into one on the next save | one line: `> Text. — *Source*` |
| `<details>`, `<div>`, `<img>`, `<table>` | a visible block of HTML code | a toggle, `![alt](url)`, a pipe table |
| `# Title` at the top of the body | a second h1 under the page title | title in front matter; sections start at `##` |
| `> [!faq]`, `> [!todo]`, `> [!NOTE]+` | unknown kinds render as a gray Note; callouts never fold | `note info tip success warning danger important`; a toggle to fold |
| a code block inside a list item | gains 2 spaces of indentation on every save | the code block after the list, at top level |
| a TAB-indented line under a list item | merged into the item's text | the item on one line |
| `$$x^2$$` on one line | can swallow the rest of the page on older builds | `$$`, formula, `$$` on three lines |
| two or more blank lines | each extra one becomes an empty paragraph | exactly one blank line between blocks |
| `![a](u){width=50%}`, `<br>`, trailing `\` | text shown literally / break turned into a space | a separate block; image size via the overlay |
| `[^1]:` footnotes, `<!-- comments -->` | dropped | a final "Notes" list |
| an `osidb` block without `databaseId` | shows demo data | an existing id, or `sys:my-tasks`, `sys:my-pages` |
| `[color=red]text[/color]` | a fixed hex that fails contrast in light or dark | a callout kind, or words |
| a paragraph that starts with `:rocket:`, `<kbd>`, or `![img](url)` followed by text | escaped with `\` on save; an attached folder opens the page read-only | start the line with a word: `Launch day :rocket:`, `Press <kbd>Ctrl</kbd>` |
| a code block without a language | saved as `plaintext`; an attached folder opens the page read-only | name the language |
| a `>` line with nothing on it inside a callout | removed on save; an attached folder opens the page read-only | write the callout's lines back to back |

## Procedure

1. **Pick the shape.** Match the request to an archetype in
   [references/archetypes.md](references/archetypes.md) (README, meeting notes, wiki article,
   brief, dashboard, tracker, journal, onboarding) and start from its skeleton.
2. **Write the front matter.** At least a `title` and an emoji `icon`. For a NEW page leave out `id`
   and `blocks:`; the app writes both. When you edit, fix or convert an existing page, keep its `id`
   line and every key the app wrote: without the `id` the page gets a new one and every
   `[[page:<id>]]` link to it breaks. Add `properties` only for facts the reader should see in the page header or
   reuse as `{{page.<key>}}` (date, status, owner). To filter pages by a field, they must be rows of a
   database (use the `asap-databases` skill).
   ```
   ---
   icon: "🗓️"
   title: "Product sync, 14 December 2026"
   ---
   ```
3. **Write the body in canonical form.** One blank line between every two top-level blocks, list
   items and to-dos included. Inside a callout, write the body lines back to back with no `>`-only
   line between them (`> - one` then `> - two`). One paragraph per line. Sections at `##` and `###`.
4. **Make it good to read.** Apply the checklist below; the reasons are in
   [references/design.md](references/design.md).
5. **Check it.** Run `node scripts/omd-lint.mjs page.omd` (path relative to this skill's folder;
   Node 18 or later, no install). Fix every finding and run it again until it prints `clean`.
   The lint knows the measured traps only; it cannot see a page that is valid but ugly, so re-read
   the page against the checklist.
6. **Save it in the right place.** `Name.omd` for a page, a folder `Name/` beside it for its child
   pages. Details, ids and links between pages:
   [references/files-and-folders.md](references/files-and-folders.md).

## Checklist for a page worth reading

- The first paragraph says what the page is and who it is for.
- Headings form an outline: `##` then `###`, no skipped level, each named for its content.
  The outline rail shows only h1 to h3.
- Each signal gets one callout of the right kind; rarely two on one screen.
- Parallel items of equal weight sit in a `:::columns {layout=grid cols=3}` grid; steps in a
  numbered list; optional detail and long FAQs in toggles.
- Numbers that change (counts, totals, status) come from a database view or `{{TODAY}}`-style
  variables, never typed by hand.
- Meaning never rests on colour alone: callout kinds carry an icon and a tint that hold in all
  13 palettes, light and dark.
- Every image has alt text that says what it shows; link text names the destination.
- Every code block names its language.
- The page ends with a next step: who to ask, where to go, or the next meeting.

## Syntax quick reference

| Block | Write |
| --- | --- |
| heading | `## Section`, `### Sub-section` |
| bulleted / numbered / to-do | `- item`, `1. step`, `- [ ] task`, `- [x] done` |
| nested list item | blank line, then the child indented 2 spaces |
| callout | `> [!warning] Title` then `> body` lines (lists allowed inside) |
| toggle | `> [>] Summary`, children indented with one TAB each |
| toggle heading | `##> Summary`, children indented with one TAB each |
| quote | `> One line of text. — *Source*` |
| columns | `:::columns {layout=grid cols=3}`, then `:::column` … `:::` per column, then `:::` |
| table | GFM pipe table; `:---`, `:---:`, `---:` set alignment |
| code | a fence with a language: ```` ```python ```` |
| math | `$$` / formula / `$$` on three lines; inline `$x^2$` |
| image | `![What it shows](https://…/a.png "Caption")` alone on its line |
| divider | `---` between sections only, never first |
| database view | ```` ```osidb ```` with `{"databaseId": "sys:my-tasks", "recordLimit": 8}` |
| page link | `[[page:<id>]]` |
| inline | `**bold**`, `*italic*`, `__underline__`, `~~strike~~`, `==highlight==`, `` `code` ``, `<kbd>Ctrl</kbd>` |

Every block type, the overlay, and the inline marks in full: [references/syntax.md](references/syntax.md).

## A complete small page

````markdown
---
icon: "🧭"
title: "Atlas CLI"
---

Atlas publishes a folder of Markdown notes as a static website. This page is for people who install and run it.

> [!info] Requirements
> Node 20 or later and Git 2.40 or later.

## Quick start

1. Install Atlas from npm.

1. Build the site and preview it.

```bash
npm install --global atlas-cli
atlas build --serve
```

> [>] Can I host it on GitHub Pages?
	Yes. Set `output` to `docs` and choose **docs** as the Pages source.
````

Four full pages that pass the real codec and the lint are in `assets/examples/`: a project
README, meeting notes, a knowledge-base article with math and code, and a team home with live
database views. Read the one closest to the request before writing.

## References

| File | Read it when |
| --- | --- |
| [references/syntax.md](references/syntax.md) | you need a block or mark not in the quick reference, or nesting rules |
| [references/front-matter.md](references/front-matter.md) | you set a cover, properties, a template, recurrence, or the `blocks:` overlay |
| [references/traps.md](references/traps.md) | the lint reports something you do not understand, or you convert Markdown from elsewhere |
| [references/design.md](references/design.md) | the page must look finished: principles, colour, accessibility |
| [references/archetypes.md](references/archetypes.md) | you start a page: one skeleton per kind of page |
| [references/files-and-folders.md](references/files-and-folders.md) | you save pages into a workspace, link pages, or name files |
