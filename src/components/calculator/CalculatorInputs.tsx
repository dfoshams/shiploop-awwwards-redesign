import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { SimulationParams } from '../../types';
import type { AnalysisOptions } from '../../logic/projectAnalysis';
import { SCENARIO_NOTE } from '../../logic/projectAnalysis';
import { DEMO_DATA } from '../../data/demoData';
import { Field, FixedField, SelectField } from './Field';
import { Segmented } from './Segmented';
import { InfoTip } from './InfoTip';
import { cr, int } from './format';
import { radioKeyDown } from './radioKeys';

const PRESET_IDS = DEMO_DATA.vesselPresets.map(p => p.id);

const CHARTER_OPTIONS = [
  { value: 'VOYAGE', label: 'Voyage charter — owner buys fuel' },
  { value: 'TIME_CHARTER', label: 'Time charter — charterer buys fuel' },
  { value: 'BAREBOAT', label: 'Bareboat — charterer runs the ship' },
  { value: 'COA', label: 'Contract of affreightment — owner buys fuel' },
];

const Section: React.FC<{ id: string; step: number; title: string; description: string; children: React.ReactNode }> = ({ id, step, title, description, children }) => (
  <fieldset id={id} className="calc-section calc-step-card" data-step={step}>
    <legend className="sr-only">Step {step}: {title}</legend>
    <div className="calc-step-head">
      <span className="calc-step-num" aria-hidden>{String(step).padStart(2, '0')}</span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="calc-step-kicker">Step {step}</span>
          <span className="calc-tag is-input">Your assumptions</span>
        </div>
        <h3 className="calc-step-title">{title}</h3>
        <p className="text-[12.5px] text-fg-muted">{description}</p>
      </div>
    </div>
    <div className="space-y-4">{children}</div>
  </fieldset>
);

export const CalculatorInputs: React.FC<{
  params: SimulationParams;
  onParamsChange: (p: SimulationParams) => void;
  options: AnalysisOptions;
  onOptionsChange: (o: AnalysisOptions) => void;
  presetId: string;
  onPreset: (id: string) => void;
}> = ({ params, onParamsChange, options, onOptionsChange, presetId, onPreset }) => {
  const reduce = useReducedMotion();
  const [advanced, setAdvanced] = useState((params.additionalProfitPeriodMonths ?? 0) > 0);
  const set = (patch: Partial<SimulationParams>) => onParamsChange({ ...params, ...patch });
  const setOpt = (patch: Partial<AnalysisOptions>) => onOptionsChange({ ...options, ...patch });
  const preset = DEMO_DATA.vesselPresets.find(p => p.id === presetId);
  const sharesSavings = params.charterType === 'TIME_CHARTER' || params.charterType === 'BAREBOAT';
  const equity = params.retrofitCostINR * (1 - params.financingPercentage / 100);
  const fuelPerDay = params.annualFuelConsumption / Math.max(1, params.operatingDays);

  return (
    <div className="space-y-6">
      <p className="text-[12.5px] text-fg-muted leading-relaxed">
        Required inputs are pre-filled from the selected vessel type. Inputs marked <span className="calc-optional">Optional</span> start at values that reproduce the core SHIPLOOP model exactly.
      </p>

      {/* Step 1 — Vessel profile */}
      <Section id="calc-step-vessel" step={1} title="Vessel profile" description="The ship, how much fuel it burns, and who buys that fuel.">
        <div>
          <div className="flex items-center gap-1.5 text-[13px] font-medium text-fg mb-2" id="vessel-type-label">
            Vessel type
            <InfoTip label="vessel type">Each type loads typical fuel use, fuel price, operating days, retrofit cost and fuel saving. Deadweight is shown for reference — the savings model works from annual fuel consumption, not size.</InfoTip>
          </div>
          <div role="radiogroup" aria-labelledby="vessel-type-label" className="grid grid-cols-2 gap-2">
            {DEMO_DATA.vesselPresets.map((p, i) => {
              const active = p.id === presetId;
              const tabStop = active || (!PRESET_IDS.includes(presetId) && i === 0);
              return (
                <button
                  key={p.id}
                  id={`btn-preset-${p.id}`}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={tabStop ? 0 : -1}
                  onClick={() => onPreset(p.id)}
                  onKeyDown={e => radioKeyDown(e, PRESET_IDS, presetId, onPreset)}
                  className={`calc-preset ${active ? 'is-active' : ''}`}
                >
                  <span className="block text-[13px] font-medium text-fg leading-tight">{p.name}</span>
                  <span className="block mt-0.5 text-[11.5px] text-fg-muted">{p.type.replace(/\s*\(.*\)/, '')} · {int(p.dwt)} DWT</span>
                </button>
              );
            })}
          </div>
        </div>

        <Field id="calc-fuel" sliderId="slider-fuel-consumption" label="Annual fuel consumption" unit="t/yr"
          value={params.annualFuelConsumption} min={3000} max={25000} step={250}
          onChange={v => set({ annualFuelConsumption: v })}
          info="Fuel the vessel burns in a year before the retrofit. The base-case Panamax burns about 10,000 t — roughly 33 t a day over 300 days at sea."
          hint={`≈ ${fuelPerDay.toFixed(1)} t per day at sea`} />

        <Field id="calc-days" label="Operating days" unit="days/yr"
          value={params.operatingDays} min={150} max={365} step={5}
          onChange={v => set({ operatingDays: v })}
          info="Days at sea per year. Savings are calculated from annual fuel consumption; operating days convert it to fuel per day, price any extra installation downtime, and set the base for the Risk Lab's utilisation test." />

        <FixedField label="Fuel type" value="VLSFO (0.5% sulphur)"
          info="The model assumes very-low-sulphur fuel oil: its price per tonne and the IMO conversion factor of 3.114 t CO₂ per tonne burned." />

        <Field id="calc-price" sliderId="slider-fuel-price" label="Fuel price" prefix="₹" unit="/t"
          value={params.fuelPricePerTonneINR} min={35000} max={85000} step={500}
          onChange={v => set({ fuelPricePerTonneINR: v })} sourceId="MARKET-001"
          info="Bunker price per tonne of VLSFO. The model default of ₹67,500 is conservative — Singapore VLSFO was about ₹78,000/t on 20 Nov 2026." />

        <SelectField id="calc-charter" label="Commercial employment" value={params.charterType}
          onChange={v => set({ charterType: v as SimulationParams['charterType'] })} options={CHARTER_OPTIONS}
          info="Who buys the fuel decides who keeps the savings. Under time and bareboat charters the charterer pays for fuel, so an agreed share of savings is passed to them." />

        <AnimatePresence initial={false}>
          {sharesSavings && (
            <motion.div key="share" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={reduce ? undefined : { opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
              <Field id="calc-charterer-share" label="Charterer's share of savings" unit="%"
                value={params.chartererSavingsSharePercent} min={10} max={80} step={5}
                onChange={v => set({ chartererSavingsSharePercent: v })}
                info="The agreed gain-share passed to the charterer. The remainder funds debt service and the owner." />
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      {/* Step 2 — Retrofit configuration */}
      <Section id="calc-step-retrofit" step={2} title="Retrofit configuration" description={preset ? preset.description : 'The equipment, what it costs and what it saves.'}>
        <Field id="calc-capex" sliderId="slider-retrofit-cost" label="Installation cost (CAPEX)" prefix="₹" unit="Cr"
          value={params.retrofitCostINR} min={2} max={50} step={0.5}
          onChange={v => set({ retrofitCostINR: v })} sourceId="FIN-001"
          info="Total installed cost of the energy-saving equipment, including fitting during drydock." />

        <Field id="calc-saving" sliderId="slider-efficiency" label="Expected fuel saving" unit="%"
          value={params.efficiencyImprovementPercent} min={5} max={30} step={0.5}
          onChange={v => set({ efficiencyImprovementPercent: v })} sourceId="TECH-001"
          marks={[{ at: 7.5, label: 'Flettner rotors' }, { at: 20, label: 'Wind + air lubrication' }]}
          info={<>Share of annual fuel the retrofit avoids. Reference points used on this site: about 5% for propeller boss cap fins alone, 7.5% for four Flettner rotors (base case), about 20% for wind-assist combined with air lubrication.</>}
          hint={`Scenario range ${(params.efficiencyImprovementPercent * 0.85).toFixed(1)}% – ${(params.efficiencyImprovementPercent * 1.12).toFixed(1)}% (conservative – optimistic)`} />

        <Field id="calc-om" label="Maintenance & operating cost" prefix="₹" unit="Cr/yr" optional
          value={options.maintenanceCostCr} min={0} max={3} step={0.05}
          onChange={v => setOpt({ maintenanceCostCr: v })}
          info="Extra yearly cost the retrofit adds — servicing, spares, monitoring. Not part of the core model (default ₹0); when entered it is paid by the owner and deducted from the owner's cash flow." />

        <Field id="calc-downtime" label="Extra installation downtime" unit="days" optional
          value={options.downtimeDays} min={0} max={60} step={1}
          onChange={v => setOpt({ downtimeDays: v })}
          info="Retrofits are normally fitted during a scheduled drydock, so the default is 0. Extra off-hire days lose fuel savings for those days in year 1. Lost charter revenue is not modelled." />
      </Section>

      {/* Step 3 — Financial structure */}
      <Section id="calc-step-finance" step={3} title="Financial structure" description="How the retrofit is funded and repaid, and the horizon for the analysis.">
        <div className="calc-field">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
              Performance scenario
              <InfoTip label="performance scenario">
                Applies the model's own multipliers. Conservative: {SCENARIO_NOTE.CONSERVATIVE.toLowerCase()}. Optimistic: {SCENARIO_NOTE.OPTIMISTIC.toLowerCase()}. The same setting drives the Money flow chapter.
              </InfoTip>
            </span>
            <Segmented
              label="Performance scenario"
              layoutId="calc-scenario"
              size="sm"
              value={params.scenario}
              onChange={v => set({ scenario: v })}
              options={[
                { value: 'CONSERVATIVE', label: 'Conservative' },
                { value: 'BASE', label: 'Expected' },
                { value: 'OPTIMISTIC', label: 'Optimistic' },
              ]}
            />
          </div>
        </div>

        <Field id="calc-life" label="Project lifetime" unit="years" optional
          value={options.lifetimeYears} min={5} max={25} step={1}
          onChange={v => setOpt({ lifetimeYears: v })}
          info="Horizon for the cumulative cash flow and payback. The default of 10 years matches the core model's owner-benefit horizon." />

        <Field id="calc-ltv" sliderId="slider-financing-ltv" label="Financed share of CAPEX" unit="%"
          value={params.financingPercentage} min={50} max={100} step={5}
          onChange={v => set({ financingPercentage: v })}
          info="Share of the retrofit cost funded by the lender. The rest is paid upfront by the owner."
          hint={equity > 0 ? `Owner pays ${cr(equity)} upfront` : 'Fully financed — nothing paid upfront'} />

        <Field id="calc-rate" sliderId="slider-interest-rate" label="Interest rate" unit="% p.a."
          value={params.interestRateAnnualPercent ?? 0} min={0} max={15} step={0.5}
          onChange={v => set({ interestRateAnnualPercent: v })} sourceId="INDIA-IIF"
          info="Annual interest on the retrofit loan. The base case uses 0% to show the pure pay-as-you-save effect."
          hint={(params.interestRateAnnualPercent ?? 0) === 0 ? 'Zero-interest base case' : undefined} />

        <Field id="calc-term" sliderId="slider-financing-term" label="Repayment period" unit="years"
          value={params.financingDurationYears} min={2} max={10} step={1}
          onChange={v => set({ financingDurationYears: v })}
          info="Years over which 100% of the loan principal is repaid from verified savings." />

        <div className="calc-advanced">
          <button type="button" aria-expanded={advanced} onClick={() => setAdvanced(a => !a)} className="w-full flex items-center justify-between text-left">
            <span className="text-[13px] font-medium text-fg">Profit sharing after repayment <span className="calc-optional ml-1.5">Optional</span></span>
            <ChevronDown className={`w-4 h-4 text-fg-muted transition-transform ${advanced ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          <AnimatePresence initial={false}>
            {advanced && (
              <motion.div key="adv" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={reduce ? undefined : { opacity: 0, height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                <div className="pt-4 space-y-4">
                  <Field id="calc-profit-period" sliderId="slider-additional-profit-period" label="Additional profit period" unit="months"
                    value={params.additionalProfitPeriodMonths ?? 0} min={0} max={36} step={1}
                    onChange={v => set({ additionalProfitPeriodMonths: v, tenureExtensionMonths: v })}
                    info="Optional months after the loan is fully repaid in which savings are shared between lender and owner. 0 switches it off." />
                  <Field id="calc-bank-share" sliderId="slider-savings-distribution" label="Lender's share in that period" unit="%"
                    value={params.bankSavingsSharePercent ?? 90} min={0} max={100} step={5}
                    onChange={v => set({ bankSavingsSharePercent: v })}
                    info="Applies only to savings generated during the additional profit period."
                    hint={`Owner receives ${100 - (params.bankSavingsSharePercent ?? 90)}%`} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Section>
    </div>
  );
};
