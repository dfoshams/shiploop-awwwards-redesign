# SHIPLOOP — experience architecture (immersive redesign)

Phases 2 and 3 of the redesign brief: the visitor journey, how the vessel anchors it, and the build plan.

## The idea: one voyage, one vessel

The whole site is a single scroll down one page. A fixed WebGL stage sits behind the content and holds the **same vessel** for the whole page: a 75,000 DWT Panamax bulk carrier, modelled procedurally in three.js, on a shaded ocean under a sky that changes from dusk to night to dawn.

Every story chapter registers **keyframes** with a scene director:

- camera position and target;
- mood (sky, sun and fog);
- rotor deployment and spin;
- exhaust level;
- the loop ring;
- stage opacity.

The director converts scroll position into a blend between neighbouring keyframes. The camera follows that blend with critical damping, so the motion stays fluid without scroll-jacking: native scrolling, keyboard and assistive technology keep working.

Product chapters (calculator, FEET, India, trust, sources) slide over the stage on opaque surfaces. The stage then fades out and **stops rendering**. It returns for the closing, at dawn.

```
 intro ─ problem ─ fuel story ─ retrofit ─ mechanism ─ handoff │ calculator ─ results │ FEET ─ India │ trust ─ sources │ closing
 └──────────── 3D stage visible, scroll-driven camera ──────────┘   stage paused under opaque surfaces            └ stage returns
```

## Journey and content mapping

| # | Chapter (id) | 3D stage | Content reused |
|---|---|---|---|
| 1 | Opening (`intro`) | Dusk, wide low shot; the vessel crosses and the camera dollies in. Pointer parallax on desktop. | Hero headline, the brief's supporting line and CTAs, base-case figures from the model |
| 2 | The maritime problem (`problem`) | Camera tracks along the hull to the funnel; heavy exhaust | Film scenes 1–4, the three barriers (FIN-001, RISK-001, CHARTER-001), status-quo stream, structural tension |
| 3 | Vessel & fuel (`vessel`) | Broadside view; live data labels anchored to the ship | Film scene 5: 10,000 t/yr, ₹67,500/t, 300 days, ≈33.3 t/day, ₹67.5 Cr fuel bill. All values come from `params`. |
| 4 | Retrofit technology (`retrofit`) | Four Flettner rotors rise and spin; exhaust eases (illustrative) | Film scenes 6–10, `TheInsight`, the calculator's technology reference points, the CAPEX gap |
| 5 | Pay-as-you-save mechanism (`how-it-works`, `engine`) | Aerial view; a six-node loop ring around the ship lights up with scroll | `HowItWorks` six steps (pinned, scroll-driven), then the interactive `LoopEngine` |
| — | Handoff | Camera lowers to the bow; the vessel's data detach and settle into the calculator's spec strip; the ocean surface rises into the calculator panel | Live `params` |
| 6 | Calculator (`simulator`) | Paused | `CalculatorInputs` regrouped into **Step 1 Vessel profile · Step 2 Retrofit configuration · Step 3 Financial structure**, with **Step 4 Live results** (`LiveSummary`) sticky beside them. Same fields, ids and handlers. |
| 7 | Results & scenarios (`calc-analysis`, `waterfall`, `charter`) | Paused | All five charts, scenarios, sensitivity, financing comparison and structure, vessel comparison, replay, carbon & compliance calculator, assumptions, waterfall, charter simulator |
| 8 | FEET (`feet`) | Paused | Facts, an **8-stage interactive flow** (built from `FEET_FLOW`, comparison dimensions and SHIPLOOP layers), evidence, FEET vs SHIPLOOP |
| 9 | India (`india`, `ecosystem`, `scale`) | Paused | An **8-step bankability pathway** (built from the five v3 stages plus deployment phases), financing-channel explorer with an instrument-type and eligibility taxonomy, policy, roles, protections, deployment, ports, ecosystem, scale |
| 10 | Verification, risks & evidence (`verification`, `risk`) | Paused | New measurement-variables network and four savings levels, then `VerificationLayer` and `RiskLab` |
| 11 | Sources (`sources`) | Paused | New evidence library with the 48 records in 10 themes, search, provenance (original or v3 research) and original URLs |
| 12 | Closing (`closing`) | Dawn; rotors spinning, a lighter wake and lower exhaust (reduced, not zero), data rings, then a wide horizon | Problem → retrofit → value from the visitor's modelled scenario → Save money · Protect the environment · Improve efficiency → final headline → brand reveal. Includes the `aha-cta` thesis and CTAs. |

The 12-scene auto-playing film is retired. Its narrative now plays under the visitor's own scroll in chapters 2–5, and every statement is kept or flagged (see REDESIGN_AUDIT §4).

## How the story becomes the calculator

1. The vessel's data labels in chapters 3–4 are **the calculator's live inputs**. Change fuel price in the calculator, scroll back up, and the ship shows the new value.
2. The handoff scene moves those labels from their projected positions on the ship into a five-figure spec strip. That strip is the top edge of the calculator.
3. The calculator's surface enters with a wave-shaped edge, as if the ocean were becoming the instrument panel.
4. Results animate with spring-tweened numbers. Charts are the existing Recharts components, fed by `analyseProject` and the other analysis functions.
5. The closing reads the same state, so the visitor's own modelled scenario (fuel saved, CO₂ avoided, savings per year) is what "becomes visible". It is clearly labelled as modelled.

## Technology choices

| Need | Choice | Why |
|---|---|---|
| Vessel, ocean, sky | **three.js** (imperative, one canvas, lazy chunk) | Physically based lighting and custom shaders at a small API cost. No React Three Fiber: one long-lived scene does not need a reconciler, and the bundle stays smaller. |
| Scroll-linked HTML motion, springs, layout | **motion** (already installed) | Covers pinned scrubbing, kinetic type and number tweening. GSAP would duplicate it. |
| Smooth scrolling | **None** (native scroll) | Damping on the camera gives the fluid feel without hijacking input. |
| Diagrams | SVG + motion | Crisp, accessible, cheap. |

## Performance, fallbacks and accessibility

- The stage chunk loads after the hero has painted (idle callback). The hero's headline is HTML and stays the largest contentful paint.
- **Quality tiers.** Phone: DPR ≤ 1.25, a coarser ocean, fewer particles, no wind lines. Desktop: DPR ≤ 1.75.
- Rendering stops when the stage is fully hidden, the tab is in the background, or nothing changes in reduced-motion mode.
- **No WebGL, or a load failure:** a CSS ocean with the existing `RealisticShip` SVG. Every figure is also in the HTML flow; the 3D labels are decorative duplicates (`aria-hidden`).
- **Reduced motion:** a still ocean, no rotor spin, camera cuts instead of flights, no kinetic type, numbers set instantly, no cursor or magnetic effects.
- **Mobile:** portrait camera framing, shorter pinned scenes, text over a gradient scrim, the calculator stacked with a sticky results bar, and pathways as tap-through vertical lists.

## Milestones

1. Foundation: journey registry, App order, atmosphere layer, nav and menu, motion primitives.
2. Stage: vessel, ocean, sky, rotors, exhaust, director, anchors, fallback, tiers.
3. Story chapters 1–5 and the handoff.
4. Calculator steps 1–4 and results.
5. FEET 8-stage, India 8-step, trust network, evidence library.
6. Closing in 3D, brand reveal, micro-interactions.
7. Verification: model regression, calculator DOM versus baseline, interaction suite, mobile, reduced motion, Lighthouse, Pages build.

Working financial logic is not rewritten. Restyled components keep their props, ids and handlers.
