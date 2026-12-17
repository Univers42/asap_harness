# Import, export and templates

Import files into pages or the asset library from **Settings › Workspace › Import**
(`#import-content`), export pages from the page menu or **Settings › Workspace › General ›
Export** (`#export`), and reuse structures with templates.

## Contents

- [Importing files and ZIP archives](#importing-files-and-zip-archives)
- [Obsidian or a folder of .md files](#obsidian-or-a-folder-of-md-files)
- [What import does not support](#what-import-does-not-support)
- [Exporting pages and workspaces](#exporting-pages-and-workspaces)
- [Templates](#templates)

## Importing files and ZIP archives

`ImportPanel.tsx` accepts (`ImportPanel.tsx:34, 98-135, 183-184`):

| Input | Result | Notes |
| --- | --- | --- |
| `.md`, `.markdown`, `.html`, `.json`, `.txt` | One new page per file | Parsed through `importPageFile` (`ImportPanel.tsx:34, 123-128`) |
| `.zip` | Page tree of folders (`surface: "folder"`) and pages | Up to 2,000 files of 32 MB each; relative `.md` links between archive pages rewrite to page mentions; non-page files (including media inside the ZIP) are skipped (`ImportPanel.tsx:98-113, 184`) |
| Single image, audio or video file | Added to the asset library | Routed by `assetKindFromFile` (`ImportPanel.tsx:131-135`) |
| `.omd` file | Refused in the Import panel | `.omd` is not in `PAGE_EXTENSIONS`; drop `.omd` files into an ASAP Local workspace folder instead |

For programmatic page import on the web edition, use `POST /api/pages/from-markdown` (see the
`asap-automation` skill); for `.omd` syntax, see `asap-omd-authoring`.

## Obsidian or a folder of .md files

- **Route A — ZIP import (fastest; works in hosted web and ASAP Local):** Zip the Obsidian
  vault or folder of `.md` files, then open **Settings › Workspace › Import** (`#import-content`)
  and drop or choose the `.zip`. Up to 2,000 files of 32 MB each are imported
  (`ImportPanel.tsx:98-113, 184`). Subfolders become folder pages (`surface: "folder"`), and
  relative inline Markdown links (`[text](note.md)`) between pages in the same archive rewrite to
  `[[page:<id>]]` (`relativeLinks.ts:38-44`). Images and attachments inside the ZIP are skipped
  (`ImportPanel.tsx:101`). Obsidian `[[wikilinks]]`, `![[embeds]]`, reference-style links, and
  links inside code spans stay as literal text (`relativeLinks.ts:7-10`).
- **Route B — Local workspace folder on disk (ASAP Local):** ASAP Local scans only `.omd` files
  (`apps/osionos-electron/native/workspaceFs.mjs:171`). Plain `.md` files placed in a Local
  workspace folder or a folder opened with **Explorer › Open as workspace**
  (`ExplorerView.tsx:271`) are not loaded as pages. To bring `.md` files in on disk without ZIP
  import, convert each file to `.omd` (see the `asap-omd-authoring` skill) and run
  `omd-lint.mjs` before opening the folder.
- **Losslessness and manual fixes:** Neither route is lossless for an Obsidian vault. After
  importing, rewrite `[[wikilinks]]` to `[[page:<id>]]` or standard Markdown links, convert YAML
  or TOML front matter to one `key: <JSON>` per line, and re-upload images or attachments to the
  asset library (or an `assets/` folder for `.omd`).

## What import does not support

- **CSV, PDF and Word:** shown as disabled "Not available yet" cards; no server import route is
  mounted (`ImportPanel.tsx:58-60, 190`).
- **Third-party importer tiles:** Asana, Confluence, Trello, Workflowy, Evernote, Jira,
  Monday.com, Quip and Google Docs all render disabled "Not available yet" buttons
  (`ImportPanel.tsx:61, 191`).
- **Notion-specific importer:** none exists. A Notion "Markdown & CSV" export ZIP imports only
  its Markdown pages through the generic ZIP path; CSV database exports are skipped.

## Exporting pages and workspaces

Page export supports four formats and two styling modes (`exportTypes.ts:15-34`, `runExport.ts:13-16`):

| Option | Values | Notes |
| --- | --- | --- |
| `format` | `markdown`, `html`, `pdf`, `json` | Default `markdown` (`exportTypes.ts:15, 37`) |
| `styling` | `styled`, `raw` | `styled` emits standard Markdown / themed HTML / typographic PDF / clean JSON; `raw` keeps the inline bracket dialect or verbatim block tree (`exportTypes.ts:18-24`) |
| `dbViews` | `current`, `default` | Referenced databases export alongside as CSV |
| `content` | `everything`, `no_files` | Whether to include uploaded media |
| `includeSubpages`, `createFolders` | `boolean` | Single output downloads bare; multiple files download as `<title>.zip` (`runExport.ts:13-14`) |

- **Workspace / account export:** Settings › Workspace › General › Export (`#export`).
- **ASAP Local:** every page is already a `.omd` file on disk inside the workspace folder.

## Templates

- A template is a page with `isTemplate: true` (`template: true` in `.omd` front matter; optional
  `template_default` and `template_surface` of `profile` or `marketplace-app`).
- The built-in catalogue (`src/data/templates/catalogue/index.ts`) ships 16 dashboard/tracker
  templates (Project tracker, Sprint board, CRM pipeline, Content calendar, Habit tracker, Reading
  list, Student semester, Personal finance, OKRs, Support desk, Inventory, Travel planner, Team
  wiki home, Product roadmap, Event planner, Job search) plus 37 page shells.
- Applying a catalogue template clones its example databases into the workspace as fresh copies
  (`templateSlice.ts:13-17`).
- No MCP tool or PAT route instantiates a template directly; an agent can read a template page's
  blocks and create a new page with them.

## Sources

Paths are relative to `apps/osionos/app/` unless prefixed with `apps/osionos-electron/`.

- `src/features/settings/import/ImportPanel.tsx:34`, `src/features/settings/import/ImportPanel.tsx:57-61`,
  `src/features/settings/import/ImportPanel.tsx:98-135`, `src/features/settings/import/ImportPanel.tsx:183-191`
- `src/features/settings/import/relativeLinks.ts:7-10`, `src/features/settings/import/relativeLinks.ts:38-44`
- `src/editor-client/ExplorerView.tsx:271`
- `src/features/page-export/model/exportTypes.ts:15-43`
- `src/features/page-export/model/runExport.ts:13-16`
- `src/features/templates/model/templateSlice.ts:13-40`
- `src/data/templates/catalogue/index.ts:25-60`
- `apps/osionos-electron/native/workspaceFs.mjs:171`
