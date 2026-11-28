# SHIPLOOP — Data accuracy audit (November 2026)

Every factual claim shown on the site was checked against public sources.
**No calculation was changed.** A regression test ran the financial model,
carbon-compliance model and stress-test model on 3,888 input combinations
before and after the edits — the outputs are byte-for-byte identical.

## 1. Corrections made (text only — no effect on calculations)

| Where | Was | Now | Source |
|---|---|---|---|
| Maritime India Vision 2030 (evidence INDIA-001, glossary) | "30% reduction in carbon emissions per ton-km across coastal and ocean vessels by 2030" | 30% cut in carbon intensity **per tonne of cargo handled at ports** by 2030, 70% by 2047 (baseline FY 2022-23) | Harit Sagar Green Port Guidelines, MoPSW |
| Maritime Development Fund (INDIA-002) | "proposed ₹25,000–30,000 Cr" | **Approved** ₹25,000 Cr on 24 Sep 2025 (₹20,000 Cr Maritime Investment Fund + ₹5,000 Cr Interest Incentivisation Fund), runs to 2036 | PIB Cabinet release; MoPSW MDF guidelines |
| Interest Incentivisation Fund (INDIA-IIF) | "applicability includes loans to Indian shipyards" | Interest incentive of up to 3% to lenders on eligible maritime loans | Cabinet release coverage |
| IMO Net-Zero Framework (REG-IMONET-001, glossary) | "under negotiation, anticipated 2027+" | Draft approved MEPC 83 (Apr 2025); adoption adjourned one year (Oct 2025); decision scheduled MEPC 85 / ES.2, 30 Nov – 4 Dec 2026; not in force | IMO; Global Maritime Forum |
| UK ETS (REG-UKETS-001) | general statement | From 1 Jul 2026: cargo & passenger ships ≥5,000 GT on domestic UK voyages and at berth; offshore from 1 Jan 2027; first surrender 2028 | UK ETS Authority response (Nov 2025); DNV |
| FEET fund close (FEET-001, references) | "initial closing", source pending | Closed 20 Nov 2025 with commitments up to US$35M (above initial target) | GCMD / AIM Horizon press release |
| FEET capital stack (FEET-002 reference) | "senior commercial debt (ING, DBS)" | DBS and ING (coordinating bank) agreed **in principle** to provide senior debt | Same press release; ING statement |
| FEET legal structure (FEET-004 + 3 components) | "Unsecured, off-balance-sheet leases… avoids subordination disputes" (marked VERIFIED) | **Equipment lease**: FEET buys and leases the equipment; detailed security terms are not public | Maritime Executive; Riviera |
| FEET 7.2% pilot (FEET-006) | "monitored oil-tanker pilot", source pending | Suction sails on product tanker *Pacific Sentinel*; mean power saving 7.2% (95% CI 6.2–8.2%), negative in near-headwinds | GCMD & EPS case study |
| Adoption gap "~270 of ~60,000" (FEET-007) | "discussed in GCMD context", source pending | Labelled **compiled estimate**: ~116 wind-assisted ships (IWSA 2026) + 160+ air-lubricated (Silverstream 2026) vs ~56,500–60,000 fleet | IWSA; Silverstream |
| India coastline (India section ×2) | 7,517 km | **11,098 km** (official re-assessment by NHO / Survey of India) | Ministry of Earth Sciences, Lok Sabha answer, Dec 2025 |
| USD conversions (Problem, Intro, Scale, references) | Three different implied rates: ₹95.5, ₹84, ₹83.5 per US$ | One reference rate, **₹92.7 / US$** (Nov 2026), in `src/data/marketReference.ts` | Interbank mid-market, 20–22 Nov 2026 |
| VLSFO price claim (MARKET-001) | "$550–800/MT (~₹45,000–75,000)" | Singapore VLSFO ~$842/MT (≈ ₹78,000) on 20 Nov 2026 after a ~$1,020 peak on 30 Oct 2026; model default ₹67,500 is conservative | Ship & Bunker; ENGINE |
| FEET source links | 7 × "SOURCE LINK PENDING" | Real URLs | — |

## 1b. Broken source links repaired

Six source buttons pointed at evidence IDs that did not exist, so clicking them opened an empty source panel:

| Button | Old ID | Now points to |
|---|---|---|
| Verification pipeline "Class audit", ecosystem "Verifier", banking "Independent verifier" | `REGULATORY-001` | `VERIFICATION-002` (classification-society / ISO 19030 verification) |
| Risk Lab "Fuel price volatility shock" | `FUEL-001` | `RISK-001` (fuel price volatility) |
| Simulator "Loan interest rate" | `FIN-002` | `INDIA-IIF` (Interest Incentivisation Fund) |
| FEET mechanism chart (×4), FEET data cards | `GCMD-001`, `BENCHMARK-001` | `FEET-001` (FEET fund) |
| FEET "Empirical pilot telemetry" | `BENCHMARK-001` | **new** `FEET-PILOT-001` (GCMD/EPS *Pacific Sentinel* case study) |
| FEET "Market adoption signal" | `BENCHMARK-001` | **new** `MARKET-003` (IWSA + Silverstream counts) |
| Scale "Annual CO₂e avoided" | `IMO-001` | **new** `EMISSIONS-001` (IMO Cf conversion factors) |
| Simulator "CII carbon rating" (×2) | `POLICY-001` (GHG baseline study) | `POLICY-002` (MARPOL Annex VI CII rule) |

## 2. Confirmed as accurate (no change needed)

- FEET: up to 100% upfront financing, pay-as-you-save, US$500M / ~200 ships target by 2030.
- EU ETS: ≥5,000 GT; 100% intra-EU / 50% extra-EU; surrender 40% (2024) → 70% (2025) → 100% (2026).
- FuelEU Maritime: –2% GHG intensity from 2025 rising to –80% by 2050.
- Fourth IMO GHG Study: ~1,076 Mt GHG (2018), ~2.9% of global emissions.
- UNCTAD fleet: ~105,000 ships ≥100 GT, ~2.2–2.3 bn DWT.
- Internal consistency of the model: e.g. 10-year owner benefit ₹20.63 Cr = 6 × ₹0.06 Cr + 4 × ₹5.06 Cr; CO₂ avoided 750 t × 3.114 = 2,336 t.

## 3. Model inputs that are out of date — **your decision** (not changed)

Changing these would change the site's calculated numbers, so they were left exactly as they are:

| Input | Current value in model | Market value (Nov 2026) | Effect if updated |
|---|---|---|---|
| VLSFO price (default) | ₹67,500 / t | ~₹78,000 / t ($842 × 92.7) | Annual savings ₹5.06 Cr → ~₹5.85 Cr; loan repaid faster |
| Carbon calculator FX | EUR ₹90, GBP ₹107, USD ₹84 | USD ≈ ₹92.7; EUR ≈ ₹105–107 | EU ETS savings in ₹ rise ~17% |
| EU ETS allowance price | €75 / t | ~€86–90 / t | EU ETS savings rise ~15–20% |
| CO₂ factor for VLSFO | 3.114 (IMO factor for HFO) | 3.114 or 3.151 (LFO) depending on fuel classification | ±1% on CO₂ figures |
| CII before/after rule | D→C (<12%), D→B (12–18%), E→A (≥18%) | Real CII depends on ship type, size and year | Illustrative only — labelled as such |

## v3 update (November 2026)

Text-only corrections made while redesigning the chapters after the calculator. No model,
formula or default input changed (full model regression is byte-identical to v2).

| Where | Was | Now | Why |
|---|---|---|---|
| Interest Incentivisation Fund (INDIA-IIF) | “up to 3% interest incentive” (row above) | Purpose only; rate not stated; retrofit eligibility **not confirmed** | The 3% figure could not be traced to a primary source in this pass. Supersedes the row in section 1. |
| India chapter — lender defence | “>2.5× DSCR standard”, “Target >1.5×” | Coverage shown with the site’s bands (≥1.35 optimal, ≥1.05 moderate, ≥0.85 vulnerable) | No source for either threshold. |
| India chapter — senior debt card | “100% non-recourse financing” | Removed; financing terms described as case-by-case | Not a confirmed product; recourse terms are negotiated. |
| Bareboat charter ledger | “non-recourse” | Equity = CAPEX × (100 − LTV)%, no recourse claim | Same reason. |
| Ecosystem chapter | “2.5–4× coverage” | Removed | Unsupported. |
| Risk lab | “Threshold 1.15× min” | Coverage band text | Threshold had no source. |
| Verification chapter | Hash-style certificate ID; named verifier implied as partner | Illustrative record, no hash; “e.g. DNV, BV — no partnership implied” | Avoid implying a real certificate or partnership. |
| Loop engine — verify / repay | SHIPLOOP issuing verification and moving money | Independent verifier issues the statement; escrow trustee / lender releases payments; SHIPLOOP calculates | SHIPLOOP is not a verifier, bank or certifier. |
| FEET facts | — | Added FEET-009 (capital providers) and FEET-010 (first projects); lease, unsecured, nominal-fee transfer per Riviera | Sourced additions. |
| Evidence library | 31 records | 48 records grouped by theme, each with “what it supports” | New Indian, FEET and academic sources; see `docs/INDIA_FINANCE_RESEARCH.md`. |
| Closing | QR code page | Closing animation with no figures | Requested; QR libraries removed. |
