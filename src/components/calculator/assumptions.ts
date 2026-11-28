/**
 * Assumptions, risks, evidence and next steps behind every calculator result.
 * Shared by the results dashboard and the printable report so they never disagree.
 */
import type { SimulationParams } from '../../types';
import type { ProjectAnalysis, Screening } from '../../logic/projectAnalysis';
import { SCENARIO_LABEL, SCENARIO_NOTE } from '../../logic/projectAnalysis';
import { DEMO_DATA } from '../../data/demoData';
import { EVIDENCE_REGISTRY } from '../../data/references';
import { cr, int, pct, rupees } from './format';

export interface AssumptionRow { group: string; label: string; value: string; basis: string; sourceId?: string }

const CHARTER_LABEL: Record<SimulationParams['charterType'], string> = {
  VOYAGE: 'Voyage charter (owner buys fuel)',
  TIME_CHARTER: 'Time charter (charterer buys fuel)',
  BAREBOAT: 'Bareboat charter (charterer runs the ship)',
  COA: 'Contract of affreightment (owner buys fuel)',
};

export function buildAssumptions(params: SimulationParams, a: ProjectAnalysis): AssumptionRow[] {
  const shares = params.charterType === 'TIME_CHARTER' || params.charterType === 'BAREBOAT';
  const effSaving = a.run.fuelSavedTonnes / Math.max(1, params.annualFuelConsumption) * 100;
  const vesselPayback = a.run.result.retrofitPaybackYears;
  return [
    { group: 'Vessel', label: 'Annual fuel consumption', value: `${int(params.annualFuelConsumption)} t over ${params.operatingDays} days at sea`, basis: 'Your input (pre-filled from vessel type)' },
    { group: 'Vessel', label: 'Fuel and price', value: `VLSFO at ${rupees(params.fuelPricePerTonneINR)}/t`, basis: 'Your input; model default ₹67,500/t', sourceId: 'MARKET-001' },
    { group: 'Vessel', label: 'Commercial employment', value: CHARTER_LABEL[params.charterType] + (shares ? ` — charterer keeps ${params.chartererSavingsSharePercent}% of savings` : ''), basis: 'Your input', sourceId: 'CHARTER-001' },
    { group: 'Retrofit', label: 'Installation cost', value: cr(params.retrofitCostINR, 1), basis: 'Your input (pre-filled from vessel type)', sourceId: 'FIN-001' },
    { group: 'Retrofit', label: 'Fuel saving', value: `${pct(params.efficiencyImprovementPercent)} entered → ${pct(effSaving)} applied`, basis: `${SCENARIO_LABEL[params.scenario]} scenario: ${SCENARIO_NOTE[params.scenario]}`, sourceId: 'TECH-001' },
    { group: 'Retrofit', label: 'Maintenance & operating cost', value: a.options.maintenanceCostCr > 0 ? `${cr(a.options.maintenanceCostCr)}/yr` : 'None entered', basis: 'Optional input; deducted from owner cash flow' },
    { group: 'Retrofit', label: 'Extra installation downtime', value: a.options.downtimeDays > 0 ? `${a.options.downtimeDays} days (year-1 savings reduced)` : 'None — fitted during scheduled drydock', basis: 'Optional input; lost charter revenue not modelled' },
    { group: 'Financing', label: 'Loan', value: `${params.financingPercentage}% financed · ${(params.interestRateAnnualPercent ?? 0).toFixed(1)}% p.a. · ${params.financingDurationYears} years`, basis: 'Your input; equal annual repayments (annuity when interest > 0)', sourceId: 'INDIA-IIF' },
    { group: 'Financing', label: 'Profit sharing after repayment', value: (params.additionalProfitPeriodMonths ?? 0) > 0 ? `${params.additionalProfitPeriodMonths} months · lender ${params.bankSavingsSharePercent}% / owner ${100 - (params.bankSavingsSharePercent ?? 90)}%` : 'Not used', basis: 'Optional input' },
    { group: 'Financing', label: 'Debt-service shortfall', value: a.shortfallPerYearCr > 0.0049 ? `${cr(a.shortfallPerYearCr)}/yr during the loan` : 'None — savings cover scheduled repayments', basis: 'Shortfalls are assumed covered by the debt-service reserve or term extension (Risk Lab), not deducted from owner cash' },
    { group: 'Analysis', label: 'Project lifetime', value: `${a.options.lifetimeYears} years`, basis: 'Optional input; core model horizon is 10 years' },
    { group: 'Analysis', label: 'Payback definition', value: 'Investment ÷ retained savings (after charterer share and maintenance)', basis: `Vessel-level payback on all fuel savings (core model): ${vesselPayback.toFixed(1)} years` },
    { group: 'Analysis', label: 'Discounting, tax, residual value', value: 'Not included', basis: 'Undiscounted cash; figures are pre-tax and ignore resale value' },
    { group: 'Analysis', label: 'CO₂ factor', value: `${DEMO_DATA.constants.co2PerTonneFuelVLSFO} t CO₂ per t fuel`, basis: 'IMO carbon factor for heavy fuel oil, applied to VLSFO', sourceId: 'EMISSIONS-001' },
    { group: 'Analysis', label: 'Currency', value: '₹1 crore = ₹10 million', basis: 'All money in Indian rupees; carbon-compliance savings are shown separately, not in these totals' },
  ];
}

export const RISKS: { title: string; body: string; sourceId?: string }[] = [
  { title: 'Fuel price volatility', body: 'Savings move one-for-one with the fuel price; marine fuel has swung 30–50% within a year.', sourceId: 'RISK-001' },
  { title: 'Achieved fuel saving', body: 'Real savings depend on route, weather and operation. A monitored tanker pilot measured 7.2% on average, negative in headwinds.', sourceId: 'FEET-PILOT-001' },
  { title: 'Operating profile', body: 'The model works from annual fuel use; it does not model speed, route or utilisation changes (see the Risk Lab for utilisation stress).' },
  { title: 'Charter terms', body: 'Under time or bareboat charters, savings reach the owner only through an agreed gain-share clause.', sourceId: 'CHARTER-003' },
  { title: 'Verification', body: 'Repayments rely on independently verified savings against a weather-normalised baseline.', sourceId: 'VERIFICATION-002' },
  { title: 'Model scope', body: 'Prototype figures: undiscounted, pre-tax, no residual value, no lost charter revenue during downtime, illustrative vessel presets.' },
];

export function evidenceUsed() {
  const ids = ['MARKET-001', 'TECH-001', 'FIN-001', 'FEET-PILOT-001', 'EMISSIONS-001', 'RISK-001', 'CHARTER-003', 'VERIFICATION-002', 'INDIA-IIF', 'POLICY-002'];
  return ids.map(id => EVIDENCE_REGISTRY.find(e => e.id === id)).filter(Boolean) as typeof EVIDENCE_REGISTRY;
}

export function nextSteps(result: Screening, params: SimulationParams): string[] {
  const common = [
    'Collect at least 12 months of noon reports or sensor data to fix a weather-normalised fuel baseline.',
    'Obtain a firm supplier quotation with a fuel-saving performance guarantee for this vessel.',
    'Agree the measurement and verification method (e.g. ISO 19030) with a classification society.',
  ];
  const charter = params.charterType === 'TIME_CHARTER' || params.charterType === 'BAREBOAT'
    ? ['Negotiate a gain-share clause with the charterer so verified savings fund repayments.'] : [];
  if (result === 'PROCEED') return ['Commission a detailed feasibility study and request an indicative lender term sheet.', ...common, ...charter];
  if (result === 'INVESTIGATE') return ['Test the weakest assumptions first — see Sensitivity and Financing comparison — before committing to a full study.', ...common, ...charter, 'Discuss a debt-service reserve or longer term with lenders if coverage is below 1.35×.'];
  return ['Revisit the assumptions: lower installed cost, a longer repayment period, or a vessel with higher fuel use may change the result.', 'Re-run the analysis once a supplier quotation and measured baseline are available.'];
}
