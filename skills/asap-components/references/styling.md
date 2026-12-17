# Styling: Callouts, Tints, Style Attributes, Icons, Covers, and Themes

## Callout kinds and aliases

A callout's `color` field accepts one of 7 semantic word kinds, a word alias, or an emoji.
Unknown values (including `faq`, `todo`, and `!`) fall back to `note` (gray). Callouts tint only
the surface and icon (`--osio-block-tint-<tone>-bg`), keeping body text default for contrast, and
are never collapsible.

| Kind id | Tone | Word aliases | Use for |
| --- | --- | --- | --- |
| `note` | `gray` | (default fallback) | Neutral aside |
| `info` | `blue` | `question` | Context, prerequisites |
| `tip` | `yellow` | `idea`, `hint` | Advice |
| `success` | `green` | `check`, `done`, `ok` | Decisions made, completed items |
| `warning` | `orange` | `warn`, `caution`, `attention` | Risk, irreversible steps |
| `danger` | `red` | `error`, `err`, `bug`, `failure` | Data loss, breakage |
| `important` | `purple` | `example`, `quote` | Must-read callout |

Known emoji aliases also map to presets (speech balloon -> `note`; pushpin, target -> `info`;
star -> `tip`; fire -> `warning`; cross mark -> `danger`).

## Block tints and `BlockStyle` attributes

Nine theme-aware block tints exist: `gray`, `brown`, `orange`, `yellow`, `green`, `blue`,
`purple`, `pink`, `red`. Each maps to CSS variables `--osio-block-tint-<name>-fg` and
`--osio-block-tint-<name>-bg`.

- Theme-aware colour comes from the block menu (right-click the block, or click its drag
  handle) > Color > "<Name> text" / "<Name> background", or from `/background <name>` with one
  of the nine tint names. `/color <name>`, bare `/color` and bare `/background` apply a fixed hex
  from the picker swatches (for example red = `#ef4444`, which fails 4.5:1 on Calm light and
  dark), so do not use them for meaning. Text colour and background accumulate.
- When a hex `backgroundColor` is set without `textColor`, `ensureReadableTextColor` derives a
  dark or light foreground.
- Container keys and `style` render only when `osio.layout.modes` is on (off by default).
  Otherwise they are kept in the file but not drawn.
- Container layout keys can sit on `:::` openers in `.omd` (limits: 256 chars, 16 pairs; unknown
  keys or out-of-scale values are dropped, never thrown):
  - `layout`: `row` | `stack` | `grid`
  - `wrap`: `nowrap` | `wrap`
  - `cols`: `1`–`6`
  - `minCol`: `10` | `12` | `16` | `20` (rem)
  - `stackAt`: `tablet` | `mobile` | `never`
  - `span`: `1`–`6` (on `:::column`)
- Card and surface styling (`tone`, `size`, `text`, `surface`, `border`, `borderSides`, `radius`,
  `padding`, `paddingX`, `paddingY`, `gap`, `width`, `fixedWidth`, `basis`, `align`, `justify`,
  `textSize`, `weight`, `shadow`) rides the `.omd` `blocks:` overlay under `style`. Allowed
  values: `tone` default|primary|subtle|ghost|danger|danger-subtle|success|warning|accent; `size`
  sm|md|lg; `text`/`surface` default|muted|subtle|accent|danger|success|warning or a tint name;
  `border` none|subtle|default|strong|danger|accent; `borderSides` all|top|bottom|x|y; `radius`
  none|sm|md|panel|lg|full; `padding`/`paddingX`/`paddingY`/`gap`/`fixedWidth`/`basis` integers
  0–12; `width` hug|fill|fixed; `align` start|center|end|stretch; `justify`
  start|center|end|between; `textSize` xs|sm|base|lg|xl; `weight` regular|medium|semibold; `shadow`
  none|menu|panel. Anything else is dropped without a warning.
- Each `blocks:` overlay entry must carry string `t` (block type) and `id`; one entry without `t`
  or `id` makes the app ignore the whole overlay.

## Inline colour tokens (theme-blind contrast trap)

Inline `[color=<c>]…[/color]` and `[bg=<c>]…[/bg]` accept `#RGB[A]`, `#RRGGBB[AA]`, `rgb(…)`,
or 17 named aliases. Those aliases resolve to **fixed hex values**, not theme tokens:

| Aliases | Fixed hex | Contrast on Calm light (`#FFFFFF`) | Contrast on Calm dark (`#23221F`) |
| --- | --- | --- | --- |
| `gray`, `slate` | `#334155` | 10.35 (pass) | 1.54 (fail) |
| `brown`, `orange`, `yellow`, `amber` | `#F59E0B` | 2.15 (fail) | 7.41 (pass) |
| `green`, `emerald` | `#10B981` | 2.54 (fail) | 6.27 (pass) |
| `blue`, `sky` | `#0EA5E9` | 2.77 (fail) | 5.74 (pass) |
| `purple`, `indigo` | `#4F46E5` | 6.29 (pass) | 2.53 (fail) |
| `red`, `pink`, `rose` | `#F43F5E` | 3.67 (fail) | 4.33 (fail) |
| `white` | `#FFFFFF` | 1.00 (fail) | 15.91 (pass) |
| `black` | `#0F172A` | 17.85 (pass) | 1.12 (fail) |

No alias passes WCAG AA (4.5:1) in both light and dark modes on the default Calm palette (other
12 palettes unverified). Do not use inline `[color]` or `[bg]` for semantic meaning; use callout
kinds, block tints, or `style` scales instead.

## Page icons and covers

- **Icon grammar:** Bare emoji (`"📘"`, optional `;bg=%23hex`), Lucide icon (`"icon:rocket"`,
  optional `;color=%23hex`), or image (`"img:<url|data-uri>"`, legacy `"url:"` accepted). Colours
  are URL-encoded (`%23`) so they do not collide with `]` in callout Markdown. Keep one icon
  family per page.
- **Cover grammar:** `cover` accepts a CSS gradient, image URL, or ambient video URL (253 built-in
  gallery presets in 10 categories). Layout fields: `cover_position` (`0`–`100`% vertical focal
  point), `cover_height` (`120`–`640` px, clamped), `cover_width` (`"full"` | `"content"`).

## Reader themes

Readers can switch themes at any time, so authored content must not depend on one palette, mode,
or glass surface:

- **13 palettes** (light and dark): `warm` (Calm, default), `mono` (Monochrome), `contrast`
  (High Contrast), `maximal`, `nord`, `solarized`, `midnight`, `rose` (Rosé Pine), `ember`,
  `fjord`, `orchid`, `sage`, `dusk`.
- **8 accents** (`cobalt`, `ember`, `indigo`, `violet`, `rose`, `green`, `teal`, `graphite`) plus
  custom hue (`contrast` keeps its fixed accent).
- **6 style presets:** `calm` (Classic), `paper` (Paper), `soft` (Soft), `frost` (Frost),
  `aurora` (Aurora), `liquid` (Liquid Glass), plus reader axes for density, corners, text size,
  surface, depth, borders, and motion.

## Sources

- `src/entities/block/model/calloutTypes.ts:26-87`
- `src/features/block-editor/model/blockColors.ts:16-26,76-99`
- `src/entities/block/model/blockStyle.ts:15-68`
- `src/entities/block/model/blockStyleAttributes.ts:20-58`
- `packages/markdown-engine/inlineColorTokens.ts:13-31`
- `packages/markdown-engine/markdown/parserInlineMatchers.ts:726-731`
- `packages/osionos-ui/src/shared/iconValue.ts:13-56`
- `src/entities/page/model/coverFields.ts:19-53`
- `src/shared/lib/media/coverGallery.ts:13-27`
- `src/shared/config/palettes.generated.ts:7-93`
- `src/shared/config/accents.generated.ts:7-19`
- `src/shared/config/stylePresets.ts:15-22`
- `src/shared/config/appearanceChoices.ts:38-62`
- `src/features/block-editor/ui/BlockEditorSurface.tsx:963-973`
- `src/shared/config/featureFlags.ts:266-269`
- `src/features/page-file/model/pageFileCodec.ts:140,202-217`
