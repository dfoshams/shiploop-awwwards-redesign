# India maritime retrofit finance — research notes (v3)

Research behind chapter 10 of the site (“From global proof to Indian deployment”). It records
what was found about Indian financing routes for energy-efficiency retrofits of existing ships,
how each item is labelled on the page, and what is still uncertain.

> **Headline finding.** No public Indian scheme was found that *explicitly* funds
> energy-efficiency retrofits of existing ships. The confirmed route today is ordinary
> commercial bank lending, approved case by case. Several instruments are *potentially
> relevant* — they exist, but whether a maritime retrofit qualifies has not been confirmed —
> and some policy items are still drafts. The page says this in the pathways panel.

## How it was researched

- Web searches in November 2026 for official pages (PIB, MoPSW, DG Shipping, RBI, DEA, SIDBI,
  SMFCL, IMO) and, where the primary page was not indexed, reputable reporting (marked “as
  reported” in the record).
- Every URL in the evidence library was copied from a search result. This environment’s network
  policy blocks direct HTTP requests, so **links were not opened live from here**; check them in a
  browser before relying on them. `shipmin.gov.in` could not be fetched at all.
- Nothing was inferred: where a source does not say retrofits are eligible, the record says
  “Not stated” or “Not confirmed”, never “eligible”.

## How statuses are labelled on the page

| Label | Meaning |
|---|---|
| Confirmed | A source states it exists and applies as described. |
| Potentially relevant — eligibility requires confirmation | It exists, but no source confirms a maritime retrofit qualifies. |
| Draft | Published for consultation; not in force. |
| Proposed by SHIPLOOP | SHIPLOOP’s own proposal (e.g. the savings-backed SPV); not an existing product. |
| Not directly applicable | Exists, but designed for something else (new builds, MSMEs, inland vessels). |
| Illustrative | Planning estimate for this prototype (port figures, sample vessel profiles). |

## What remains uncertain

1. **Maritime Development Fund** (Maritime Investment Fund and Interest Incentivisation Fund):
   announced in the Sep 2025 package; operating rules were not found, so retrofit eligibility
   is *not confirmed*. An earlier “3% interest subvention” figure on the site could not be
   verified and was removed.
2. **Infrastructure status for large ships** (Harmonised Master List, Sep 2025): the primary
   notification text was not retrieved; criteria come from legal-firm reporting. Whether
   retrofit capex is covered is not stated.
3. **RBI green deposits / Climate Finance Directions**: energy efficiency is an eligible area,
   but whether a bank would classify a ship retrofit that way depends on the (draft) taxonomy.
4. **National Green Shipping Policy**: draft v6 (May 2026); final text and any finance pillar
   details may change.
5. **DG Shipping → Directorate General of Maritime Administration**: the renaming is reported;
   the exact effective date was not confirmed, so the site uses both names.
6. **Equipment-lease structures** such as FEET’s are not offered by any Indian institution
   found; they are shown as an international reference only.

## Financing pathways and instruments

Each instrument as shown in the site's “Potential financing pathways” panel (`src/data/indiaFinance.ts`). The status label is what the page shows.

### Commercial bank lending

A term loan or green loan from an Indian bank to the shipowner, secured on the owner’s credit and assets. The default route — approval is case-by-case.

#### Bank term loan / green loan

| Field | Finding |
|---|---|
| Institution | Public-sector and private banks |
| Status | Standard lending product |
| Beneficiaries | Creditworthy shipowners |
| Eligibility | Each bank’s credit policy; security, tenor and pricing negotiated |
| Support type | Debt |
| Retrofits explicitly eligible? | **Case-by-case** |
| Relevance to SHIPLOOP | The most direct route; verified savings data strengthens the credit case but does not replace the bank’s own assessment. |
| Label on the page | Available product · approval case-by-case |
| Source | — |

#### Framework for acceptance of Green Deposits

| Field | Finding |
|---|---|
| Institution | Reserve Bank of India |
| Status | In force since June 2023; now within the RBI Climate Finance Directions, 2025 |
| Beneficiaries | Borrowers of banks’ green-deposit-funded lending |
| Eligibility | Activities per the official Indian green taxonomy (still in draft); energy efficiency is an eligible area |
| Support type | Dedicated green funding for banks |
| Retrofits explicitly eligible? | **Not stated** |
| Relevance to SHIPLOOP | A bank could fund a retrofit loan from green deposits if it classifies the project as energy efficiency. |
| Label on the page | Potentially relevant — eligibility requires confirmation |
| Source | [Reserve Bank of India (RBI) — Framework for acceptance of Green Deposits](https://rbi.org.in/Scripts/NotificationUser.aspx?Id=12487) (Apr 2023; record `INDIA-RBI-GD`) |

#### Infrastructure status for large ships

| Field | Finding |
|---|---|
| Institution | Department of Economic Affairs, Ministry of Finance |
| Status | Notified 19 Sep 2025 (Harmonised Master List) |
| Beneficiaries | Indian-owned & -flagged ships ≥ 10,000 GT, or Indian-built & -flagged ships ≥ 1,500 GT (as reported) |
| Eligibility | Ship must meet the size, ownership and flag criteria |
| Support type | Access to infrastructure-lending treatment (e.g. longer tenors) — not a fund |
| Retrofits explicitly eligible? | **Not stated** |
| Relevance to SHIPLOOP | May help qualifying Indian-flagged ships borrow on infrastructure terms; whether retrofit capex is covered needs confirmation. |
| Label on the page | Potentially relevant — eligibility requires confirmation |
| Source | [Department of Economic Affairs, Ministry of Finance (as reported by Fox Mandal) — India grants infrastructure status to large ships](https://foxmandal.in/news/india-grants-infrastructure-status-to-large-ships/) (Sep 2025; record `INDIA-HML`) |

### Equipment or asset financing

Financing secured on the retrofit equipment itself, typically from a specialist lender or NBFC.

#### Sagarmala Finance Corporation Ltd (SMFCL)

| Field | Finding |
|---|---|
| Institution | SMFCL — RBI-registered NBFC under MoPSW |
| Status | Operating since June 2025 |
| Beneficiaries | Maritime value chain — port authorities, shipping companies, MSMEs, shipbuilding and others |
| Eligibility | SMFCL’s lending policies (not public in detail) |
| Support type | Short-, medium- and long-term loans |
| Retrofits explicitly eligible? | **Not stated** |
| Relevance to SHIPLOOP | A dedicated Indian maritime lender — a natural channel to test for retrofit or portfolio loans. |
| Label on the page | Potentially relevant — eligibility requires confirmation |
| Source | [Sagarmala / Ministry of Ports, Shipping and Waterways, Government of India — Sagarmala Finance Corporation Limited](https://sagarmala.gov.in/about-sagarmala/sagarmala-finance-corporation-limited-sfcl) (2025; record `INDIA-SMFCL`) |

#### SIDBI End-to-End Energy Efficiency (4E)

| Field | Finding |
|---|---|
| Institution | Small Industries Development Bank of India |
| Status | Listed as active in SIDBI’s FY2023-24 report |
| Beneficiaries | Existing micro, small and medium enterprises |
| Eligibility | MSME status; detailed energy audit and project report |
| Support type | Loans up to 90% of project cost |
| Retrofits explicitly eligible? | **Not stated** |
| Relevance to SHIPLOOP | Only if the borrower is an MSME (e.g. a small marine-services firm); large shipowners would not qualify. |
| Label on the page | Limited relevance — MSMEs only |
| Source | [Small Industries Development Bank of India (SIDBI) — SIDBI Annual Report 2023-24 — green financing (4E scheme)](https://www.sidbi.in/annualreport/AnnualReport202324/business-performance.php) (2024; record `INDIA-SIDBI`) |

### Project finance

A special-purpose vehicle (SPV) holds the retrofit financing and receives the assigned savings, ring-fencing the project — practical mainly for a portfolio of ships.

#### Savings-backed retrofit SPV

| Field | Finding |
|---|---|
| Institution | Proposed by SHIPLOOP |
| Status | Concept — no SPV exists |
| Beneficiaries | Portfolios of retrofitted ships |
| Eligibility | Would need lenders, legal structuring and a rating or credit review |
| Support type | Senior debt plus a reserve, possibly catalytic first-loss capital |
| Retrofits explicitly eligible? | **Not applicable** |
| Relevance to SHIPLOOP | SHIPLOOP’s proposed structure for scale (see chapter 12); depends on enough projects and verified track record. |
| Label on the page | Proposed by SHIPLOOP |
| Source | — |

### Lease-based structures

A financier buys the equipment and leases it to the shipowner — the structure FEET uses internationally.

#### Equipment lease with performance-linked payments

| Field | Finding |
|---|---|
| Institution | FEET (GCMD / AIM Horizon) — international reference |
| Status | Operating internationally; no Indian equivalent identified |
| Beneficiaries | Shipowners installing energy-efficiency technologies |
| Eligibility | FEET’s own investment criteria |
| Support type | Lease; payments partly linked to verified savings |
| Retrofits explicitly eligible? | **Case-by-case** |
| Relevance to SHIPLOOP | Shows the model works; an Indian lessor or NBFC would need to offer a comparable product. |
| Label on the page | International reference — not available in India today |
| Source | [Riviera Maritime Media — Retrofit fund ties lease payments to performance](https://www.rivieramm.com/news-content-hub/retrofit-fund-ties-lease-payments-to-performance-87675) (2025; record `FEET-LEASE`) |

### Green-finance mechanisms

Labels and funding pools that let lenders treat a retrofit loan as “green” — useful for pricing and funding, but not money in themselves.

#### India’s Climate Finance Taxonomy

| Field | Finding |
|---|---|
| Institution | Department of Economic Affairs, Ministry of Finance |
| Status | Draft framework (May 2025); sector annexes pending |
| Beneficiaries | Banks, investors and borrowers classifying green activities |
| Eligibility | To be defined in sector annexes |
| Support type | Classification — determines what counts as green |
| Retrofits explicitly eligible? | **Not stated** |
| Relevance to SHIPLOOP | Once final, it will decide whether retrofit loans can count toward banks’ green deposits and labels. |
| Label on the page | Draft |
| Source | [Department of Economic Affairs, Ministry of Finance (reported by Business Standard) — Centre seeks comments on India’s climate finance taxonomy draft](https://www.business-standard.com/india-news/centre-seeks-comments-on-indias-climate-finance-taxonomy-draft-125050701544_1.html) (May 2025; record `INDIA-TAXONOMY`) |

#### Poseidon Principles

| Field | Finding |
|---|---|
| Institution | Poseidon Principles Association (global) |
| Status | Operating; a voluntary framework for participating banks |
| Beneficiaries | Participating ship-finance banks |
| Eligibility | Bank membership |
| Support type | Climate-alignment reporting of shipping loan portfolios |
| Retrofits explicitly eligible? | **Not applicable** |
| Relevance to SHIPLOOP | Explains why international ship lenders value measurable efficiency data; not an Indian funding scheme. |
| Label on the page | Global framework — context |
| Source | [Poseidon Principles Association / Global Maritime Forum — Poseidon Principles: Global Framework for Climate-Aligned Ship Finance](https://www.poseidonprinciples.org/) (2023-2024; record `FIN-POSEIDON`) |

### Government-backed programmes

India’s 2025 maritime package created new public funds. Most target shipbuilding; the Maritime Development Fund is the one to test for retrofits.

#### Maritime Development Fund — Maritime Investment Fund

| Field | Finding |
|---|---|
| Institution | Ministry of Ports, Shipping and Waterways |
| Status | Approved 24 Sep 2025; guidelines issued 20 Feb 2026; ₹20,000 crore, Government of India 49% |
| Beneficiaries | Maritime projects (shipping, shipbuilding, ports and related sectors, per public summaries) |
| Eligibility | As set out in the MDF guidelines and fund governance |
| Support type | Equity / long-term capital |
| Retrofits explicitly eligible? | **Not confirmed** |
| Relevance to SHIPLOOP | Could co-invest in a retrofit portfolio or SPV if retrofits are eligible. |
| Label on the page | Potentially relevant — eligibility requires confirmation |
| Source | [Ministry of Ports, Shipping and Waterways (MoPSW), Government of India — Maritime Development Fund (MDF) Guidelines](https://shipmin.gov.in/sites/default/files/MDF%20Guidelines.pdf) (Feb 2026; record `INDIA-MDF`) |

#### Maritime Development Fund — Interest Incentivisation Fund

| Field | Finding |
|---|---|
| Institution | Ministry of Ports, Shipping and Waterways |
| Status | ₹5,000 crore, budget-funded; guidelines issued 20 Feb 2026 |
| Beneficiaries | Eligible maritime project loans (public summaries emphasise shipyards) |
| Eligibility | As set out in the MDF guidelines |
| Support type | Interest subvention to reduce the effective cost of debt |
| Retrofits explicitly eligible? | **Not confirmed** |
| Relevance to SHIPLOOP | Would lower loan cost and lift coverage if a retrofit loan qualified. The SHIPLOOP model assumes no subsidy. |
| Label on the page | Potentially relevant — eligibility requires confirmation |
| Source | [Ministry of Ports, Shipping and Waterways (MoPSW), Government of India — Maritime Development Fund (MDF) Guidelines — Interest Incentivisation Fund](https://shipmin.gov.in/sites/default/files/MDF%20Guidelines.pdf) (Feb 2026; record `INDIA-IIF`) |

#### Shipbuilding Financial Assistance & Development Schemes

| Field | Finding |
|---|---|
| Institution | Ministry of Ports, Shipping and Waterways |
| Status | Guidelines notified Dec 2025; SBFAS to 31 Mar 2036 |
| Beneficiaries | Indian shipyards building vessels |
| Eligibility | Vessels built in Indian yards |
| Support type | Financial assistance, capacity and credit-risk cover for shipbuilding |
| Retrofits explicitly eligible? | **No — not designed for retrofits** |
| Relevance to SHIPLOOP | Supports building new ships in India, not retrofitting existing ones. |
| Label on the page | Not directly applicable |
| Source | [Ministry of Ports, Shipping and Waterways (reported by Marine Insight) — India notifies guidelines for ₹44,700 crore shipbuilding assistance and development schemes](https://www.marineinsight.com/india-notifies-guidelines-inr-44700-cr-shipbuilding-assistance-and-development-schemes/) (Dec 2025; record `INDIA-SBFAS`) |

#### Harit Nauka guidelines

| Field | Finding |
|---|---|
| Institution | Ministry of Ports, Shipping and Waterways |
| Status | Issued Jan 2024 |
| Beneficiaries | Inland-waterway passenger and Ro-Pax vessels (new and retrofitted) |
| Eligibility | Inland / select coastal passenger craft |
| Support type | Green-transition framework with a financial-support section |
| Retrofits explicitly eligible? | **Not applicable** |
| Relevance to SHIPLOOP | Covers inland passenger craft, not ocean-going cargo ships like the base case. |
| Label on the page | Not directly applicable |
| Source | [Ministry of Ports, Shipping and Waterways (MoPSW), Government of India — Harit Nauka — Guidelines for Green Transition of Inland Vessels](https://shipmin.gov.in/sites/default/files/harit.pdf) (Jan 2024; record `INDIA-HARITNAUKA`) |

#### Green Tug Transition Programme

| Field | Finding |
|---|---|
| Institution | Ministry of Ports, Shipping and Waterways |
| Status | SOP Aug 2024; Phase 1 Oct 2024 – Dec 2027 |
| Beneficiaries | Major ports procuring or chartering green tugs |
| Eligibility | Harbour tugs at major ports |
| Support type | Procurement mandate for green tugs |
| Retrofits explicitly eligible? | **Not applicable** |
| Relevance to SHIPLOOP | Shows procurement-led greening; does not finance merchant-ship retrofits. |
| Label on the page | Not directly applicable |
| Source | [Ministry of Ports, Shipping and Waterways (MoPSW), Government of India — Green Tug Transition Programme — Standard Operating Procedure](https://shipmin.gov.in/sites/default/files/GTTP%20SOP%20with%20forwarding%20letter.pdf) (Aug 2024; record `INDIA-GTTP`) |

#### EXIM Bank of India

| Field | Finding |
|---|---|
| Institution | Export-Import Bank of India |
| Status | Export-finance products operating |
| Beneficiaries | Exporters and overseas buyers of Indian goods and services |
| Eligibility | Export-linked transactions |
| Support type | Export credit and trade finance |
| Retrofits explicitly eligible? | **Not stated** |
| Relevance to SHIPLOOP | No dedicated ship-retrofit programme was identified in this research; possibly relevant only for export-linked yard work. |
| Label on the page | No directly applicable programme identified |
| Source | — |

## Policy context

Direction-setting documents. Policy creates context; it does not by itself make a retrofit eligible for any fund.

| Item | What it is | Status on the page | Source |
|---|---|---|---|
| Maritime India Vision 2030 | National roadmap for ports, shipping and waterways (2021). | Confirmed | [Ministry of Ports, Shipping and Waterways (MoPSW), Government of India — Maritime India Vision 2030 (report)](https://shipmin.gov.in/sites/default/files/MIV%202030%20Report.pdf) (2021; record `INDIA-001`) |
| Harit Sagar Green Port Guidelines | Port carbon target: −30% carbon intensity per tonne of cargo by 2030, −70% by 2047. | Confirmed | [Ministry of Ports, Shipping and Waterways (MoPSW), Government of India — Harit Sagar — Green Port Guidelines (Rev-0)](https://shipmin.gov.in/sites/default/files/Harit Sagar - Green Port Guidelines .pdf) (May 2023; record `INDIA-HARIT`) |
| ₹69,725 crore maritime package | Cabinet, Sep 2025: Maritime Development Fund, shipbuilding schemes, National Shipbuilding Mission. | Confirmed | [Press Information Bureau (PIB), Government of India — Cabinet approves comprehensive package to revitalise shipbuilding and maritime ecosystem](https://pib.gov.in/PressReleasePage.aspx?PRID=2170573) (24 Sep 2025; record `INDIA-002`) |
| National Green Shipping Policy | Draft v6 (May 2026) with seven pillars, including green finance — policy direction only. | Draft | [Directorate General of Shipping / Maritime Administration, Government of India — Draft National Green Shipping Policy (Version 6)](https://dgma.gov.in/download/1777895311_69f8878f9f41f_draft-ngsp-version-6.pdf) (May 2026; record `INDIA-NGSP`) |
| Climate Finance Taxonomy | Draft framework (May 2025) that will define “green” for lenders. | Draft | [Department of Economic Affairs, Ministry of Finance (reported by Business Standard) — Centre seeks comments on India’s climate finance taxonomy draft](https://www.business-standard.com/india-news/centre-seeks-comments-on-indias-climate-finance-taxonomy-draft-125050701544_1.html) (May 2025; record `INDIA-TAXONOMY`) |
| IMO CII & EEXI | Apply to Indian ships trading internationally; a retrofit can improve the CII grade. | Confirmed | [International Maritime Organization (IMO) — MARPOL Annex VI: Operational Carbon Intensity Indicator (CII) & Energy Efficiency Existing Ship Index (EEXI)](https://www.imo.org/en/ourwork/environment/pages/technical-and-operational-measures.aspx) (2023; record `POLICY-002`) |

## The five bankability stages

| # | Stage | What a lender asks | Limits stated on the page |
|---|---|---|---|
| 1 | Vessel & project profile | Is the data real (fuel records, not brochures)? Is the quotation firm? | Screening only: no engineering check or credit review has happened yet. |
| 2 | Technical & economic validation | Who stands behind the savings estimate — and what happens if it is wrong? | The model uses one saving percentage; real validation should give a range. |
| 3 | Bankability assessment | Is coverage comfortable after a bad year? Which safeguards carry a shortfall? | Coverage near 1.0× (the base case) would usually need a reserve, a longer term or partial owner equity. |
| 4 | Potential financing pathways | Does the project meet this programme’s written eligibility? | Eligibility for every government programme listed requires confirmation. |
| 5 | Implementation & performance | Is the data tamper-evident, and does the verifier have full access? | SHIPLOOP does not certify savings, approve loans or guarantee repayment. |

## India sources in the evidence library

| Record | Organisation | Title | Date | What it supports |
|---|---|---|---|---|
| `INDIA-001` | Ministry of Ports, Shipping and Waterways (MoPSW), Government of India | [Maritime India Vision 2030 (report)](https://shipmin.gov.in/sites/default/files/MIV%202030%20Report.pdf) | 2021 | Official Government of India strategy documents. They set port and shipping decarbonisation direction — context for green maritime finance, not a funding source for individual retrofits. |
| `INDIA-002` | Press Information Bureau (PIB), Government of India | [Cabinet approves comprehensive package to revitalise shipbuilding and maritime ecosystem](https://pib.gov.in/PressReleasePage.aspx?PRID=2170573) | 24 Sep 2025 | Primary government announcement of India’s maritime-finance package. Most components target shipbuilding and yard capacity; the MDF is the component with potential relevance to vessel financing. |
| `INDIA-MDF` | Ministry of Ports, Shipping and Waterways (MoPSW), Government of India | [Maritime Development Fund (MDF) Guidelines](https://shipmin.gov.in/sites/default/files/MDF%20Guidelines.pdf) | Feb 2026 | The most relevant new public maritime-finance vehicle. Whether energy-efficiency retrofits of existing ships qualify could not be confirmed from public summaries — eligibility must be checked against the guidelines. |
| `INDIA-NGSP` | Directorate General of Shipping / Maritime Administration, Government of India | [Draft National Green Shipping Policy (Version 6)](https://dgma.gov.in/download/1777895311_69f8878f9f41f_draft-ngsp-version-6.pdf) | May 2026 | Shows green finance is a proposed pillar of national shipping policy. As a draft it creates no funding programme or eligibility; it indicates policy direction only. |
| `INDIA-SMFCL` | Sagarmala / Ministry of Ports, Shipping and Waterways, Government of India | [Sagarmala Finance Corporation Limited](https://sagarmala.gov.in/about-sagarmala/sagarmala-finance-corporation-limited-sfcl) | 2025 | A dedicated, operating maritime lender under MoPSW — a potential channel for vessel-related loans. Its appetite for retrofit loans or performance-linked repayment is not publicly stated. |
| `INDIA-HARIT` | Ministry of Ports, Shipping and Waterways (MoPSW), Government of India | [Harit Sagar — Green Port Guidelines (Rev-0)](https://shipmin.gov.in/sites/default/files/Harit Sagar - Green Port Guidelines .pdf) | May 2023 | A port-side environmental framework. It does not finance ship retrofits, but signals the direction cleaner, lower-carbon tonnage is moving in India. |
| `INDIA-IIF` | Ministry of Ports, Shipping and Waterways (MoPSW), Government of India | [Maritime Development Fund (MDF) Guidelines — Interest Incentivisation Fund](https://shipmin.gov.in/sites/default/files/MDF%20Guidelines.pdf) | Feb 2026 | Could lower borrowing cost if a retrofit loan qualified — but public summaries emphasise shipbuilding and shipyards, and retrofit eligibility is unconfirmed. The SHIPLOOP model does not assume any interest support. |
| `INDIA-HML` | Department of Economic Affairs, Ministry of Finance (as reported by Fox Mandal) | [India grants infrastructure status to large ships](https://foxmandal.in/news/india-grants-infrastructure-status-to-large-ships/) | Sep 2025 | Infrastructure status can open access to infrastructure lenders and longer-tenor financing for qualifying ships. Whether retrofit capex on an existing ship is treated the same way needs confirmation with lenders. |
| `INDIA-RBI-GD` | Reserve Bank of India (RBI) | [Framework for acceptance of Green Deposits](https://rbi.org.in/Scripts/NotificationUser.aspx?Id=12487) | Apr 2023 | A real channel for banks’ green lending. Shipping retrofits are not named explicitly; allocation follows the official taxonomy, which is still in draft — so eligibility is a bank-level judgement today. |
| `INDIA-TAXONOMY` | Department of Economic Affairs, Ministry of Finance (reported by Business Standard) | [Centre seeks comments on India’s climate finance taxonomy draft](https://www.business-standard.com/india-news/centre-seeks-comments-on-indias-climate-finance-taxonomy-draft-125050701544_1.html) | May 2025 | Once final, the taxonomy will decide which activities count as “green” for banks’ green deposits and bonds — directly relevant to whether retrofit loans can be labelled green. |
| `INDIA-SBFAS` | Ministry of Ports, Shipping and Waterways (reported by Marine Insight) | [India notifies guidelines for ₹44,700 crore shipbuilding assistance and development schemes](https://www.marineinsight.com/india-notifies-guidelines-inr-44700-cr-shipbuilding-assistance-and-development-schemes/) | Dec 2025 | Support for building ships in Indian yards. These schemes are not designed for retrofitting existing ships, so they are not a retrofit financing route. |
| `INDIA-HARITNAUKA` | Ministry of Ports, Shipping and Waterways (MoPSW), Government of India | [Harit Nauka — Guidelines for Green Transition of Inland Vessels](https://shipmin.gov.in/sites/default/files/harit.pdf) | Jan 2024 | Relevant to inland and select coastal passenger craft only; not a financing route for ocean-going cargo ships like SHIPLOOP’s base case. |
| `INDIA-GTTP` | Ministry of Ports, Shipping and Waterways (MoPSW), Government of India | [Green Tug Transition Programme — Standard Operating Procedure](https://shipmin.gov.in/sites/default/files/GTTP%20SOP%20with%20forwarding%20letter.pdf) | Aug 2024 | A port-led green procurement programme for harbour tugs. It shows the government using procurement to drive green vessels, but it does not finance merchant-ship retrofits. |
| `INDIA-SIDBI` | Small Industries Development Bank of India (SIDBI) | [SIDBI Annual Report 2023-24 — green financing (4E scheme)](https://www.sidbi.in/annualreport/AnnualReport202324/business-performance.php) | 2024 | Applicable only where the borrower is an MSME — for example a small marine-services firm. Large shipowners would not qualify; current terms should be confirmed with SIDBI. |
| `INDIA-COAST` | Ministry of Earth Sciences, Government of India (parliamentary reply) | [Length of India’s coastline — Rajya Sabha / Lok Sabha reply](https://www.moes.gov.in/sites/default/files/PIB2198800.pdf) | Dec 2025 | Official figure for India’s coastline length used in the India chapter. |
| `INDIA-DGMA` | Directorate General of Maritime Administration, Government of India | [About the Directorate General of Maritime Administration](https://dgma.gov.in/about-us/directorate-general-of-maritime-administration) | 2026 | The national maritime regulator — responsible for ship registration, safety and environmental compliance (including MARPOL Annex VI / CII) — whose rules any retrofit must satisfy. |
| `INDIA-ICCT` | International Council on Clean Transportation (ICCT) | [India’s Maritime Transition in a Net-Zero World: Positioning India for the Next Era of Global Shipping](https://theicct.org/wp-content/uploads/2026/09/V2-Indias-Maritime-Transition-in-a-Net-Zero-World_-Positioning-India-for-the-Next-Era-of-Global-Shipping.pdf) | 2026 | Independent research context on Indian shipping decarbonisation. |
| `INDIA-ORF` | Observer Research Foundation (ORF) | [Remodelling maritime finance in India](https://orfonline.org/research/remodelling-maritime-finance-in-india) | 2025 | Independent policy research on the financing gap SHIPLOOP addresses. |
