# Themes, palettes, contrast and appearance backup

Agents cannot change appearance through any PAT API route. Generate a `ThemeDoc` JSON or an
`osionos-appearance` backup JSON and have the user import it in **Settings › Preferences ›
Appearance** (`#theme-json` or `#appearance-backup`).

## Contents

- [Palettes, accents and mode](#palettes-accents-and-mode)
- [ThemeDoc JSON grammar and limits](#themedoc-json-grammar-and-limits)
- [Complete ThemeDoc example](#complete-themedoc-example)
- [Appearance export and import](#appearance-export-and-import)
- [Contrast requirement](#contrast-requirement)

## Palettes, accents and mode

- **Mode:** `light`, `dark`, or `system` (`theme.ts:18`).
- **13 palettes:** `warm` (Calm, default), `mono`, `contrast`, `maximal`, `nord`, `solarized`,
  `midnight`, `rose`, `ember`, `fjord`, `orchid`, `sage`, `dusk` (`palettes.generated.ts:9-93`).
- **8 accents:** `cobalt`, `ember` (Terracotta), `indigo`, `violet`, `rose`, `green`, `teal`,
  `graphite` (`accents.generated.ts:8-15`), plus a custom hue.
- **27 shipped themes** live in `src/shared/config/themes/*.json`.

## ThemeDoc JSON grammar and limits

`parseThemeDoc` parses field by field: one invalid value drops only that key, never the whole
theme (`themeDoc.ts:138-160`). Both the app and the bridge enforce `bridge-theme-rules.mjs`:

| Rule | Limit or pattern | Source |
| --- | --- | --- |
| Allowed top-level keys | `name`, `base`, `palette`, `colors`, `layout`, `fonts` | `bridge-theme-rules.mjs:37` |
| `name` | Required string, 1 to 48 characters | `bridge-theme-rules.mjs:24, 50` |
| `base` | `"light"` or `"dark"` | `bridge-theme-rules.mjs:34` |
| `palette` | One of the 13 palette ids (`^[a-z-]{1,32}$`) | `bridge-theme-rules.mjs:39`, `themeDoc.ts:160` |
| Token keys | `^[a-z0-9]+(?:-[a-z0-9]+)*$`, max 48 chars, must belong to that group | `bridge-theme-rules.mjs:35, 87`, `themeDoc.ts:123-127` |
| Max keys per group | 200 | `bridge-theme-rules.mjs:26` |
| Token value length | 1 to 160 characters | `bridge-theme-rules.mjs:27, 58-60` |
| Forbidden in values | `;`, `{`, `}`, `<`, `>`, `\`, `!`, `@`, `url(`, `var(`, `expression(` | `bridge-theme-rules.mjs:41` |
| Exception for `var(` | Only `calc(<num>(px\|rem) * var(--osio-radius-scale, 1))` | `bridge-theme-rules.mjs:54` |
| Document size | Max 12,288 bytes (12 KB) JSON | `bridge-theme-rules.mjs:28, 115` |
| Saved counts | Max 24 custom themes, 12 profiles | `bridge-theme-rules.mjs:22-23` |

Each token also checks its CSS kind grammar in `themeDoc.ts:58-94` (for example `color` accepts
hex, `rgb()`/`hsl()`/`oklch()`/`color-mix()`, or colour names; `image` accepts `none` or CSS
gradients only).

## Complete ThemeDoc example

Adapted from the shipped `asap.json` theme (`src/shared/config/themes/asap.json:1-125`):

```json
{
  "name": "Midnight Slate",
  "base": "dark",
  "palette": "midnight",
  "colors": {
    "bg-canvas": "#07080a",
    "bg-page": "#07080a",
    "bg-surface": "#101216",
    "bg-panel": "#111214",
    "bg-subtle": "#111214",
    "bg-muted": "#18191b",
    "bg-hover": "#18191b",
    "bg-elevated": "#101216",
    "fg-default": "#f4f5f7",
    "fg-strong": "#ffffff",
    "fg-muted": "#9a9da6",
    "fg-subtle": "#7a7e87",
    "fg-inverse": "#07080a",
    "border": "#1b1c1e",
    "border-default": "#1b1c1e",
    "border-strong": "#2a2b2c",
    "accent": "#2340c8",
    "accent-fg": "#ffffff",
    "accent-hover": "#1b33a6",
    "accent-subtle": "#0f183f",
    "accent-text": "#8ea2ff",
    "link": "#8ea2ff",
    "link-hover": "#b4c1ff",
    "danger": "#ff9c8f",
    "danger-fg": "#07080a",
    "success": "#4fd08a",
    "success-fg": "#07080a",
    "warning": "#f0b24a",
    "warning-fg": "#07080a"
  },
  "layout": {
    "radius": "10px",
    "radius-sm": "6px",
    "radius-lg": "14px",
    "focus-ring-width": "2px",
    "shadow": "0 8px 24px -12px rgba(0,0,0,.8)",
    "ease-out": "cubic-bezier(.2,.8,.2,1)",
    "dur-fast": "120ms"
  }
}
```

## Appearance export and import

Settings › Appearance › Your appearance (`#appearance-backup`) exports and imports an envelope
capped at 150,000 characters (`appearanceTransfer.ts:12-14, 54-62, 96-100`):

```json
{
  "kind": "osionos-appearance",
  "version": 1,
  "appearance": { "density": "compact" },
  "palette": "midnight",
  "mode": "dark",
  "themeName": "ASAP"
}
```

- `appearance` stores only non-default axes; unknown axes fall back to defaults.
- Supply either `"theme": { ...ThemeDoc }` for a custom theme or `"themeName": "<shipped>"` for a
  built-in theme (`appearanceTransfer.ts:56, 82-93`).

## Contrast requirement

Every text-and-background pair (`fg-default`, `fg-strong`, `fg-muted`, `fg-subtle`,
`accent-text`, `link-hover`, `danger`, `success`, `warning` on `canvas`, `surface`, `page`,
`subtle`, `muted`, `hover`, `elevated`, plus `accent-fg` on `accent`) must meet WCAG 2 AA
**4.5:1** contrast (`contrast.mjs:14-35`). The High Contrast (`contrast`) palette targets AAA
7:1 for body text and `accent-fg` on `accent`.

## Sources

Paths are relative to `apps/osionos/app/`.

- `scripts/bridge-theme-rules.mjs:21-119`
- `src/shared/config/themeDoc.ts:34-160`
- `src/shared/config/themes/asap.json:1-125`
- `src/shared/config/palettes.generated.ts:9-93`
- `src/shared/config/accents.generated.ts:8-15`
- `src/shared/config/theme.ts:18`
- `src/features/theme/model/appearanceTransfer.ts:12-100`
- `scripts/tokens/contrast.mjs:14-35`
