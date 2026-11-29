/**
 * Narrative content for the immersive story chapters (opening → mechanism).
 *
 * Moved here from the components it lived in before the immersive redesign —
 * the 12-scene film (CinematicIntro), TheProblem, TheInsight, HowItWorks and
 * ClosingSequence — so the wording stays in one reviewable place. Figures are
 * never typed in: they come from the live model at render time.
 *
 * Wording changed for accuracy is marked `// reviewed:` with the original
 * text, and listed in docs/REDESIGN_AUDIT.md §4 for approval.
 */
import type { SimulationParams, SimulationResult } from '../types';

/** Film scenes 1–4 and 6 (spoken lines of the voyage). */
export const VOYAGE_LINES = {
  movement: 'Every cargo voyage begins with movement.',
  telemetry: 'A massive vessel overcoming ocean resistance.',
  telemetryBody: 'Continuous bunker fuel combustion generates thrust to push thousands of tonnes through water.',
  burns: ['The ship moves.', 'The fuel burns.'],
  mile: 'Every mile has a cost.',
  // reviewed: the film added "fuel accounts for 50%–60% of voyage operating cost" and the Problem chapter
  // "50–65%"; the two disagree and the cited source (MARKET-001) covers prices, not cost share (audit F1).
  mileBody: 'And fuel is the single largest component of it.',
  question: 'So how do we reduce it?',
  answer: 'Green maritime technology.',
};

/** Problem chapter — the three barriers (TheProblem). */
export const BARRIERS = [
  {
    key: 'capex',
    label: 'Barrier 01',
    title: 'High upfront CAPEX',
    metric: '₹8 – 30 Cr',
    metricSecondary: '≈ $0.86M – $3.24M',
    subtitle: 'Balance-sheet gridlock',
    desc: 'Shipowners operate in volatile freight cycles and cannot lock tens of crores in discretionary hull, propulsion or wind-assist hardware with cash on hand.',
    evidenceId: 'FIN-001',
  },
  {
    key: 'payback',
    label: 'Barrier 02',
    title: 'Uncertain payback',
    metric: '3 – 7 yrs',
    subtitle: 'Performance & fuel risk',
    // reviewed: "Commercial banks refuse to finance…" (audit F4)
    desc: 'Commercial banks struggle to underwrite energy-efficiency hardware because maritime fuel savings fluctuate with ocean currents, weather, hull fouling and bunker prices.',
    evidenceId: 'RISK-001',
  },
  {
    key: 'split',
    label: 'Barrier 03',
    title: 'Split incentive',
    metric: 'Split incentive',
    subtitle: 'Who pays for fuel?',
    // reviewed: "Owners have zero financial incentive…" (audit F4)
    desc: 'Under time charters, charterers pay the bunker bill while owners pay the retrofit CAPEX. Owners have little direct incentive to reduce fuel they do not purchase.',
    evidenceId: 'CHARTER-001',
  },
];

/** Problem chapter — status-quo stream and structural tension (TheProblem). */
export const STATUS_QUO = {
  title: 'Status quo stalemate',
  vessel: 'Commercial vessel — sailing {days} days a year on its trade lane',
  outcome: 'Retrofit decision: deferred',
  reasons: 'CAPEX too high · payback unverified · capital locked in the balance sheet',
  tension:
    'The equipment saves fuel and emissions. But maritime loans demand physical collateral, while the savings remain unverified by traditional bankers.',
  gap: ['CAPEX today', 'The financing gap', 'Verified savings tomorrow'],
};

/** Retrofit chapter — technologies (film scene 7) and the calculator's reference points (TECH-001). */
export const TECHNOLOGIES = {
  // reviewed: the film's "Retrofits can reduce energy demand by 12%–18%" had no source (audit F2);
  // the calculator's own reference points are used instead.
  list: 'Air-lubrication micro-bubbles, propeller boss cap fins, wind-assist rotor sails and waste-heat recovery.',
  rotorBody: 'During a routine drydock stop, the shipyard installs four rotor sails — tall spinning cylinders that use the wind to push the ship.',
  references: [
    { label: 'Propeller boss cap fins alone', value: '≈ 5%' },
    { label: 'Four Flettner rotors (base case)', value: '7.5%' },
    { label: 'Wind-assist + air lubrication', value: '≈ 20%' },
  ],
};

/** Retrofit chapter — the CAPEX problem, the temporal gap and the reveal (film 8–10, TheInsight). */
export const GAP = {
  canSave: 'The ship can save money.',
  capexNote: 'Shipowners must pay upfront capital today, but fuel savings only trickle in over future years.',
  todayTitle: 'Today’s problem',
  todayBody: 'Balance-sheet equity risk, dry-dock capital outlay.',
  tomorrowTitle: 'Tomorrow’s reward',
  tomorrowBody: 'Future savings accumulate across 5–10 sailing years.',
  bridge: 'How do we bridge the gap between capital required today and savings generated tomorrow?',
  reveal: 'What if tomorrow’s savings could finance today’s retrofit?',
  that: 'That is SHIPLOOP.',
  insightTitle: 'What if the savings were the amortization?',
  insightBody: 'Instead of locking shipowner corporate equity, the retrofit is funded through a dedicated SPV and serviced from independently verified bunker fuel savings.',
  tagline: 'A savings-linked financing architecture for maritime decarbonisation.',
};

const fmt = (n: number, d = 2) => n.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });

/** The three steps of TheInsight, with live figures. */
export function insightSteps(p: SimulationParams, r: SimulationResult) {
  return [
    { k: '01', label: 'Unburned fuel', value: `${fmt(r.annualFuelSavedTonnes, 0)} t / yr`, body: `Flettner-rotor wind assistance avoids ${p.efficiencyImprovementPercent}% of annual bunker consumption at sea (modelled).` },
    { k: '02', label: 'Cash value', value: `₹${fmt(r.grossAnnualSavingsINR)} Cr / yr`, body: 'Avoided bunker invoices become operating cash the owner no longer spends.' },
    { k: '03', label: 'Repayment loop', value: `₹${fmt(r.annualRepaymentINR)} Cr / yr`, body: 'Verified savings service the debt; the remaining value is retained by the shipowner.' },
  ];
}

/** The six-step loop (HowItWorks), with live figures. */
export function loopSteps(p: SimulationParams, r: SimulationResult) {
  const full = p.financingPercentage >= 100;
  return [
    {
      key: 'finance', n: 1, label: 'Finance', actor: 'Bank / green fund',
      title: 'A lender pays for the upgrade',
      // reviewed: "The shipowner puts in nothing upfront." holds only at 100 % financing (audit F3)
      body: `A bank or green fund pays ₹${fmt(r.financedAmountINR, 1)} Crore of the upgrade cost straight to the shipyard.${full ? ' At 100% financing the shipowner puts in nothing upfront.' : ''}`,
    },
    {
      key: 'retrofit', n: 2, label: 'Retrofit', actor: 'Shipyard',
      title: 'The ship gets fitted with wind sails',
      body: TECHNOLOGIES.rotorBody,
    },
    {
      key: 'save', n: 3, label: 'Save', actor: 'Ship at sea',
      title: 'The ship burns less fuel',
      body: `Back at sea, the engine works less hard. The model assumes ${p.efficiencyImprovementPercent}% less fuel — ${fmt(r.annualFuelSavedTonnes, 0)} tonnes a year the ship no longer has to buy.`,
    },
    {
      key: 'verify', n: 4, label: 'Verify', actor: 'Meters + independent verifier',
      title: 'The saving is measured and checked',
      // reviewed: "Sensors prove the saving is real … certifies the saving" (audit F6)
      body: 'Meters on board record fuel use. An independent verifier (for example a classification society) compares it with what the ship would have burned and confirms the saving — SHIPLOOP does not certify it.',
    },
    {
      key: 'repay', n: 5, label: 'Repay', actor: 'Scheduled repayment',
      title: 'The saved money repays the loan',
      body: `Each year, verified savings repay ₹${fmt(r.annualRepaymentINR)} Crore to the lender. After ${r.baseTenureYears} years the loan principal is 100% repaid.`,
    },
    {
      key: 'retain', n: 6, label: 'Retain', actor: 'Shipowner',
      // reviewed: "The owner keeps the savings — forever" (audit F3)
      title: 'After repayment, the owner keeps the savings',
      body: `Once the loan is paid off${r.additionalProfitPeriodMonths > 0 ? ` and the ${r.additionalProfitPeriodMonths}-month profit-sharing period has ended` : ''}, the savings belong to the owner: ₹${fmt(r.postDebtAnnualOwnerINR)} Crore a year in this scenario.`,
    },
  ];
}

/** Closing — problem, five transformations, outcomes (ClosingSequence). */
export const CLOSING = {
  opening: 'A better tomorrow starts at sea.',
  today: 'Every voyage burns fuel — and money.',
  todayItems: ['Fuel consumption', 'Rising operating costs', 'Emissions', 'Energy lost to inefficiency'],
  connects: 'SHIPLOOP connects the data, the retrofit and the money.',
  transforms: [
    'Data becomes insight',
    'Retrofit opportunities become visible',
    'Financial barriers become more manageable',
    'Fuel savings become measurable',
    'Better operational decisions become possible',
  ],
  course: 'The same ship, moving forward on a cleaner ocean.',
  outcomes: [
    { key: 'money', title: 'Save money', body: 'Lower fuel spend and a retrofit that pays its way.' },
    { key: 'planet', title: 'Protect the environment', body: 'Less fuel burned means lower emissions — reduced, not eliminated.' },
    { key: 'efficiency', title: 'Improve efficiency', body: 'Better vessel performance, informed decisions, smarter use of resources.' },
  ],
  finale: ['Better economics.', 'Smarter shipping.', 'A cleaner tomorrow.'],
  signoff: 'SHIPLOOP connects maritime efficiency with financial opportunity.',
};

/** What SHIPLOOP is — and is not (v3 positioning). */
export const PLATFORM = {
  pipeline: ['Vessel data', 'Retrofit assessment', 'Fuel-saving estimation', 'Financial feasibility', 'Measurement & verification', 'Financing assessment'],
  isNot: 'SHIPLOOP is a decision and financing-coordination platform. It is not a technology vendor, a bank or lender, a certification authority or an independent verifier.',
};
