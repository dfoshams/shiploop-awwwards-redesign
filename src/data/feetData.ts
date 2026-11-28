export type FeetDataStatus = 
  | 'VERIFIED'
  | 'REAL-WORLD DATA'
  | 'VERIFIED PILOT DATA'
  | 'CONTEXTUAL MARKET DATA'
  | 'TARGET'
  | 'PROPOSED'
  | 'SIMULATION';

export interface FeetMetricRecord {
  id: string; // e.g. FEET-001
  metric: string;
  value: string;
  unit: string;
  displayValue: string;
  description: string;
  status: FeetDataStatus;
  statusBadge: string;
  sourceName: string;
  sourceUrl: string;
  confidenceInterval?: string;
  notes?: string;
}

export interface ComparisonDimension {
  id: string;
  number: string;
  title: string;
  feet: {
    title: string;
    description: string;
    status: FeetDataStatus;
    statusBadge: string;
    tag: string;
  };
  shiploop: {
    title: string;
    description: string;
    status: FeetDataStatus;
    statusBadge: string;
    verb: 'EXTENDS' | 'ADAPTS' | 'DEPLOYS' | 'LOCALIZES' | 'BUILDS ON';
  };
}

export interface ShiploopAdditionLayer {
  number: string;
  title: string;
  headline: string;
  description: string;
  badge: string;
  deliverables: string[];
}

// Central verified FEET benchmark metrics & research data
export const FEET_DATA_RECORDS: FeetMetricRecord[] = [
  {
    id: 'FEET-001',
    metric: 'FUND CLOSE (TOTAL COMMITMENTS)',
    value: '35',
    unit: 'USD Millions',
    displayValue: 'UP TO $35M',
    description: 'FEET closed on 20 November 2025 with total commitments of up to US$35M — above its initial target — dedicated to energy efficiency technology (EET) retrofits.',
    status: 'VERIFIED',
    statusBadge: 'VERIFIED / REAL-WORLD DATA',
    sourceName: 'GCMD / AIM Horizon Investments press release (20 Nov 2025)',
    sourceUrl: 'https://www.ajot.com/news/worlds-first-vessel-retrofit-fund-using-a-pay-as-you-save-repayment-mechanism-closes-at-usd-35m',
    notes: 'Real-world commercial closing proving institutional capital appetite for maritime pay-as-you-save retrofits.'
  },
  {
    id: 'FEET-002',
    metric: 'UPFRONT FINANCING COVERAGE',
    value: '100',
    unit: '%',
    displayValue: 'UP TO 100%',
    description: 'Full capex coverage of qualified energy-saving technologies and drydock installation, removing balance sheet friction for shipowners.',
    status: 'VERIFIED',
    statusBadge: 'VERIFIED',
    sourceName: 'GCMD — Project FEET overview',
    sourceUrl: 'https://www.gcformd.org/projects/project-feet-pilot-fund-for-energy-efficiency-technologies/',
    notes: 'Removes the upfront capex constraint for shipowners: FEET pays for the equipment and installation and recovers it from verified savings.'
  },
  {
    id: 'FEET-003',
    metric: 'REPAYMENT MECHANISM',
    value: 'Pay-As-You-Save',
    unit: 'Mechanism',
    displayValue: 'PAY-AS-YOU-SAVE',
    description: 'As reported, the shipowner pays a fixed quarterly lease payment plus an annual performance-based payment calculated from verified fuel and regulatory savings.',
    status: 'VERIFIED',
    statusBadge: 'VERIFIED',
    sourceName: 'GCMD — Project FEET overview',
    sourceUrl: 'https://www.gcformd.org/projects/project-feet-pilot-fund-for-energy-efficiency-technologies/',
    notes: 'Linking part of the payment to verified savings addresses the payback uncertainty that holds owners back from efficiency technologies.'
  },
  {
    id: 'FEET-004',
    metric: 'CONTRACTUAL & LEGAL STRUCTURE',
    value: 'Equipment Lease',
    unit: 'Legal Structure',
    displayValue: 'EQUIPMENT LEASE',
    description: 'FEET pays for the energy-saving equipment, its installation and monitoring, and leases it to the shipowner. As reported, the lease is unsecured (the vessel is not mortgaged) and ownership transfers to the shipowner for a nominal fee at the end of the lease.',
    status: 'VERIFIED',
    statusBadge: 'VERIFIED',
    sourceName: 'Riviera Maritime Media — “Retrofit fund ties lease payments to performance”',
    sourceUrl: 'https://www.rivieramm.com/news-content-hub/retrofit-fund-ties-lease-payments-to-performance-87675',
    notes: 'Public reporting confirms the lease model. Pricing, the split of gains and shortfalls, and detailed security terms have not been publicly disclosed — and terms can differ between projects.'
  },
  {
    id: 'FEET-005',
    metric: '2030 EXPANSION TARGET',
    value: '500',
    unit: 'USD Millions',
    displayValue: 'USD 500M',
    description: 'Targeted long-term expansion pipeline aiming to aggregate and mobilize $500 million in blended retrofit capital by 2030.',
    status: 'TARGET',
    statusBadge: 'TARGET',
    sourceName: 'GCMD / AIM Horizon Investments press release (20 Nov 2025)',
    sourceUrl: 'https://www.ajot.com/news/worlds-first-vessel-retrofit-fund-using-a-pay-as-you-save-repayment-mechanism-closes-at-usd-35m',
    notes: 'Target projection; not an achieved result. Demonstrates institutional vision for industrial maritime scale.'
  },
  {
    id: 'FEET-006',
    metric: 'MEAN INSTANTANEOUS POWER SAVINGS',
    value: '7.2',
    unit: '%',
    displayValue: '7.2%',
    confidenceInterval: '6.2% — 8.2%',
    description: 'Measured mean shaft-power saving from suction sails (wind-assisted propulsion) on the product tanker Pacific Sentinel, using an on–off testing protocol over a four-month trial.',
    status: 'VERIFIED PILOT DATA',
    statusBadge: 'VERIFIED PILOT DATA',
    sourceName: 'GCMD & Eastern Pacific Shipping — Quantifying energy savings from WAPS: a case study on the Pacific Sentinel',
    sourceUrl: 'https://maritime-executive.com/article/eps-tanker-studied-to-determine-results-of-wind-assisted-propulsion',
    notes: 'Mean power saving 7.2% (95% CI 6.2%–8.2%). Savings varied with wind and turned negative in near-headwind conditions. A power figure for one vessel — not universal.'
  },
  {
    id: 'FEET-007',
    metric: 'GLOBAL MARITIME ADOPTION GAP',
    value: '270',
    unit: 'of ~60,000 Vessels (<0.5%)',
    displayValue: '270 / 60,000 (< 0.5%)',
    description: 'Roughly 270 ships currently use wind-assisted propulsion or air lubrication — around 116 with wind-assist (IWSA, 2026) and 160+ with Silverstream air lubrication (2026) — out of a ~56,500–60,000-ship world fleet, illustrating the gap between available technology and adoption.',
    status: 'CONTEXTUAL MARKET DATA',
    statusBadge: 'CONTEXT · COMPILED ESTIMATE',
    sourceName: 'Compiled from International Windship Association (2026) and Silverstream Technologies (2026) vessel counts',
    sourceUrl: 'https://www.wind-ship.org/',
    notes: 'Compiled estimate, not a single published statistic. Counts use different size thresholds and dates; adoption is well under 0.5% of the fleet either way.'
  },
  {
    id: 'FEET-008',
    metric: '2030 TARGET FLEET COHORT',
    value: '200',
    unit: 'Commercial Vessels',
    displayValue: '~200 SHIPS',
    description: 'Approximate target fleet size corresponding to the $500M 2030 expansion vision.',
    status: 'TARGET',
    statusBadge: 'TARGET',
    sourceName: 'GCMD / AIM Horizon Investments press release (20 Nov 2025)',
    sourceUrl: 'https://www.ajot.com/news/worlds-first-vessel-retrofit-fund-using-a-pay-as-you-save-repayment-mechanism-closes-at-usd-35m',
    notes: 'Target indicator; serves as benchmark for fleet-level scale modeling.'
  },
  {
    id: 'FEET-009',
    metric: 'CAPITAL PROVIDERS',
    value: 'GCMD · DBJ · DBS · ING',
    unit: 'Capital stack',
    displayValue: 'GCMD · DBJ · DBS · ING',
    description: 'Catalytic equity from GCMD, commercial and preferred equity from the Development Bank of Japan, and senior debt from DBS Bank and ING. The fund is managed with AIM Horizon Investments.',
    status: 'VERIFIED',
    statusBadge: 'VERIFIED',
    sourceName: 'GCMD / AIM Horizon Investments press release (20 Nov 2025)',
    sourceUrl: 'https://www.ajot.com/news/worlds-first-vessel-retrofit-fund-using-a-pay-as-you-save-repayment-mechanism-closes-at-usd-35m',
    notes: 'A blended structure: catalytic capital takes early risk so commercial lenders can participate.'
  },
  {
    id: 'FEET-010',
    metric: 'FIRST PROJECTS',
    value: '2',
    unit: 'Vessels (wind-assisted propulsion)',
    displayValue: '2 WIND-ASSIST PROJECTS',
    description: 'FEET’s first financings are wind-assisted propulsion systems for two Eastern Pacific Shipping vessels. Savings are verified using GCMD’s methodology, which Lloyd’s Register independently reviewed.',
    status: 'VERIFIED',
    statusBadge: 'VERIFIED',
    sourceName: 'AJOT — “FEET finances first two wind-assisted projects with Eastern Pacific Shipping”',
    sourceUrl: 'https://www.ajot.com/news/fund-for-energy-efficiency-technologies-feet-finances-first-two-wind-assisted-projects-with-eastern-pacific-shipping',
    notes: 'Early-stage portfolio: results across many ships and technologies are not yet public.'
  }
];

// Helper to lookup record by ID
export const getFeetRecord = (id: string): FeetMetricRecord | undefined => {
  return FEET_DATA_RECORDS.find(r => r.id === id);
};

// 10 Comparative Dimensions between FEET (Real-World Benchmark) and SHIPLOOP (Proposed India Deployment)
export const COMPARISON_DIMENSIONS: ComparisonDimension[] = [
  {
    id: 'dim-core-mechanism',
    number: '01',
    title: 'CORE MECHANISM',
    feet: {
      title: 'Pay-as-you-save retrofit financing',
      description: 'Capital is recouped from verified operational fuel savings over time.',
      status: 'VERIFIED',
      statusBadge: 'VERIFIED',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Pay-as-you-save retrofit financing + India deployment layer',
      description: 'Adopts the proven pay-as-you-save core, wrapping it in localized Indian banking, shipyard, and port operational workflows.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'EXTENDS',
    },
  },
  {
    id: 'dim-upfront-financing',
    number: '02',
    title: 'UPFRONT FINANCING',
    feet: {
      title: 'Up to 100%',
      description: 'Eliminates initial capital expenditure for qualified retrofit installations.',
      status: 'VERIFIED',
      statusBadge: 'VERIFIED',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Configurable financing structure (100% baseline modeled)',
      description: 'Simulates 70%–100% debt tranches aligned with domestic green financing windows and senior lender risk appetites.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'BUILDS ON',
    },
  },
  {
    id: 'dim-repayment-basis',
    number: '03',
    title: 'REPAYMENT BASIS',
    feet: {
      title: 'Verified fuel and regulatory savings',
      description: 'As reported: fixed quarterly lease payments plus an annual performance payment based on verified fuel and regulatory savings.',
      status: 'VERIFIED',
      statusBadge: 'VERIFIED',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Verified operational savings feeding structured repayment',
      description: 'Noon reports and sensor data would calculate verifiable rupee savings that an escrow trustee uses to pay instalments under the financing contract.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'LOCALIZES',
    },
  },
  {
    id: 'dim-verification',
    number: '04',
    title: 'SAVINGS VERIFICATION',
    feet: {
      title: 'Savings verification built into financing mechanism',
      description: 'Assumptions, data collection and analysis are agreed in the contract; data is audited and savings independently verified (method reviewed by Lloyd’s Register).',
      status: 'VERIFIED',
      statusBadge: 'VERIFIED',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Proposed independent verification + class oracle data layer',
      description: 'Proposes a measurement workflow (ISO 19030 / ITTC guidance) whose savings are verified by an independent party such as a classification society.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'EXTENDS',
    },
  },
  {
    id: 'dim-financing-structure',
    number: '05',
    title: 'FINANCING STRUCTURE',
    feet: {
      title: 'Equipment lease structure',
      description: 'FEET owns and leases the equipment, keeping retrofit finance separate from ship mortgages.',
      status: 'VERIFIED',
      statusBadge: 'VERIFIED',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Proposed Indian bank / green-finance structure',
      description: 'Proposes bankruptcy-remote project SPVs, escrow waterfalls, and credit enhancement via DSRF and credit insurance.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'ADAPTS',
    },
  },
  {
    id: 'dim-geography',
    number: '06',
    title: 'GEOGRAPHIC SCOPE',
    feet: {
      title: 'Global maritime financing initiative',
      description: 'International deep-sea merchant trade lanes across multinational jurisdictions.',
      status: 'REAL-WORLD DATA',
      statusBadge: 'REAL-WORLD DATA',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'India-focused deployment concept',
      description: 'Designed around Indian coastal corridors (Sagarmala), major ports (e.g. JNPA, Mundra, Kochi) and domestic repair yards such as Cochin Shipyard — as a concept, not an agreement.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'LOCALIZES',
    },
  },
  {
    id: 'dim-banking-integration',
    number: '07',
    title: 'BANKING INTEGRATION',
    feet: {
      title: 'Blended fund capital',
      description: 'Catalytic equity (GCMD), equity from the Development Bank of Japan, and senior debt from DBS Bank and ING.',
      status: 'REAL-WORLD DATA',
      statusBadge: 'REAL-WORLD DATA',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Proposed integration with Indian financial institutions',
      description: 'Proposes a lender-ready workflow for Indian banks and maritime financiers (for example public-sector banks or SMFCL). No institution has been approached or has committed.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'DEPLOYS',
    },
  },
  {
    id: 'dim-policy-integration',
    number: '08',
    title: 'POLICY INTEGRATION',
    feet: {
      title: 'Global maritime decarbonisation context',
      description: 'Aligned with IMO GHG targets, Carbon Intensity Indicator (CII), and European ETS mandates.',
      status: 'REAL-WORLD DATA',
      statusBadge: 'REAL-WORLD DATA',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Proposed alignment with India\'s green-shipping / green-finance ecosystem',
      description: 'Aligns with Maritime India Vision 2030, Harit Sagar / Harit Nauka guidelines and the draft National Green Shipping Policy.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'LOCALIZES',
    },
  },
  {
    id: 'dim-data-platform',
    number: '09',
    title: 'DATA PLATFORM & SIMULATION',
    feet: {
      title: 'Financing + verification mechanism',
      description: 'Transactional contracting, baseline performance auditing, and repayment settlement.',
      status: 'REAL-WORLD DATA',
      statusBadge: 'REAL-WORLD DATA',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Financing + verification + simulation + monitoring platform',
      description: 'An interactive model for screening, cash-flow waterfalls and scenario stress testing (this prototype).',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'EXTENDS',
    },
  },
  {
    id: 'dim-charter-structure',
    number: '10',
    title: 'CHARTER STRUCTURE & SPLIT INCENTIVE',
    feet: {
      title: 'Address split incentives through financing mechanism',
      description: 'Linking payments to verified savings addresses payback uncertainty — one root of the split-incentive problem. Charter-specific terms are not public.',
      status: 'REAL-WORLD DATA',
      statusBadge: 'CONTEXT',
      tag: 'REAL-WORLD BENCHMARK',
    },
    shiploop: {
      title: 'Explicit voyage/time-charter logic + proposed savings-sharing structure',
      description: 'Models voyage, time, bareboat and COA contracts with a configurable charterer savings share (10%–80%) and separate owner / charterer ledgers.',
      status: 'PROPOSED',
      statusBadge: 'PROPOSED',
      verb: 'BUILDS ON',
    },
  },
];

// The 5 Layers of "THE SHIPLOOP ADDITION"
export const SHIPLOOP_ADDITION_LAYERS: ShiploopAdditionLayer[] = [
  {
    number: '01',
    title: 'INDIA DEPLOYMENT',
    headline: 'Localized Maritime Corridors & Shipyards',
    description: 'Anchors the pay-as-you-save model into domestic coastal shipping hubs (JNPT, Mundra, Cochin) and public/private ship repair facilities (CSL, L&T).',
    badge: 'PROPOSED ARCHITECTURE',
    deliverables: [
      'Coastal vessel clustering around major Indian ports',
      'Integration with domestic drydock scheduling and yard capacities',
      'Alignment with Maritime India Vision 2030 decarbonization goals'
    ]
  },
  {
    number: '02',
    title: 'BANKING WORKFLOW',
    headline: 'Domestic green debt & escrow workflow',
    description: 'Proposes standard underwriting templates and ring-fenced SPV structures that Indian lenders could adopt (for example public-sector banks or a maritime NBFC).',
    badge: 'PROPOSED ARCHITECTURE',
    deliverables: [
      'Debt Service Reserve Fund (6-month DSRF) buffer sizing',
      'Automated waterfall escrow account routing',
      'First-loss mezzanine credit enhancement concepts'
    ]
  },
  {
    number: '03',
    title: 'LIVE FINANCIAL SIMULATION',
    headline: 'Dynamic Real-Time Underwriting Engine',
    description: 'Provides live sensitivity modeling across fuel pricing, operating days, retrofit Capex, efficiency gains, and DSCR coverage multiples.',
    badge: 'INTERACTIVE MODEL',
    deliverables: [
      'Instant debt-service coverage and payback calculation',
      'Real-time waterfall split between debt, owner, and charterer',
      'One-click scenario benchmarking (Base, Optimistic, Conservative, Stress)'
    ]
  },
  {
    number: '04',
    title: 'RISK / STRESS TESTING',
    headline: 'Multi-Factor Defensive Risk Terminal',
    description: 'Live stress-testing against bunker price collapse (-30%), long port idle/off-hire, and technology performance underdelivery.',
    badge: 'DEFENSIVE LAB',
    deliverables: [
      'Shortfall safeguard selection under each stress case',
      'Coverage bands (optimal → deficit) under downside scenarios',
      'Sensitivity to fuel price, achieved saving and CAPEX'
    ]
  },
  {
    number: '05',
    title: 'PRESENTER-READY EVIDENCE LAYER',
    headline: 'Structured Verification & Citation Pipeline',
    description: 'Every assumption, regulatory citation, and performance metric is linked to auditable source references and verifiable pilot bounds.',
    badge: 'EVIDENCE LINK READY',
    deliverables: [
      'Auditable citation records (IMO GHG4, GCMD, BIMCO, FEET)',
      'Clear differentiation: [VERIFIED], [TARGET], [PROPOSED], [SIMULATION]',
      'Designed to take verified-savings data from independent verifiers'
    ]
  }
];

// How FEET works — six stages, as publicly reported (GCMD, AIM Horizon, Riviera, Lloyd's Register).
// Exact commercial terms are not public and can differ between projects.
export type FeetActor = 'owner' | 'fund' | 'tech' | 'verifier' | 'vessel';
export type FeetPath = 'assess' | 'capital' | 'lease' | 'install' | 'operate' | 'data' | 'statement' | 'payments' | 'transfer';

export interface FeetFlowStage {
  key: string;
  label: string;
  title: string;
  body: string;
  actors: FeetActor[];
  paths: FeetPath[];
  moves: string;              // what flows in this stage
  confirmed: string;          // what public sources confirm
  note?: string;              // caveat / what is not public
  evidenceId: string;
}

export const FEET_FLOW: FeetFlowStage[] = [
  {
    key: 'opportunity', label: 'Opportunity identified', title: 'A retrofit that fits a specific ship',
    body: 'A shipowner and a technology provider identify an energy-efficiency technology (EET) suited to a particular vessel and its trading pattern.',
    actors: ['owner', 'tech', 'vessel'], paths: ['assess'],
    moves: 'Vessel data and a technology proposal',
    confirmed: 'FEET’s first projects are wind-assisted propulsion systems for two Eastern Pacific Shipping vessels.',
    evidenceId: 'FEET-PROJECTS',
  },
  {
    key: 'financing', label: 'Financing arranged', title: 'FEET pays upfront and leases the equipment',
    body: 'FEET pays for the equipment, its installation and monitoring, and leases it to the shipowner — so the owner does not spend capital upfront.',
    actors: ['fund', 'owner', 'tech'], paths: ['capital', 'lease'],
    moves: 'Capital to the provider · a lease to the shipowner',
    confirmed: 'As reported, the lease is unsecured: the ship is not mortgaged. FEET’s capital comes from GCMD (catalytic equity), the Development Bank of Japan (equity) and DBS Bank and ING (senior debt).',
    evidenceId: 'FEET-LEASE',
  },
  {
    key: 'install', label: 'Retrofit implemented', title: 'Installed, with extra sensors',
    body: 'The technology is fitted — typically during a scheduled drydock — together with additional sensors that collect high-resolution performance data.',
    actors: ['tech', 'vessel'], paths: ['install'],
    moves: 'Equipment and monitoring hardware',
    confirmed: 'FEET finances monitoring as well as the equipment; GCMD reports fitting vessels with extra sensors.',
    note: 'Installation timing depends on each ship’s drydock schedule.',
    evidenceId: 'FEET-LEASE',
  },
  {
    key: 'operate', label: 'Vessel operates', title: 'The ship trades normally — and burns less fuel',
    body: 'The vessel keeps trading. Fuel and regulatory savings accrue to whoever pays for fuel and carbon compliance under the ship’s charter.',
    actors: ['owner', 'vessel'], paths: ['operate'],
    moves: 'Fuel and regulatory savings',
    confirmed: 'Measured savings vary with conditions — on the Pacific Sentinel trial, wind-assist saved 7.2% of shaft power on average (95% CI 6.2–8.2%).',
    evidenceId: 'FEET-PILOT-001',
  },
  {
    key: 'verify', label: 'Measured & verified', title: 'Savings are independently verified',
    body: 'Assumptions, data collection and analysis are agreed in the contract. Project data is audited and the calculated savings are independently verified.',
    actors: ['vessel', 'verifier', 'owner', 'fund'], paths: ['data', 'statement'],
    moves: 'Sensor data → a verified-savings statement',
    confirmed: 'Lloyd’s Register independently reviewed GCMD’s method for quantifying wind-assisted propulsion savings, built on 276 million data points from the Pacific Sentinel pilot.',
    evidenceId: 'FEET-MV',
  },
  {
    key: 'repay', label: 'Payments support repayment', title: 'Fixed lease payments plus a performance payment',
    body: 'The shipowner pays a fixed quarterly lease payment and an annual performance-based payment calculated from the verified savings. At the end of the lease, ownership transfers to the owner for a nominal fee.',
    actors: ['owner', 'fund'], paths: ['payments', 'transfer'],
    moves: 'Lease and performance payments to FEET',
    confirmed: 'Payment structure and end-of-lease transfer as reported by Riviera Maritime Media and Lloyd’s Register.',
    note: 'How gains and shortfalls are split, and the pricing, are not public — and terms can differ between FEET projects.',
    evidenceId: 'FEET-LEASE',
  },
];
