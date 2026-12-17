# ASAP `.omd` syntax reference

Every `.omd` body uses the osionos Markdown dialect. Separate every pair of top-level sibling
blocks—list items and to-dos included—with exactly one blank line. Inside a callout, write the lines
back to back: a `>`-only line is removed on save. One paragraph is one line; lines inside a
paragraph are joined with a space on save. The app writes no trailing newline (harmless).

## Block types (canonical forms)

| Block type | Canonical text | Minimal example |
| --- | --- | --- |
| `paragraph` | Plain line of text | `One idea per paragraph.` |
| `heading_1`–`heading_6` | `# ` to `###### ` (`##`+ in body) | `## Section` |
| `bulleted_list` | `- item` (`*`, `+` become `-`) | `- First item` |
| `numbered_list` | `1. item` (always `1.`; app numbers) | `1. First step` |
| `to_do` | `- [ ] task` / `- [x] task` | `- [ ] Send notes` |
| `toggle` | `> [>] Summary`, TAB-indented children | `> [>] Details` + `\tBody.` |
| toggle heading | `##> Summary` (`#`–`######`, no space) | `##> FAQ` + `\tAnswer.` |
| `quote` | `> text` (one paragraph only) | `> Keep it brief. — *Guide*` |
| `callout` | `> [!kind] Title` + `> ` body lines | `> [!info] Note` + `> Body.` |
| `divider` | `---` (never the first body block) | `---` |
| `code` | ```` ```lang ```` … ```` ``` ```` | ```` ```python ```` |
| mermaid diagram | ```` ```mermaid ```` fence | ```` ```mermaid ```` |
| `equation` | `$$` / formula / `$$` on 3 lines | `$$` / `E = mc^2` / `$$` |
| `table_block` | GFM pipe table (`:---`, `:---:`, `---:`) | `\| A \| B \|` |
| `image` | `![alt](https://… "cap")` alone on line | `![Chart](https://example.com/a.png)` |
| `column_list` / `column` | `:::columns` / `:::column` … `:::` | `:::columns` … `:::` |

Notes on blocks:

- **Paragraph escapes:** lines starting with `- `, `# `, `1. `, `> `, `: `, `<tag`, or `![` are
  escaped (`\- `, `\# `, `1\. `, `\> `, `\: `) if meant as plain text.
- **Numbered lists:** always write `1.` for every item. Writing `2.`, `3.`, or `1)` causes a
  rewrite on save and renders differently in attached folders.
- **Quotes:** hold one paragraph only. Nested lists or multiple lines flatten into one paragraph.
- **Callouts:** `kind` is lowercased (`note`, `info`, `tip`, `success`, `warning`, `danger`,
  `important`, plus aliases `warn`, `caution`, `attention`, `error`, `err`, `bug`, `failure`, `idea`,
  `hint`, `check`, `done`, `ok`, `question`, `example`, `quote`) or an emoji (`[!💡]`). Title-less
  callouts use `> [!warning] ` with a trailing space. Callouts never fold.
- **Code:** no language becomes `plaintext`. A body line of bare ```` ``` ```` breaks the fence.
- **Not block types:** synced blocks, table of contents, breadcrumbs, user/date mentions,
  footnotes (definitions dropped, `[^n]` stays as `<sup>[n]</sup>`), and definition lists
  (become paragraphs with `\: `).

## Inline marks

Parsed at view time inside any text block and inside table cells. Bracket tags (`[b]`, `[i]`,
`[u]`, `[s]`, `[mark]`) and HTML tags (`<b>`, `<em>`, `<u>`, `<del>`, `<mark>`, `<sub>`, `<sup>`)
normalise to the Markdown forms below.

| Syntax | Renders as | Notes |
| --- | --- | --- |
| `**bold**` | bold | |
| `*italic*` or `_italic_` | italic | `snake_case_name` stays literal |
| `***both***` | bold italic | |
| `__underline__` | **underline (not bold)** | |
| `~~strike~~` | strikethrough | |
| `==highlight==` | highlight | |
| `~sub~` / `^sup^` | subscript / superscript | Single `~` is literal |
| `\|\|spoiler\|\|` | spoiler | |
| `` `code` `` | inline code | `[code]x[/code]` allows marks inside |
| `<kbd>Ctrl</kbd>` | keyboard key | |
| `[color=red]x[/color]`, `[bg=blue]x[/bg]` | fixed hex colour | Fails contrast in light or dark; avoid |
| `[text](https://example.com)` | link | Bare `https://…` and `<url>` normalise to `[t](u)` |
| `[text](https://example.com "osio:mention")` | link chip with favicon | |
| `[[page:<id>]]` | page mention | Unknown id renders the raw id |
| `![alt](https://example.com/a.png)` | inline image | Flows inside text; `https:` or `data:` only |
| `[![alt](img)](https://example.com)` | linked image (badge) | |
| `$x^2$` | inline math (KaTeX) | Any two `$` on one line trigger math |
| `:rocket:` | emoji | 118 shortcodes (engine 2919679); unknown stays literal, so prefer the emoji itself (🚀) |
| `{{TODAY}}`, `{{ expr \| filter:"x" }}` | variable chip | Built-ins: `NOW`, `TODAY`, `TIME`, `PAGE`, `page.<key>` |

## Nesting rules

- **Toggle children:** indent with **one TAB** per level. Separate children with a lone `\t` line.
  Nested toggles use two TABs. Toggles can hold any block, including `:::columns`.
- **List children:** leave one blank line after the parent item, then indent **two spaces** per
  level. A TAB-indented non-list line directly under a list item merges into the item's text.
- **Code inside a list:** place code blocks at top level after the list or inside a toggle; a
  code block indented inside a list gains two spaces on every save.
- **Callout children:** prefix every line with `> ` (lists, code, tables, and quotes allowed).
- **Columns:** do **not** indent children inside `:::column`.
- **Depth cap:** 32 nesting levels in the engine (64 on the server).

## App fences and media

App blocks use fenced JSON objects (`osi*`). Invalid JSON leaves a visible code block.

| Fence / tag | JSON payload or attributes | Notes |
| --- | --- | --- |
| ```` ```osidb ```` | `{"databaseId": "<id>", "viewId"?: "<id>", "recordLimit"?: 8}` | Needs existing id or `sys:*` |
| ```` ```osidb-page ```` | `{"databaseId": "<id>", "viewId"?: "<id>"}` | Full-height database |
| ```` ```osibutton ```` | `{"buttonLabel": "Go", "buttonHref": "page://<id>", "buttonVariant": "primary"}` | Variant: `primary` \| `secondary` |
| ```` ```osiembed ```` | `{"content": "https://example.com/...", "embedHeight"?: 400}` | `http(s)` URLs only |
| ```` ```osibookmark ```` | `{"content": "https://example.com/..."}` | Link card |
| ```` ```osiwhiteboard ```` | `{"boardSlug": "<slug>", "whiteboardHeight": 400, "content": "Title"}` | Needs existing board |
| ```` ```osigraph ```` / ```` ```osihome ```` | `{}` | App surfaces |
| ```` ```osilayout ```` | `{"layoutMode": ..., "layoutConfig": ..., "layoutCells": [...]}` | Prefer `:::columns` |
| ```` ```osidraw ```` | `h=<px>` + scene JSON | Legacy, retired |
| `<video>` / `<audio>` | `<video src="https://..." data-caption="Cap"></video>` | Exact form only; no `controls` |
| `<object>` (file) | `<object data="https://..." title="doc.pdf"></object>` | `title` sets `fileName` |

## Column container attributes

Open with `:::columns {key=value ...}` and `:::column [ratio] {span=2}`. Limits: 256 chars, 16
pairs, bare token values. Unknown keys are dropped.

- `layout`: `row` | `stack` | `grid`
- `cols`: `1`–`6`
- `minCol`: `10` | `12` | `16` | `20` (rem)
- `stackAt`: `tablet` | `mobile` | `never`
- `wrap`: `wrap` | `nowrap` (`wrap=true` is dropped)
- `span`: column span integer

Input sugar `::: grid {cols=2}`, `::: row`, `::: stack`, and `::: section` normalises to
`:::columns {layout=...}`. Unknown `::: kind` wrappers are dropped while keeping their children.

## Example: nesting, callouts, and columns

````markdown
---
icon: "🧩"
title: "Block patterns"
---

Use toggles for optional depth and columns for parallel items.

> [!info] Callout with a list
> - First point
> - Second point

> [>] Optional details
	First child paragraph.
	
	- Nested bullet inside toggle

:::columns {layout=grid cols=2}
:::column
### Left card

Short summary here.
:::

:::column
### Right card

1. First step

1. Second step
:::
:::
````

## Sources

- `src/features/page-file/model/pageFileCodec.ts:104-145`
- `src/services/page-actions/pageMarkdownSerialize.ts:55-181`
- `src/services/page-actions/pageMarkdownEscape.ts:49-171`
- `src/services/page-actions/pageMarkdownJoin.ts:44-76`
- `src/entities/block/model/calloutTypes.ts:36-72`
- `src/entities/block/model/blockStyleAttributes.ts:18-75`
- `packages/markdown-engine/markdown/shortcuts.ts:209-457,620-680`
- `packages/markdown-engine/markdown/parserInlineMatchers.ts:726-848`
- `packages/markdown-engine/markdown/containerAttributes.ts:12-16`
