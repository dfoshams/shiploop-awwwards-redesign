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
- There is **no left-hand scroll rail**: content uses the full width. Chapter navigation lives in
  the bottom-right chapter dock (previous / current chapter / next), which hides itself during
  the closing sequence.
- Footer: product links, evidence & help, presentation mode. Presentation mode has a visible
  “Exit presentation” button as well as <kbd>Esc</kbd>.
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

## Story chapters (after the calculator)

Every chapter after the calculator is built from one small kit, `src/components/ui/kit.tsx`, and
the `story-*` / `ui-*` classes in `src/index.css`:

| Piece | Use |
|---|---|
| `SectionShell` | Chapter wrapper: eyebrow, `h2` title, lede, optional aside. Fixed vertical rhythm and max width. |
| `SubHeading` | Sub-section header inside a chapter. |
| `StatusBadge` | The only way a status is shown: `confirmed`, `potential` (“Potentially relevant — eligibility requires confirmation”), `proposed` (SHIPLOOP proposal), `illustrative`, `target`, `draft`, `na`, `model`. |
| `Metric`, `RangeField`, `Caveat`, `Bullets` | Figures in IBM Plex Mono with units; sliders with ticks; the caveat line used under every modelled or illustrative block. |
| `StageRail` + `useAutoAdvance` | Clickable stage rail (ARIA tablist, arrow / Home / End keys) with an animated fill and travelling dot. Auto-advances only while on screen, pauses on hover, focus or any click, and never runs under reduced motion. Below 640 px the stage names under the dots are visually hidden (still read by screen readers) and the active stage is shown as a caption. |

Interactive rails using it: M&V pipeline (`mv`), FEET flow (`feet-flow`), India bankability
(`bank`), deployment phases (`deploy`).

Rules:

- One accent (cyan `#22d3ee`) for selection and live data; green / amber / red only for
  status (coverage bands, badges). Flow diagrams use money = cyan, equipment = indigo,
  data = green, and always show a legend.
- Cards are flat hairline panels (`ui-card`); no glass, no gradient fills, no decorative
  corner ornaments.
- Anything not confirmed by a source carries a badge or a caveat. SHIPLOOP is described only
  as a coordination and data layer — never as a lender, verifier, certifier or guarantor.

## Closing sequence

`src/components/ClosingSequence.tsx` replaces the old QR page. A 460 vh scroll-driven section
with a sticky stage and four scenes: the problem → SHIPLOOP → three outcomes (save money,
protect the environment, improve efficiency) → the brand line “Better economics. Smarter
shipping. A cleaner tomorrow.” with calls to action. It shows no figures. Under reduced
motion it renders a short static version.

**Scroll-linked opacity:** Motion hands scroll-linked opacity to a native
Scroll/ViewTimeline animation and emits only the keyframes inside the input range, so a fade
like `[0.5, 0.58] → [1, 0]` drifts back to its starting value by the end of the scroll. Use
`useProgressRange` (`src/components/ux/useProgressRange.ts`), which pins keyframes at 0 and 1,
for any scroll-progress transform whose start and end values differ.

## Measured (Lighthouse 12.6, same machine, Nov 2026)

| | Original site | v2 | v3 (this version) |
|---|---|---|---|
| Mobile performance | 52 | 90 | 86–89 |
| Mobile total blocking time | 1,970 ms | 150–240 ms | 220–340 ms |
| Mobile FCP / LCP | 2.7 s / 4.3 s | 2.2 s / 2.7–3.0 s | 2.2–2.3 s / 2.8–2.9 s |
| Desktop performance | 91 | 99 | 100 |
| Accessibility · Best practices · SEO | 89 · 96 · — | 100 · 100 · 100 | 100 · 100 · 100 |
| Cumulative layout shift | — | 0 | 0 |

v3 adds five interactive chapters (FEET flow, bankability pathway, financing pathways,
deployment phases, closing sequence), which costs a little main-thread time on a throttled
mobile profile.

## Immersive layer (Awwwards redesign, November 2026)

The site is one continuous voyage. See `docs/EXPERIENCE_ARCHITECTURE.md` for the journey and
`docs/REDESIGN_AUDIT.md` for what was preserved and what needs approval.

### Vessel stage — `src/stage/`

| File | Role |
|---|---|
| `director.ts` | Chapters register keyframes (`cam`, `target`, `fov`, `mood`, `rotors`, `spin`, `smoke`, `ring`, `ringStep`, `wind`, `opacity`, `glow`…) against their own scroll range (`pin` = progress through a sticky chapter, `pass` = enter → exit). The director measures them from the live DOM and blends neighbours with smoothstep. Reduced motion cuts between keyframes instead. Also holds the anchor registry for labels pinned to the ship. |
| `VesselStage.tsx` | Fixed canvas + CSS atmosphere + SVG fallback. Loads `scene/createScene` after first paint (idle callback). Stops rendering while hidden, in background tabs, and when nothing changes under reduced motion. Software renderers (SwiftShader, llvmpipe) and sustained slow frames drop to DPR 1, then to the static stage. `?gl=force` / `?gl=off` override for testing. `StageLabel` portals a label to a point on the ship. |
| `scene/vessel.ts` | Procedural 225 m Panamax bulk carrier: lofted hull with boot-top, sheer and forecastle, seven peaked hatch covers, accommodation with window bands, raked funnel, four 24 m × 4 m Flettner rotors on the centreline (they scale up from the deck), navigation lights, boot-line glow strip. |
| `scene/shaders.ts` | Sky (three-stop gradient, sun, clouds, stars), ocean (four Gerstner waves, distance-faded ripples, Fresnel sky reflection, sun glitter, Kelvin-style wake, hull-side and bow foam, horizon fog), stateless exhaust particles, loop ring, wind streamlines. |
| `scene/createScene.ts` | Renderer (ACES, sRGB), moods (0 dusk → 1 blue hour → 2 dawn), CPU wave sampling for heave/pitch/roll, damped camera, portrait reframing, pointer parallax, projection for labels. |

Quality tiers: phones and low-memory devices get DPR ≤ 1.25, a 150² ocean, 46 exhaust particles and no wind lines; desktops DPR ≤ 1.75, 300², 110 particles, wind lines. three.js is its own lazy chunk (≈121 KB gzip).

### Story chapters — `src/story/`

Pinned scenes (`.story-pin` > `.story-sticky`) whose **beats** (`kit.tsx · Beat`) fade and rise over a progress range. Text always stays in the accessibility tree; only a visible beat takes pointer input; a beat whose control has keyboard focus shows itself. Narrative copy lives in `src/data/storyContent.ts`; every figure is computed from the live model.

| Chapter | Pinned height (desktop / phone) |
|---|---|
| Opening | 190vh / 165vh |
| Problem | 400vh / 330vh |
| Vessel | 300vh / 240vh |
| Retrofit | 440vh / 360vh |
| Mechanism | 560vh / 440vh |
| Hand-off | 210vh / 180vh |
| Finale | 620vh / 520vh |

Micro-interactions: magnetic primary CTAs and a cursor ring in the story chapters only (fine pointers, motion allowed); masked word and line reveals; spring-tweened figures (`AnimatedNumber`).

### Measured (production build, Lighthouse 12.6, this environment)

| | Mobile | Desktop |
|---|---|---|
| Performance | 89–90 | 100 |
| Accessibility · best practices · SEO | 100 · 100 · 100 | 100 · 100 · 100 |
| FCP / LCP | 2.3 s / 3.0 s | 0.5 s / 0.6 s |
| TBT · CLS | 150–210 ms · 0 | 0 ms · 0 |

The headless browser renders WebGL in software, so Lighthouse measured the static-stage path; the 3D chunk loads only after the first paint on hardware GPUs.
