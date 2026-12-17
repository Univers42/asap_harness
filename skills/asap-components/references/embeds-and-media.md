# Embeds and Media

## Embed providers (17 hints + generic entries)

The slash menu's **Embeds** group offers `Embed` (any `http(s)` web page), `Web bookmark`
(a link card with title and favicon), `App widget` (an embedded first-party app view visible to
the owner), and 17 provider hints (`EMBED_HINTS`):

| Category | Providers |
| --- | --- |
| Video and streaming | `YouTube`, `Vimeo`, `TikTok`, `Twitch`, `Loom` |
| Audio | `Spotify`, `SoundCloud` |
| Design and whiteboards | `Figma`, `Miro`, `Excalidraw` |
| Code | `CodePen`, `GitHub Gist` |
| Social | `Tweet (X)`, `Instagram` |
| Maps, docs, files | `Google Maps`, `Google Drive`, `PDF` |

### URL guard rules

Every URL stored on an `embed` or `bookmark` block passes `safeHttpUrl` before rendering:

- Must use `http://` or `https://` (relative, protocol-relative, `javascript:`, and `data:` URLs
  are rejected).
- Maximum length is 2048 characters.
- `user:pass@` userinfo in the URL is rejected.

Use `embed` when the reader needs an interactive player, board, map, or PDF inline. Use
`bookmark` when a compact link card is enough, and avoid embedding pages that require private
viewer authentication the reader may not have.

## Media blocks (`image`, `video`, `audio`, `file`)

- **Alt text and captions:** `image` blocks store `mediaAlt` (used for accessibility and
  failed-load fallback text) and an optional caption. `video`, `audio`, and `file` blocks carry
  captions (`data-caption` on video/audio, `title` on `<object>` for `file`).
- **Inline vs block images:** A paragraph containing only one `![alt](src)` becomes an `image`
  block; an image mixed with text in a paragraph renders inline (useful for linked README badges).
- **Private upload links on export:** Links matching `/api/media/uploads/…` have their
  temporary signature stripped on Markdown export and append a quote warning that uploaded links
  may stop opening outside ASAP.

### Sizing and shape (overlay-only)

Markdown image attributes such as `![alt](url){width=50%}` are not parsed: the line becomes a
paragraph, and the next save escapes it so the image shows as text. Size goes in the `.omd`
front-matter `blocks:` overlay:

| Overlay key | Allowed values | Notes |
| --- | --- | --- |
| `mediaWidth` | number in `(0, 1000]` | Percentage of the column width |
| `mediaShape` | `"rounded"` \| `"circle"` | Crop shape |
| `mediaAspect` | string (1–512 chars) | Aspect ratio override |

Each overlay entry is keyed by the block's pre-order index path (`"0"`, `"3.1"`) and must carry
the block type `t` and a unique `id`, for example
`blocks: {"1": {"t": "image", "id": "hero-img", "mediaWidth": 50}}`. One entry without `t` or `id`
makes the app ignore the whole overlay, every other block's attributes included. Keep the overlay
the app wrote and add to it; for the full rules use the `asap-omd-authoring` skill.

## What an ASAP Local workspace can show

In ASAP Local (Electron desktop), the renderer's Content Security Policy (`rendererCsp`) sets:

- `img-src 'self' data: blob: https: http://localhost:* http://127.0.0.1:*`
- `media-src 'self' blob: data: https:`
- `frame-src https: app://terminal/` (plus `app://files/` when the files frame is active)
- `object-src 'none'`

Because `img-src` allows `https:`, `data:`, `blob:`, and loopback `http://localhost:*` /
`http://127.0.0.1:*`, remote HTTPS images, data URIs, and blob URLs render in ASAP Local. Local
disk file paths (`file://` or relative workspace file paths) are not in `img-src`, and whether
they render in an ASAP Local workspace is unverified.

Frames and audio or video in ASAP Local load from `https:` only: an `http://` embed or media URL
is saved but does not load. Use `https://`. In every edition an embed of the app's own address or
of its sibling apps is refused.

## Sources

- `src/shared/lib/embed/embedHints.ts:32-50`
- `src/features/slash-commands/model/embedSlashEntries.ts:31-54`
- `src/shared/lib/embed/embedUrlGuard.ts:23-42,71-75,101`
- `src/entities/block/model/types.ts:177-181`
- `src/features/page-file/model/blockOverlay.ts:85,91,95`
- `src/features/page-file/model/pageFileCodec.ts:140,202-217`
- `src/shared/lib/media/exportMediaNote.ts:14-35`
- `apps/osionos-electron/desktop-guards.js:213-225`
