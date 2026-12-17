---
name: asap-components
description: "Picks the right block, embed, section, template or page shell in ASAP (osionos) and explains how to insert and style it in the app. Use when choosing between block types, using slash menu items, callouts, toggles, columns, dividers, embeds, images or video, image size, sections, page shells, templates, or text and background colour in ASAP or osionos. Not for full .omd file syntax (use asap-omd-authoring), database schemas and formulas (use asap-databases), or API/MCP automation (use asap-automation)."
license: MIT
metadata:
  verified-against: "osionos develop 78365f49f, ASAP Local 0.6.106 (2026-12-17)"
---

Use this skill to choose, insert, and style ASAP blocks, embeds, media, sections, and page shells
in the editor. For full `.omd` file syntax and round-trip rules, use the `asap-omd-authoring`
skill; for database views and formulas, use `asap-databases`; for APIs and MCP, use
`asap-automation`.

## Gotchas

- **Unknown callout kinds silently become Note.** Only 7 presets exist (`note`, `info`, `tip`,
  `success`, `warning`, `danger`, `important`) plus specific word aliases. Kinds such as `faq`,
  `todo`, or `!` fall back to gray Note, and callouts are never collapsible.
- **Inline colour fails theme contrast.** `[color=…]` and `[bg=…]` resolve to fixed hex values
  that fail WCAG AA (4.5:1) in light or dark mode. Use callout kinds, block tints from the
  block menu > Color, or the block `style` scale instead (when `osio.layout.modes` is enabled).
- **Sections, page shells, the template catalogue and block `style` need `osio.layout.modes`.**
  It is off by default, and a production build reads it only at build time
  (`VITE_OSIO_LAYOUT_MODES=1`). With it off, the `/` menu has no Sections, Page shells or My
  sections groups, the template catalogue is empty, and a stored `style` or
  `:::columns {layout=grid}` renders as plain columns (it is kept in the file). Check that the
  running build offers these before you promise them; see the `asap-configure` skill.
- **The outline rail reads only levels 1 to 3.** Only `heading_1`, `heading_2`, `heading_3`, and
  `toggle` blocks with `headingLevel` 1–3 appear in the page outline; `heading_4`–`heading_6` are
  ignored by the outline rail.
- **Over MCP, only 26 of the 35 block types exist.** The stdio server turns `button`, `embed`,
  `bookmark`, `graph_view`, `draw`, `whiteboard`, `diagram`, `home_views` and `placeholder` into
  plain paragraphs without an error. The hosted MCP's `add_blocks` takes text blocks only. Details
  are in the `asap-automation` skill.
- **Several Notion-like items are not in the slash menu.** `Link to page`, `Table of contents`,
  `Breadcrumb`, `Spacer` and a bare `Columns` entry are in the UI collection's catalogue but
  filtered out by `SUPPORTED_SLASH_TYPES`. Use `[[` to link a page and `2 columns` for columns;
  the outline rail replaces a table of contents.
- **`diagram` blocks do not survive an `.omd` file.** A mermaid diagram is written as a
  ```` ```mermaid ```` fence and comes back as a `code` block. Any other kind is written as an
  `<!-- osionos:diagram … -->` comment plus `*[diagram]*`, and comes back as that italic
  placeholder paragraph: the spec is gone. Author diagrams as a `code` block with language
  `mermaid`.
- **Database blocks without an id fall back to demo data.** An `.omd` file can only reference an
  existing `databaseId` (or built-in `sys:*` sources); omitting it renders demo tasks.

## Decision table: what to use

| You need | Use | Not | Why |
| --- | --- | --- | --- |
| Navigable section heading | `heading_2`–`heading_3` (`heading_1` rarely) | `heading_4`–`heading_6` | Outline rail ignores levels 4–6 |
| Visual break | Headings; `divider` only to close a header | `divider` between every section | Headings already separate sections |
| Highlighted warning or tip | `callout` (`[!warning]`, `[!tip]`) | `quote` or inline `[color]` | Callouts carry semantic tints and icons |
| Collapsible detail or FAQ | `toggle` or toggle heading (`##>`) | `callout` | Callouts never fold |
| Side-by-side or card grid | `column_list` + `column` (`:::columns`) | `layout` canvas | `layout` serializes as opaque block JSON |
| Small static comparison | `table_block` (GFM pipe table) | `database_inline` | Overhead of a database is unnecessary |
| Live, filterable, growing records | `database_inline` or `database_full_page` | `table_block` | Static tables cannot filter, sort, or compute |
| Image, clip, audio, or download | `image`, `video`, `audio`, `file` | `embed` | Direct media renders natively with captions |
| Interactive third-party page | `embed` (17 provider hints + generic) | `bookmark` | `bookmark` renders a static link card only |
| Reference link card | `bookmark` | Bare URL in a paragraph | Bookmarks show title and favicon cleanly (from a server lookup; unverified in ASAP Local) |
| Code snippet | `code` with a language tag | Unlabelled fence or prose | Enables syntax highlighting |
| Text-authored diagram | `code` with language `mermaid` | `diagram` block or `draw` (retired) | `mermaid` fences round-trip in `.omd` |
| Mathematical formula | `equation` (`$$`) or inline `$x$` | Plain text or code block | Renders with KaTeX |
| Cross-page reference | In the editor type `[[` and pick the page; in `.omd` write `[[page:<id>]]` | Guessed title text, or `/page` (it creates a new page) | Real ids survive page renames |
| Call-to-action or checklist | `button` for CTAs; `to_do` for tasks | Styled link or bullet list | `to_do` feeds task views; `button` runs steps |

## Inserting blocks in the app

Type `/` in an empty paragraph (or after a space) to open the slash menu, then filter by label or
alias. Press `Escape` to close and keep typed text.

- Paste a link to get a **Paste as** menu: URL, Mention, Bookmark or Embed.
- `/callout` inserts a Tip callout (💡). Change the kind from its icon, or type `> [!warning] ` at
  the start of an empty block instead.
- Right-click a block, or click its drag handle, for the block menu: Turn into, Color, and the rest.

### Slash menu groups

With nothing typed after `/`, recent picks appear first under Suggested.

| Group | What it inserts |
| --- | --- |
| Basic blocks | `Page` (creates a new page in your first private workspace and links it here; for a child page use **Add child page** in the sidebar), Text, Heading 1–6, Bulleted/Numbered/To-do/Toggle list, Callout, Quote, Table, Divider, Button, Emoji, Text color, Background |
| Media | Image, Video, Audio, File (opens library picker), Code, Link / URL |
| AI | 12 AI actions, plus Generate image when AI images are enabled (the group shows only when an AI service URL is configured) |
| Embeds | Embed, Web bookmark, App widget, plus 17 provider entries (YouTube, Figma, PDF, etc.) |
| Turn into | Converts the current block (Text, Headings 1–6, Bulleted/Numbered/To-do/Toggle list, Callout, Quote, Block equation, 2 columns; not Code) |
| Database | Database - Inline, Database - Full page, plus Board, Calendar, and Gallery full-page presets |
| My data | Built-in `sys:*` sources, Recently visited (gallery), and Templates (gallery) |
| Layout | Layout inline, Layout full page, Profile header (`/header`), 2 columns |
| Advanced | Equation inline, Block equation, Whiteboard (`/whiteboard <name>`), Profile field (README only), Diagram, Placeholder (templates only) |
| My sections / Page shells / Sections | User-saved sections, 4 empty full-page shells, and 20 reusable sections (shown when `osio.layout.modes` is enabled) |

### Typed Markdown shortcuts

In the editor, type at the start of an empty block, then a space: `#`…`######` (headings), `- ` /
`* ` / `+ ` (bullet), `1. ` / `1) ` (numbered), `a. ` (lettered), `[] ` (to-do), `> ` (toggle),
`##> ` (toggle heading), `" ` (quote), `> [!warning] ` (callout of that kind). ```` ```lang ````
then space or Enter makes a code block; `---` and `$$` convert as typed; `:` opens the emoji
picker; `[[` opens the page picker. These are keystrokes, not file syntax: in an `.omd` file
`> text` is a quote and a toggle is `> [>] text`.

## References

| File | Read when you need |
| --- | --- |
| [references/blocks.md](references/blocks.md) | All 35 block types, when to use each, slash entry, and `.omd` support |
| [references/embeds-and-media.md](references/embeds-and-media.md) | The 17 embed providers, media rules, sizing, and ASAP Local image policy |
| [references/sections-and-shells.md](references/sections-and-shells.md) | The 20 sections, 4 page shells, 37 catalogue shells, 16 dashboards, and starter kits |
| [references/styling.md](references/styling.md) | Callout kinds, block tints, style scales, inline colour traps, icons, covers, and themes |
