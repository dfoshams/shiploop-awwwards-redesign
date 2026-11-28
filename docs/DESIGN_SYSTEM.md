# SHIPLOOP — Design system & performance notes

## Typography

| Role | Typeface | Where it's set |
|---|---|---|
| Headings, body copy, UI | **Geist** (variable, 100–900) | `--font-sans` in `src/index.css` (`@theme`) |
| Numbers, data labels, badges | **Geist Mono** (variable, 100–900) | `--font-mono` |
| ✓ ★ ◆ ❖ ⚠ (5 symbols Geist doesn't draw) | Inter subset, `unicode-range`-limited | `Shiploop Symbols` face |

- Every `font-sans` / `font-mono` Tailwind class in the codebase resolves to these tokens,
  so components never name a font directly.
- Section headings (`h2`–`h4`) always use Geist — even inside monospace containers — and
  heavy `font-black` headings render at 700 with tight tracking. Long-form paragraphs use
  Geist; numbers and labels stay in Geist Mono with tabular figures.
- ALL-CAPS text gets case-sensitive punctuation (`'case'`); headings use `text-wrap: balance`,
  paragraphs `text-wrap: pretty`.
- The only `h1` set in Geist Mono is the SHIPLOOP wordmark.

### Fonts are self-hosted and subset

`scripts/subset-fonts.sh` rebuilds `src/assets/fonts/` from the official Geist (1.9.2) and
Inter (4.1.1) releases, keeping only the characters the site displays (Latin, punctuation,
₹ € £, sub/superscripts such as CO₂, arrows, math symbols) plus the full weight axis and all
OpenType features. Result: Geist 37 KB + Geist Mono 38 KB (vs 67 KB + 69 KB originals), with
complete glyph coverage — Google Fonts' language subsets drop arrows and math symbols.
Both are SIL OFL 1.1; license texts ship in `public/fonts/`.

The two primary fonts are preloaded by a small Vite plugin (`vite.config.ts`), so they
download in parallel with the JavaScript. There are no third-party font requests.

## Labels

Terminal-style decorations were removed from visible text only — `[RESET_DEFAULTS]` →
`RESET DEFAULTS`, `01 // BARRIER` → `01 · BARRIER` — with identical wording. Program values
such as `'TIME_CHARTER'` are untouched.

## Loading strategy

1. **First paint:** navbar, welcome screen (ocean scene + SHIPLOOP title).
2. **Next frame:** the 60-second explainer (a same-height placeholder holds its space).
3. **Background:** every later chapter lives in one chunk (`src/sections.ts`) and mounts one
   chapter per frame-separated task, in page order — all chapters are present within ~2 s.
4. **Jumps:** choosing a chapter that hasn't mounted yet mounts everything at once, then
   scrolls; a final check settles exactly on the chapter opener.

Vendor code is split into long-cacheable chunks (`react`, `motion`, `icons`, `vendor`).

Animations are budgeted: the ocean canvases run at ~30 fps, pre-render their static layers,
batch their strokes, cap pixel density, and pause when off-screen or covered; the
foreground waves animate on the GPU compositor.

## Measured (Lighthouse 12.6, same machine, Nov 2026)

| | Before | After |
|---|---|---|
| Mobile performance | 52 | 84–86 |
| Mobile total blocking time | 1,970 ms | 200–270 ms |
| Mobile FCP / LCP | 2.7 s / 4.3 s | 2.0 s / 3.5 s |
| Desktop performance | 91 | 98–100 |
| Accessibility | 89 | 100 |
| Best practices | 96 | 100 |
| Total transfer | 376 KB | 369 KB |

## Accessibility

All 18 sliders have accessible names matching their visible labels; heading levels are
sequential; contrast meets WCAG AA; a favicon removes the console 404; reduced-motion users
get static backgrounds.
