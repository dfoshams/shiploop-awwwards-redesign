/**
 * SHIPLOOP PROJECT ANALYSIS LAYER
 *
 * Builds decision-support views (cash flows over the project life, scenarios,
 * sensitivity, financing comparisons, a transparent screening result) ON TOP of
 * the existing financial model in ./financialModel.ts. It never re-implements
 * the model's formulas: every money figure comes from calculateSimulation().
 *
 * Optional inputs added here (all default to values that reproduce the model):
 *   · lifetimeYears      — project life for cumulative views (default 10, the
 *                          model's own owner-benefit horizon)
 *   · maintenanceCostCr  — annual O&M paid by the owner (default ₹0)
 *   · downtimeDays       — extra off-hire days for installation beyond the
 *                          scheduled drydock (default 0); fuel savings are lost
 *                          for those days in year 1
 *
 * Conventions follow the model: during the base loan term the owner receives
 * any savings above scheduled debt service; a shortfall (DSCR < 1) is assumed
 * to be covered by the debt-service reserve / term extension modelled in the
 * Risk Lab, and is reported separately rather than deducted.
 */
import { SimulationParams, SimulationResult } from '../types';
import { calculateSimulation } from './financialModel';

export interface AnalysisOptions {
  lifetimeYears: number;
  maintenanceCostCr: number;
  downtimeDays: number;
}

export const DEFAULT_ANALYSIS: AnalysisOptions = {
  lifetimeYears: 10,
  maintenanceCostCr: 0,
  downtimeDays: 0,
};

/** Lender coverage thresholds — the same bands the Risk Lab uses. */
export const DSCR_THRESHOLDS = { comfortable: 1.35, moderate: 1.05, vulnerable: 0.85 } as const;
/** Screening threshold for a quick payback, in years. */
export const QUICK_PAYBACK_YEARS = 5;

export interface PreciseRun {
  result: SimulationResult;          // the model's own (rounded) output
  fuelSavedTonnes: number;
  postRetrofitFuelTonnes: number;
  grossSavingsCr: number;            // fuel cost saved per year, vessel level
  charterDeductionCr: number;        // share kept by the charterer
  availableSavingsCr: number;        // owner-side savings that fund the loan
  financedCr: number;
  equityCr: number;                  // CAPEX not financed (paid upfront by owner)
  annualRepaymentCr: number;
  totalInterestCr: number;
  baseTermYears: number;
  profitPeriodYears: number;
  bankSharePct: number;
  ownerSharePct: number;
  dscr: number;                      // available savings ÷ annual debt service
  co2AvoidedTonnes: number;
}

/**
 * Runs the existing model at full precision. All ₹-Crore outputs (and tonnes)
 * scale linearly with annual fuel consumption and CAPEX, so running with both
 * ×1000 and dividing back removes the model's 2-decimal rounding without
 * duplicating any of its logic. Ratios (DSCR, payback, CII) are unaffected.
 */
const SCALE = 1000;
export function preciseRun(params: SimulationParams): PreciseRun {
  const result = calculateSimulation(params);
  const s = calculateSimulation({
    ...params,
    annualFuelConsumption: params.annualFuelConsumption * SCALE,
    retrofitCostINR: params.retrofitCostINR * SCALE,
  });
  const k = 1 / SCALE;
  const financedCr = s.financedAmountINR * k;
  return {
    result,
    fuelSavedTonnes: s.annualFuelSavedTonnes * k,
    postRetrofitFuelTonnes: s.postRetrofitFuelConsumptionTonnes * k,
    grossSavingsCr: s.grossAnnualSavingsINR * k,
    charterDeductionCr: s.charterDeductionINR * k,
    availableSavingsCr: s.availableVerifiedSavingsINR * k,
    financedCr,
    equityCr: Math.max(0, params.retrofitCostINR - financedCr),
    annualRepaymentCr: s.annualRepaymentINR * k,
    totalInterestCr: s.totalInterestINR * k,
    baseTermYears: s.baseTenureYears,
    profitPeriodYears: s.additionalProfitPeriodMonths / 12,
    bankSharePct: s.bankSharePercent,
    ownerSharePct: s.ownerSharePercent,
    dscr: result.debtServiceCoverageRatio,
    co2AvoidedTonnes: s.emissionsAvoidedCO2eTonnes * k,
  };
}

export interface YearRow {
  year: number;                 // 0 = investment
  savingsCr: number;            // owner-side fuel savings realised this year
  debtServiceCr: number;        // paid to the lender
  bankProfitCr: number;         // lender's share in the additional profit period
  ownerCashCr: number;          // owner net cash (after debt service, O&M, equity)
  maintenanceCr: number;
  shortfallCr: number;          // debt service not covered by savings (reported, not deducted)
  cumulativeOwnerCr: number;
  projectCashCr: number;        // unlevered: savings − O&M (year 0: −CAPEX)
  cumulativeProjectCr: number;
}

export interface ProjectAnalysis {
  run: PreciseRun;
  options: AnalysisOptions;
  rows: YearRow[];
  netAnnualBenefitCr: number;   // owner-side savings − O&M, before debt service (steady year)
  paybackYears: number | null;  // unlevered, from cumulative project cash flow
  cumulativeOwnerCr: number;    // owner cash over the project life
  cumulativeProjectCr: number;
  shortfallPerYearCr: number;
}

/** Fraction of the interval [a, b] that overlaps [lo, hi]. */
const overlap = (a: number, b: number, lo: number, hi: number) => Math.max(0, Math.min(b, hi) - Math.max(a, lo));

export function analyseProject(params: SimulationParams, options: AnalysisOptions = DEFAULT_ANALYSIS): ProjectAnalysis {
  const run = preciseRun(params);
  const L = Math.max(1, Math.round(options.lifetimeYears));
  const OM = Math.max(0, options.maintenanceCostCr);
  const opDays = Math.max(1, params.operatingDays || 300);
  const downtimeShare = Math.min(1, Math.max(0, options.downtimeDays) / opDays);
  const T = run.baseTermYears;
  const P = run.profitPeriodYears;
  const S = run.availableSavingsCr;
  const R = run.annualRepaymentCr;

  const rows: YearRow[] = [{
    year: 0, savingsCr: 0, debtServiceCr: 0, bankProfitCr: 0, maintenanceCr: 0, shortfallCr: 0,
    ownerCashCr: -run.equityCr, cumulativeOwnerCr: -run.equityCr,
    projectCashCr: -params.retrofitCostINR, cumulativeProjectCr: -params.retrofitCostINR,
  }];

  let cumOwner = -run.equityCr;
  let cumProject = -params.retrofitCostINR;
  for (let y = 1; y <= L; y++) {
    const sY = y === 1 ? S * (1 - downtimeShare) : S;      // savings rate this year
    const loan = overlap(y - 1, y, 0, T);                   // fraction of the year in the base term
    const profit = overlap(y - 1, y, T, T + P);              // … in the additional profit period
    const retained = 1 - loan - profit;                      // … after both
    const debtService = R * loan;
    const ownerFromLoan = Math.max(0, sY * loan - debtService);   // model convention (no negative surplus)
    const shortfall = Math.max(0, debtService - sY * loan);
    const bankProfit = sY * profit * (run.bankSharePct / 100);
    const ownerFromProfit = sY * profit * (run.ownerSharePct / 100);
    const ownerRetained = sY * retained;
    const ownerCash = ownerFromLoan + ownerFromProfit + ownerRetained - OM;
    const projectCash = sY - OM;
    cumOwner += ownerCash;
    cumProject += projectCash;
    rows.push({
      year: y, savingsCr: sY, debtServiceCr: debtService, bankProfitCr: bankProfit,
      ownerCashCr: ownerCash, maintenanceCr: OM, shortfallCr: shortfall,
      cumulativeOwnerCr: cumOwner, projectCashCr: projectCash, cumulativeProjectCr: cumProject,
    });
  }

  // Unlevered payback: when cumulative project cash crosses zero (interpolated within the year)
  let paybackYears: number | null = null;
  for (let i = 1; i < rows.length; i++) {
    const prev = rows[i - 1].cumulativeProjectCr, cur = rows[i].cumulativeProjectCr;
    if (prev < 0 && cur >= 0) { paybackYears = (i - 1) + (-prev) / (cur - prev); break; }
  }
  if (params.retrofitCostINR <= 0) paybackYears = 0;

  return {
    run, options: { ...options, lifetimeYears: L }, rows,
    netAnnualBenefitCr: S - OM,
    paybackYears,
    cumulativeOwnerCr: cumOwner,
    cumulativeProjectCr: cumProject,
    shortfallPerYearCr: Math.max(0, R - S),
  };
}

/* ── Scenarios ─────────────────────────────────────────────────────────── */
export type ScenarioKey = 'CONSERVATIVE' | 'BASE' | 'OPTIMISTIC';
export const SCENARIO_LABEL: Record<ScenarioKey, string> = { CONSERVATIVE: 'Conservative', BASE: 'Expected', OPTIMISTIC: 'Optimistic' };
/** The model's own scenario multipliers (see financialModel.ts), shown to users as assumptions. */
export const SCENARIO_NOTE: Record<ScenarioKey, string> = {
  CONSERVATIVE: 'Fuel saving ×0.85, fuel price ×0.90',
  BASE: 'Inputs as entered',
  OPTIMISTIC: 'Fuel saving ×1.12, fuel price ×1.08',
};

export function analyseScenarios(params: SimulationParams, options: AnalysisOptions) {
  return (['CONSERVATIVE', 'BASE', 'OPTIMISTIC'] as ScenarioKey[]).map(key => ({
    key, label: SCENARIO_LABEL[key], note: SCENARIO_NOTE[key],
    analysis: analyseProject({ ...params, scenario: key }, options),
  }));
}

/* ── Sensitivity (tornado) ─────────────────────────────────────────────── */
export interface SensitivityRow {
  driver: string;
  lowLabel: string;
  highLabel: string;
  lowValue: number;    // cumulative owner cash flow with the driver at its low setting
  highValue: number;
}

export function analyseSensitivity(params: SimulationParams, options: AnalysisOptions, swing = 0.2): { base: number; rows: SensitivityRow[] } {
  const base = analyseProject(params, options).cumulativeOwnerCr;
  const at = (p: Partial<SimulationParams>) => analyseProject({ ...params, ...p }, options).cumulativeOwnerCr;
  const pct = Math.round(swing * 100);
  const rate = params.interestRateAnnualPercent ?? 0;
  const rows: SensitivityRow[] = [
    { driver: 'Fuel price', lowLabel: `−${pct}%`, highLabel: `+${pct}%`,
      lowValue: at({ fuelPricePerTonneINR: params.fuelPricePerTonneINR * (1 - swing) }),
      highValue: at({ fuelPricePerTonneINR: params.fuelPricePerTonneINR * (1 + swing) }) },
    { driver: 'Fuel saving achieved', lowLabel: `−${pct}%`, highLabel: `+${pct}%`,
      lowValue: at({ efficiencyImprovementPercent: params.efficiencyImprovementPercent * (1 - swing) }),
      highValue: at({ efficiencyImprovementPercent: params.efficiencyImprovementPercent * (1 + swing) }) },
    { driver: 'Retrofit cost (CAPEX)', lowLabel: `+${pct}%`, highLabel: `−${pct}%`,
      lowValue: at({ retrofitCostINR: params.retrofitCostINR * (1 + swing) }),
      highValue: at({ retrofitCostINR: params.retrofitCostINR * (1 - swing) }) },
    { driver: 'Interest rate', lowLabel: `+2 pp`, highLabel: rate >= 2 ? `−2 pp` : `${rate.toFixed(1)}%`,
      lowValue: at({ interestRateAnnualPercent: rate + 2 }),
      highValue: at({ interestRateAnnualPercent: Math.max(0, rate - 2) }) },
  ];
  rows.sort((a, b) => Math.abs(b.highValue - b.lowValue) - Math.abs(a.highValue - a.lowValue));
  return { base, rows };
}

/* ── Financing comparison ──────────────────────────────────────────────── */
export const FINANCING_RATES = [0, 4, 8, 12];
export const FINANCING_TERMS = [4, 6, 8, 10];

export function analyseFinancingMatrix(params: SimulationParams) {
  return FINANCING_RATES.map(rate => ({
    rate,
    cells: FINANCING_TERMS.map(term => {
      const r = preciseRun({ ...params, interestRateAnnualPercent: rate, financingDurationYears: term });
      return { term, annualRepaymentCr: r.annualRepaymentCr, dscr: r.dscr, totalInterestCr: r.totalInterestCr };
    }),
  }));
}

export function analyseFinancingStructures(params: SimulationParams, options: AnalysisOptions) {
  return [100, 80, 60].map(ltv => {
    const a = analyseProject({ ...params, financingPercentage: ltv }, options);
    return {
      ltv, equityCr: a.run.equityCr, financedCr: a.run.financedCr,
      annualRepaymentCr: a.run.annualRepaymentCr, dscr: a.run.dscr, cumulativeOwnerCr: a.cumulativeOwnerCr,
    };
  });
}

/* ── Screening result (transparent rule, not a recommendation) ─────────── */
export type Screening = 'PROCEED' | 'INVESTIGATE' | 'NOT_ATTRACTIVE';
export const SCREENING_LABEL: Record<Screening, string> = {
  PROCEED: 'Proceed to detailed study',
  INVESTIGATE: 'Investigate further',
  NOT_ATTRACTIVE: 'Not attractive under current assumptions',
};

export function screenProject(a: ProjectAnalysis): { result: Screening; reasons: string[] } {
  const L = a.options.lifetimeYears;
  const pb = a.paybackYears;
  const dscr = a.run.dscr;
  const hasDebt = a.run.annualRepaymentCr > 0;
  const reasons: string[] = [];

  if (a.netAnnualBenefitCr <= 0) reasons.push('Annual savings do not exceed the annual costs entered.');
  if (pb === null) reasons.push(`The investment is not recovered within the ${L}-year project life.`);
  else reasons.push(`Simple payback of ${pb.toFixed(1)} years ${pb <= L ? `within the ${L}-year project life` : `exceeds the ${L}-year project life`}.`);
  if (hasDebt) {
    const band = dscr >= DSCR_THRESHOLDS.comfortable ? 'optimal (≥ 1.35×)'
      : dscr >= DSCR_THRESHOLDS.moderate ? 'moderate (1.05–1.35×)'
      : dscr >= DSCR_THRESHOLDS.vulnerable ? 'vulnerable (0.85–1.05×) — little cushion if savings fall'
      : 'deficit (< 0.85×) — savings do not cover repayments';
    reasons.push(`Debt-service coverage ${dscr.toFixed(2)}× is ${band}.`);
  }

  let result: Screening;
  if (a.netAnnualBenefitCr <= 0 || pb === null || pb > L || (hasDebt && dscr < DSCR_THRESHOLDS.vulnerable)) {
    result = 'NOT_ATTRACTIVE';
  } else if (pb <= Math.min(QUICK_PAYBACK_YEARS, L / 2) && (!hasDebt || dscr >= DSCR_THRESHOLDS.comfortable)) {
    result = 'PROCEED';
  } else {
    result = 'INVESTIGATE';
  }
  return { result, reasons };
}
