# SHIPLOOP — Design system & engineering notes

The site reads as one product: a deep-navy enterprise analytics surface, flat hairline
panels, three typefaces with fixed roles, and motion that only ever explains something.

## Typography

| Role | Typeface | Token |
|---|---|---|
| Headings, wordmark, report titles | **Manrope** (variable 200–800) | `--font-display` |
| Body copy, UI, labels | **Inter** (variable 100–900, optical size fixed at 14) | `--font-sans` |
| Figures in the calculator, KPI tiles, tables | **IBM Plex Mono** (Regular, SemiBold) | `--font-mono` |

- Components never name a font: Tailwind's `font-sans` / `font-mono` and the `--font-display`
  rules in `src/index.css` resolve everything.
- All headings (`h1`–`h4`) use Manrope, sentence case, tight tracking (−0.025em at display
  sizes), `text-wrap: balance`. Paragraphs use `text-wrap: pretty`.
- Small ALL-CAPS labels render in Inter (weight 560, +0.06em tracking, case-sensitive
  punctuation) — never in the monospace face.
- Numbers use tabular figures everywhere (`font-variant-numeric: tabular-nums`).
- The opening screen uses Inter for its figures so the monospace face is not needed on
  first paint; Plex Mono loads with the calculator.

### Fonts are self-hosted and subset

`scripts/subset-fonts.sh` rebuilds `src/assets/fonts/` reproducibly (byte-identical output):
Inter 4.1 (instanced at opsz 14) 49 KB and Manrope 24 KB, keeping Latin, punctuation, ₹ € £,
CO₂-style sub/superscripts, arrows and math symbols with the full weight axis. IBM Plex
Mono ships as IBM's official, unmodified split files (Latin-1, Latin-2, Pi), because the
Reserved Font Name "Plex" means subset copies may not keep the name. All three are SIL OFL
1.1; licence texts are in `public/fonts/`. Inter and Manrope are preloaded by a small Vite
plugin (`vite.config.ts`). No third-party font requests.

## Colour

Tokens live in `@theme` in `src/index.css` and become Tailwind utilities (`bg-ink-900`,
`text-fg-muted`, `border-line`…).

| Token | Value | Use |
|---|---|---|
| `ink-950` | `#060e1b` | page, navigation |
| `ink-900` / `ink-850` / `ink-800` | `#0a1527` / `#0e1b31` / `#13233d` | surfaces, raised surfaces, controls |
| `line` / `line-strong` | slate at 14% / 26% | hairlines |
| `fg` / `fg-muted` / `fg-subtle` | `#e8eef6` / `#9aa8ba` / `#6f7e94` | primary / secondary / tertiary text |
| `accent` | `#22d3ee` | highlights, interactive data |
| `positive` / `warning` / `negative` | `#34d399` / `#f5b544` / `#f87171` | gains / assumptions & caution / losses & risk |

Charts use the validated data-viz palette in `src/components/calculator/charts/theme.tsx`
(categorical, ordinal and status ramps checked for contrast on `ink-900`). Status is never
shown by colour alone — every band also carries an icon and a word.

Restraint rules: no frosted glass, glow blobs, gradient text or pulsing text inside the page
(enforced by the "Consistency" block at the end of `src/index.css`); cards are flat
`ink-900` with a 1 px hairline and 10 px radius.

## Layout & navigation

- Header: Overview · Calculator · Analysis · Scenarios · Report · Story (chapter menu). Every
  item maps to a real section or workflow; anchors inside the calculator land just below the
  header. Below 1024 px the destinations move into the menu sheet.
- Footer: product links, evidence & help, presentation mode.
- Breakpoints tested: 1440, 1280, 1024, 820, 390 px wide — no horizontal scrolling.

## Opening screen

`src/components/ux/HeroGate.tsx` (scene 0 of the existing intro; the film is unchanged and
starts only when asked). Sequence: navy field → chart graticule and horizon draw in → the
Panamax bulk carrier sails in → brand → headline → supporting copy and actions → technical
callouts. Every figure is computed from the base case (`DEMO_DATA.defaultSimulationParams`
through `analyseProject`). Gentle scroll parallax; reduced-motion visitors get the finished
frame. The backdrop (`HeroScene.tsx`) is a 30 fps canvas that pauses when off-screen.

## Retrofit calculator

- `src/logic/projectAnalysis.ts` — analysis layer on top of the unchanged core model
  (`calculateSimulation`): year-by-year cash flows, payback, scenarios, sensitivity, financing
  matrix and structures, and the screening rule. Verified against the model: payback matches
  in 9,504 / 9,504 cases; 10-year owner cash flow matches to ±₹0.01 Cr (model rounding).
- `src/components/calculator/` — inputs (A Vessel · B Retrofit · C Financing), live summary,
  charts (Recharts, each with a table view), financing comparison, assumptions, report.
- Coverage bands are the Risk Lab's: optimal ≥ 1.35×, moderate 1.05–1.35×, vulnerable
  0.85–1.05×, deficit < 0.85×.
- Charts mount when they approach the viewport (their height is reserved), so their entrance
  animation plays when the reader arrives and the page loads lighter.

## Printable report

`RetrofitReport.tsx` opens a light "paper" preview (modal: focus moves in, the page behind is
inert, Esc closes). **Print / Save as PDF** uses the browser's print dialog; the print
stylesheet outputs only the report on A4 with page numbers.

## Keyboard

Page shortcuts (↑/↓ chapters, P present, G glossary, the film's controls) stand down while a
dialog is open or when the key belongs to a field, slider, radio group or chart
(`src/components/ux/keyboard.ts`). Radio groups follow the WAI-ARIA pattern (arrow keys,
roving tab stop).

## Loading strategy

1. **First paint:** navigation and the opening screen only.
2. **After the entrance (1.5 s, or on first scroll / key press):** the 60-second explainer
   renders (a same-height placeholder holds its place) and the chapter chunk
   (`src/sections.ts`, which also carries Recharts) is fetched, then chapters mount one per
   frame-separated task.
3. **Jumps:** choosing a chapter or opening the report fetches and mounts on demand, then
   scrolls; a final check settles on the target.

## Measured (Lighthouse 12.6, same machine, Nov 2026)

| | Original site | Previous version | This version |
|---|---|---|---|
| Mobile performance | 52 | 84–86 | 90 |
| Mobile total blocking time | 1,970 ms | 200–270 ms | 150–240 ms |
| Mobile FCP / LCP | 2.7 s / 4.3 s | 2.0 s / 3.5 s | 2.2 s / 2.7–3.0 s |
| Desktop performance | 91 | 98–100 | 99 |
| Accessibility · Best practices · SEO | 89 · 96 · — | 100 · 100 · — | 100 · 100 · 100 |
| Cumulative layout shift | — | 0 | 0 |
