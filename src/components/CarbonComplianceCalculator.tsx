import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Leaf } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SimulationParams, SimulationResult } from '../types';
import {
  CarbonComplianceParams, DEFAULT_CARBON_PARAMS, EuEtsScope, FuelEuPathway, UkEtsScope, calculateCarbonCompliance,
} from '../logic/carbonComplianceModel';
import { DEMO_DATA } from '../data/demoData';
import { Segmented } from './calculator/Segmented';
import { InfoTip } from './calculator/InfoTip';
import { ChartCard, Legend, WhenVisible } from './calculator/charts/ChartCard';
import { TooltipBox } from './calculator/charts/ChartTooltip';
import { CHART, axisLine, tickStyle } from './calculator/charts/theme';
import { cr, crTick, int } from './calculator/format';
import { SourceButton } from './SourceButton';
import { Metric, RangeField, StatusBadge } from './ui/kit';

/**
 * Carbon & compliance savings — a companion to the retrofit calculator.
 * All figures come from calculateCarbonCompliance(), fed by the main model's
 * fuel saving; the methodology and default factors are unchanged.
 */
export const CarbonComplianceCalculator: React.FC<{ params: SimulationParams; result: SimulationResult }> = ({ result }) => {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [cp, setCp] = useState<CarbonComplianceParams>(DEFAULT_CARBON_PARAMS);
  const [horizon, setHorizon] = useState<'6' | '10'>('10');
  const set = (patch: Partial<CarbonComplianceParams>) => setCp(prev => ({ ...prev, ...patch }));
  const setRate = (k: keyof CarbonComplianceParams['exchangeRates'], v: number) =>
    setCp(prev => ({ ...prev, exchangeRates: { ...prev.exchangeRates, [k]: v } }));

  const r = useMemo(
    () => calculateCarbonCompliance(result.annualFuelSavedTonnes, result.grossAnnualSavingsINR, cp),
    [result.annualFuelSavedTonnes, result.grossAnnualSavingsINR, cp],
  );
  const years = Number(horizon);
  const data = useMemo(() => Array.from({ length: years + 1 }, (_, y) => ({
    year: y,
    fuel: Number((r.grossAnnualFuelSavingsINR * y).toFixed(2)),
    carbon: Number((r.currentCarbonComplianceSavingsINRCrore * y).toFixed(2)),
    imo: r.isImoSimulated ? Number(((r.totalEconomicBenefitINRCrore + r.imoFutureAvoidedINRCrore) * y).toFixed(2)) : undefined,
  })), [r, years]);
  const factor = DEMO_DATA.constants.co2PerTonneFuelVLSFO;

  return (
    <section id="carbon-savings" aria-labelledby="carbon-title" className="calc-card">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-positive" aria-hidden />
            <h3 id="carbon-title" className="calc-card-title">Carbon &amp; compliance savings</h3>
            <StatusBadge kind="model" label="Linked to your vessel" />
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">
            Fuel the retrofit saves also avoids CO₂ — and, where a ship falls under carbon rules, the cost of allowances or penalties.
            These figures sit beside the fuel savings; they are not part of the repayment model.
          </p>
        </div>
        <button
          id="btn-carbon-compliance-trigger"
          type="button"
          aria-expanded={open}
          aria-controls="carbon-body"
          onClick={() => setOpen(o => !o)}
          className="calc-btn-secondary"
        >
          {open ? 'Hide carbon calculator' : 'Open carbon calculator'}
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      </header>

      {/* Always-visible headline figures */}
      <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-px rounded-lg overflow-hidden border border-line bg-line">
        <div className="calc-kpi"><Metric label="Fuel saved" value={int(r.annualFuelSavedTonnes)} unit="t / yr" /></div>
        <div className="calc-kpi"><Metric label="CO₂ avoided" value={int(r.avoidedCO2eTonnesPerYear)} unit="t / yr" tone="positive" note={`${factor} t CO₂ per t fuel`} /></div>
        <div className="calc-kpi"><Metric label="Carbon cost avoided" value={cr(r.currentCarbonComplianceSavingsINRCrore)} unit="/ yr" note="Rules applying today" /></div>
        <div className="calc-kpi"><Metric label="Fuel + carbon, per year" value={cr(r.totalEconomicBenefitINRCrore)} tone="accent" note={`+${r.economicBoostPercentage.toFixed(1)}% on fuel savings alone`} /></div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="carbon-body"
            key="body"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              {/* Inputs */}
              <div className="space-y-5">
                <fieldset className="calc-section !border-t-0 !pt-0">
                  <legend className="flex items-center gap-2 text-[14px] font-semibold text-fg">
                    EU ETS <SourceButton evidenceId="REG-EUETS-001" />
                  </legend>
                  <p className="mt-1 text-[12.5px] text-fg-muted">Ships of 5,000 GT and above surrender allowances for emissions in scope.</p>
                  <div className="mt-3 space-y-4">
                    <div>
                      <div className="mb-1.5 text-[13px] font-medium text-fg">Share of this ship’s voyages in scope</div>
                      <Segmented<EuEtsScope>
                        label="EU ETS voyage scope" layoutId="seg-euets-scope" size="sm" value={cp.euEtsScope} onChange={v => set({ euEtsScope: v })}
                        options={[{ value: 'INTRA_EU_100', label: '100% intra-EU' }, { value: 'EXTRA_EU_50', label: '50% EU ↔ non-EU' }, { value: 'OUT_OF_SCOPE_0', label: 'Not in scope' }]}
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-fg">
                        Surrender phase-in
                        <InfoTip label="EU ETS surrender phase-in">Shipping surrenders allowances for 40% of verified emissions for 2024, 70% for 2025 and 100% from 2026.</InfoTip>
                      </div>
                      <Segmented<CarbonComplianceParams['euEtsSurrenderYear']>
                        label="EU ETS surrender year" layoutId="seg-euets-year" size="sm" value={cp.euEtsSurrenderYear} onChange={v => set({ euEtsSurrenderYear: v })}
                        options={[{ value: '2024', label: '2024 · 40%' }, { value: '2025', label: '2025 · 70%' }, { value: '2026_ONWARDS', label: '2026+ · 100%' }]}
                      />
                    </div>
                    <RangeField id="slider-euets-price" label="Allowance price" ariaLabel="EU ETS allowance price, euro per tonne CO2" value={cp.euEtsPriceEUR} min={30} max={150} step={1}
                      onChange={v => set({ euEtsPriceEUR: v })} display={`€${cp.euEtsPriceEUR} / t CO₂`} ticks={['€30 low', '€75 model default', '€150 stress']} />
                  </div>
                </fieldset>

                <fieldset className="calc-section">
                  <legend className="flex items-center gap-2 text-[14px] font-semibold text-fg">UK ETS — maritime <SourceButton evidenceId="REG-UKETS-001" /></legend>
                  <p className="mt-1 text-[12.5px] text-fg-muted">Covers domestic UK voyages and time at berth in UK ports from 1 July 2026.</p>
                  <div className="mt-3 space-y-4">
                    <Segmented<UkEtsScope>
                      label="UK ETS applicability" layoutId="seg-ukets-scope" size="sm" value={cp.ukEtsScope} onChange={v => set({ ukEtsScope: v })}
                      options={[{ value: 'OUT_OF_SCOPE', label: 'Not in scope' }, { value: 'IN_SCOPE', label: 'In scope' }]}
                    />
                    {cp.ukEtsScope === 'IN_SCOPE' && (
                      <RangeField id="slider-ukets-price" label="Allowance price" ariaLabel="UK ETS allowance price, pounds per tonne CO2" value={cp.ukEtsPriceGBP} min={20} max={120} step={1}
                        onChange={v => set({ ukEtsPriceGBP: v })} display={`£${cp.ukEtsPriceGBP} / t CO₂`} ticks={['£20', '£45 model default', '£120']} />
                    )}
                  </div>
                </fieldset>

                <fieldset className="calc-section">
                  <legend className="flex items-center gap-2 text-[14px] font-semibold text-fg">FuelEU Maritime <SourceButton evidenceId="REG-FUELEU-001" /></legend>
                  <p className="mt-1 text-[12.5px] text-fg-muted">A limit on the greenhouse-gas intensity of energy used on board — a compliance cost when missed, not a tax.</p>
                  <div className="mt-3">
                    <Segmented<FuelEuPathway>
                      label="FuelEU pathway" layoutId="seg-fueleu" size="sm" value={cp.fuelEuPathway} onChange={v => set({ fuelEuPathway: v })}
                      options={[{ value: 'DATA_REQUIRED', label: 'Needs energy-mix data' }, { value: 'CONVENTIONAL_VLSFO_DEFICIT', label: 'VLSFO deficit model' }, { value: 'COMPLIANT_BIOFUEL', label: 'Compliant fuel' }]}
                    />
                    <p className="mt-2 text-[12.5px] text-fg-muted">{r.fuelEuStatusText}{cp.fuelEuPathway === 'CONVENTIONAL_VLSFO_DEFICIT' && ' The model uses a conservative ~€35 per tonne of fuel saved (91.16 gCO₂e/MJ baseline, 2% reduction from 2025).'}</p>
                  </div>
                </fieldset>

                <fieldset className="calc-section">
                  <legend className="flex items-center gap-2 text-[14px] font-semibold text-fg">IMO Net-Zero Framework <StatusBadge kind="draft" label="Future · not adopted" /></legend>
                  <p className="mt-1 text-[12.5px] text-fg-muted">A proposed global GHG price. Shown separately and never added to today’s total.</p>
                  <label className="mt-3 flex items-center gap-2.5 text-[13px] text-fg cursor-pointer">
                    <input type="checkbox" className="accent-[#22d3ee] w-4 h-4" checked={cp.enableImoScenario} onChange={e => set({ enableImoScenario: e.target.checked })} />
                    Show a future IMO price scenario
                  </label>
                  {cp.enableImoScenario && (
                    <div className="mt-3">
                      <RangeField id="slider-imo-price" label="Scenario GHG price" ariaLabel="IMO scenario GHG price, US dollars per tonne CO2" value={cp.imoGhgPriceUSD} min={50} max={250} step={5}
                        onChange={v => set({ imoGhgPriceUSD: v })} display={`$${cp.imoGhgPriceUSD} / t CO₂`} ticks={['$50', '$100 model default', '$250']} />
                    </div>
                  )}
                </fieldset>

                <fieldset className="calc-section">
                  <legend className="flex items-center gap-1.5 text-[14px] font-semibold text-fg">
                    Exchange rates
                    <InfoTip label="exchange rates">Model defaults used to convert € / £ / $ to rupees. Update them to current market rates — the site’s other pages use ₹92.7 per US$ (Nov 2026).</InfoTip>
                  </legend>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {([['eurToInr', '€1 ='], ['gbpToInr', '£1 ='], ['usdToInr', '$1 =']] as const).map(([k, l]) => (
                      <label key={k} className="block">
                        <span className="text-[12px] text-fg-muted">{l}</span>
                        <div className="calc-number mt-1">
                          <span className="calc-affix">₹</span>
                          <input type="number" min={1} step={0.5} value={cp.exchangeRates[k]} onChange={e => setRate(k, Math.max(1, Number(e.target.value) || 1))} aria-label={`${l} rupees`} />
                        </div>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              {/* Results */}
              <div className="space-y-4">
                <div className="rounded-lg border border-line overflow-hidden">
                  <table className="calc-table">
                    <caption className="sr-only">Annual carbon and compliance cost avoided, by rule</caption>
                    <thead><tr><th scope="col">Rule</th><th scope="col">CO₂ in scope</th><th scope="col">Cost avoided / yr</th><th scope="col">In ₹</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">EU ETS ({r.euEtsScopeCoveragePercent}% scope · {r.euEtsSurrenderRatePercent}% surrender)</th><td>{int(r.euEtsEligibleAvoidedCO2eTonnes)} t</td><td>€{int(r.euEtsAvoidedCostEUR)}</td><td>{cr(r.euEtsAvoidedCostINRCrore)}</td></tr>
                      <tr><th scope="row">UK ETS</th><td>{int(r.ukEtsEligibleAvoidedCO2eTonnes)} t</td><td>£{int(r.ukEtsAvoidedCostGBP)}</td><td>{cr(r.ukEtsAvoidedCostINRCrore)}</td></tr>
                      <tr><th scope="row">FuelEU Maritime</th><td>—</td><td>{r.isFuelEuDefensible ? `€${int(r.fuelEuAvoidedCostEUR)}` : 'Needs data'}</td><td>{cr(r.fuelEuAvoidedCostINRCrore)}</td></tr>
                      <tr className="calc-group-row"><th scope="row" colSpan={4}>Totals</th></tr>
                      <tr><th scope="row">Carbon &amp; compliance (today)</th><td colSpan={2} /><td><strong>{cr(r.currentCarbonComplianceSavingsINRCrore)}</strong></td></tr>
                      <tr><th scope="row">Fuel savings (main model)</th><td colSpan={2} /><td>{cr(r.grossAnnualFuelSavingsINR)}</td></tr>
                      <tr><th scope="row">Total annual benefit</th><td colSpan={2} /><td><strong className="text-accent">{cr(r.totalEconomicBenefitINRCrore)}</strong></td></tr>
                      {r.isImoSimulated && <tr><th scope="row">IMO scenario (future, excluded)</th><td>{int(r.avoidedCO2eTonnesPerYear)} t</td><td>${int(r.imoFutureAvoidedUSD)}</td><td>{cr(r.imoFutureAvoidedINRCrore)}</td></tr>}
                    </tbody>
                  </table>
                </div>

                <ChartCard
                  title="Cumulative savings"
                  subtitle="Fuel savings plus carbon and compliance costs avoided, ₹ crore, accumulated year by year (no discounting or price changes)."
                  legend={<Legend items={[
                    { label: 'Fuel savings', color: CHART.slot1 },
                    { label: 'Carbon & compliance', color: CHART.slot3 },
                    ...(r.isImoSimulated ? [{ label: 'With IMO scenario (future)', color: CHART.slot2, kind: 'line' as const }] : []),
                  ]} />}
                  table={{
                    caption: 'Cumulative savings by year',
                    columns: ['Year', 'Fuel (₹ Cr)', 'Carbon & compliance (₹ Cr)', 'Total (₹ Cr)'],
                    rows: data.filter(d => d.year > 0).map(d => [`Year ${d.year}`, d.fuel.toFixed(2), d.carbon.toFixed(2), (d.fuel + d.carbon).toFixed(2)]),
                  }}
                  footer={<span>After {years} years: <strong className="text-fg font-medium">{cr((r.grossAnnualFuelSavingsINR + r.currentCarbonComplianceSavingsINRCrore) * years)}</strong> in total, of which {cr(r.currentCarbonComplianceSavingsINRCrore * years)} from carbon rules.</span>}
                >
                  <div className="mb-2"><Segmented<'6' | '10'> label="Horizon" layoutId="seg-carbon-horizon" size="sm" value={horizon} onChange={setHorizon} options={[{ value: '6', label: '6 years (loan)' }, { value: '10', label: '10 years' }]} /></div>
                  <div className="h-[220px]">
                    <WhenVisible>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                          <CartesianGrid vertical={false} stroke={CHART.grid} />
                          <XAxis dataKey="year" tickFormatter={v => `Y${v}`} tick={tickStyle} axisLine={axisLine} tickLine={false} />
                          <YAxis tickFormatter={crTick} tick={tickStyle} axisLine={false} tickLine={false} width={48} />
                          <Tooltip cursor={{ stroke: CHART.grid }} content={({ active, payload, label }) => active && payload?.length ? (
                            <TooltipBox title={`Year ${label}`} rows={payload.map(pl => ({ label: String(pl.name), value: cr(Number(pl.value)), color: String(pl.color) }))} />
                          ) : null} />
                          <Area type="linear" dataKey="fuel" name="Fuel savings" stackId="s" stroke={CHART.slot1} fill={CHART.slot1} fillOpacity={0.22} strokeWidth={2} isAnimationActive={!reduce} />
                          <Area type="linear" dataKey="carbon" name="Carbon & compliance" stackId="s" stroke={CHART.slot3} fill={CHART.slot3} fillOpacity={0.22} strokeWidth={2} isAnimationActive={!reduce} />
                          {r.isImoSimulated && <Line type="linear" dataKey="imo" name="With IMO scenario" stroke={CHART.slot2} strokeDasharray="5 4" strokeWidth={2} dot={false} isAnimationActive={!reduce} />}
                        </AreaChart>
                      </ResponsiveContainer>
                    </WhenVisible>
                  </div>
                </ChartCard>

                <div className="rounded-lg border border-line p-3.5">
                  <div className="ui-label">Assumptions</div>
                  <ul className="mt-2 ui-bullets is-muted">
                    <li>CO₂ = fuel saved × {factor} (IMO factor for heavy fuel oil, applied to VLSFO; light-fuel-oil factor 3.151 would be ~1% higher). <SourceButton evidenceId="EMISSIONS-001" /></li>
                    <li>Carbon prices and exchange rates are the inputs above; they are held flat over time.</li>
                    <li>Applicability depends on the ship’s size, trading pattern and the rules in force each year — confirm with the operator’s MRV data.</li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
