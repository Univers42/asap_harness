# Files, folders, IDs, and links

## Page tree on disk

- **Regular page:** `Roadmap.omd`. Its child pages live in a sibling folder `Roadmap/`
  (`Roadmap/Q3.omd`). A folder without a sibling `.omd` makes its pages top-level roots.
- **Folder page (`surface: "folder"`):** a directory containing `_folder.omd` with front matter
  only. `_folder.omd` is a reserved name.
- **Code page (`surface: "code"`):** stored as a raw file with no front matter; its children live
  in `<name>.d/`. A code file named `*.omd` gets `.txt` appended in the web exporter.

## File-name rules (web app vs ASAP Local)

| Rule | Web app export | ASAP Local (desktop) |
| --- | --- | --- |
| Replaced characters | Control chars, `/`, `\` → space; `..` → `.` | `<>:"/\|?*` and control chars → `-` |
| Trimming & length | Trims/collapses spaces; strips trailing `.` | Strips leading/trailing `.` and spaces; max 120 chars |
| Reserved names | Empty → `untitled` | Empty → `Untitled`; Windows `CON`/`PRN`/`AUX`/`NUL`/`COM1`–`9`/`LPT1`–`9` get `-` |
| Collisions | Case-insensitive ` (2)`, ` (3)` | Case-insensitive ` 2`, ` 3` |

## Where ASAP Local workspaces live

- **Managed workspaces:** created under `~/Documents/ASAP` by default (on macOS, the workspace
  created on first launch goes under `~/ASAP` to avoid system privacy prompts).
- **Attached folders:** any existing folder opened from "This computer" stays at its original path
  and is served under external-folder rules.

## Page IDs and `[[page:<id>]]` links

- **Pre-assigned UUIDs:** if a new `.omd` file already has an `id` in front matter, ASAP Local
  keeps that `id` (unless another file already uses it, in which case the duplicate is served
  under a `~copy-` suffix while keeping its file `id` intact). You can generate UUIDs for new
  pages and link between them with `[[page:<id>]]`.
- **Id-less files (managed workspace):** on first adoption (`adopt`), ASAP Local writes a new
  UUID `id` and `title` (falling back to the file name) into the file.
- **Id-less files (attached folder):** ASAP Local derives a deterministic UUID from
  `sha256(workspaceId + "\0" + relPath)` and writes nothing to disk until the user edits the
  page in the app.
- **Relative file paths:** links to other `.omd` files by relative file path (such as
  `[Q3](Roadmap/Q3.omd)`) are not resolved to internal page links (unverified in the runtime UI;
  use `[[page:<id>]]` for page-to-page links).
- **Ordering:** leave `sort_order` out; ASAP Local writes it (default `0`).
- **Write a page atomically:** write to `.<name>.asap-tmp` in the same folder, then rename it over
  the page. The watcher ignores `*.asap-tmp`, and a rename within one folder is atomic (a temp file
  on another disk is not).
- **Never copy an existing `.omd` with its `id` line;** remove the `id` in the copy, or both files
  claim one page.
- **Database ids:** an `osidb` block needs an id that exists; the `asap-databases` skill shows how
  to read one.

## Writing safely while ASAP Local is running

- **Atomic writes:** ASAP Local writes via a temporary file in the same folder and renames it,
  checking `expectHash` so it returns HTTP 409 instead of overwriting an outside edit.
- **Watcher and external edits:** a folder watcher reconciles outside edits. If you edit the body
  of a file that has `asap_content` and `asap_body_hash`, the hash mismatch tells ASAP Local to
  discard `asap_content` and parse your Markdown body: the blocks only `asap_content` held (a
  non-mermaid diagram, for example) are lost. Tell the user before editing such a file, and prefer
  editing the page in the app.
- **Limits:** ASAP Local skips dot-folders and symlinks, stops at depth 64, and refuses pages
  over 16 MiB. Attached folders are capped at 50,000 entries and 5,000 pages, and open any page
  whose re-save would change rendering as read-only (`lossy_file`). Write in canonical form to
  keep attached pages editable.

## Sources

- `src/features/page-file/model/pagePaths.ts:31-134`
- `src/features/ide/model/pageFileNames.ts:4-17`
- `apps/osionos-electron/native/localWorkspaces.mjs:1-27`
- `apps/osionos-electron/native/pageFiles.mjs:1-152`
- `apps/osionos-electron/native/workspaceFs.mjs:10-120`
- `apps/osionos-electron/native/externalPages.mjs:15-56`
