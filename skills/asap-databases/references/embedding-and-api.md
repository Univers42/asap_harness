# Embed a database or check API access

A database block points at records held elsewhere. Preserve the reference when moving a
page. Copying a fence does not copy the schema, views or records into another workspace.

## Get the right IDs

1. Open a working page that shows the database. Read its `databaseId` from the saved block
   or the database page's metadata. A page ID and a database ID identify different things.
2. Select the intended tab. **View settings → Copy link to view** puts the view ID in the
   link's `view` parameter. Copy that value, or read `viewId` from the matching saved block.
   A view link alone does not supply the database ID.
3. Check that the view belongs to the source. Use both IDs together. If no specific view
   is needed, omit `viewId`. A remembered tab can take precedence over the initial view.
4. If you have only a title, locate the source in the app. Never derive an ID from its name.

## Write the page body

Leave a blank line on each side of the fence. Put one JSON object inside it. Malformed
JSON, a list or a scalar leaves a code block. A valid but empty object can show demo data.
Write the JSON the way the app saves it: one key per line, two-space indent, in the order
`databaseId`, `viewId`, `recordLimit`. A one-line object is rewritten on the first save, and in
a folder attached in ASAP Local the page opens read-only. The lint does not report this.

For an inline task list use this block.

```osidb
{
  "databaseId": "sys:my-tasks",
  "viewId": "my-tasks-default",
  "recordLimit": 5
}
```

For the full-page block variant use this form.

```osidb-page
{
  "databaseId": "sys:my-pages",
  "viewId": "my-pages-default"
}
```

| Field | Rule |
| --- | --- |
| `databaseId` | Always supply an existing source ID, including any prefix |
| `viewId` | Supply the exact saved view ID to request a particular initial tab |
| `recordLimit` | Use a positive integer on inline Table, List or Timeline embeds |

An attached table's ID is `baas:<mount id>:<table>`. Take the mount ID from
`GET /api/databases` (`id` in ASAP Local, `dbId` on the web) and the table name from
`GET /api/databases/<mount id>/schema`. In ASAP Local the owner attaches a database with
Ctrl+Shift+D (Cmd+Shift+D on macOS), which opens the databases window. An agent does not
attach databases: the connection string is a credential.

The inline limit affects page size. A smaller view limit can win, and a view set to All
can bypass the cap. Readers may see more through pagination. Never use a limit to hide
private records. The full-page renderer and serializer omit `recordLimit`.

After reopening, match a known record and column against the source. Missing `databaseId`
selects `db-tasks` and normally `v-tasks-table`. A wrong view can select unrelated demo
records. An unknown database can produce an untitled table with Name and one blank row.
Stop and correct the IDs before entering data in either case.

## Read-only sources

Use only the registered `sys:*` IDs below. The records belong to the viewer. The default
table ID drops `sys:` and appends `-default`. An unavailable registered source can show an
error with **Retry** instead of demo contents. An invented `sys:` suffix has no such guard.

| Database ID | Personal data | ASAP Local |
| --- | --- | --- |
| `sys:my-pages` | Owned pages | Available |
| `sys:my-tasks` | Tasks from pages, completion and due dates | Available |
| `sys:my-workspaces` | Workspace memberships | Available |
| `sys:my-connections` | Connections | Empty list |
| `sys:my-published` | Published pages | Unsupported |
| `sys:my-followers` | Followers | Unsupported |
| `sys:my-sessions` | Signed-in devices | Unsupported |
| `sys:my-activity` | Recent events when tracking is enabled | Unsupported |

Self-data responses can be truncated at 200 rows. Check for truncation before reporting a
total. Other read-only record sources include `home-recents`, `home-templates` and
`workspace-library`. These use their own views. Do not apply the `sys:` naming rule to them.

## A page file that already has `database_id`

`database_id` in front matter makes the page the full-page view of that database. Opening it
from the sidebar, a link or search shows the database, not the page body; with an unknown ID
it shows an empty 'Untitled database'. Never add `database_id` to a page meant to be read,
and never use it to add a record. To show records on a page, use an `osidb` fence. When editing
a file that already has `database_id`, `id` or `properties`, keep them unchanged.

- Start at the first character of the file. Separate key and value with a colon and space.
  One duplicate key or one line that is not `key: <JSON>` makes the app ignore the whole
  header (title, icon, `database_id` and `properties` gone), and its next save erases it
  from the file.
- `properties` is an array. A missing string `key` or `label` drops that entry. A missing or
  invalid `value` becomes null. Supply a string, number, boolean, string array or null.
- Optional `type` accepts `text`, `date`, `select`, `url`, `number`, `checkbox`, `relation`,
  `email`, `phone`, `person`, `multi_select` or `status`. Use strings for `options` entries.
  `relationTarget` can be `page`, `database`, `block` or `mixed`.
- This metadata describes a page. Do not use it as a row insertion API or put a database
  property definition in it. For the rest of the file format use `asap-omd-authoring`.

## Web HTTP access

**No database, record or self-data route below accepts a personal access token (PAT).**
The web bridge rejects a PAT outside its allowlist with 403 `pat_route_not_allowed`.
Use the signed-in app for database work. Do not retry with a broader page token.

A PAT can work with an authorized page containing an embed. The allowlist covers these
routes, subject to workspace, read or write permission and allowed page fields.

| Method | PAT-eligible paths |
| --- | --- |
| GET | `/api/workspaces`, `/api/pages/all`, `/api/pages/:id` |
| POST | `/api/pages`, `/api/pages/from-markdown`, `/api/pages/:id/blocks` |
| PATCH | `/api/pages/:id` |

Read the page's `content`, `databaseId` or `properties` only if granted. Include the current
`baseVersion` when replacing content. On 409, reread the page before trying again.
Use `asap-automation` for the page edit.

### In-app databases and personal data

Ask the user before any call that removes or replaces data: a `DELETE` route, a
`POST /api/object-databases` over existing state, a `PUT` of automations, a schema DDL call, or a
table `delete`, `update` or batch operation.

| Session route | Purpose |
| --- | --- |
| `GET /api/object-databases` | Owner's saved state, filter by `dbKey` or `workspaceId` |
| `POST /api/object-databases` | Replaces the whole stored state of one `dbKey`. Do not call it from an agent |
| `DELETE /api/object-databases/:dbKey` | Removes owned state. Avoid for routine edits |
| `GET /api/account/self-data/:source` | Read a personal source such as `my-tasks` |

The save writes `state` over the stored one as a whole. A `state` holding only `views`
deletes the schema and every record. Edit databases in the app. If a program must save, GET
the full state for that `dbKey` first, change it, and send `databases`, `pages` and `views`
back together. `ifAbsent: true` makes the call create-only: 409 `db_exists` if the key
exists. Without it, a save that would replace real content with a blank starter is also
refused with 409 `db_exists`.

### Attached databases and linked notes

Use the mount ID for `:id`. Read, update and admin refer to the caller's workspace
permissions on the mount. Owners and admins have all three. Editors read and write rows
(their membership carries `update`). Schema changes, attach, detach, test and replacing
automation rules need admin. A table request uses POST for reads and writes, so inspect its
`op` before sending.

| Session route | Purpose and gate |
| --- | --- |
| `GET /api/databases` | List readable mounts |
| `GET /api/databases?plane=external&workspaceId=…` | List external mounts as admin |
| `POST /api/databases` | Attach an external database as admin |
| `POST /api/databases/:id/test` | Test an external attachment as admin |
| `DELETE /api/databases/:id` | Detach as admin |
| `GET /api/databases/:id/schema` | Read schema |
| `GET /api/databases/:id/descriptor` | Read connection metadata |
| `GET /api/databases/:id/probe` | Read engine and connection status if available |
| `GET /api/databases/:id/automations` | Read automation rules |
| `PUT /api/databases/:id/automations` | Replace rules as admin |
| `POST /api/databases/:id/tables/:table` | Run an operation with read or update access |
| `POST /api/databases/:id/sql-ro` | Read-only SQL if enabled, requires read |
| `POST /api/databases/txn` | Atomic operations, requires update and a `mount` UUID in the body |
| `POST /api/databases/:id/schema/ddl` | Change schema as admin |
| `GET /api/records/:id/:table/:pk` | Read one row and its linked note ID |
| `POST /api/records/:id/:table/:pk/open` | Resolve or create the linked note |
| `GET /api/records/:id/:table/:pk/subitems` | List the caller's child notes |
| `POST /api/records/:id/:table/:pk/subitems` | Create a child in a writable `workspaceId` |

- Table read operations are `list`, `get` and `aggregate`. Writes are `insert`, `update`,
  `delete`, `upsert` and `batch`. An unknown operation falls back to `list`. A successful
  list response does not confirm a write.
- External attachment management requires `OSIONOS_H6_ATTACH=1`. The attach body uses
  `workspaceId`, `engine`, `name` and `dsn`. Keep credentials out of page files.
  The SQL route requires `OSIONOS_SQL_RO=1`. Disabled routes can return 404.

## ASAP Local

Use existing embeds or the supported personal sources above. Agent creation of in-app
databases is unverified. ADR 0092 describes a folder with a schema file and row pages.
The desktop `GET` and `POST /api/object-databases` handlers only serve `liveviews:` keys
for attached tables when saved views are enabled. Other writes fail with 422 `views_only`.

The desktop routes require the app session. With the database router enabled, Local lists
and attaches databases, tests and detaches them, reads schema, descriptor and automations,
and routes table operations and schema changes. Its probe reports unavailable. Local also
has `POST /api/databases/folder` for a folder chosen in a dialog and
`GET /api/databases/:id/changes`. The desktop route table has no `/api/databases/txn`,
SQL read endpoint or automation PUT. Do not assume web route parity.

## Sources

- `src/features/slash-commands/model/slashMenuCatalog.tsx:63,367,426`
- `src/features/slash-commands/model/useSlashSelect.ts:115,131`
- `src/entities/page/model/createDatabasePage.ts:32`
- `src/widgets/database-view/model/databaseTemplateState.ts:27,33,54`
- `src/store/useDatabaseStore.ts:24,55`
- `src/widgets/database-view/ui/DatabaseBlock.tsx:135,184,233,261,286,320,342`
- `src/widgets/database-view/model/allDataSources.ts:34,57`
- `src/shared/notion-database-sys/src/components/viewSettings/SourcePickerScreen.tsx:98,111`
- `src/widgets/database-view/model/databaseViewCatalog.meta.ts:109`
- `src/shared/notion-database-sys/src/store/requestedDatabase.ts:13,37`
- `src/shared/notion-database-sys/src/object_database.tsx:559,617,625`
- `src/shared/notion-database-sys/src/lib/viewLink.ts:19`
- `src/shared/notion-database-sys/src/components/viewSettings/MainSettingsScreen.tsx:95`
- `packages/markdown-engine/markdown/shortcuts.ts:209,221,246`
- `src/services/page-actions/pageMarkdownEscape.ts:123`
- `src/services/page-actions/pageMarkdownSerialize.ts:134`
- `src/features/block-editor/ui/BlockEditor.tsx:1036,1072`
- `src/widgets/database-view/model/recordLimitAdapter.ts:25,46`
- `src/widgets/database-view/model/knownDatabaseViewLimit.ts:27,41`
- `src/shared/notion-database-sys/src/hooks/useViewPager.ts:15`
- `src/widgets/database-view/model/sysDataSources.ts:32,74,78,149`
- `src/widgets/database-view/ui/SysDatabaseBlock.tsx:38,49,63`
- `src/widgets/database-view/model/workspaceDatabaseConstants.ts:67`
- `src/widgets/database-view/model/libraryDatabaseModel.ts:35`
- `src/features/page-file/model/frontMatter.ts:54,73,100`
- `src/features/page-file/model/pageFileMeta.ts:51,107,155,180`
- `src/features/page-file/model/pageFileCodec.ts:107,136`
- `scripts/bridge-pat-middleware.mjs:55,88,375`
- `scripts/bridge-pat-permissions.mjs:56`
- `scripts/bridge-api.mjs:981,996,1008,1020,3860,3922,3937,3968,4009`
- `scripts/bridge-api.mjs:4032,4051,4106,4143,4198,4224,4249,4278,4292,4305,4321`
- `scripts/bridge-api.mjs:4510,4747,4815,4999,5024,5069,5087,5440,5699,5735,5740,5753,5758`
- `scripts/bridge-content-validation.mjs:13,46`
- `scripts/bridge-account-mounts.mjs:69,92`
- `scripts/bridge-databases-attach.mjs:15,40,103,124,143,156,168,194`
- `scripts/bridge-self-data.mjs:47,206,252`
- `scripts/bridge-self-sources.mjs:142,224,234`
- `scripts/bridge-object-db-guard.mjs:13,25`
- `src/features/page-link/openOrDenyPage.ts:31`
- `src/widgets/database-view/model/liveMountTables.ts:25`
- `src/widgets/templates-panel/ui/TemplateCard.tsx:73,84`
- `docs/adr/0092-asap-local-keeps-its-workspace-as-files-and-runs-no-database.md:22` (ASAP repository)
- `apps/osionos-electron/RELEASE-NOTES.md:25`
- `apps/osionos-electron/native/pageFiles.mjs:21`
- `apps/osionos-electron/native/localApi.mjs:37,71,121,146,166,191`
- `apps/osionos-electron/native/localDatabases.mjs:42`
- `apps/osionos-electron/native/liveViews.mjs:1,40`
