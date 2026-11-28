import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Anchor, Calendar, DollarSign, RotateCcw, ShieldAlert, ShieldCheck, TrendingDown, Zap } from 'lucide-react';
import { SimulationParams, RiskStressParams } from '../types';
import { runStressTest } from '../logic/riskModel';
import { SourceButton } from './SourceButton';
import { AnimatedNumber } from './ux/AnimatedNumber';
import { coverageBand } from './calculator/FinancingComparison';
import { Caveat, Metric, RangeField, SectionShell, StatusBadge, EASE } from './ui/kit';

interface RiskLabProps {
  params: SimulationParams;
  isPresentationMode?: boolean;
  replayTrigger?: number;
  isPaused?: boolean;
}

const NEUTRAL: RiskStressParams = { technologyPerformanceFactor: 100, fuelPriceShockPercent: 0, vesselUtilizationPercent: 100, charterRevenueShockPercent: 0 };

const PRESETS = [
  { id: 'btn-stress-bunker-crash', label: 'Bunker price crash (−30%)', Icon: TrendingDown, p: { technologyPerformanceFactor: 100, fuelPriceShockPercent: -30, vesselUtilizationPercent: 100, charterRevenueShockPercent: 0 } },
  { id: 'btn-stress-tech-underperform', label: 'Hull fouling / under-performance (60%)', Icon: Zap, p: { technologyPerformanceFactor: 60, fuelPriceShockPercent: -10, vesselUtilizationPercent: 95, charterRevenueShockPercent: 0 } },
  { id: 'btn-stress-drydock-idle', label: 'Extended drydock / off-hire (65% days)', Icon: Anchor, p: { technologyPerformanceFactor: 90, fuelPriceShockPercent: 0, vesselUtilizationPercent: 65, charterRevenueShockPercent: -20 } },
];

const SAFEGUARDS = [
  { key: 'DEBT_RESERVE', n: '01', title: 'Debt service reserve (DSRA)', body: 'A pre-funded reserve — e.g. six months of repayments — covers temporary shortfalls in voyage schedules.', Icon: ShieldCheck },
  { key: 'TERM_ROLLOVER', n: '02', title: 'Tenor rollover', body: 'If port delays or canal disruption cut sailing days, the repayment period can extend by the equivalent months.', Icon: Calendar },
  { key: 'RISK_SHARING', n: '03', title: 'Equipment performance warranty', body: 'The equipment maker’s performance guarantee can compensate a shortfall caused by the technology itself.', Icon: Zap },
  { key: 'OWNER_TOPUP', n: '04', title: 'Standby liquidity', body: 'The owner’s corporate credit fills a remaining gap — only after the reserve and warranty are used.', Icon: DollarSign },
];

/**
 * Chapter 09 — what if things go wrong? runStressTest() recalculates savings and
 * coverage under the chosen shocks; the safeguard shown is the model's own
 * selection. Safeguards are proposals that would need to be written into contracts.
 */
export const RiskLab: React.FC<RiskLabProps> = ({ params, replayTrigger = 0 }) => {
  const reduce = useReducedMotion();
  const [sp, setSp] = useState<RiskStressParams>(NEUTRAL);
  React.useEffect(() => { setSp(NEUTRAL); }, [replayTrigger]);
  const r = runStressTest(params, sp);
  const band = coverageBand(r.stressedDSCR);
  const surplus = r.stressedAnnualSavingsINR - r.scheduledAnnualDebtServiceINR;
  const price = params.fuelPricePerTonneINR;
  const days = params.operatingDays;
  const activePreset = PRESETS.find(pr => JSON.stringify(pr.p) === JSON.stringify(sp))?.id;

  return (
    <SectionShell
      id="risk"
      eyebrow={<><ShieldAlert className="w-3.5 h-3.5" aria-hidden /> Stress test</>}
      title="What if conditions deteriorate?"
      lede="Test the loan’s resilience to downside shocks — a fuel-price collapse, a fouled hull, a ship stuck in port — and see which safeguard would carry the shortfall."
      aside={
        <button id="btn-reset-stress" type="button" onClick={() => setSp(NEUTRAL)} className="calc-btn-secondary">
          <RotateCcw className="w-4 h-4" aria-hidden /> Reset stress
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="ui-label mr-1">Stress scenarios</span>
        {PRESETS.map(pr => (
          <button key={pr.id} id={pr.id} type="button" aria-pressed={activePreset === pr.id} onClick={() => setSp(pr.p)} className={`calc-jump inline-flex items-center gap-1.5 ${activePreset === pr.id ? '!border-accent !text-fg bg-[rgb(34_211_238/0.08)]' : ''}`}>
            <pr.Icon className="w-3.5 h-3.5" aria-hidden /> {pr.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
        <div className="calc-panel space-y-5">
          <div className="flex items-center justify-between"><h3 className="ui-card-title">Stress variables</h3><span className="text-[12px] text-fg-muted">Relative to your calculator inputs</span></div>
          <RangeField id="slider-tech-factor" icon={<Zap className="w-3.5 h-3.5 text-accent" aria-hidden />} label={<>Technology performance <SourceButton evidenceId="TECH-001" /></>}
            ariaLabel="Technology performance factor, percent of target" value={sp.technologyPerformanceFactor} min={50} max={120} step={5}
            onChange={v => setSp({ ...sp, technologyPerformanceFactor: v })} display={`${sp.technologyPerformanceFactor}% of target`} tone={sp.technologyPerformanceFactor < 80 ? 'negative' : 'default'}
            ticks={['50% degraded', '100% expected', '120%']} />
          <RangeField id="slider-fuel-shock" icon={<DollarSign className="w-3.5 h-3.5 text-warning" aria-hidden />} label={<>Fuel price shock <SourceButton evidenceId="RISK-001" /></>}
            ariaLabel="Fuel price volatility shock, percent" value={sp.fuelPriceShockPercent} min={-35} max={40} step={5}
            onChange={v => setSp({ ...sp, fuelPriceShockPercent: v })} display={`${sp.fuelPriceShockPercent > 0 ? '+' : ''}${sp.fuelPriceShockPercent}% · ₹${Math.round(price * (1 + sp.fuelPriceShockPercent / 100)).toLocaleString('en-IN')}/t`}
            tone={sp.fuelPriceShockPercent < 0 ? 'negative' : 'default'} ticks={['−35% bunker slump', `0% (₹${Math.round(price / 1000)}k/t)`, '+40% oil spike']} />
          <RangeField id="slider-vessel-utilization" icon={<Calendar className="w-3.5 h-3.5 text-accent" aria-hidden />} label="Sailing utilisation"
            ariaLabel="Vessel sailing utilization, percent of normal schedule" value={sp.vesselUtilizationPercent} min={50} max={115} step={5}
            onChange={v => setSp({ ...sp, vesselUtilizationPercent: v })} display={`${sp.vesselUtilizationPercent}% · ${Math.round(days * sp.vesselUtilizationPercent / 100)} days`}
            tone={sp.vesselUtilizationPercent < 80 ? 'warning' : 'default'} ticks={['50% port congestion', `100% (${days} days)`, `115% (${Math.round(days * 1.15)} days)`]} />
        </div>

        <div className="space-y-4">
          <div className="grid gap-px rounded-xl overflow-hidden border border-line bg-line sm:grid-cols-3">
            <div className="calc-kpi">
              <Metric label={<span className="inline-flex items-center gap-1.5">Debt-service coverage <SourceButton evidenceId="FIN-003" /></span>}
                value={<><AnimatedNumber value={r.stressedDSCR} format={n => n.toFixed(2)} />×</>} size="lg"
                note={<span className="inline-flex items-center gap-1" style={{ color: band.color }}><band.Icon className="w-3.5 h-3.5" aria-hidden />{band.label}</span>} />
            </div>
            <div className="calc-kpi"><Metric label="Stressed savings" value={<>₹<AnimatedNumber value={r.stressedAnnualSavingsINR} /></>} unit="Cr / yr" size="lg" note={`vs ₹${r.scheduledAnnualDebtServiceINR.toFixed(2)} Cr scheduled repayment`} /></div>
            <div className="calc-kpi">
              <Metric label={r.isShortfall ? 'Savings shortfall' : 'Owner surplus'} size="lg" tone={r.isShortfall ? 'negative' : 'positive'}
                value={r.isShortfall ? `−₹${r.shortfallAmountINR.toFixed(2)}` : `+₹${surplus.toFixed(2)}`} unit="Cr / yr"
                note={r.isShortfall ? 'A safeguard would be needed' : 'Repayment covered'} />
            </div>
          </div>
          <p className="text-[12.5px] text-fg-muted">Coverage bands (model): optimal ≥ 1.35× · moderate 1.05–1.35× · vulnerable 0.85–1.05× · deficit &lt; 0.85×. Status: <strong style={{ color: band.color }}>{band.label}</strong>.</p>

          <div className="ui-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="ui-card-title flex items-center gap-2">Shortfall safeguards <SourceButton evidenceId="FIN-003" /></h3>
              <StatusBadge kind="proposed" label="Proposed — needs contractual agreement" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SAFEGUARDS.map(g => {
                const on = r.activeMitigation === g.key;
                return (
                  <motion.div key={g.key} layout={!reduce} transition={{ duration: 0.3, ease: EASE }} className={`rounded-lg border p-3.5 ${on ? 'border-accent bg-[rgb(34_211_238/0.07)]' : 'border-line'}`}>
                    <div className="flex items-center gap-2">
                      <g.Icon className={`w-4 h-4 ${on ? 'text-accent' : 'text-fg-subtle'}`} aria-hidden />
                      <span className="text-[13.5px] font-semibold text-fg">{g.n} · {g.title}</span>
                      {on && <span className="ml-auto text-[11.5px] font-semibold text-accent">Would apply now</span>}
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{g.body}</p>
                  </motion.div>
                );
              })}
            </div>
            {!r.isShortfall && <p className="mt-3 text-[13px] text-positive">No shortfall under these conditions — no safeguard is drawn.</p>}
          </div>
          <Caveat>The model picks one safeguard by a simple rule (small gap → reserve; low utilisation → rollover; weak technology → warranty; otherwise owner liquidity). Real loans would define these mechanisms, their sizes and their order in the financing documents.</Caveat>
        </div>
      </div>
    </SectionShell>
  );
};
