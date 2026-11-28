import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronRight, GitBranch } from 'lucide-react';
import { SimulationParams, SimulationResult } from '../types';
import { SourceButton } from './SourceButton';
import { AnimatedNumber } from './ux/AnimatedNumber';
import { Segmented } from './calculator/Segmented';
import { coverageBand } from './calculator/FinancingComparison';
import { Metric, SectionShell, StatusBadge, EASE } from './ui/kit';

interface FinancialWaterfallProps {
  params: SimulationParams;
  onParamsChange: (newParams: SimulationParams) => void;
  result: SimulationResult;
  isPresentationMode?: boolean;
  replayTrigger?: number;
  isPaused?: boolean;
}

type Scenario = 'CONSERVATIVE' | 'BASE' | 'OPTIMISTIC';

/**
 * Chapter 05 — where every rupee of savings goes. Values are the core model's
 * own outputs (calculateSimulation); this view only arranges them in the order
 * the money moves.
 */
export const FinancialWaterfall: React.FC<FinancialWaterfallProps> = ({ params, onParamsChange, result, replayTrigger = 0 }) => {
  const reduce = useReducedMotion();
  const gross = result.grossAnnualSavingsINR;
  const charterDeduction = result.charterDeductionINR;
  const availableSavings = result.availableVerifiedSavingsINR;
  const debt = result.annualRepaymentINR;
  const bankAnnualShare = result.bankAnnualShareINR;
  const ownerAnnualShare = result.ownerAnnualShareINR;
  const share = (v: number) => (gross > 0 ? (v / gross) * 100 : 0);
  const band = coverageBand(result.debtServiceCoverageRatio);
  const hasProfit = result.additionalProfitPeriodMonths > 0;
  const rate = params.interestRateAnnualPercent ?? 0;

  React.useEffect(() => {
    onParamsChange({ ...params, scenario: 'BASE' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayTrigger]);

  const charterLabel = params.charterType === 'COA' ? 'COA volume economics'
    : params.charterType === 'BAREBOAT' ? 'Bareboat opex savings'
    : params.charterType === 'TIME_CHARTER' ? 'Time charter savings' : 'Voyage economics';
  const charterNote = params.charterType === 'TIME_CHARTER'
    ? `Time charter: charterer keeps ${params.chartererSavingsSharePercent}% as a fuel-bill discount under a BIMCO-style green clause.`
    : params.charterType === 'BAREBOAT'
    ? `Bareboat charter: charterer retains ${params.chartererSavingsSharePercent}% of the fuel benefit under a bareboat green rider.`
    : params.charterType === 'COA'
    ? 'COA: 0% deducted — the owner operates the ship and keeps the verified savings under the freight clause.'
    : 'Voyage charter: 0% deducted — the owner buys the fuel and captures the saving directly.';

  const stages = [
    { n: '01', label: charterLabel, value: <>₹<AnimatedNumber value={gross} /></>, unit: 'Cr / yr', note: `Gross fuel cost avoided at ₹${params.fuelPricePerTonneINR.toLocaleString('en-IN')} per tonne.`, tag: '100% gross baseline', tone: 'default' as const },
    { n: '02', label: 'Charter component', value: charterDeduction > 0 ? `−₹${charterDeduction.toFixed(2)}` : '₹0.00', unit: 'Cr / yr', note: charterNote, tag: `${share(charterDeduction).toFixed(1)}% to the charterer`, tone: 'default' as const, source: 'CHARTER-003' },
    { n: '03', label: 'Verified savings', value: <>₹<AnimatedNumber value={availableSavings} /></>, unit: 'Cr / yr', note: 'The measured, independently verified pool that services the loan during the base term.', tag: 'Escrow cash-flow pool', tone: 'accent' as const, source: 'VERIFICATION-002' },
    { n: '04', label: 'Base repayment', value: <>−₹<AnimatedNumber value={debt} /></>, unit: 'Cr / yr', note: `Base term ${result.baseTenureYears} yrs (${result.baseTenureMonths} months) at ${rate > 0 ? `${rate.toFixed(1)}% p.a.` : '0% interest'}.`, tag: `₹${(result.monthlyRepaymentINR * 100).toFixed(2)} lakh / month`, tone: 'warning' as const },
    { n: '05', label: 'Loan repaid 100%', value: <>₹<AnimatedNumber value={result.bankPrincipalRecoveredINR} /></>, unit: 'Cr', note: `All principal recovered in ${result.baseTenureYears} years, before any extra profit period begins.`, tag: 'Senior debt closed', tone: 'positive' as const },
    { n: '06', label: 'Profit period', value: hasProfit ? `+₹${result.additionalProfitTotalSavingsINR.toFixed(2)}` : '0 months', unit: hasProfit ? 'Cr shared' : '', note: hasProfit ? `Bank ${result.bankSharePercent}%: +₹${result.additionalBankProfitINR.toFixed(2)} Cr · Owner ${result.ownerSharePercent}%: +₹${result.additionalOwnerProfitINR.toFixed(2)} Cr, over ${result.additionalProfitPeriodMonths} months after repayment.` : 'No extra profit period. Add one in the calculator (Financing → profit sharing).', tag: hasProfit ? 'Post-repayment split' : 'Optional', tone: 'default' as const, muted: !hasProfit },
  ];

  // Each bar describes ONE period, so its parts add up to the gross saving.
  const shortfall = Math.max(0, debt - availableSavings);
  const loanBars = [
    { key: 'debt', label: 'Loan repayment', v: Math.min(debt, availableSavings), color: '#f5b544' },
    { key: 'charter', label: 'Charterer', v: charterDeduction, color: '#a78bfa' },
    { key: 'owner', label: 'Owner surplus', v: result.ownerBaseTermAnnualSurplusINR, color: '#34d399' },
  ].filter(x => x.v > 0);
  const profitBars = [
    { key: 'charter', label: 'Charterer', v: charterDeduction, color: '#a78bfa' },
    { key: 'bank', label: 'Bank share', v: bankAnnualShare, color: '#22d3ee' },
    { key: 'owner', label: 'Owner share', v: ownerAnnualShare, color: '#34d399' },
  ].filter(x => x.v > 0);

  // Lifecycle over a 10-year view
  const H = 10;
  const loanYrs = Math.min(H, result.baseTenureYears);
  const profitYrs = Math.min(H - loanYrs, result.additionalProfitPeriodMonths / 12);
  const retainYrs = Math.max(0, H - loanYrs - profitYrs);

  return (
    <SectionShell
      id="waterfall"
      eyebrow={<><GitBranch className="w-3.5 h-3.5" aria-hidden /> Capital waterfall</>}
      title="Annual savings distribution"
      lede="Verified fuel savings flow in a fixed order — from voyage economics, through senior repayment, to the bank / shipowner distribution. The first bucket fills before anything spills into the next."
      aside={
        <div>
          <div className="ui-label mb-1.5">Scenario</div>
          <Segmented<Scenario>
            label="Savings scenario" layoutId="seg-waterfall-scenario" idPrefix="btn-scenario" value={params.scenario as Scenario}
            onChange={sc => onParamsChange({ ...params, scenario: sc })}
            options={[{ value: 'CONSERVATIVE', label: 'Conservative' }, { value: 'BASE', label: 'Expected' }, { value: 'OPTIMISTIC', label: 'Optimistic' }]}
          />
        </div>
      }
    >
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-xl overflow-hidden border border-line bg-line">
        <div className="calc-kpi"><Metric label="Annual verified savings pool" value={`₹${availableSavings.toFixed(2)}`} unit="Cr / yr" tone="accent" /></div>
        <div className="calc-kpi">
          <Metric label={<span className="inline-flex items-center gap-1.5">Debt-service coverage <SourceButton evidenceId="FIN-003" /></span>}
            value={`${result.debtServiceCoverageRatio.toFixed(2)}×`}
            note={<span className="inline-flex items-center gap-1" style={{ color: band.color }}><band.Icon className="w-3.5 h-3.5" aria-hidden />{band.label}</span>} />
        </div>
        <div className="calc-kpi"><Metric label="Base term" value={`${result.baseTenureYears} yrs`} note={`${result.baseTenureMonths} months`} /></div>
        <div className="calc-kpi"><Metric label="Profit period" value={`${result.additionalProfitPeriodMonths} mo`} note={`Bank ${result.bankSharePercent}% / owner ${result.ownerSharePercent}%`} /></div>
      </div>

      {/* Six-stage cascade */}
      <ol className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-6" aria-label="Six stages of the savings waterfall">
        {stages.map((s, i) => (
          <motion.li
            key={s.n}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, ease: EASE, delay: i * 0.06 }}
            className={`ui-card relative flex flex-col ${s.muted ? 'border-dashed' : ''} ${s.tone === 'accent' ? 'is-active' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="ui-label">{s.n} · {s.label}</span>
              {s.source && <SourceButton evidenceId={s.source} />}
            </div>
            <div className={`ui-figure tone-${s.tone} mt-2 text-[22px]`}>{s.value}{s.unit && <span className="ui-unit"> {s.unit}</span>}</div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{s.note}</p>
            <div className="mt-auto pt-3 text-[12px] font-medium text-fg">{s.tag}</div>
            {i < stages.length - 1 && <ChevronRight className="hidden xl:block absolute -right-[13px] top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle z-10" aria-hidden />}
          </motion.li>
        ))}
      </ol>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Proportions */}
        <div className="ui-card">
          <div className="flex items-center justify-between gap-2">
            <h3 className="ui-card-title">Where the gross saving goes each year</h3>
            <span className="text-[12px] text-fg-muted">% of ₹{gross.toFixed(2)} Cr</span>
          </div>
          <ShareBar title={`During the loan (years 1–${result.baseTenureYears})`} parts={loanBars} share={share} reduce={!!reduce} />
          {hasProfit && <ShareBar title={`During the profit period (${result.additionalProfitPeriodMonths} months)`} parts={profitBars} share={share} reduce={!!reduce} />}
          {shortfall > 0 && <p className="mt-3 text-[12.5px] text-negative">Savings fall short of the scheduled repayment by ₹{shortfall.toFixed(2)} Cr / yr — see the stress test for the safeguards.</p>}
          <p className="mt-3 text-[12.5px] text-fg-muted">After the loan{hasProfit ? ' and profit period' : ''}, the owner keeps everything not owed to a charterer.</p>
        </div>

        {/* Lifecycle */}
        <div className="ui-card">
          <div className="flex items-center justify-between gap-2">
            <h3 className="ui-card-title">The 10-year lifecycle</h3>
            <StatusBadge kind="model" />
          </div>
          <div className="mt-4 flex h-9 w-full overflow-hidden rounded-lg text-[11.5px] font-semibold">
            <div className="flex items-center justify-center bg-[rgb(245_181_68/0.2)] text-warning border-r border-ink-950" style={{ width: `${(loanYrs / H) * 100}%` }}>Loan · {loanYrs} yrs</div>
            {profitYrs > 0 && <div className="flex items-center justify-center bg-[rgb(34_211_238/0.18)] text-accent border-r border-ink-950" style={{ width: `${(profitYrs / H) * 100}%` }}>Profit</div>}
            {retainYrs > 0 && <div className="flex items-center justify-center bg-[rgb(52_211_153/0.18)] text-positive" style={{ width: `${(retainYrs / H) * 100}%` }}>Owner keeps 100%</div>}
          </div>
          <ol className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed">
            <li><strong className="text-warning">Stage 1 · years 1–{result.baseTenureYears}.</strong> <span className="text-fg-muted">Base loan principal fully amortised at ₹{debt.toFixed(2)} Cr / yr; senior debt closed.</span></li>
            {hasProfit && <li><strong className="text-accent">Stage 2 · {result.additionalProfitPeriodMonths} months.</strong> <span className="text-fg-muted">Profit-period split: bank {result.bankSharePercent}% (+₹{result.additionalBankProfitINR.toFixed(2)} Cr) / owner {result.ownerSharePercent}% (+₹{result.additionalOwnerProfitINR.toFixed(2)} Cr).</span></li>}
            <li><strong className="text-positive">Stage {hasProfit ? 3 : 2} · final retention.</strong> <span className="text-fg-muted">100% of verified fuel savings retained by the shipowner (+₹{availableSavings.toFixed(2)} Cr / yr).</span></li>
          </ol>
        </div>
      </div>
    </SectionShell>
  );
};

const ShareBar: React.FC<{ title: string; parts: { key: string; label: string; v: number; color: string }[]; share: (v: number) => number; reduce: boolean }> = ({ title, parts, share, reduce }) => (
  <div className="mt-4">
    <div className="text-[12.5px] font-medium text-fg">{title}</div>
    <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-white/[0.06]" role="img" aria-label={`${title}: ${parts.map(b => `${b.label} ${share(b.v).toFixed(1)}%`).join(', ')}`}>
      {parts.map(b => (
        <motion.div key={b.key} className="h-full" style={{ background: b.color }} initial={false} animate={{ width: `${share(b.v)}%` }} transition={{ duration: reduce ? 0 : 0.5, ease: EASE }} title={`${b.label}: ₹${b.v.toFixed(2)} Cr (${share(b.v).toFixed(1)}%)`} />
      ))}
    </div>
    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
      {parts.map(b => (
        <li key={b.key} className="flex items-center gap-2 text-[13px] text-fg-muted">
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: b.color }} aria-hidden />{b.label}
          <span className="ui-figure text-[13px]">{share(b.v).toFixed(1)}%</span>
        </li>
      ))}
    </ul>
  </div>
);
