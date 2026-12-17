# Writing `.omd` files in ASAP Local

ASAP Local stores each workspace as a folder of `.omd` files and serves its page API in-process on
`app://osionos` on no network port. External tools automate ASAP Local by reading and
writing files in the workspace folder. For the `.omd` front-matter and body format, use the
`asap-omd-authoring` skill.

## Workspace locations

- **Owner-created workspaces**: `~/Documents/ASAP/<workspace>/` by default (`ASAP_DOCUMENTS_DIR`,
  an absolute path, replaces Documents as the base). On macOS, the initial workspace created at
  first launch goes to `~/ASAP/<workspace>/` to avoid triggering a macOS Documents permission prompt
  before user action; workspaces the owner creates afterward use `~/Documents/ASAP/`. The list of
  workspace folders is `files-edition/workspaces.json` in the app's user-data folder (exact
  Electron `userData` paths per OS are unverified).
- **Attached folders**: any existing folder opened from "This computer". Detaching forgets the
  folder without modifying any file.
- **Page layout**: `<Title>.omd` holds the page; child pages live in a sibling `<Title>/` folder.
  Sanitized filenames use NFC Unicode, are cut to `120` characters, replace `< > : " / \ | ? *` and
  control characters with `-`, strip leading/trailing dots and spaces, and append `-` to Windows
  reserved device names. A second page with the same title becomes `Title 2.omd` (case-insensitive).
  The `title` inside front matter remains authoritative.
- **Hidden files and app folders**: the scan skips any file or folder whose name starts with `.`;
  never give a page such a name. `.whiteboards/` and `.asap/` are the app's.

## Watcher and sync timing

- `watchWorkspace` runs `fs.watch(root, { recursive: true })` with a `150 ms` debounce and a
  `60 000 ms` periodic stat-pass rescan for dropped events. Outside edits, new files, and
  deletions normally appear within ~2 seconds, or up to `60 s` where recursive watching is refused
  or events are dropped (network shares).
- Ignore and never edit bookkeeping files: `.asap/` (rebuildable cache), `.asap-open.json` (open
  folder heartbeat), and `*.asap-tmp` (atomic-write temps).

## Compare-and-swap writes and safe editing

- **Atomic writes**: write the new text to a temp file in the same folder named `.<name>.asap-tmp`
  (the watcher ignores it and the scan skips dot-files), then rename it over the target. A temp
  file on another filesystem cannot be renamed into place.
- **Compare-and-swap (`patch`)**: the app re-reads the file before saving; if the on-disk SHA-256
  hash changed since the store last read it, or if `baseVersion` mismatches, the app throws
  `409 version_conflict` with the on-disk content rather than overwriting an outside edit. A
  microsecond race between hash check and rename is documented in `workspaceFs.mjs`.
- **Body edits override `asap_content`**: when `asap_content` and `asap_body_hash` exist in
  front matter, editing the Markdown body changes its hash so the edited Markdown wins and
  `asap_content` is ignored, so any block only it carried exactly is rebuilt from Markdown and loses
  what Markdown cannot hold. Edit such a page in the app when its exact blocks matter. Do not
  hand-edit `asap_content` or `asap_body_hash`.
- **Preserving front matter**: when editing an existing file, keep `id`, `version`, `sort_order`,
  `updated_at`, `archived_at`, `blocks`, `asap_content`, and `asap_body_hash` as they are. In a
  standard workspace, `adopt()` writes a random UUID `id` and `title` into an id-less `.omd` file
  once. In an attached folder, an id-less file's `id` comes from its path: rename it in the app,
  or add an `id` line first, or its links break.
- **Archiving and restoring**: to archive a page in ASAP Local, add the line
  `archived_at: "2026-12-17T10:00:00.000Z"` (an ISO time, JSON string) to its front matter; delete
  the line to restore it. This archives that one file only (how child pages show is unverified).
- **Moves and deletes**: keep `<Title>.omd` and its `<Title>/` folder together when renaming or
  moving. Deleting via the app moves both to the OS trash (`shell.trashItem`). Never copy an
  existing `.omd` file with its `id` intact; duplicate `id`s are served as `<id>~copy-<hash8>`.

## Limits and security guards

- **Size and depth**: `.omd` files over `16 MiB` (`MAX_PAGE_BYTES`) are skipped; directory walks
  stop at depth `64` (`MAX_DEPTH`).
- **Symlinks refused**: `resolveInside` rejects `..`, absolute paths, and any symlink along the
  path; `scanWorkspace` skips dot-folders and `.asap`.

## App workspace vs. attached folder (folders opened from "This computer")

| Behaviour | Standard workspace | Attached folder (`externalPages.mjs`) |
| --- | --- | --- |
| Scan caps | None (per-file `16 MiB`, depth `64`) | `50 000` entries, `5 000` pages (`EXTERNAL_CAP`) |
| Id-less `.omd` files | `adopt()` writes `id` into file | `derivedId` from `sha256(workspaceId\0rel)` |
| Lossy Markdown round trip | Editable | Read-only (`lossy_file`) when save alters render |
| Move / trash sibling folder | Allowed | Refused (`sibling_folder_not_pages`) if non-pages |
| Temp sweep on open | Sweeps `*.asap-tmp` | Sweeps nothing |

## Sources

- `asap monorepo: apps/osionos-electron/desktop-documents-dir.js:6-27`
- `asap monorepo: apps/osionos-electron/desktop-files-edition.js:51`
- `asap monorepo: apps/osionos-electron/native/localApi.mjs:1-4`
- `asap monorepo: apps/osionos-electron/native/localWorkspaces.mjs:23-28`
- `asap monorepo: apps/osionos-electron/native/boardFiles.mjs:15`
- `asap monorepo: apps/osionos-electron/native/workspaceWatch.mjs:5-8,14-39`
- `asap monorepo: apps/osionos-electron/test/workspace-watch.test.js:56`
- `asap monorepo: apps/osionos-electron/native/workspaceFs.mjs:10,16-69,104,114-145,168,198-256`
- `asap monorepo: apps/osionos-electron/native/pageFiles.mjs:7-10,21-109,131-136,154-158,170-281`
- `asap monorepo: apps/osionos-electron/native/externalPages.mjs:15-87`
