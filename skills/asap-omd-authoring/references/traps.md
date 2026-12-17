# ASAP `.omd` traps and conversions

Every trap below was measured on the real osionos codec. Run `node scripts/omd-lint.mjs <file>`
(relative to this skill folder) before saving to catch them automatically.

## 1. Lost or misread on first read

| What happens | Why | Fix | Lint code |
| --- | --- | --- | --- |
| Whole front matter ignored; title and icon lost | One line is not `key: <JSON>` or lacks closing `---` | Quote strings (`title: "A"`), single-line JSON | `front-matter` |
| Invalid key value dropped silently | Value fails type/enum/range check | Match JSON type and allowed enum | `meta-dropped` |
| Unknown front-matter key dropped on save | Not a recognised `.omd` key | Remove it or move to `properties` | `meta-unknown` |
| Whole `blocks:` overlay ignored | An entry lacks string `t` or `id` | Fix every entry or omit `blocks:` | `overlay-rejected` |
| Body up to second divider deleted | Body opens with `---` and has another `---` later | Start body with text or `##`; dividers between sections | `body-starts-with-rule` |
| `$5 and $6` turns into math (`\$` fails) | Any two `$` on a line pair as inline math | Write `USD 5` or put one price per line | `dollar-pair` |
| Footnote definition `[^1]: ...` dropped | No footnote block type; the `[^1]` marker shows as a superscript [1] with no note | Use a toggle or a final Notes list | `footnote-definition` |
| `<!-- comment -->` dropped | HTML comments are consumed silently | Delete or make visible text | `html-comment` |
| HTML block (`<details>`, `<div>`, `<img>`) | Renders as a visible ```` ```html ```` code block | Use toggle, `![alt](url)`, pipe table | `raw-html` |
| Inline HTML (`<span>`, `<a>`) shown literally | Unsupported inline tags are not parsed | Use Markdown (`[t](u)`, `**b**`, `==h==`) | `inline-html` |
| `![a](u){width=50%}` shows `{width=50%}` | Markdown has no image size syntax | Size via `blocks:` overlay `mediaWidth` | `attribute-braces` |
| `> [!faq]` / `> [!todo]` turns gray | Unknown callout kind falls back to Note | Use `note`, `info`, `tip`, `success`, `warning`, `danger`, `important` | `callout-kind` |
| `> [!TIP]+` puts `+` in title | Callouts never fold | Use a toggle (`> [>] Summary`) | `callout-fold` |
| `> ## Heading` is a quote with `## ` text | Quote does not parse block headings | Use `##> Summary` for toggle heading | `quoted-heading` |
| `::: note` wrapper dropped | Unknown container kind is stripped | Use `> [!note]` or `:::columns` | `unknown-container` |
| TAB line under list item merges into text | TAB without list marker continues the item | Keep on one line or blank line + 2 spaces | `tab-continuation` |
| `{#custom-id}` on heading stripped | Heading IDs are not supported | Remove `{#...}` | `heading-id` |
| Extra blank lines become empty paragraphs | `keepEmptyParagraphs` turns each extra blank into a block | Keep exactly one blank line | `extra-blank-lines` |
| Unclosed code fence swallows rest of page | Missing closing ```` ``` ```` | Close every fence | `unclosed-fence` |
| Bad `osi*` JSON shows as code block | `JSON.parse` fails on fence body | Write valid JSON object | `app-fence-json` |
| `osidb` without `databaseId` shows demo data | Falls back to `db-tasks` | Provide real id or `sys:my-tasks` | `database-id` |
| `[color=red]x[/color]` fails contrast | Resolves to fixed hex in light/dark | Use callout kinds or words | `inline-color` |

## 2. Changed on the app's next save

| What drifts | On next save | Fix | Lint code |
| --- | --- | --- | --- |
| Tight list (`- a` then `- b`) | Blank line added between items (read-only in attached folder) | One blank line between items | `tight-list` |
| Numbered list `2.`, `3.`, or `1)` | Rewritten to `1.` (read-only in attached folder) | Write `1.` for every item | `numbered-not-one` |
| Multi-line quote or attribution line | Lines merge into one paragraph | One line: `> Quote. — *Source*` | `quote-multiline` |
| Hard break (`\`, `<br>`, 2 trailing spaces) | Becomes a single space | Split into two blocks | `hard-break` |
| Code block nested in a list item | Gains 2 spaces of indent on every save | Put code at top level or in a toggle | `fence-in-list` |
| Bare ```` ``` ```` inside a code block | Splits into code + paragraph + code | Avoid bare ```` ``` ```` inside code | — |
| Newline inside a table cell | Splits the table row | Keep each row on one line | — |
| Double quote `"` in image caption | Rewritten to single quote `'` | Use `'` in captions | — |

Other lint rules catching style or structural issues: `meta-no-title`, `body-h1`, `heading-skip`,
`code-no-lang`, `image-no-alt`, `image-source`, `vague-link`.

## 3. Differs between app versions

- **One-line `$$x^2$$`:** on engine `4b9d703` (app `13b998619`), `$$x^2$$` on one line swallows
  following blocks; on `develop` (engine `2919679`), it parses as an equation. Always write `$$`,
  the formula, and `$$` on three lines (`one-line-math`).
- **Attached folders (LF43 on `develop`):** any page whose re-save changes how the body renders
  (such as tight lists, `2.` numbering, a code block with no language, a `>`-only line inside a
  callout, or a paragraph that starts with `:shortcode:`, `<kbd>` or an image followed by text)
  opens read-only in an attached folder. The lint flags each of these.

## Converting Markdown from GitHub, Obsidian, or Notion

| Source construct | Convert to |
| --- | --- |
| `<details><summary>Q</summary>A</details>` | `> [>] Q` followed by TAB-indented `A` |
| Obsidian `> [!NOTE]+` or `> [!faq]` | `> [!note] Title` (or `> [>] Title` to fold) |
| Footnotes `[^1]: note` | Inline text, a toggle, or a `## Notes` list |
| Obsidian `[[Page Name]]` wikilinks | `[[page:<uuid>]]` (title wikilinks do not resolve) |
| HTML badges `<img src=...>` or `<div>` | `[![alt](img-url)](href)` or `:::columns` |
| Pandoc/Obsidian `![alt](url){width=50%}` | `![alt](url)` + `mediaWidth` in `blocks:` overlay |
| GFM alerts without body blank lines | `> [!kind] Title` + `> body` |
| YAML front matter (`title: Note`, `date: 2026-12-14`, `tags: [a, b]`) | one `key: <JSON>` per line: `title: "Note"`; tags become `properties: [{"key": "tags", "label": "Tags", "type": "multi_select", "value": ["a", "b"]}]`; drop other keys |
| Hugo TOML front matter between `+++` lines | the `---` JSON block; a `+++` pair left in the body is misread (lint `body-starts-with-rule`) |

## Sources

- `src/features/page-file/model/frontMatter.ts:96-119`
- `src/features/page-file/model/pageFileCodec.ts:135-217`
- `src/features/page-file/model/bodyFidelity.ts:26`
- `src/services/page-actions/pageMarkdownSerialize.ts:82-104`
- `packages/markdown-engine/markdown/parser.ts:91-106,236`
- `packages/markdown-engine/markdown/shortcuts.ts:341-372`
- `packages/markdown-engine/markdown/parserInlineMatchers.ts:848`
- `apps/osionos-electron/native/externalPages.mjs:40-48`
