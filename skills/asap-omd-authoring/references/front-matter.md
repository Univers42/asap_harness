# ASAP `.omd` front-matter reference

Front matter is optional, but without `title` the page is named after its file. When present, it
sits at byte 0 of the file.

## Fence rules

1. The file must start with `---\n` (or `---\r\n`). Any leading blank line or character disables
   front matter and treats the entire file as the body.
2. Each non-blank line inside the fence must be `key: <JSON literal>`, split on the **first**
   `": "`.
3. Every value must be valid single-line JSON (`title: "Roadmap"`, never `title: Roadmap` or
   multi-line YAML/JSON).
4. Keys must match `^[A-Za-z_][A-Za-z0-9_]*$`. Duplicate keys and `__proto__`, `constructor`, and
   `prototype` are rejected.
5. The fence closes on a line that is exactly `---`. One `\n` after it separates the body.
6. **One bad line drops the entire front matter.** The codec falls back to treating the whole
   file as the body, where the Markdown engine reads and discards the `--- … ---` block as YAML,
   erasing `title`, `icon`, and all metadata on the next save.

## Front-matter keys

Invalid values are dropped silently (never coerced). Unknown keys are ignored and removed on save.

| Key | JSON type / allowed values | Notes |
| --- | --- | --- |
| `title` | string (≤ 4096 chars) | Renders as page `<h1>`; fallback is file name |
| `icon` | string (≤ 4096 chars) | See Icon and cover grammar below |
| `id` | string (≤ 4096 chars) | Page UUID; omit on new files unless linking |
| `cover` | string (≤ 4096 chars) | Image URL, video URL, or CSS `linear-gradient(...)` |
| `cover_position` | number `0`–`100` | Vertical focal point percentage |
| `cover_height` | number | Rounded and clamped to `120`–`640` px |
| `cover_width` | `"full"` \| `"content"` | Cover span |
| `surface` | `"page"` \| `"agent"` \| `"home"` \| `"folder"` \| `"wiki"` \| `"app"` \| `"code"` | Default `"page"` is omitted on save |
| `visibility` | `"private"` \| `"shared"` \| `"public"` | Leave it out unless the user asks: `shared` and `public` widen who can read the page, a decision that belongs to the user (the Share menu). Server acceptance of a file-set value is unverified. |
| `database_id` | string | Set when this page is a row in a database |
| `template` | boolean | Marks page as a template |
| `template_default` | boolean | Default template for its scope |
| `template_surface` | `"profile"` \| `"marketplace-app"` | Template target surface |
| `recurrence` | `{"every": "none"\|"day"\|"week"\|"month", "nextDueAt"?: string, "lastRunAt"?: string}` | Meaningful only on `template: true` pages |
| `properties` | array of property objects | See Page properties below |
| `blocks` | object keyed by path | See The `blocks:` overlay below |
| `updated` | string (legacy) | Read and ignored |
| `media_note` | string | Written on export when linking uploads; not read |

## Icon and cover grammar

- **Icon:** bare emoji (`"🧭"`), Lucide icon (`"icon:rocket"` or `"icon:rocket;color=%232563eb"`),
  image URL (`"img:https://example.com/icon.png"`), or emoji with background chip
  (`"🚀;bg=%23fef3c7"`). Use one icon family per page.
- **Cover:** a CSS gradient (`"linear-gradient(135deg, #1e3a5f 0%, #3b6e8f 100%)"`) or an `https:`
  image/video URL. Prefer a gradient for text-first pages so it stays fast and readable.

## Page `properties`

Each element in the `properties` array is an object:

```json
{"key": "status", "label": "Status", "type": "select", "value": "Final"}
```

- Required: string `key` and string `label`. Entries missing either are dropped individually.
- Optional: `type`, `options`, `relationTarget`.
- Allowed `type` values: `text`, `date`, `select`, `url`, `number`, `checkbox`, `relation`, `email`,
  `phone`, `person`, `multi_select`, `status`.
- Allowed `value` shapes: `string`, `number`, `boolean`, `null`, or `string[]`. Any other shape
  is coerced to `null`.

## Templates and `recurrence`

Set `template: true` to make a page a template. Add `recurrence` (for example
`{"every": "week"}`) to create one page from it per period while the app is open and signed in. The
first page appears one period after the app first sees the template, not at once; missed periods are
not backfilled.

## The `blocks:` overlay

Use `blocks:` only for block attributes that Markdown cannot express. Omit it on normal pages; the
app writes it on save.

- Keys are pre-order index paths (`"0"`, `"3.1"`).
- Every entry **must** have a string `t` (block type) and a string `id`. **One entry missing either
  rejects the entire `blocks:` overlay.** An `id` longer than 128 characters, or one already used in
  the page, is ignored and that block gets a new id.
- An entry applies only if `t` matches the parsed block type at that path.
- Allowed extra keys (35 in `EXTRA_BLOCK_KEYS`):
  - Booleans: `collapsed`, `lineNumbers`, `deferMount`
  - Strings (1–512 chars): `textColor`, `backgroundColor`, `color`, `fileName`, `sqlMountId`,
    `fieldBind`, `mediaAspect`, `viewId`, `conflictOf`, `visibleWhen`
  - Date (`YYYY-MM-DD`): `dueAt`
  - Integers: `heightLines`, `recordLimit`, `blockHeight` (≥ 1); `schemaVersion` (≥ 0);
    `headingLevel` (`1`–`6`)
  - Numbers: `mediaWidth` (`0` < n ≤ `1000`, % of column)
  - Enums: `codeView` (`preview`\|`source`), `codeTheme` (`dark`\|`light`), `mediaShape`
    (`rounded`\|`circle`), `collectionRef` (`members`\|`marketplace`), `recordRef`
    (`$record`\|`$viewedUser`\|`settings:<slug>`), `layoutMode` (`inline`\|`full_page`),
    `layoutRole` (`header`)
  - Objects / arrays: `layoutConfig`, `buttonProgram`, `tableConfig`, `style`, `layoutCells`
    (array of `{id}`), `aiGenerated` (`{model, runId, createdAt}`)
  - Media metadata: `mediaTags` (≤ 10 strings of ≤ 40 chars), `mediaText` (≤ 300 chars)
  - Scoped keys: `embed` (`video`/`audio`/`file` only), `listStyle: "lower-alpha"`
    (`numbered_list` only)

**Editing a page that already has `blocks:`.** Keys are block positions in pre-order (`"0"`,
`"3.1"`). Inserting, deleting or moving a block shifts every later path, and an entry whose `t`
still matches then lands on the wrong block: its id, colour and collapsed state move with it. Either
edit text in place without changing block order, or, when you restructure, delete the whole
`blocks:` line and tell the user that block colours and other overlay-only attributes are lost and
block ids are regenerated.

## Server keys (do not edit)

ASAP Local writes `sort_order`, `archived_at`, `updated_at`, `version`, `asap_content` and
`asap_body_hash`; never set or edit them, and keep them when you edit a file. A file with
`asap_content` holds blocks its Markdown cannot express (a non-mermaid diagram, for example). Any
edit to its body makes the app drop `asap_content` and read the Markdown instead, so those blocks
are lost. Before editing such a file, tell the user and prefer editing the page in the app.

## Sources

- `src/features/page-file/model/frontMatter.ts:23-120`
- `src/features/page-file/model/pageFileMeta.ts:42-179`
- `src/features/page-file/model/blockOverlay.ts:74-146,166-256`
- `src/features/page-file/model/pageFileCodec.ts:35-121,186-217`
- `src/entities/page/model/coverFields.ts:19-48`
- `packages/osionos-ui/src/shared/iconValue.ts:12-50`
- `apps/osionos-electron/native/pageFiles.mjs:7-9,148-157`
- `apps/osionos-electron/native/pageSummary.mjs:20-21`
