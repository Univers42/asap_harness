# ASAP page design and colour rules

ASAP pages render across 13 reader-selected palettes, light and dark modes, compact density, and
variable text sizes. Design structure and meaning so a page stays readable in every theme.

## The 10 page principles

1. **P1. Lead with the answer.** Put the page title in front matter `title` (renders as `<h1>`).
   Open with one paragraph stating what the page is and who it is for, and open each major
   section with a summary sentence.
2. **P2. Build a real outline.** Use `##` and `###` without skipping levels, and name headings for
   their content. The outline rail reads only `h1`–`h3` (and toggle headings up to level 3).
3. **P3. Rhythm comes from structure, not blank lines.** Keep one blank line between blocks; extra
   blank lines become empty paragraphs. Group related blocks in columns or toggles; separate
   unrelated sections with headings.
4. **P4. Make it scannable with the right container.** Put 2–4 parallel items in
   `:::columns {layout=grid cols=3}`, ordered steps in a `1.` numbered list, three or more items
   in a list, optional detail in toggles, and at most one or two callouts per screen.
5. **P5. Every number is computed, never typed.** Use an `osidb` view or `{{TODAY}}`-style
   variables for counts, totals, dates, and status. Never hardcode changing metrics.
6. **P6. Colour carries meaning through names, in both themes.** Use callout kinds, block tints,
   or status options paired with words or icons. Never use inline `[color=...]` hex values.
7. **P7. One icon family per page.** Set one page `icon` (emoji or `icon:<lucide-name>`) and do
   not mix families on the same page. Shipped templates use emoji icons.
8. **P8. Finish all states, not only the happy path.** Include an empty-state hint where data will
   appear, a "Next steps" section, an owner or freshness property (`Updated`, `Verified`), and a
   deliberate `recordLimit` on `osidb` blocks (default is 8).
9. **P9. Accessible content is part of done.** Give every image descriptive `alt` text, name the
   destination in link text (never "here"), keep table headers, and pair charts with a takeaway.
10. **P10. One fact, one home; plain voice.** Link to canonical pages with `[[page:<id>]]` rather
    than duplicating facts. Use active voice, "you", short paragraphs (2–4 sentences), and plain
    words.

## Callout kinds

A callout is a flat, tinted surface with an icon; body text keeps the default foreground colour
for contrast. Unknown kinds fall back to `note` (gray).

| Kind | Icon | Tone | Aliases also accepted | Use for |
| --- | --- | --- | --- | --- |
| `note` | 📝 | gray | `💬` | Neutral aside |
| `info` | ℹ️ | blue | `question`, `📌`, `🎯` | Context, prerequisites |
| `tip` | 💡 | yellow | `idea`, `hint`, `⭐` | Advice, shortcuts |
| `success` | ✅ | green | `check`, `done`, `ok` | Decisions made, completed items |
| `warning` | ⚠️ | orange | `warn`, `caution`, `attention`, `🔥` | Risk, irreversible steps |
| `danger` | 🛑 | red | `error`, `err`, `bug`, `failure`, `❌` | Data loss, breakage |
| `important` | ❗ | purple | `example`, `quote` | Must-read notice |

## Block tints and style scale

For block-level colour, give that block's `blocks:` entry (it still needs `t` and `id`) a
`backgroundColor` or `textColor` of `var(--osio-block-tint-<name>-bg)` or `-fg`, with one of 9
names: `gray`, `brown`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`, `red`. Or set
`style` to an object such as `{"text": "muted"}` or `{"surface": "accent"}`; `text` and `surface`
take `default`, `muted`, `subtle`, `accent`, `danger`, `success`, `warning` or a tint name. A bare
string (`"style": "muted"`) is dropped. Tints are generated per palette and mode to meet WCAG AA
4.5:1 (the High Contrast palette's 7:1 is checked for body text; unverified for tints).

## Why inline colour fails contrast

Inline `[color=X]` and `[bg=X]` resolve to fixed hex values that ignore the active theme. Measured
WCAG contrast against the default "Calm" palette (light `#FFFFFF`, dark `#23221F`; the other 12
palettes were not measured):

| Alias | Hex | Light (`#FFFFFF`) | Dark (`#23221F`) |
| --- | --- | ---: | ---: |
| `gray`, `slate` | `#334155` | 10.35 | **1.54** (fail) |
| `orange`, `yellow`, `brown`, `amber` | `#F59E0B` | **2.15** (fail) | 7.41 |
| `green`, `emerald` | `#10B981` | **2.54** (fail) | 6.27 |
| `blue`, `sky` | `#0EA5E9` | **2.77** (fail) | 5.74 |
| `purple`, `indigo` | `#4F46E5` | 6.29 | **2.53** (fail) |
| `red`, `pink`, `rose` | `#F43F5E` | **3.67** (fail) | **4.33** (fail) |
| `white` | `#FFFFFF` | **1.00** (fail) | 15.91 |
| `black` | `#0F172A` | 17.85 | **1.12** (fail) |

## Palettes and reader modes

Readers can switch between **13 palettes** (`warm` / "Calm", `mono`, `contrast`, `maximal`, `nord`,
`solarized`, `midnight`, `rose`, `ember`, `fjord`, `orchid`, `sage`, `dusk`), **3 modes**
(`light`, `dark`, `system`), and appearance controls for density (`comfortable`, `compact`), corners,
text size, surface (`solid`, `frosted`, `glass`, `liquid`), and reduced motion. Do not rely on `glass` or
fixed pixel spacing; write content that reads cleanly on a plain surface.

## Sources

- `src/entities/block/model/calloutTypes.ts:1-83`
- `src/features/block-editor/model/blockColors.ts:16-26,76-146`
- `src/entities/block/model/blockStyle.ts:15-34`
- `src/shared/config/palettes.generated.ts:9-93`
- `src/shared/config/theme.ts:18`
- `src/shared/config/appearanceChoices.ts:12-60`
- `src/app/styles/tokens.generated.css:7,75,146`
- `packages/markdown-engine/inlineColorTokens.ts:13-31`
- `scripts/tokens/tints.mjs:1-52`
- `scripts/tokens/contrast.mjs:1-30`
