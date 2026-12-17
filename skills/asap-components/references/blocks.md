# ASAP Block Catalogue (35 Types)

The editor supports 35 block types (`BlockType`). The stdio MCP server (`osionos-mcp-server.mjs`)
accepts 26 of them and turns `button`, `embed`, `bookmark`, `graph_view`, `draw`, `whiteboard`,
`diagram`, `home_views`, and `placeholder` into plain paragraphs without an error. The hosted
MCP's `add_blocks` takes text blocks only.

For full `.omd` syntax and overlay rules, use the `asap-omd-authoring` skill.

## Text and list blocks

| Block type | What it is | Use when | Do not use when | In-app insert | `.omd` text form |
| --- | --- | --- | --- | --- | --- |
| `paragraph` | Plain text with inline marks | Prose; one idea per block | Three+ parallel items (use list) or blank spacing | `/text` or type | Yes (plain line) |
| `heading_1` | Top-level heading | Rarely: the page title is already the h1 | Page sections (start at `heading_2`) | `/h1` or `# ` | Yes (`# …`) |
| `heading_2` | Major section heading | Main sections in the outline rail | Skipping from title to `h3` | `/h2` or `## ` | Yes (`## …`) |
| `heading_3` | Subsection heading | Subsections in the outline rail | Deep nesting past 3 levels | `/h3` or `### ` | Yes (`### …`) |
| `heading_4` | Minor heading | Small inline subheads | Anything needing the outline rail (ignored) | `/h4` or `#### ` | Yes (`#### …`) |
| `heading_5` | Compact heading | Dense reference labels | Outline navigation (ignored) | `/h5` | Yes (`##### …`) |
| `heading_6` | Micro heading | Fine-print sublabels | Outline navigation (ignored) | `/h6` | Yes (`###### …`) |
| `bulleted_list` | Unordered list item | Parallel items without order | Ordered steps | `/bullet` or `- ` | Yes (`- …`) |
| `numbered_list` | Ordered list item | Steps, agendas, rankings | Unordered items; custom start numbers (reset to 1) | `/numbered` or `1. ` | Yes (`1. …`; `listStyle` overlay for letters) |
| `to_do` | Checkbox item (`dueAt` optional) | Action items, checklists | Prose | `/todo` or `[] ` | Yes (`- [ ] …`; `dueAt` overlay-only) |
| `toggle` | Collapsible block (or heading toggle) | Optional depth, FAQs, lecture notes | Hiding required first-screen content | `/toggle` or `> ` | Yes (`> [>] …` or `##> …` + tab-indented children) |
| `quote` | Single-paragraph quotation | Real quotes or testimonials | Highlighted notes (use `callout`) or multi-line Markdown | `/quote` or `"` | Yes (`> …`; merges lines on save) |
| `callout` | Flat tinted box with icon | One signal per screen (tip, warning, info) | Decoration or collapsible content | `/callout` | Yes (`> [!kind] Title`) |
| `divider` | Horizontal rule | Closing a header or end band | Separating every section; never start a body with `---` | `/divider` or `---` | Yes (`---`) |
| `code` | Fenced code block | Commands, config, API calls, `mermaid` diagrams | Prose | `/code` or ```` ``` ```` | Yes (```` ```lang ````; `fileName`/theme/view overlay-only) |
| `equation` | KaTeX display math | Formulas that matter | Computed data values | `/equation` | Yes (`$$` on 3 lines) |

## Media, links, and embeds

| Block type | What it is | Use when | Do not use when | In-app insert | `.omd` text form |
| --- | --- | --- | --- | --- | --- |
| `image` | Image with alt, caption, width/shape | Informative pictures with `mediaAlt` | Uncaptioned decoration; private uploads meant for export | `/image` (library picker) | Yes (`![alt](url "cap")`; width/shape overlay-only) |
| `video` | Video player block | Direct video clip assets | Third-party video pages (use `embed`) | `/video` (library picker) | Yes (`<video src="…" data-caption="…"></video>`) |
| `audio` | Audio player block | Direct audio recordings | Streaming links (use `embed`) | `/audio` (library picker) | Yes (`<audio src="…" data-caption="…"></audio>`) |
| `file` | Downloadable file attachment | Attached documents or assets | Web links (use `bookmark`) | `/file` (library picker) | Yes (`<object data="…" title="name"></object>`) |
| `embed` | Sandboxed iframe for an `http(s)` URL | Interactive third-party content (17 provider hints) | Private viewer pages or non-HTTP URLs | `/embed` or provider name | Yes (```` ```osiembed ```` + JSON) |
| `bookmark` | Link card with title and favicon | Reference links readers may open | Inline interactive content | `/bookmark` | Yes (```` ```osibookmark ```` + JSON) |

## Layout, data, and special blocks

| Block type | What it is | Use when | Do not use when | In-app insert | `.omd` text form |
| --- | --- | --- | --- | --- | --- |
| `column_list` | Container of side-by-side columns | 2–4 parallel groups or card grids | Long prose in narrow columns | `/2 columns` | Yes (`:::columns` … `:::`) |
| `column` | Single column inside `column_list` | Holding blocks inside a column or grid | Standalone outside `column_list` | Created with `column_list` (no slash entry) | Yes (`:::column <ratio>` … `:::`) |
| `layout` | 12-column free-cell grid canvas | Dashboards or app shells with sticky sidebars | Ordinary narrative documents | `/layout inline`, `/layout full page`, `/header` | Yes (```` ```osilayout ```` + opaque block JSON) |
| `table_block` | Static table with alignments | Small static comparisons (under ~8 rows) | Growing or filterable data | `/table` | Yes (GFM pipe table; `tableConfig` overlay-only) |
| `database_inline` | Embedded database view (8 rows default) | Live tracker or view inside a prose page | Unverified `databaseId` (falls back to demo tasks) | `/database inline` or `My data` | Yes (```` ```osidb ```` + JSON) |
| `database_full_page` | Full-height database block | A page that is a database | Pages with surrounding prose | `/database full page`, `/board`, `/calendar`, `/gallery` | Yes (```` ```osidb-page ```` + JSON) |
| `button` | Clickable CTA button (`buttonProgram`) | One clear action on home or landing pages | More than one primary CTA per view | `/button` | Yes (```` ```osibutton ```` + JSON; `buttonProgram` overlay-only) |
| `diagram` | Stored spec rendered at open time | Visual specs (mermaid, schema, graph, hierarchy, pipeline) | Reliable `.omd` round-trips for non-mermaid kinds | `/diagram` | Lossy: mermaid kind comes back as a `code` block; other kinds come back as a `*[diagram]*` paragraph |
| `whiteboard` | Embedded drawing board | Free-form sketching (requires `osionos.whiteboard`) | Text-first pages or workspaces without whiteboard | `/whiteboard <name>` | Yes (```` ```osiwhiteboard ```` + JSON; needs existing board) |
| `graph_view` | Second-brain link graph | App surfaces only | Authored pages | No slash entry | Yes (```` ```osigraph ```` + `{}`) |
| `home_views` | Showcase of known database views | App surfaces only | Authored pages | No slash entry | Yes (```` ```osihome ```` + `{}`) |
| `draw` | Legacy retired drawing block | Never for new pages | Always (use `whiteboard`) | No slash entry | Yes (```` ```osidraw ````; legacy read-only) |
| `placeholder` | Fillable blank in a template | Template pages only (`isTemplate`) | Normal pages | `/placeholder` (templates only) | Lossy: written as a plain paragraph and read back as a `paragraph` |

## Sources

- `src/entities/block/model/types.ts:24-59`
- `scripts/osionos-mcp-server.mjs:28-55`
- `src/features/slash-commands/model/slashMenuCatalog.tsx:38-97,126-195,201-467`
- `src/shared/ui/assets/collectionSlashItems.ts:24-47`
- `src/features/page-file/model/pageFileCodec.ts:35-97`
- `src/services/page-actions/pageMarkdownSerialize.ts:72-161`
- `src/features/diagram/model/diagramMarkdown.ts:36,55-60`
- `src/widgets/page-toc/outline.ts:30-38`
