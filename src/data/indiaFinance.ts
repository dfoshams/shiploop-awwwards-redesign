/**
 * India bankability & deployment content (chapter 10).
 *
 * Research basis: official and reputable public sources reviewed in Nov 2026
 * (see src/data/references.ts, group 'india', and docs/INDIA_FINANCE_RESEARCH.md).
 * Rules followed:
 *  - "Confirmed" only for facts stated by an official or primary source.
 *  - "Potentially relevant — eligibility requires confirmation" wherever a
 *    scheme exists but retrofit eligibility is not stated.
 *  - No scheme, partnership, eligibility or bank approval is assumed.
 */
import type { BadgeKind } from '../components/ui/kit';

export type Who = 'shiploop' | 'owner' | 'provider' | 'engineer' | 'lender' | 'verifier' | 'charterer' | 'government';

export const WHO_LABEL: Record<Who, string> = {
  shiploop: 'SHIPLOOP (proposed)',
  owner: 'Shipowner',
  provider: 'Technology provider / yard',
  engineer: 'Naval architect / class society',
  lender: 'Lender',
  verifier: 'Independent verifier',
  charterer: 'Charterer',
  government: 'Government / regulator',
};

/* ── Bankability pathway ──────────────────────────────────────────────── */
export type ModelKey = 'capex' | 'fuel' | 'days' | 'saving' | 'fuelSaved' | 'price' | 'payback' | 'sensitivity' | 'dscr' | 'surplus' | 'charter' | 'fee' | 'repayment';

export interface PathwayItem { label: string; detail: string; who: Who[]; model?: ModelKey }
export interface PathwayStage {
  key: string; label: string; title: string; intro: string;
  items: PathwayItem[];
  output: string;
  lenderAsks: string;
  limits: string;
}

/** The five v3 stages, kept verbatim; the eight-step pathway below is built from them. */
export const BANKABILITY_FIVE: PathwayStage[] = [
  {
    key: 'profile', label: 'Vessel & project profile', title: 'Describe the ship and the retrofit',
    intro: 'A lender’s first question is simply: which ship, which technology, at what cost, and how much fuel could it save?',
    items: [
      { label: 'Vessel information', detail: 'Type, size, flag, age and trading pattern.', who: ['owner'] },
      { label: 'Retrofit proposal', detail: 'Technology, supplier and installation window (usually a scheduled drydock).', who: ['provider', 'owner'] },
      { label: 'Estimated capital expenditure', detail: 'Supplier quotation for equipment and installation.', who: ['provider'], model: 'capex' },
      { label: 'Operating profile', detail: 'Annual fuel use and sailing days from noon reports or fuel records.', who: ['owner'], model: 'fuel' },
      { label: 'Expected savings', detail: 'Fuel saving the technology is expected to deliver on this ship.', who: ['shiploop', 'provider'], model: 'fuelSaved' },
      { label: 'Project assumptions', detail: 'Fuel price, scenario and contract type, stated up front.', who: ['shiploop'], model: 'price' },
    ],
    output: 'A screening profile — what this site’s calculator produces.',
    lenderAsks: 'Is the data real (fuel records, not brochures)? Is the quotation firm?',
    limits: 'Screening only: no engineering check or credit review has happened yet.',
  },
  {
    key: 'validation', label: 'Technical & economic validation', title: 'Check that it works — on this ship',
    intro: 'Before any lender engages, the retrofit must be technically feasible and the savings estimate independently reasonable.',
    items: [
      { label: 'Retrofit suitability', detail: 'Deck space, stability, structural loads, air draught and port restrictions.', who: ['engineer'] },
      { label: 'Engineering assessment', detail: 'Design review and class approval of the installation.', who: ['engineer', 'provider'] },
      { label: 'Fuel-saving assumptions', detail: 'Savings tested against this route’s weather and speed profile — ideally an independent estimate with a P50 / P90 range.', who: ['engineer', 'verifier'], model: 'saving' },
      { label: 'Operating risks', detail: 'Off-hire during installation, route changes, slow steaming, hull condition.', who: ['owner', 'engineer'] },
      { label: 'Payback analysis', detail: 'CAPEX ÷ retained annual savings.', who: ['shiploop'], model: 'payback' },
      { label: 'Sensitivity analysis', detail: 'Which assumption moves the result most.', who: ['shiploop'], model: 'sensitivity' },
    ],
    output: 'A validated savings range and an approved installation plan.',
    lenderAsks: 'Who stands behind the savings estimate — and what happens if it is wrong?',
    limits: 'The model uses one saving percentage; real validation should give a range.',
  },
  {
    key: 'bankability', label: 'Bankability assessment', title: 'Can the savings carry the loan?',
    intro: 'The lender — not SHIPLOOP — decides. This stage assembles what a credit committee would review.',
    items: [
      { label: 'Project economics', detail: 'Retained savings against scheduled repayments.', who: ['lender'], model: 'dscr' },
      { label: 'Shipowner financial information', detail: 'Accounts, existing debt, credit history and security — not modelled here.', who: ['owner', 'lender'] },
      { label: 'Cash-flow implications', detail: 'What the owner keeps each year while the loan runs.', who: ['shiploop', 'lender'], model: 'surplus' },
      { label: 'Repayment capacity', detail: 'Coverage against bands, including the effect of SHIPLOOP’s proposed fee.', who: ['lender'], model: 'fee' },
      { label: 'Contract structure', detail: 'Charter type and any savings-sharing clause with the charterer.', who: ['owner', 'charterer', 'lender'], model: 'charter' },
      { label: 'Measurement & verification requirements', detail: 'Agreed baseline, method, data access and an independent verifier.', who: ['verifier', 'lender', 'owner'] },
    ],
    output: 'A credit decision and term sheet — issued by the lender.',
    lenderAsks: 'Is coverage comfortable after a bad year? Which safeguards carry a shortfall?',
    limits: 'Coverage near 1.0× (the base case) would usually need a reserve, a longer term or partial owner equity.',
  },
  {
    key: 'pathways', label: 'Potential financing pathways', title: 'Which route could fund it?',
    intro: 'Several Indian routes could be relevant. None is confirmed for maritime retrofits — explore each below.',
    items: [
      { label: 'Commercial bank lending', detail: 'A term or green loan to the shipowner.', who: ['lender'] },
      { label: 'Equipment or asset financing', detail: 'Finance secured on the equipment, e.g. via a maritime NBFC.', who: ['lender'] },
      { label: 'Project finance', detail: 'A ring-fenced SPV that receives the assigned savings — mainly for portfolios.', who: ['lender', 'shiploop'] },
      { label: 'Lease-based structures', detail: 'The financier owns and leases the equipment, as FEET does.', who: ['lender'] },
      { label: 'Green-finance mechanisms', detail: 'Banks’ green deposits; green loan or bond labelling.', who: ['lender'] },
      { label: 'Government-backed programmes', detail: 'Maritime Development Fund components, if eligible.', who: ['government'] },
    ],
    output: 'A shortlist of routes to test with lenders.',
    lenderAsks: 'Does the project meet this programme’s written eligibility?',
    limits: 'Eligibility for every government programme listed requires confirmation.',
  },
  {
    key: 'implementation', label: 'Implementation & performance', title: 'Install, measure, verify, repay',
    intro: 'Once financed, value is only created if the savings are measured honestly and flow to repayment as agreed.',
    items: [
      { label: 'Retrofit installation', detail: 'Fitted at drydock by the supplier and yard.', who: ['provider'] },
      { label: 'Operational data collection', detail: 'Sensors and noon reports feed a common record.', who: ['owner', 'shiploop'] },
      { label: 'Performance monitoring', detail: 'Normalised performance tracked against the agreed baseline.', who: ['shiploop'] },
      { label: 'Independent verification where required', detail: 'An accredited third party verifies the savings.', who: ['verifier'] },
      { label: 'Performance-linked repayment where agreed', detail: 'Instalments released under the financing contract.', who: ['lender'], model: 'repayment' },
    ],
    output: 'Verified savings statements and repayments on schedule.',
    lenderAsks: 'Is the data tamper-evident, and does the verifier have full access?',
    limits: 'SHIPLOOP does not certify savings, approve loans or guarantee repayment.',
  },
];

/* ── Financing pathways explorer ──────────────────────────────────────── */
const five = (key: string) => BANKABILITY_FIVE.find(st => st.key === key)!;
const pick = (key: string, labels: string[]) => five(key).items.filter(i => labels.includes(i.label));

/**
 * Eight-step India bankability pathway (immersive redesign): vessel owner →
 * retrofit proposal → technical & economic assessment → project bankability →
 * potential financing channels → implementation → savings verification →
 * repayment. Every item, question and limit comes from the five v3 stages.
 */
export const BANKABILITY_STAGES: PathwayStage[] = [
  {
    key: 'owner', label: 'Vessel owner', title: 'Start with the ship and its owner',
    intro: five('profile').intro,
    items: pick('profile', ['Vessel information', 'Operating profile']),
    output: 'A vessel and operating profile built from real records.',
    lenderAsks: five('profile').lenderAsks,
    limits: five('profile').limits,
  },
  {
    key: 'proposal', label: 'Retrofit proposal', title: 'Describe the retrofit',
    intro: 'Which technology, from which supplier, at what cost — and what saving is expected on this ship.',
    items: pick('profile', ['Retrofit proposal', 'Estimated capital expenditure', 'Expected savings', 'Project assumptions']),
    output: five('profile').output,
    lenderAsks: 'Is the quotation firm, and are the assumptions stated up front?',
    limits: five('profile').limits,
  },
  { ...five('validation'), key: 'assessment', label: 'Technical & economic assessment' },
  { ...five('bankability'), key: 'bankability', label: 'Project bankability' },
  { ...five('pathways'), key: 'pathways', label: 'Potential financing channels' },
  {
    key: 'implementation', label: 'Implementation', title: 'Install the retrofit',
    intro: five('implementation').intro,
    items: pick('implementation', ['Retrofit installation']),
    output: 'The equipment fitted and commissioned, and the baseline period agreed.',
    lenderAsks: 'Was it installed on time, and is the baseline agreed before the saving is counted?',
    limits: five('implementation').limits,
  },
  {
    key: 'verification', label: 'Savings verification', title: 'Measure and verify the saving',
    intro: 'Savings are only bankable once they are measured against the agreed baseline and checked independently.',
    items: pick('implementation', ['Operational data collection', 'Performance monitoring', 'Independent verification where required']),
    output: 'Verified savings statements.',
    lenderAsks: five('implementation').lenderAsks,
    limits: five('implementation').limits,
  },
  {
    key: 'repayment', label: 'Repayment', title: 'Savings flow to repayment',
    intro: 'Under the financing contract, verified savings fund the scheduled instalments; after full repayment the owner keeps them.',
    items: pick('implementation', ['Performance-linked repayment where agreed']),
    output: 'Repayments on schedule.',
    lenderAsks: 'What happens in a bad year — which reserve or extension carries a shortfall?',
    limits: five('implementation').limits,
  },
];

export interface Instrument {
  name: string;
  institution: string;
  status: string;
  beneficiaries: string;
  eligibility: string;
  support: string;
  retrofit: 'Not stated' | 'Not confirmed' | 'No — not designed for retrofits' | 'Case-by-case' | 'Not applicable';
  relevance: string;
  kind: BadgeKind;
  kindLabel: string;
  sourceId?: string;
}
export interface Pathway { key: string; label: string; summary: string; instruments: Instrument[] }

const POTENTIAL = 'Potentially relevant — eligibility requires confirmation';

export const FINANCING_PATHWAYS: Pathway[] = [
  {
    key: 'bank', label: 'Commercial bank lending',
    summary: 'A term loan or green loan from an Indian bank to the shipowner, secured on the owner’s credit and assets. The default route — approval is case-by-case.',
    instruments: [
      { name: 'Bank term loan / green loan', institution: 'Public-sector and private banks', status: 'Standard lending product', beneficiaries: 'Creditworthy shipowners', eligibility: 'Each bank’s credit policy; security, tenor and pricing negotiated', support: 'Debt', retrofit: 'Case-by-case', relevance: 'The most direct route; verified savings data strengthens the credit case but does not replace the bank’s own assessment.', kind: 'potential', kindLabel: 'Available product · approval case-by-case' },
      { name: 'Framework for acceptance of Green Deposits', institution: 'Reserve Bank of India', status: 'In force since June 2023; now within the RBI Climate Finance Directions, 2025', beneficiaries: 'Borrowers of banks’ green-deposit-funded lending', eligibility: 'Activities per the official Indian green taxonomy (still in draft); energy efficiency is an eligible area', support: 'Dedicated green funding for banks', retrofit: 'Not stated', relevance: 'A bank could fund a retrofit loan from green deposits if it classifies the project as energy efficiency.', kind: 'potential', kindLabel: POTENTIAL, sourceId: 'INDIA-RBI-GD' },
      { name: 'Infrastructure status for large ships', institution: 'Department of Economic Affairs, Ministry of Finance', status: 'Notified 19 Sep 2025 (Harmonised Master List)', beneficiaries: 'Indian-owned & -flagged ships ≥ 10,000 GT, or Indian-built & -flagged ships ≥ 1,500 GT (as reported)', eligibility: 'Ship must meet the size, ownership and flag criteria', support: 'Access to infrastructure-lending treatment (e.g. longer tenors) — not a fund', retrofit: 'Not stated', relevance: 'May help qualifying Indian-flagged ships borrow on infrastructure terms; whether retrofit capex is covered needs confirmation.', kind: 'potential', kindLabel: POTENTIAL, sourceId: 'INDIA-HML' },
    ],
  },
  {
    key: 'asset', label: 'Equipment or asset financing',
    summary: 'Financing secured on the retrofit equipment itself, typically from a specialist lender or NBFC.',
    instruments: [
      { name: 'Sagarmala Finance Corporation Ltd (SMFCL)', institution: 'SMFCL — RBI-registered NBFC under MoPSW', status: 'Operating since June 2025', beneficiaries: 'Maritime value chain — port authorities, shipping companies, MSMEs, shipbuilding and others', eligibility: 'SMFCL’s lending policies (not public in detail)', support: 'Short-, medium- and long-term loans', retrofit: 'Not stated', relevance: 'A dedicated Indian maritime lender — a natural channel to test for retrofit or portfolio loans.', kind: 'potential', kindLabel: POTENTIAL, sourceId: 'INDIA-SMFCL' },
      { name: 'SIDBI End-to-End Energy Efficiency (4E)', institution: 'Small Industries Development Bank of India', status: 'Listed as active in SIDBI’s FY2023-24 report', beneficiaries: 'Existing micro, small and medium enterprises', eligibility: 'MSME status; detailed energy audit and project report', support: 'Loans up to 90% of project cost', retrofit: 'Not stated', relevance: 'Only if the borrower is an MSME (e.g. a small marine-services firm); large shipowners would not qualify.', kind: 'potential', kindLabel: 'Limited relevance — MSMEs only', sourceId: 'INDIA-SIDBI' },
    ],
  },
  {
    key: 'project', label: 'Project finance',
    summary: 'A special-purpose vehicle (SPV) holds the retrofit financing and receives the assigned savings, ring-fencing the project — practical mainly for a portfolio of ships.',
    instruments: [
      { name: 'Savings-backed retrofit SPV', institution: 'Proposed by SHIPLOOP', status: 'Concept — no SPV exists', beneficiaries: 'Portfolios of retrofitted ships', eligibility: 'Would need lenders, legal structuring and a rating or credit review', support: 'Senior debt plus a reserve, possibly catalytic first-loss capital', retrofit: 'Not applicable', relevance: 'SHIPLOOP’s proposed structure for scale (see chapter 12); depends on enough projects and verified track record.', kind: 'proposed', kindLabel: 'Proposed by SHIPLOOP' },
    ],
  },
  {
    key: 'lease', label: 'Lease-based structures',
    summary: 'A financier buys the equipment and leases it to the shipowner — the structure FEET uses internationally.',
    instruments: [
      { name: 'Equipment lease with performance-linked payments', institution: 'FEET (GCMD / AIM Horizon) — international reference', status: 'Operating internationally; no Indian equivalent identified', beneficiaries: 'Shipowners installing energy-efficiency technologies', eligibility: 'FEET’s own investment criteria', support: 'Lease; payments partly linked to verified savings', retrofit: 'Case-by-case', relevance: 'Shows the model works; an Indian lessor or NBFC would need to offer a comparable product.', kind: 'potential', kindLabel: 'International reference — not available in India today', sourceId: 'FEET-LEASE' },
    ],
  },
  {
    key: 'green', label: 'Green-finance mechanisms',
    summary: 'Labels and funding pools that let lenders treat a retrofit loan as “green” — useful for pricing and funding, but not money in themselves.',
    instruments: [
      { name: 'India’s Climate Finance Taxonomy', institution: 'Department of Economic Affairs, Ministry of Finance', status: 'Draft framework (May 2025); sector annexes pending', beneficiaries: 'Banks, investors and borrowers classifying green activities', eligibility: 'To be defined in sector annexes', support: 'Classification — determines what counts as green', retrofit: 'Not stated', relevance: 'Once final, it will decide whether retrofit loans can count toward banks’ green deposits and labels.', kind: 'draft', kindLabel: 'Draft', sourceId: 'INDIA-TAXONOMY' },
      { name: 'Poseidon Principles', institution: 'Poseidon Principles Association (global)', status: 'Operating; a voluntary framework for participating banks', beneficiaries: 'Participating ship-finance banks', eligibility: 'Bank membership', support: 'Climate-alignment reporting of shipping loan portfolios', retrofit: 'Not applicable', relevance: 'Explains why international ship lenders value measurable efficiency data; not an Indian funding scheme.', kind: 'illustrative', kindLabel: 'Global framework — context', sourceId: 'FIN-POSEIDON' },
    ],
  },
  {
    key: 'government', label: 'Government-backed programmes',
    summary: 'India’s 2025 maritime package created new public funds. Most target shipbuilding; the Maritime Development Fund is the one to test for retrofits.',
    instruments: [
      { name: 'Maritime Development Fund — Maritime Investment Fund', institution: 'Ministry of Ports, Shipping and Waterways', status: 'Approved 24 Sep 2025; guidelines issued 20 Feb 2026; ₹20,000 crore, Government of India 49%', beneficiaries: 'Maritime projects (shipping, shipbuilding, ports and related sectors, per public summaries)', eligibility: 'As set out in the MDF guidelines and fund governance', support: 'Equity / long-term capital', retrofit: 'Not confirmed', relevance: 'Could co-invest in a retrofit portfolio or SPV if retrofits are eligible.', kind: 'potential', kindLabel: POTENTIAL, sourceId: 'INDIA-MDF' },
      { name: 'Maritime Development Fund — Interest Incentivisation Fund', institution: 'Ministry of Ports, Shipping and Waterways', status: '₹5,000 crore, budget-funded; guidelines issued 20 Feb 2026', beneficiaries: 'Eligible maritime project loans (public summaries emphasise shipyards)', eligibility: 'As set out in the MDF guidelines', support: 'Interest subvention to reduce the effective cost of debt', retrofit: 'Not confirmed', relevance: 'Would lower loan cost and lift coverage if a retrofit loan qualified. The SHIPLOOP model assumes no subsidy.', kind: 'potential', kindLabel: POTENTIAL, sourceId: 'INDIA-IIF' },
      { name: 'Shipbuilding Financial Assistance & Development Schemes', institution: 'Ministry of Ports, Shipping and Waterways', status: 'Guidelines notified Dec 2025; SBFAS to 31 Mar 2036', beneficiaries: 'Indian shipyards building vessels', eligibility: 'Vessels built in Indian yards', support: 'Financial assistance, capacity and credit-risk cover for shipbuilding', retrofit: 'No — not designed for retrofits', relevance: 'Supports building new ships in India, not retrofitting existing ones.', kind: 'na', kindLabel: 'Not directly applicable', sourceId: 'INDIA-SBFAS' },
      { name: 'Harit Nauka guidelines', institution: 'Ministry of Ports, Shipping and Waterways', status: 'Issued Jan 2024', beneficiaries: 'Inland-waterway passenger and Ro-Pax vessels (new and retrofitted)', eligibility: 'Inland / select coastal passenger craft', support: 'Green-transition framework with a financial-support section', retrofit: 'Not applicable', relevance: 'Covers inland passenger craft, not ocean-going cargo ships like the base case.', kind: 'na', kindLabel: 'Not directly applicable', sourceId: 'INDIA-HARITNAUKA' },
      { name: 'Green Tug Transition Programme', institution: 'Ministry of Ports, Shipping and Waterways', status: 'SOP Aug 2024; Phase 1 Oct 2024 – Dec 2027', beneficiaries: 'Major ports procuring or chartering green tugs', eligibility: 'Harbour tugs at major ports', support: 'Procurement mandate for green tugs', retrofit: 'Not applicable', relevance: 'Shows procurement-led greening; does not finance merchant-ship retrofits.', kind: 'na', kindLabel: 'Not directly applicable', sourceId: 'INDIA-GTTP' },
      { name: 'EXIM Bank of India', institution: 'Export-Import Bank of India', status: 'Export-finance products operating', beneficiaries: 'Exporters and overseas buyers of Indian goods and services', eligibility: 'Export-linked transactions', support: 'Export credit and trade finance', retrofit: 'Not stated', relevance: 'No dedicated ship-retrofit programme was identified in this research; possibly relevant only for export-linked yard work.', kind: 'na', kindLabel: 'No directly applicable programme identified' },
    ],
  },
];

/* ── Policy context ───────────────────────────────────────────────────── */
export const POLICY_CONTEXT: { name: string; what: string; kind: BadgeKind; label: string; sourceId: string }[] = [
  { name: 'Maritime India Vision 2030', what: 'National roadmap for ports, shipping and waterways (2021).', kind: 'confirmed', label: 'Confirmed', sourceId: 'INDIA-001' },
  { name: 'Harit Sagar Green Port Guidelines', what: 'Port carbon target: −30% carbon intensity per tonne of cargo by 2030, −70% by 2047.', kind: 'confirmed', label: 'Confirmed', sourceId: 'INDIA-HARIT' },
  { name: '₹69,725 crore maritime package', what: 'Cabinet, Sep 2025: Maritime Development Fund, shipbuilding schemes, National Shipbuilding Mission.', kind: 'confirmed', label: 'Confirmed', sourceId: 'INDIA-002' },
  { name: 'National Green Shipping Policy', what: 'Draft v6 (May 2026) with seven pillars, including green finance — policy direction only.', kind: 'draft', label: 'Draft', sourceId: 'INDIA-NGSP' },
  { name: 'Climate Finance Taxonomy', what: 'Draft framework (May 2025) that will define “green” for lenders.', kind: 'draft', label: 'Draft', sourceId: 'INDIA-TAXONOMY' },
  { name: 'IMO CII & EEXI', what: 'Apply to Indian ships trading internationally; a retrofit can improve the CII grade.', kind: 'confirmed', label: 'Confirmed', sourceId: 'POLICY-002' },
];

/* ── Roles & responsibilities ─────────────────────────────────────────── */
export const ROLES: { key: Who; title: string; tag: string; kind: BadgeKind; does: string[]; doesNot: string }[] = [
  { key: 'government', title: 'Policy / government', tag: 'Enabling', kind: 'confirmed', does: ['Sets green-shipping direction (Maritime India Vision 2030, Harit Sagar)', 'Runs public funds such as the Maritime Development Fund', 'Regulates ships through the maritime administration'], doesNot: 'Does not guarantee loans or subsidise individual retrofits unless a scheme explicitly covers them.' },
  { key: 'lender', title: 'Bank / fund', tag: 'Capital', kind: 'potential', does: ['Assesses credit and decides whether to lend', 'Provides the retrofit financing', 'Receives scheduled repayments and monitors covenants'], doesNot: 'Does not run sensors or verify engineering baselines itself.' },
  { key: 'shiploop', title: 'SHIPLOOP', tag: 'Structuring & data', kind: 'proposed', does: ['Screens projects with the savings and cash-flow model', 'Prepares lender-ready information packs', 'Runs the measurement and monitoring workflow', 'Calculates savings and repayment statements for the parties'], doesNot: 'Is not a bank, lender, technology maker, certification authority or independent verifier. It does not approve loans, certify savings, hold money or guarantee repayment.' },
  { key: 'owner', title: 'Shipowner', tag: 'Vessel', kind: 'confirmed', does: ['Provides the vessel and its operating data', 'Operates and maintains the ship', 'Keeps savings left after repayment'], doesNot: 'Still carries its own credit and operational risk unless the contract says otherwise.' },
  { key: 'provider', title: 'Technology provider', tag: 'Retrofit', kind: 'confirmed', does: ['Supplies and installs the equipment', 'Supervises commissioning', 'May offer a performance guarantee'], doesNot: 'Does not finance owners or take credit risk (unless it offers vendor financing).' },
  { key: 'verifier', title: 'Independent verifier', tag: 'Savings', kind: 'confirmed', does: ['Reviews the baseline and measurement method', 'Verifies calculated savings (e.g. a classification society)', 'Issues verification statements to the parties'], doesNot: 'Takes no part in payments or debt service.' },
  { key: 'charterer', title: 'Charterer', tag: 'Fuel', kind: 'potential', does: ['Buys fuel under time and bareboat charters', 'Shares an agreed part of the saving through a green clause'], doesNot: 'Does not finance the ship’s equipment.' },
];

/* ── Lender protections (proposed) ────────────────────────────────────── */
export const PROTECTIONS: { title: string; body: string; why: string }[] = [
  { title: 'Baseline verification', body: 'Pre-retrofit performance established under ISO 19030 / ITTC-style methods and agreed before money moves.', why: 'Reduces disputes over what the ship “would have” burned.' },
  { title: 'Independent savings verification', body: 'An accredited third party (e.g. IRClass or DNV) verifies the data and the calculation, rather than relying on self-reported logs.', why: 'Gives credit committees evidence they can rely on.' },
  { title: 'Conservative assumptions', body: 'Size the loan on a cautious (e.g. P90) saving and a moderate fuel price.', why: 'Builds a coverage cushion — the base case’s 1.01× has almost none.' },
  { title: 'Performance monitoring', body: 'Continuous fuel-flow, shaft-torque, speed and weather data.', why: 'Early warning of hull fouling or equipment drift.' },
  { title: 'Repayment reserve', body: 'A debt-service reserve (e.g. six months) held in escrow.', why: 'Absorbs port delays, idle time or temporary off-hire.' },
  { title: 'Contractual savings-sharing', body: 'Green charter clauses allocate the charterer’s fuel saving to repayment.', why: 'Keeps savings flowing to the loan under time and bareboat charters.' },
  { title: 'Stress testing', body: 'Scenarios such as a 30% fuel-price fall, long off-hire or under-performing technology.', why: 'Shows where safeguards like tenor extension would be needed.' },
];

/* ── Deployment journey (five phases) ─────────────────────────────────── */
export interface DeployPhase {
  key: string; label: string; title: string; summary: string;
  inputs: string[]; outputs: string[];
  shiploop: string[];
  others: { who: Who; does: string }[];
}

export const DEPLOY_PHASES: DeployPhase[] = [
  {
    key: 'assess', label: 'Vessel information & initial assessment', title: 'Is this ship a good candidate?',
    summary: 'Collect the ship’s real operating data and screen the retrofit’s economics.',
    inputs: ['Vessel particulars and trading pattern', '12+ months of fuel records / noon reports', 'Candidate technology and indicative price'],
    outputs: ['Screening result (proceed / investigate / not attractive)', 'Shortlist of technologies to evaluate'],
    shiploop: ['Data request template and screening model', 'First savings and payback estimate'],
    others: [{ who: 'owner', does: 'Provides data and access' }, { who: 'provider', does: 'Indicative quotation' }],
  },
  {
    key: 'evaluate', label: 'Technical & economic evaluation', title: 'Will it work — and pay?',
    summary: 'Turn the screening estimate into a validated, engineered business case.',
    inputs: ['Firm supplier quotation', 'Engineering feasibility study', 'Independent savings estimate (range)'],
    outputs: ['Validated savings range (P50 / P90)', 'Payback, coverage and sensitivity results', 'Installation plan for a drydock window'],
    shiploop: ['Scenario, sensitivity and financing analysis', 'Assumptions log shared with all parties'],
    others: [{ who: 'engineer', does: 'Design review and class approval' }, { who: 'provider', does: 'Performance guarantee terms' }],
  },
  {
    key: 'coordinate', label: 'Stakeholder & financing coordination', title: 'Bring the lender, owner and charterer together',
    summary: 'Package the project for credit review and agree how savings will be shared and measured.',
    inputs: ['Business case and model outputs', 'Owner financial information', 'Charter-party terms'],
    outputs: ['Lender term sheet (the lender’s decision)', 'Signed green clause with the charterer, if needed', 'Agreed measurement & verification plan'],
    shiploop: ['Lender-ready information pack', 'Coordination of data and M&V requirements'],
    others: [{ who: 'lender', does: 'Credit assessment and approval' }, { who: 'charterer', does: 'Negotiates savings share' }, { who: 'owner', does: 'Provides security and signs' }],
  },
  {
    key: 'verify', label: 'Measurement & verification', title: 'Prove the saving',
    summary: 'Install sensors, fix the baseline and verify savings independently.',
    inputs: ['Agreed baseline and methodology', 'Sensor installation and data access', 'Verifier appointment'],
    outputs: ['Verified-savings statements (e.g. quarterly / annual)', 'Repayment calculations for the escrow'],
    shiploop: ['Data platform: collection, normalisation, savings calculation'],
    others: [{ who: 'verifier', does: 'Independent verification' }, { who: 'owner', does: 'Keeps sensors and data running' }],
  },
  {
    key: 'monitor', label: 'Performance monitoring & reporting', title: 'Keep it on track',
    summary: 'Monitor performance over the loan’s life and report to everyone who needs it.',
    inputs: ['Continuous operating data', 'Verification statements', 'Loan covenants'],
    outputs: ['Performance and coverage reports', 'Data to support CII / MRV reporting', 'Alerts for under-performance'],
    shiploop: ['Dashboards and alerts for owner and lender'],
    others: [{ who: 'lender', does: 'Covenant monitoring; escrow releases instalments' }, { who: 'owner', does: 'Acts on maintenance alerts' }],
  },
];

/* ── Proposed rollout roadmap (illustrative targets) ─────────────────── */
export const ROLLOUT: { phase: string; months: string; title: string; target: string; desc: string; milestones: string[] }[] = [
  { phase: 'Phase 1', months: 'Months 1–12', title: 'Pilot proof of value', target: '2–3 vessels · ₹20–30 Cr', desc: 'A small cohort of vessels with high-confidence technologies (e.g. air lubrication, propeller boss cap fins), installed at an Indian repair yard such as Cochin Shipyard.', milestones: ['Baseline sea trials verified by an independent party (e.g. IRClass)', 'Fuel mass-flow and shaft-torque data integration', 'Escrow account set up with a partner lender'] },
  { phase: 'Phase 2', months: 'Months 12–24', title: 'Banking validation', target: '10–15 vessels · ₹120–150 Cr', desc: 'Demonstrate verified fuel savings and on-schedule debt service across full monsoon and seasonal sailing cycles.', milestones: ['12 months of uninterrupted quarterly debt service', 'Verification against P90 savings targets', 'Published independent verification results'] },
  { phase: 'Phase 3', months: 'Months 24–42', title: 'Green finance scale', target: '40–60 vessels · ₹400–600 Cr', desc: 'Expand through participating Indian financial institutions, climate funds and green-bond tranches.', milestones: ['Syndicated facility with participating green lenders', 'Multi-technology qualification (rotor sails, air lubrication, hull coatings)', 'Standard green charter clauses adopted'] },
  { phase: 'Phase 4', months: 'Month 42+', title: 'National retrofit platform', target: '200+ vessels · ₹2,000+ Cr', desc: 'Standardised financing, verification, technology and data infrastructure — with the aim of making India an Indian Ocean hub for green retrofits.', milestones: ['Portfolio-level green securitisation', 'Data links to national maritime systems where permitted', 'Retrofit slots planned across major repair yards'] },
];
