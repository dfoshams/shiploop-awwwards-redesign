import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Anchor, FileText, User, Users } from 'lucide-react';
import { SimulationParams, SimulationResult } from '../types';
import { SourceButton } from './SourceButton';
import { radioKeyDown } from './calculator/radioKeys';
import { Metric, RangeField, SectionShell, StatusBadge, EASE } from './ui/kit';

interface CharterSimulatorProps {
  params: SimulationParams;
  onParamsChange: (newParams: SimulationParams) => void;
  result: SimulationResult;
  isPresentationMode?: boolean;
  replayTrigger?: number;
  isPaused?: boolean;
}

type CharterType = 'VOYAGE' | 'TIME_CHARTER' | 'BAREBOAT' | 'COA';

const CHARTERS: {
  type: CharterType; id: string; name: string; short: string; who: string; Icon: React.ElementType; source: string;
  summary: string; alignment: string; alignmentTone: 'positive' | 'warning'; clause: string; tag: string;
  compare: [string, string][];
}[] = [
  {
    type: 'VOYAGE', id: 'btn-charter-voyage', name: 'Voyage charter', short: 'Voyage', who: 'Owner purchases fuel', Icon: User, source: 'CHARTER-001',
    summary: 'The owner pays the fuel supplier directly, so all verified fuel savings stay on the owner’s ledger — funding debt service first, then surplus.',
    alignment: 'Natural alignment', alignmentTone: 'positive', clause: 'Standard BIMCO terms', tag: 'Spot trade',
    compare: [['Fuel responsibility', 'Owner pays fuel'], ['Savings ownership', 'Owner receives fuel savings'], ['Debt service', 'Senior debt service paid from savings'], ['Retention', 'Owner retains surplus']],
  },
  {
    type: 'TIME_CHARTER', id: 'btn-charter-time', name: 'Time charter', short: 'Time', who: 'Charterer buys bunker', Icon: Users, source: 'CHARTER-003',
    summary: 'The charterer pays for fuel, so it captures the lower fuel bill. A gain-share clause splits the saving between a charterer discount and retrofit debt service.',
    alignment: 'Aligned through a contract clause', alignmentTone: 'warning', clause: 'Gain-share rider (BIMCO-style green clause)', tag: 'BIMCO green',
    compare: [['Fuel responsibility', 'Charterer pays fuel'], ['Savings ownership', 'Charterer receives fuel benefit'], ['Contract clause', 'Savings-sharing mechanism'], ['Financing allocation', 'Agreed portion supports financing']],
  },
  {
    type: 'BAREBOAT', id: 'btn-charter-bareboat', name: 'Bareboat charter', short: 'Bareboat', who: 'Charterer operates and pays opex', Icon: Anchor, source: 'CHARTER-002',
    summary: 'The charterer has full operational control and pays for fuel, so savings belong to the charterer by default; a retrofit rider allocates an agreed share to debt service.',
    alignment: 'Contractual savings share', alignmentTone: 'warning', clause: 'Bareboat green retrofit savings rider', tag: 'Full opex',
    compare: [['Operational control', 'Charterer operates and pays fuel'], ['Savings benefit', 'Charterer receives fuel benefit'], ['Contract modification', 'Retrofit savings rider'], ['Financing support', 'Agreed portion supports financing']],
  },
  {
    type: 'COA', id: 'btn-charter-coa', name: 'Contract of affreightment', short: 'COA', who: 'Owner operates · cargo volume', Icon: FileText, source: 'CHARTER-001',
    summary: 'The owner commits to carry a cargo volume and bears voyage fuel, so verified fuel savings accrue to the owner to service retrofit debt and retain the surplus.',
    alignment: 'Owner retains savings', alignmentTone: 'positive', clause: 'COA efficiency / freight adjustment clause', tag: 'Volume basis',
    compare: [['Fleet operation', 'Owner operates and pays fuel'], ['Savings capture', 'Owner receives verified fuel savings'], ['Debt service', 'Debt service paid from savings'], ['Surplus value', 'Owner retains surplus']],
  },
];

/**
 * Chapter 06 — who pays for fuel decides who keeps the saving. Every figure
 * is the core model's output for the selected contract.
 */
export const CharterSimulator: React.FC<CharterSimulatorProps> = ({ params, onParamsChange, result, replayTrigger = 0 }) => {
  const reduce = useReducedMotion();
  React.useEffect(() => {
    if (replayTrigger > 0) onParamsChange({ ...params, charterType: 'TIME_CHARTER', chartererSavingsSharePercent: 50 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayTrigger]);

  const type = params.charterType as CharterType;
  const select = (t: CharterType) => onParamsChange({ ...params, charterType: t });
  const setShare = (v: number) => onParamsChange({ ...params, chartererSavingsSharePercent: v });
  const c = CHARTERS.find(x => x.type === type) ?? CHARTERS[0];
  const eff = params.efficiencyImprovementPercent;
  const share = params.chartererSavingsSharePercent;
  const baselineFuelCost = (params.annualFuelConsumption * params.fuelPricePerTonneINR) / 1e7;
  const equity = (params.retrofitCostINR * (100 - params.financingPercentage)) / 100;
  const dscr = result.debtServiceCoverageRatio.toFixed(2);
  const usesShare = type === 'TIME_CHARTER' || type === 'BAREBOAT';

  const flows: Record<CharterType, { label: string; sub: string }[]> = {
    VOYAGE: [
      { label: 'Owner pays fuel', sub: 'Buys bunker directly' },
      { label: 'Owner receives savings', sub: '100% retained on its ledger' },
      { label: 'Debt service', sub: `₹${result.annualRepaymentINR.toFixed(2)} Cr / yr` },
      { label: 'Owner retains surplus', sub: `+₹${result.ownerBaseTermAnnualSurplusINR.toFixed(2)} Cr / yr` },
    ],
    TIME_CHARTER: [
      { label: 'Charterer pays fuel', sub: 'Buys bunker at market' },
      { label: 'Charterer receives benefit', sub: 'Lower consumption bill' },
      { label: 'Savings-sharing clause', sub: 'Green gain-share rider' },
      { label: 'Portion supports financing', sub: `₹${result.availableVerifiedSavingsINR.toFixed(2)} Cr / yr to the debt pool` },
    ],
    BAREBOAT: [
      { label: 'Charterer pays fuel', sub: 'Bears opex and bunker' },
      { label: 'Retrofit generates savings', sub: `${eff.toFixed(1)}% fuel reduction` },
      { label: 'Savings benefit charterer', sub: 'Default operational gain' },
      { label: 'Retrofit savings rider', sub: 'Contractual clause' },
      { label: 'Debt service paid', sub: `₹${result.annualRepaymentINR.toFixed(2)} Cr / yr` },
      { label: 'Charterer keeps the rest', sub: `+₹${result.chartererRetainedINR.toFixed(2)} Cr / yr` },
    ],
    COA: [
      { label: 'Owner pays fuel', sub: 'Operates volume voyages' },
      { label: 'Retrofit reduces fuel', sub: `${eff.toFixed(1)}% efficiency gain` },
      { label: 'Savings accrue to owner', sub: 'Under COA freight terms' },
      { label: 'Debt service paid', sub: `₹${result.annualRepaymentINR.toFixed(2)} Cr / yr` },
      { label: 'Owner retains surplus', sub: `+₹${result.ownerBaseTermAnnualSurplusINR.toFixed(2)} Cr / yr` },
    ],
  };

  return (
    <SectionShell
      id="charter"
      eyebrow={<><Users className="w-3.5 h-3.5" aria-hidden /> Contractual architecture</>}
      title="Four charter structures & savings flow"
      lede="Ships are hired out under four common commercial structures. Who pays for fuel decides who keeps the saving — so SHIPLOOP aligns fuel responsibility, savings ownership and debt service for each one."
    >
      {/* Contract selector */}
      <div role="radiogroup" aria-label="Charter structure" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CHARTERS.map(ch => {
          const active = ch.type === type;
          return (
            <button
              key={ch.type}
              id={ch.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => select(ch.type)}
              onKeyDown={e => radioKeyDown(e, CHARTERS.map(x => x.type), type, select)}
              className="ui-option flex flex-col"
            >
              <span className="flex items-center gap-2.5">
                <span className={`inline-flex w-8 h-8 items-center justify-center rounded-lg border ${active ? 'border-accent text-accent' : 'border-line-strong text-fg-muted'}`}><ch.Icon className="w-4 h-4" aria-hidden /></span>
                <span>
                  <span className="block font-display text-[15px] font-bold text-fg">{ch.name}</span>
                  <span className="block text-[12.5px] text-fg-muted">{ch.who}</span>
                </span>
              </span>
              <span className="mt-3 text-[13px] leading-relaxed text-fg-muted">{ch.summary}</span>
              <span className="mt-auto pt-3 grid gap-1 text-[12.5px]">
                <span className="flex justify-between gap-2"><span className="text-fg-subtle">Incentive alignment</span><span className={ch.alignmentTone === 'positive' ? 'text-positive' : 'text-warning'}>{ch.alignment}</span></span>
                <span className="flex justify-between gap-2"><span className="text-fg-subtle">Contract change</span><span className="text-fg text-right">{ch.clause.split(' (')[0]}</span></span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected contract */}
      <motion.div key={type} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="mt-6 ui-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="ui-subtitle">{c.name}</h3>
              <StatusBadge kind={c.alignmentTone === 'positive' ? 'confirmed' : 'potential'} label={c.alignment} />
              <SourceButton evidenceId={c.source} />
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-fg-muted">
              {type === 'VOYAGE' && 'Under voyage charters the shipowner pays for bunker fuel directly. 100% of the physical fuel saving stays on the owner’s ledger, with no charterer deduction.'}
              {type === 'TIME_CHARTER' && 'Under time charters, charterers pay the bunker bill while owners supply the ship. SHIPLOOP proposes a standard gain-sharing clause that allocates verified fuel savings between a charterer invoice discount and retrofit debt service.'}
              {type === 'BAREBOAT' && 'The charterer bears all vessel operating expenses, including bunker fuel. Savings belong to the charterer by default; a bareboat green retrofit savings rider allocates an agreed portion to debt service while preserving bareboat economics.'}
              {type === 'COA' && 'The owner agrees to transport a fixed volume of cargo over multiple voyages over a defined multi-year horizon. The owner operates the ship and bears voyage fuel costs. The retrofit reduces fuel burn across all voyages, and verified savings accrue directly to the owner.'}
            </p>
          </div>
          <Metric label={type === 'VOYAGE' ? 'Gross & escrow pool' : type === 'COA' ? 'Gross COA savings' : 'Gross verified savings'} value={`₹${result.grossAnnualSavingsINR.toFixed(2)}`} unit="Cr / yr" tone="accent" />
        </div>

        {/* Savings flow */}
        <div className="mt-5">
          <div className="ui-label">Conceptual savings flow · {c.name.toLowerCase()}</div>
          <ol className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${flows[type].length > 4 ? 140 : 170}px, 1fr))` }}>
            {flows[type].map((f, i) => (
              <motion.li
                key={f.label}
                initial={reduce ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.35, ease: EASE }}
                className="relative rounded-lg border border-line bg-ink-950/60 px-3 py-2.5"
              >
                <span className="font-mono text-[11px] text-fg-subtle">{type === 'TIME_CHARTER' || type === 'VOYAGE' ? 'Phase' : 'Step'} {i + 1}</span>
                <span className="mt-0.5 block text-[13.5px] font-semibold text-fg leading-snug">{f.label}</span>
                <span className="block text-[12px] text-fg-muted">{f.sub}</span>
                {i < flows[type].length - 1 && <span className="flow-connector" aria-hidden />}
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Contract-specific economics */}
        {type === 'VOYAGE' && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="calc-kpi rounded-lg border border-line"><Metric label="Charterer deduction" value="₹0.00" unit="Cr / yr" note="The charterer buys cargo transport, not fuel." /></div>
            <div className="calc-kpi rounded-lg border border-line"><Metric label="Scheduled debt service" value={`₹${result.annualRepaymentINR.toFixed(2)}`} unit="Cr / yr" tone="warning" note={`Amortises ₹${result.financedAmountINR.toFixed(2)} Cr principal over ${result.baseTenureYears} yrs.`} /></div>
            <div className="calc-kpi rounded-lg border border-line"><Metric label="Owner base surplus" value={`+₹${result.ownerBaseTermAnnualSurplusINR.toFixed(2)}`} unit="Cr / yr" tone="positive" note={`Cash flow above debt service (coverage ${dscr}×).`} /></div>
          </div>
        )}

        {type === 'COA' && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="calc-kpi rounded-lg border border-line"><Metric label="Cargo commitment efficiency" value={`${eff.toFixed(1)}%`} unit="fuel saved" note={`${result.annualFuelSavedTonnes.toLocaleString('en-IN')} t of bunker avoided per year across the contract’s voyages.`} /></div>
            <div className="calc-kpi rounded-lg border border-line"><Metric label="Annual debt service" value={`₹${result.annualRepaymentINR.toFixed(2)}`} unit="Cr / yr" tone="warning" note="Serviced from verified fuel reductions without changing the charterer’s freight rate." /></div>
            <div className="calc-kpi rounded-lg border border-line"><Metric label="Owner free surplus" value={`+₹${result.ownerBaseTermAnnualSurplusINR.toFixed(2)}`} unit="Cr / yr" tone="positive" note={`Retained by the owner. 10-year cumulative net benefit: ₹${result.tenYearCumulativeNetOwnerBenefitINR.toFixed(2)} Cr.`} /></div>
          </div>
        )}

        {usesShare && (
          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="rounded-lg border border-line p-4">
              <RangeField
                id={type === 'TIME_CHARTER' ? 'slider-charter-share' : 'slider-bareboat-share'}
                label={type === 'TIME_CHARTER' ? 'Charterer’s retained discount' : 'Charterer’s retained share'}
                ariaLabel={type === 'TIME_CHARTER' ? 'Charterer retained discount, percent' : 'Charterer retained share, percent'}
                value={share} min={10} max={80} step={5} onChange={setShare}
                display={`${share}% charterer · ${100 - share}% financing`}
                ticks={type === 'TIME_CHARTER' ? ['90% owner / 10% charterer', '50 / 50 benchmark', '20 / 80'] : ['90% debt pool / 10% charterer', '50 / 50 balanced covenant', '20 / 80']}
              />
              <p className="mt-3 text-[12.5px] text-fg-muted">The split is a commercial negotiation between owner and charterer; the model applies whatever share is agreed.</p>
            </div>
            {type === 'TIME_CHARTER' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="calc-kpi rounded-lg border border-line">
                  <Metric label="Shipowner & financing pool" value={`₹${result.availableVerifiedSavingsINR.toFixed(2)}`} unit="Cr / yr" tone="accent"
                    note={<>Debt service ₹{result.annualRepaymentINR.toFixed(2)} Cr · owner surplus <span className="text-positive">+₹{result.ownerBaseTermAnnualSurplusINR.toFixed(2)} Cr</span>{result.bankSharePercent > 0 && result.additionalProfitPeriodMonths > 0 ? ` · bank ${result.bankSharePercent}% in the profit period` : ''}</>} />
                </div>
                <div className="calc-kpi rounded-lg border border-line">
                  <Metric label="Charterer’s direct discount" value={`+₹${result.chartererRetainedINR.toFixed(2)}`} unit="Cr / yr" tone="positive" note="Fuel-invoice discount passed to the charterer under the green rider." />
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <Ledger title="Charterer’s fuel ledger" rows={[
                  ['Baseline fuel spend', `₹${baselineFuelCost.toFixed(2)} Cr / yr`],
                  [`Verified fuel avoided (−${eff.toFixed(1)}%)`, `−₹${result.grossAnnualSavingsINR.toFixed(2)} Cr / yr`],
                  [`Share to financing (${100 - share}%)`, `−₹${result.availableVerifiedSavingsINR.toFixed(2)} Cr / yr`],
                  [`Charterer keeps (${share}%)`, `+₹${result.chartererRetainedINR.toFixed(2)} Cr / yr`],
                ]} note="The charterer keeps an operating discount while providing repayment security." />
                <Ledger title="Shipowner’s financing ledger" rows={[
                  ['Owner pays upfront', `₹${equity.toFixed(2)} Cr (${params.financingPercentage}% financed)`],
                  ['Savings share received', `+₹${result.availableVerifiedSavingsINR.toFixed(2)} Cr / yr`],
                  ['Senior debt service', `−₹${result.annualRepaymentINR.toFixed(2)} Cr / yr`],
                  ['Owner annual surplus', `+₹${result.ownerBaseTermAnnualSurplusINR.toFixed(2)} Cr / yr`],
                ]} note={`Principal of ₹${result.bankPrincipalRecoveredINR.toFixed(2)} Cr is repaid over ${result.baseTenureYears} yrs at ${dscr}× coverage.`} />
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-1 border-t border-line pt-3 text-[13px]">
          <span><span className="text-fg-subtle">Incentive alignment:</span> <strong className={c.alignmentTone === 'positive' ? 'text-positive' : 'text-warning'}>{c.alignment}</strong></span>
          <span><span className="text-fg-subtle">Contract modification:</span> <strong className="text-fg">{c.clause}</strong></span>
        </div>
      </motion.div>

      {/* Side-by-side comparison */}
      <div className="mt-6 ui-card is-flush">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
          <h3 className="ui-card-title">Comparing all four structures</h3>
          <span className="text-[12.5px] text-fg-muted">How savings move · current charterer share {share}%</span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="calc-table min-w-[720px]">
            <caption className="sr-only">Comparison of the four charter structures</caption>
            <thead>
              <tr><th scope="col">Step</th>{CHARTERS.map(ch => <th key={ch.type} scope="col" className={ch.type === type ? 'text-accent' : ''}>{ch.name} <span className="text-fg-subtle font-normal">· {ch.tag}</span></th>)}</tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3].map(r => (
                <tr key={r}>
                  <th scope="row" className="text-fg-subtle !font-normal">{r + 1}</th>
                  {CHARTERS.map(ch => <td key={ch.type} className={ch.type === type ? 'is-current-cell' : ''}><span className="block text-[11.5px] text-fg-subtle">{ch.compare[r][0]}</span>{ch.compare[r][1]}</td>)}
                </tr>
              ))}
              <tr>
                <th scope="row" className="text-fg-subtle !font-normal">Charterer deduction</th>
                {CHARTERS.map(ch => <td key={ch.type} className={ch.type === type ? 'is-current-cell' : ''}>{ch.type === 'TIME_CHARTER' || ch.type === 'BAREBOAT' ? `${share}%` : '0%'}</td>)}
              </tr>
              <tr>
                <th scope="row" className="text-fg-subtle !font-normal">Clause</th>
                {CHARTERS.map(ch => <td key={ch.type} className={ch.type === type ? 'is-current-cell' : ''}>{ch.clause.split(' (')[0]}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </SectionShell>
  );
};

const Ledger: React.FC<{ title: string; rows: [string, string][]; note: string }> = ({ title, rows, note }) => (
  <div className="rounded-lg border border-line p-3.5">
    <div className="ui-label">{title}</div>
    <dl className="mt-2 space-y-1.5 text-[13px]">
      {rows.map(([k, v], i) => (
        <div key={k} className={`flex justify-between gap-3 ${i === rows.length - 1 ? 'border-t border-line pt-1.5 font-semibold text-fg' : ''}`}>
          <dt className={i === rows.length - 1 ? 'text-fg' : 'text-fg-muted'}>{k}</dt><dd className="ui-figure text-[13px] text-right">{v}</dd>
        </div>
      ))}
    </dl>
    <p className="mt-2 text-[12px] text-fg-muted">{note}</p>
  </div>
);
