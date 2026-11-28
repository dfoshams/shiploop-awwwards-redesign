import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, CircleAlert, FileText, RotateCcw, XCircle } from 'lucide-react';
import type { ProjectAnalysis, Screening } from '../../logic/projectAnalysis';
import { DSCR_THRESHOLDS, QUICK_PAYBACK_YEARS, SCREENING_LABEL } from '../../logic/projectAnalysis';
import { AnimatedNumber } from '../ux/AnimatedNumber';
import { InfoTip } from './InfoTip';
import { coverageBand } from './FinancingComparison';
import { CHART } from './charts/theme';
import { cr, int } from './format';

const SCREEN_STYLE: Record<Screening, { color: string; Icon: typeof CheckCircle2 }> = {
  PROCEED: { color: CHART.status.good, Icon: CheckCircle2 },
  INVESTIGATE: { color: CHART.status.warning, Icon: CircleAlert },
  NOT_ATTRACTIVE: { color: CHART.status.critical, Icon: XCircle },
};

const crFmt = (n: number) => cr(n);

const Kpi: React.FC<{ label: string; value: React.ReactNode; sub?: React.ReactNode; info?: React.ReactNode }> = ({ label, value, sub, info }) => (
  <div className="calc-kpi">
    <div className="flex items-center gap-1 text-[12px] text-fg-muted">{label}{info && <InfoTip label={label} align="right">{info}</InfoTip>}</div>
    <div className="mt-1 font-mono text-[19px] font-semibold text-fg leading-tight">{value}</div>
    {sub && <div className="mt-0.5 text-[11.5px] text-fg-muted leading-snug">{sub}</div>}
  </div>
);

export const LiveSummary: React.FC<{
  analysis: ProjectAnalysis;
  screening: { result: Screening; reasons: string[] };
  scenarioLabel: string;
  onOpenReport: () => void;
  onReset: () => void;
}> = ({ analysis, screening, scenarioLabel, onOpenReport, onReset }) => {
  const reduce = useReducedMotion();
  const { run } = analysis;
  const L = analysis.options.lifetimeYears;
  const style = SCREEN_STYLE[screening.result];
  const band = coverageBand(run.dscr);
  const hasDebt = run.annualRepaymentCr > 0;

  // Brief "recalculated" pulse whenever the results change
  const signature = `${analysis.cumulativeOwnerCr.toFixed(4)}|${analysis.paybackYears}|${run.dscr}`;
  const [pulse, setPulse] = useState(0);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setPulse(p => p + 1); }, [signature]);

  return (
    <div className="calc-summary">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[12px] text-fg-muted">
          <span className="relative flex w-2 h-2" aria-hidden>
            <span className="absolute inset-0 rounded-full bg-positive/70" />
          </span>
          Live results · {scenarioLabel} scenario
        </div>
        <motion.span key={pulse} initial={reduce || pulse === 0 ? false : { opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.2, delay: 0.3 }} className="text-[11.5px] text-fg-muted" aria-hidden>
          {pulse > 0 ? 'Recalculated' : ''}
        </motion.span>
      </div>
      {!reduce && pulse > 0 && (
        <motion.div key={`bar-${pulse}`} aria-hidden className="h-px mt-2 bg-accent origin-left" initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} />
      )}

      {/* 1 · Screening result */}
      <div className="mt-3 rounded-md border border-line bg-ink-950/50 p-3.5" aria-live="polite">
        <div className="flex items-center gap-2">
          <style.Icon className="w-[18px] h-[18px] shrink-0" style={{ color: style.color }} aria-hidden />
          <span className="text-[15px] font-semibold text-fg font-display tracking-[-0.01em]">{SCREENING_LABEL[screening.result]}</span>
          <InfoTip label="how the screening result is decided" align="right">
            <span className="block">Proceed to detailed study: payback within {QUICK_PAYBACK_YEARS} years (and half the project life) and coverage of at least {DSCR_THRESHOLDS.comfortable}×.</span>
            <span className="block mt-1">Not attractive: no net annual benefit, payback beyond the project life, or coverage below {DSCR_THRESHOLDS.vulnerable}×.</span>
            <span className="block mt-1">Otherwise: investigate further. Coverage thresholds match the Risk Lab.</span>
          </InfoTip>
        </div>
        <ul className="mt-2 space-y-1">
          {screening.reasons.map(r => <li key={r} className="text-[12.5px] text-fg-muted leading-snug pl-3 relative before:content-[''] before:absolute before:left-0 before:top-[0.6em] before:w-1 before:h-1 before:rounded-full before:bg-fg-subtle">{r}</li>)}
        </ul>
        <p className="mt-2 text-[11.5px] text-fg-subtle">A screening rule on the figures above — not an investment recommendation or engineering approval.</p>
      </div>

      {/* 2 · Key financial outcome (the one hero figure) */}
      <div className="mt-4">
        <div className="text-[12.5px] text-fg-muted">Owner's cumulative cash flow over {L} years</div>
        <div className="mt-1 font-mono text-[40px] sm:text-[44px] leading-none font-semibold text-fg tracking-[-0.02em]">
          <AnimatedNumber value={analysis.cumulativeOwnerCr} format={crFmt} />
        </div>
        <div className="mt-1.5 text-[12.5px] text-fg-muted">
          {run.equityCr > 0 ? <>after paying <span className="text-fg">{cr(run.equityCr)}</span> upfront</> : <>with <span className="text-fg">nothing paid upfront</span> — the lender funds the full retrofit</>}
        </div>
      </div>

      {/* 3 · Fuel savings · investment & payback */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-px rounded-md overflow-hidden border border-line bg-line">
        <Kpi label="Fuel saved" value={<><AnimatedNumber value={run.fuelSavedTonnes} format={n => int(n)} /> t/yr</>} sub={`${int(run.co2AvoidedTonnes)} t CO₂ avoided`} />
        <Kpi label="Fuel cost saved" value={<AnimatedNumber value={run.grossSavingsCr} format={crFmt} />} sub="per year, vessel level"
          info="Annual fuel bill reduction at the entered fuel price and scenario." />
        <Kpi label="Net annual benefit" value={<AnimatedNumber value={analysis.netAnnualBenefitCr} format={crFmt} />} sub="to owner, before debt service"
          info="Savings the owner keeps after any charterer share and optional maintenance costs, before loan repayments." />
        <Kpi label="Payback" value={analysis.paybackYears === null ? '—' : <><AnimatedNumber value={Number(analysis.paybackYears.toFixed(1))} format={n => n.toFixed(1)} /> yrs</>}
          sub={analysis.paybackYears === null ? `not within ${L} years` : 'simple, on retained savings'} />
        <Kpi label="Investment" value={<AnimatedNumber value={analysis.rows[0].projectCashCr * -1} format={crFmt} />}
          sub={run.equityCr > 0 ? `${cr(run.financedCr)} financed · ${cr(run.equityCr)} upfront` : 'fully financed'} />
        <Kpi label="Debt-service coverage" value={hasDebt ? <><AnimatedNumber value={run.dscr} format={n => n.toFixed(2)} />×</> : '—'}
          sub={hasDebt ? <span className="inline-flex items-center gap-1"><band.Icon className="w-3 h-3" style={{ color: band.color }} aria-hidden />{band.label}</span> : 'no loan'}
          info="Retained savings ÷ annual loan repayment. Lenders typically look for a cushion above 1.0×." />
      </div>

      {analysis.shortfallPerYearCr > 0.0049 && (
        <p className="mt-3 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-[12px] text-fg leading-snug">
          <span className="font-medium">Shortfall:</span> savings fall {cr(analysis.shortfallPerYearCr)} a year short of scheduled repayments. The model assumes the debt-service reserve or a longer term covers this — see the Risk Lab.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onOpenReport} className="calc-btn-primary">
          <FileText className="w-4 h-4" aria-hidden /> Generate report
        </button>
        <button id="btn-reset-simulator" type="button" onClick={onReset} className="calc-btn-secondary">
          <RotateCcw className="w-4 h-4" aria-hidden /> Reset to vessel defaults
        </button>
      </div>
    </div>
  );
};
