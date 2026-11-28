import React, { useState } from 'react';
import { Building2, IndianRupee, Leaf, TrendingUp, Fuel } from 'lucide-react';
import { croreToUsdM, USD_INR_REF } from '../data/marketReference';
import { SimulationParams, SimulationResult } from '../types';
import { SourceButton } from './SourceButton';
import { AnimatedNumber } from './ux/AnimatedNumber';
import { Caveat, RangeField, SectionShell, StatusBadge } from './ui/kit';

interface ScaleSimulatorProps {
  baseParams: SimulationParams;
  baseResult: SimulationResult;
  isPresentationMode?: boolean;
  replayTrigger?: number;
  isPaused?: boolean;
}

const MILESTONES = [
  { count: 1, label: 'Single pilot ship' },
  { count: 10, label: 'Shipping-line squadron' },
  { count: 100, label: 'National green pool' },
  { count: 500, label: 'Regional corridor fleet' },
  { count: 1000, label: 'Global securitisation' },
];

/**
 * Chapter 12 — from one ship to a fleet. Totals are the current calculator
 * vessel multiplied by the fleet size (an illustrative portfolio of identical ships).
 */
export const ScaleSimulator: React.FC<ScaleSimulatorProps> = ({ baseParams, baseResult, replayTrigger = 0 }) => {
  const [n, setN] = useState(100);
  React.useEffect(() => { setN(100); }, [replayTrigger]);
  const capex = baseParams.retrofitCostINR * n;
  const savings = baseResult.grossAnnualSavingsINR * n;
  const repay = baseResult.annualRepaymentINR * n;
  const co2 = baseResult.emissionsAvoidedCO2eTonnes * n;
  const fuel = baseResult.annualFuelSavedTonnes * n;
  const fmt = (v: number) => Math.round(v).toLocaleString('en-IN');

  const cards = [
    { label: 'Total retrofit capital', Icon: IndianRupee, source: 'FIN-001', value: <>₹<AnimatedNumber value={capex} format={fmt} /></>, unit: 'Cr', note: `≈ US$${croreToUsdM(capex).toFixed(0)}M of financing to arrange (at ₹${USD_INR_REF}/US$).` },
    { label: 'Annual fuel savings', Icon: Fuel, source: 'TECH-001', value: <>₹<AnimatedNumber value={savings} format={fmt} /></>, unit: 'Cr / yr', tone: 'positive', note: `${fmt(fuel)} tonnes of fuel not burned each year.` },
    { label: 'Annual debt service', Icon: Building2, source: 'FIN-003', value: <>₹<AnimatedNumber value={repay} format={fmt} /></>, unit: 'Cr / yr', tone: 'warning', note: 'Senior repayments across the fleet during the loan term.' },
    { label: 'CO₂ avoided', Icon: Leaf, source: 'EMISSIONS-001', value: <AnimatedNumber value={co2} format={fmt} />, unit: 't / yr', tone: 'positive', note: `About the yearly emissions of ${fmt(co2 / 4.6)} passenger cars (EPA ~4.6 t per car).` },
  ];

  return (
    <SectionShell
      id="scale"
      eyebrow={<><TrendingUp className="w-3.5 h-3.5" aria-hidden /> Scale</>}
      title={<>One ship is a pilot. <span className="is-accent">A fleet is an asset class.</span></>}
      lede="When many vessels pool their verified savings into a common financing vehicle, retrofits stop being one-off shipyard projects and could become an investable, green-bond-style portfolio."
    >
      <div className="calc-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="ui-label">Fleet size</div>
            <div className="ui-figure mt-1 text-[34px] leading-none"><AnimatedNumber value={n} format={v => Math.round(v).toLocaleString('en-IN')} /> <span className="ui-unit text-[15px]">vessels retrofitted</span></div>
          </div>
          <StatusBadge kind="illustrative" label="Illustrative portfolio" />
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Scale milestones">
          {MILESTONES.map(m => (
            <button key={m.count} id={`btn-scale-${m.count}`} type="button" aria-pressed={n === m.count} onClick={() => setN(m.count)}
              className={`calc-jump ${n === m.count ? '!border-accent !text-fg bg-[rgb(34_211_238/0.08)]' : ''}`}>
              {m.count.toLocaleString('en-IN')} · {m.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <RangeField id="slider-scale-fleet" label="Or drag to any fleet size" ariaLabel="Fleet deployment volume, number of vessels" value={n} min={1} max={1000} step={1}
            onChange={setN} display={`${n.toLocaleString('en-IN')} ships`} ticks={['1 · pilot', '250', '500 · corridor', '1,000 · global']} />
        </div>
      </div>

      <div className="mt-4 grid gap-px rounded-xl overflow-hidden border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(c => (
          <div key={c.label} className="calc-kpi !p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="ui-label inline-flex items-center gap-1.5"><c.Icon className="w-3.5 h-3.5" aria-hidden /> {c.label}</span>
              <SourceButton evidenceId={c.source} />
            </div>
            <div className={`ui-figure tone-${c.tone ?? 'default'} mt-2 text-[26px]`}>{c.value} <span className="ui-unit">{c.unit}</span></div>
            <p className="mt-1.5 text-[13px] leading-snug text-fg-muted">{c.note}</p>
          </div>
        ))}
      </div>
      <Caveat className="mt-4">Totals multiply the calculator’s current vessel by the fleet size. A real portfolio would mix ship types, technologies and start dates, and pooling would need a structuring and rating process.</Caveat>
    </SectionShell>
  );
};
