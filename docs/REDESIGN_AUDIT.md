# SHIPLOOP — repository audit before the immersive redesign

Phase 1 of the immersive redesign: a read-only inventory of the existing site, taken from commit `807503f` (v3) before any file was changed. The empty `shiploop-awwwards-redesign` repository was seeded with that history, so every earlier version is still in `git log`.

## 1. Repository structure

| Area | Files | Notes |
|---|---|---|
| App shell | `src/App.tsx`, `src/main.tsx`, `src/sections.ts` | One page. The hero and explainer render first; every other chapter lives in one lazy chunk and mounts one per frame. |
| Financial engine | `src/logic/financialModel.ts` (`calculateSimulation`) | The only place savings, repayment, profit sharing, DSCR, CO₂ and the CII heuristic are calculated. |
| Analysis layer | `src/logic/projectAnalysis.ts` | Cash flows over the project life, scenarios, sensitivity, financing matrix, screening. It calls `calculateSimulation` and never re-implements it. |
| Other models | `src/logic/carbonComplianceModel.ts`, `src/logic/riskModel.ts` | Carbon & compliance calculator; Risk Lab stress test. |
| Unused | `src/logic/emissionsModel.ts`, `src/api/futureBackendMock.ts`, `src/presentation/*`, `src/components/PresentationModeOverlay.tsx` | Nothing imports them. Left untouched. |
| Data | `src/data/demoData.ts`, `feetData.ts`, `indiaFinance.ts`, `references.ts` (48 records), `storyGuide.ts`, `marketReference.ts` | Single sources of truth for defaults, FEET, India, evidence and chapter copy. |
| UI | `src/components/**` | Chapters, calculator (`calculator/*`), FEET (`feet/*`), India (`india/*`), shared kit (`ui/kit.tsx`), UX helpers (`ux/*`). |
| Styles | `src/index.css` | Tailwind v4 `@theme` tokens, self-hosted Manrope / Inter / IBM Plex Mono. |
| Deployment | `vite.config.ts` (`base: './'`), `.github/workflows/deploy.yml` | GitHub Pages through Actions; relative asset paths work under any repository name. |

## 2. Chapters on the page (v3)

| # | id | Component | Status |
|---|---|---|---|
| 00 | `intro` | `CinematicIntro` → `HeroGate` (headline, base-case figures, CTAs) plus a 12-scene auto-playing film with optional audio | Functional |
| ★ | `how-it-works` | `HowItWorks` — 500vh scroll explainer, six steps | Functional |
| 01 | `problem` | `TheProblem` — three barriers, status-quo stream, structural tension | Functional (static) |
| 02 | `insight` | `TheInsight` — fuel → cash → repayment | Functional (static) |
| 03 | `engine` | `LoopEngine` — six-stage loop, play button | Functional |
| 04 | `simulator` | `VesselSimulator` — inputs A/B/C, live summary, 5 charts, financing comparison and structure, vessel comparison, repayment replay, carbon & compliance calculator, assumptions, printable report | Functional |
| 05 | `waterfall` | `FinancialWaterfall` | Functional |
| 06 | `charter` | `CharterSimulator` | Functional |
| 07 | `verification` | `VerificationLayer` — pipeline, normalised baseline chart (illustrative data), verification record | Functional |
| 08 | `feet` | `FeetBenchmark` — facts, six-stage flow, evidence, FEET vs SHIPLOOP | Functional |
| 09 | `risk` | `RiskLab` — stress sliders, presets, safety nets | Functional |
| 10 | `india` | `GlobalAndIndia` — five-stage bankability, financing pathways, policy, roles, lender protections, deployment, port clusters | Functional |
| 11 | `ecosystem` | `EcosystemAndBusiness` | Functional (static) |
| 12 | `scale` | `ScaleSimulator` | Functional |
| 13 | `aha-cta` | `AhaAndFinalCTA` | Functional |
| 14 | `closing` | `ClosingSequence` — scroll animation, no QR code | Functional |
| — | drawers | `SourceDrawer`, `GlossaryDrawer`, `RetrofitReport` | Functional |

The left scrolling sidebar and the QR-code ending were already removed in v3. The bottom-right `ChapterDock` is the right-corner scroll control the brief asks to keep.

## 3. Financial engine — preserved unchanged

**Inputs (`SimulationParams`) and defaults (`DEMO_DATA.defaultSimulationParams`)**

| Input | Default | Calculator range |
|---|---|---|
| Annual fuel consumption | 10,000 t/yr | 3,000–25,000 |
| Fuel price (VLSFO) | ₹67,500 /t | 35,000–85,000 |
| Operating days | 300 | 150–365 |
| Retrofit CAPEX | ₹30.0 Cr | 2–50 |
| Fuel-efficiency improvement | 7.5 % | 5–30 |
| Financed share | 100 % | 50–100 |
| Repayment period (base loan term) | 6 years | 2–10 |
| Interest rate | 0 % p.a. | 0–15 |
| Additional profit period (after 100 % principal repaid) | 0 months | 0–36 |
| Lender share during that period | 90 % (owner 10 %) | 0–100 |
| Charter type | Voyage | Voyage / Time / Bareboat / COA |
| Charterer savings share (time and bareboat charters) | 50 % | 10–80 |
| Scenario | Base | Conservative ×0.85 efficiency, ×0.90 price · Optimistic ×1.12, ×1.08 |

Analysis-layer options (defaults reproduce the core model): project lifetime 10 years, maintenance ₹0/yr, extra downtime 0 days.

**Formulas (`calculateSimulation`)**
- Fuel saved = consumption × effective efficiency. Gross savings (₹ Cr) = fuel saved × effective price ÷ 10⁷.
- Charter deduction: time and bareboat charters pass the charterer's share; voyage charters and COAs pass nothing. Available verified savings = gross − deduction.
- Financed = CAPEX × financed %. Repayment is an annuity at the monthly rate over the base term, or straight-line when interest is 0 %.
- Owner surplus during the term = max(0, available − annual repayment).
- Additional profit = available × (months ÷ 12), split lender / owner by the share setting. It applies only after 100 % of principal is repaid.
- Lender return = principal + interest + additional lender profit. Annualised yield = net gain ÷ financed ÷ total timeline.
- Owner 10-year benefit = term surplus + owner's additional share + full savings for the remaining years.
- Payback = CAPEX ÷ gross savings. DSCR = available ÷ annual repayment. CO₂ = fuel saved × 3.114. The CII shift is a heuristic: below 12 % D→C, 12 % or more D→B, 18 % or more E→A. The verification fee is 4 % of gross savings (reported only, not deducted).

**Brief versus repository.** Every demonstration assumption in the brief matches the code: 75,000 DWT Panamax bulk carrier, four medium Flettner rotors, ₹30 Cr, 7.5 %, ₹67,500/t, 0–15 % interest, 0–36 month additional profit period only after full repayment, 90 / 10 lender / owner split. No difference was found.

## 4. Content and claims to review (flagged, not silently changed)

| # | Where | Issue | Handling in the redesign |
|---|---|---|---|
| F1 | Film scene 5: "fuel accounts for 50%–60% of voyage operating cost"; Problem chapter: "50–65%" | The two figures contradict each other, and the only cited source (MARKET-001) covers fuel prices, not cost share. | The story uses the film's unsourced qualitative line, "fuel is the single largest component of it". The percentage is left out until a source is chosen. |
| F2 | Film scene 7: "Retrofits can reduce energy demand by 12%–18%" | No source attached. | Replaced in the story by the calculator's own reference points (~5 % PBCF, 7.5 % four rotors, ~20 % wind + air lubrication, source TECH-001). |
| F3 | Explainer: "owner keeps the savings — forever"; "never cost the owner cash upfront" | "Forever" overstates the equipment life. The upfront claim holds only at 100 % financing. | Reworded to "after repayment" and "when 100 % is financed". |
| F4 | Problem: "Commercial banks refuse to finance…", "Owners have zero financial incentive…" | Absolute wording. | Softened to "struggle to underwrite" and "little direct incentive". The meaning is unchanged. |
| F5 | CII "D → C" | A heuristic in the model, not a CII calculation. | Labelled "indicative" wherever it is shown. |
| F6 | Explainer: "Sensors prove the saving is real… inspector certifies" | Implies live integrations. SHIPLOOP has no sensor integration; the verifier, not SHIPLOOP, would verify. | Worded as a proposed process. |
| F7 | Carbon-calculator FX defaults (€90, £107, $84) versus ₹92.7/$ elsewhere | Carried over from v3, already flagged. | Unchanged, still editable. |

## 5. Libraries and assets

React 19, Vite 6, Tailwind v4, motion 12 (scroll-linked animation, springs, layout), Recharts 3, lucide-react. Fonts are self-hosted subsets. There are no images; every vessel is the `RealisticShip` SVG. `@google/genai`, `express` and `dotenv` are listed in package.json but not imported by the client build. The redesign adds **three.js 0.170** for the vessel stage, loaded lazily.

## 6. Technical risks

1. **WebGL cost on phones.** Lazy-load the stage, add a quality tier and a DPR cap, pause when hidden, and fall back to the SVG vessel.
2. **Scroll-linked opacity in Motion** drifts outside its input range (fixed in v3 with `useProgressRange`). The new scroll scenes use it too.
3. **Lazy chapter mounting** shifts the page height while chapters mount. Stage keyframes are measured from the live DOM and re-measured on resize and layout changes.
4. **Tests use element ids** (`slider-*`, `btn-preset-*`, `calc-*`, chapter ids). Kept wherever the component survives.
5. **Font subsets** cover Latin plus listed symbols. New copy avoids characters outside the subset.

## 7. Decisions made during the build that need approval

| # | Decision | Why |
|---|---|---|
| D1 | The 12-scene auto-playing film (and its optional audio) is retired. Its narrative now plays under the visitor's scroll in chapters 01–04 (`src/data/storyContent.ts`). | One continuous experience; the film duplicated the story. |
| D2 | The finale shows the visitor's own **modelled** scenario: fuel saved, CO₂ avoided, fuel cost saved and 10-year owner benefit. v3's ending showed no figures. Each figure is labelled "modelled … not measured" and "reduced, not eliminated". | The brief asks that "the financial value of the retrofit becomes visible". |
| D3 | Hero copy follows the brief: "A smarter way to evaluate…", with CTAs "Explore SHIPLOOP" and "Explore the financial model". v3's line "Evaluate maritime retrofit opportunities through transparent performance modelling and financial analysis." was replaced. | Brief wording. |
| D4 | The India pathway grew from five stages to eight by splitting the v3 stages. Every item, question and limit is kept. | Brief sequence. |
| D5 | The FEET chapter's six-stage party diagram became an eight-stage FEET-versus-SHIPLOOP journey. All FEET facts, titles, flows and caveats are kept; stages with no public FEET information say so. | Brief sequence; clear benchmark/proposal split. |
| D6 | The calculator inputs are grouped as Steps 1–3 with Step 4 Live results. "Financing assumptions" was renamed "Financial structure". Field ids, ranges, defaults and handlers are unchanged. | Brief structure. |
| D7 | Superseded components (`CinematicIntro`, `HeroGate`, `HowItWorks`, `TheProblem`, `TheInsight`, `ClosingSequence`, `AhaAndFinalCTA`, `feet/FeetFlow`) are no longer rendered. They are kept in the tree because the unused `src/presentation` folder still imports some of them. | Avoid deleting pre-existing code. |
| D8 | The 3D exhaust is shown visibly lighter after the retrofit, but never gone. The scene is illustrative; the modelled reduction is 7.5% fuel. | Visual storytelling; captioned in the finale. |

## 8. Verification summary (this build)

- Financial model: `src/logic`, `src/types` and `demoData.ts` are byte-identical to v3. A 3,888-case regression gives identical output.
- Calculator: 12 input scenarios × 5 output groups (live summary, assumptions, financing comparison, scenarios, inputs) are identical to the v3 build (60 / 60).
- Calculator interaction suite: 21 / 21. Component interaction suite (FEET, India, charter, risk, scale, closing, reduced motion): 63 / 63, no console errors.
- Navigation (menu, acts, keyboard, dock) passes. No horizontal overflow at 1440, 1280, 1024, 820 and 390 px.
- Content: 368 of 437 v3 sentences appear verbatim. Every other one was reworded (listed above), shows only once a tab is opened, or was a retired hero or film line.
