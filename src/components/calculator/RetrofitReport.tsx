import React, { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Printer, X } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts';
import type { SimulationParams } from '../../types';
import {
  AnalysisOptions, SCENARIO_LABEL, SCREENING_LABEL, analyseFinancingStructures, analyseProject, analyseScenarios, screenProject,
} from '../../logic/projectAnalysis';
import { DEMO_DATA } from '../../data/demoData';
import { RISKS, buildAssumptions, evidenceUsed, nextSteps } from './assumptions';
import { coverageBand } from './FinancingComparison';
import { cr, crTick, int, pct, ratio, rupees, years } from './format';

/**
 * Printable retrofit screening report for a shipowner or financier.
 * Opens as a light "paper" view; Print / Save as PDF uses the browser's print
 * dialog, and the print stylesheet outputs only this report.
 */
export const RetrofitReport: React.FC<{ params: SimulationParams; options: AnalysisOptions; presetId: string; onClose: () => void }> = ({ params, options, presetId, onClose }) => {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const a = useMemo(() => analyseProject(params, options), [params, options]);
  const screening = useMemo(() => screenProject(a), [a]);
  const scenarios = useMemo(() => analyseScenarios(params, options), [params, options]);
  const structures = useMemo(() => analyseFinancingStructures(params, options), [params, options]);
  const assumptions = useMemo(() => buildAssumptions(params, a), [params, a]);
  const evidence = useMemo(() => evidenceUsed(), []);
  const steps = nextSteps(screening.result, params);
  const preset = DEMO_DATA.vesselPresets.find(p => p.id === presetId);
  const L = a.options.lifetimeYears;
  const effPrice = a.run.fuelSavedTonnes > 0 ? (a.run.grossSavingsCr * 1e7) / a.run.fuelSavedTonnes : params.fuelPricePerTonneINR;
  const costBefore = (params.annualFuelConsumption * effPrice) / 1e7;
  const band = coverageBand(a.run.dscr);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  // Modal behaviour: focus moves in, the page behind is inert, Escape closes, focus returns on close.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const app = document.getElementById('root');
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation(); // the report handles Escape; page-level shortcuts never see it
      e.preventDefault();
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey, { capture: true });
    document.body.classList.add('report-open');
    if (app) app.inert = true;
    return () => {
      window.removeEventListener('keydown', onKey, { capture: true });
      document.body.classList.remove('report-open');
      if (app) app.inert = false;
      prev?.focus?.();
    };
  }, []);

  const chartData = a.rows.map(r => ({ year: r.year, project: Number(r.cumulativeProjectCr.toFixed(2)), owner: Number(r.cumulativeOwnerCr.toFixed(2)) }));

  return createPortal(
    <div id="report-root" role="dialog" aria-modal="true" aria-labelledby="report-title" className="report-overlay">
      <div className="report-toolbar">
        <span className="text-[13px] text-fg-muted">Retrofit screening report · preview</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => window.print()} className="calc-btn-primary"><Printer className="w-4 h-4" aria-hidden /> Print / Save as PDF</button>
          <button ref={closeRef} type="button" onClick={onClose} className="calc-btn-secondary" aria-label="Close report"><X className="w-4 h-4" aria-hidden /> Close</button>
        </div>
      </div>

      <motion.article
        className="report-paper"
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <header className="report-header">
          <div>
            <div className="report-brand">SHIP<span>LOOP</span></div>
            <h1 id="report-title">Retrofit screening report</h1>
            <p className="report-meta">{preset ? preset.name : 'Custom vessel'} · {SCENARIO_LABEL[params.scenario]} scenario · {today}</p>
          </div>
          <div className={`report-verdict v-${screening.result.toLowerCase()}`}>
            <span className="report-verdict-label">Screening result</span>
            <strong>{SCREENING_LABEL[screening.result]}</strong>
          </div>
        </header>
        <p className="report-disclaimer">
          Prototype screening based on the SHIPLOOP model and the assumptions listed in this report. It is not an investment recommendation, a financing offer or an engineering approval.
        </p>

        <section>
          <h2>1. Summary</h2>
          <ul className="report-bullets">{screening.reasons.map(r => <li key={r}>{r}</li>)}</ul>
          <div className="report-kpis">
            <div><span>Owner cash flow, {L} years</span><strong>{cr(a.cumulativeOwnerCr)}</strong></div>
            <div><span>Annual fuel saved</span><strong>{tonnesFmt(a.run.fuelSavedTonnes)}</strong></div>
            <div><span>Annual fuel cost saved</span><strong>{cr(a.run.grossSavingsCr)}</strong></div>
            <div><span>Net annual benefit (before debt service)</span><strong>{cr(a.netAnnualBenefitCr)}</strong></div>
            <div><span>Simple payback</span><strong>{years(a.paybackYears)}</strong></div>
            <div><span>Initial investment</span><strong>{cr(params.retrofitCostINR)}</strong></div>
          </div>
        </section>

        <section className="report-2col">
          <div>
            <h2>2. Vessel information</h2>
            <dl className="report-dl">
              <div><dt>Vessel type</dt><dd>{preset ? `${preset.name} (${int(preset.dwt)} DWT) — figures as entered` : 'Custom inputs'}</dd></div>
              <div><dt>Annual fuel consumption</dt><dd>{int(params.annualFuelConsumption)} t</dd></div>
              <div><dt>Operating days</dt><dd>{params.operatingDays} days/yr</dd></div>
              <div><dt>Fuel</dt><dd>VLSFO at {rupees(params.fuelPricePerTonneINR)}/t</dd></div>
              <div><dt>Commercial employment</dt><dd>{assumptions.find(x => x.label === 'Commercial employment')?.value}</dd></div>
            </dl>
          </div>
          <div>
            <h2>3. Retrofit details</h2>
            <dl className="report-dl">
              <div><dt>Reference package</dt><dd>{preset ? preset.description : 'As entered'}</dd></div>
              <div><dt>Installation cost</dt><dd>{cr(params.retrofitCostINR, 1)}</dd></div>
              <div><dt>Fuel saving</dt><dd>{pct(params.efficiencyImprovementPercent)} entered</dd></div>
              <div><dt>Maintenance & operating cost</dt><dd>{options.maintenanceCostCr > 0 ? `${cr(options.maintenanceCostCr)}/yr` : 'None entered'}</dd></div>
              <div><dt>Extra downtime</dt><dd>{options.downtimeDays > 0 ? `${options.downtimeDays} days` : 'None (scheduled drydock)'}</dd></div>
            </dl>
          </div>
        </section>

        <section>
          <h2>4. Financial assumptions</h2>
          <dl className="report-dl report-dl-3">
            <div><dt>Financed share</dt><dd>{params.financingPercentage}% ({cr(a.run.financedCr)})</dd></div>
            <div><dt>Owner pays upfront</dt><dd>{cr(a.run.equityCr)}</dd></div>
            <div><dt>Interest rate</dt><dd>{(params.interestRateAnnualPercent ?? 0).toFixed(1)}% p.a.</dd></div>
            <div><dt>Repayment period</dt><dd>{params.financingDurationYears} years</dd></div>
            <div><dt>Annual repayment</dt><dd>{cr(a.run.annualRepaymentCr)}</dd></div>
            <div><dt>Debt-service coverage</dt><dd>{a.run.annualRepaymentCr > 0 ? `${ratio(a.run.dscr)} (${band.label.toLowerCase()})` : 'No loan'}</dd></div>
            <div><dt>Profit sharing after repayment</dt><dd>{(params.additionalProfitPeriodMonths ?? 0) > 0 ? `${params.additionalProfitPeriodMonths} mo, lender ${params.bankSavingsSharePercent}%` : 'Not used'}</dd></div>
            <div><dt>Project lifetime</dt><dd>{L} years</dd></div>
            <div><dt>Scenario</dt><dd>{SCENARIO_LABEL[params.scenario]}</dd></div>
          </dl>
        </section>

        <section className="report-break-avoid">
          <h2>5. Fuel-saving estimate</h2>
          <table className="report-table">
            <thead><tr><th></th><th>Fuel (t/yr)</th><th>Fuel cost (₹ Cr/yr)</th></tr></thead>
            <tbody>
              <tr><th>Before retrofit</th><td>{int(params.annualFuelConsumption)}</td><td>{costBefore.toFixed(2)}</td></tr>
              <tr><th>After retrofit</th><td>{int(a.run.postRetrofitFuelTonnes)}</td><td>{(costBefore - a.run.grossSavingsCr).toFixed(2)}</td></tr>
              <tr className="report-total"><th>Saved</th><td>{int(a.run.fuelSavedTonnes)}</td><td>{a.run.grossSavingsCr.toFixed(2)}</td></tr>
            </tbody>
          </table>
          <p className="report-note">CO₂ avoided: {int(a.run.co2AvoidedTonnes)} t per year (IMO factor 3.114 t CO₂ per t fuel).</p>
        </section>

        <section className="report-break-avoid">
          <h2>6. Scenario analysis</h2>
          <table className="report-table">
            <thead><tr><th>Scenario</th><th>Assumption</th><th>Retained savings (₹ Cr/yr)</th><th>Payback</th><th>Coverage</th><th>Owner cash, {L} yrs (₹ Cr)</th></tr></thead>
            <tbody>
              {scenarios.map(s => (
                <tr key={s.key} className={s.key === params.scenario ? 'report-active' : ''}>
                  <th>{s.label}</th><td>{s.note}</td><td>{s.analysis.run.availableSavingsCr.toFixed(2)}</td>
                  <td>{years(s.analysis.paybackYears)}</td><td>{ratio(s.analysis.run.dscr)}</td><td>{s.analysis.cumulativeOwnerCr.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="report-break-avoid">
          <h2>7. Payback calculation</h2>
          <p className="report-note">
            Simple payback = installation cost ÷ retained annual savings (after any charterer share and maintenance) = {cr(params.retrofitCostINR)} ÷ {cr(a.netAnnualBenefitCr)} → <strong>{years(a.paybackYears)}</strong>.
            The owner's line includes SHIPLOOP financing: during the loan, savings first cover repayments.
          </p>
          <div className="report-chart" aria-hidden>
            <LineChart width={660} height={200} data={chartData} margin={{ top: 10, right: 12, bottom: 0, left: 0 }} accessibilityLayer={false}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="year" tickFormatter={v => `Y${v}`} tick={{ fill: '#475569', fontSize: 10 }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickFormatter={crTick} axisLine={false} tickLine={false} width={46} />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Line type="linear" dataKey="project" stroke="#1757ac" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="linear" dataKey="owner" stroke="#c2410c" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
            <div className="report-legend"><span className="k1">Project (full CAPEX)</span><span className="k2">Owner (with SHIPLOOP financing)</span></div>
          </div>
          <table className="report-table report-table-compact">
            <thead><tr><th>Year</th>{a.rows.map(r => <th key={r.year}>{r.year}</th>)}</tr></thead>
            <tbody>
              <tr><th>Project cumulative</th>{a.rows.map(r => <td key={r.year}>{r.cumulativeProjectCr.toFixed(1)}</td>)}</tr>
              <tr><th>Owner cumulative</th>{a.rows.map(r => <td key={r.year}>{r.cumulativeOwnerCr.toFixed(1)}</td>)}</tr>
            </tbody>
          </table>
          <p className="report-note">₹ crore, end of year. Undiscounted and pre-tax.</p>
        </section>

        <section className="report-break-avoid">
          <h2>8. Financing structures compared</h2>
          <table className="report-table">
            <thead><tr><th>Financed share</th><th>Owner pays upfront</th><th>Repayment / yr</th><th>Coverage</th><th>Owner cash, {L} yrs</th></tr></thead>
            <tbody>
              {structures.map(s => (
                <tr key={s.ltv} className={s.ltv === params.financingPercentage ? 'report-active' : ''}>
                  <th>{s.ltv}%</th><td>{cr(s.equityCr)}</td><td>{cr(s.annualRepaymentCr)}</td><td>{ratio(s.dscr)} ({coverageBand(s.dscr).label.toLowerCase()})</td><td>{cr(s.cumulativeOwnerCr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h2>9. Assumptions</h2>
          <table className="report-table">
            <thead><tr><th>Assumption</th><th>Value used</th><th>Basis</th></tr></thead>
            <tbody>{assumptions.map(r => <tr key={r.label}><th>{r.label}</th><td>{r.value}</td><td>{r.basis}{r.sourceId ? ` [${r.sourceId}]` : ''}</td></tr>)}</tbody>
          </table>
        </section>

        <section>
          <h2>10. Risks and limitations</h2>
          <ul className="report-bullets">{RISKS.map(r => <li key={r.title}><strong>{r.title}.</strong> {r.body}{r.sourceId ? ` [${r.sourceId}]` : ''}</li>)}</ul>
        </section>

        <section>
          <h2>11. Evidence and data quality</h2>
          <p className="report-note">
            Policy and market facts are sourced as listed. Vessel presets, technology savings and costs are illustrative planning values, not measured data for a specific ship — replace them with a measured baseline and supplier quotation before any decision.
          </p>
          <table className="report-table">
            <thead><tr><th>Ref.</th><th>Source</th><th>Type</th><th>Date</th></tr></thead>
            <tbody>{evidence.map(e => <tr key={e.id}><th>{e.id}</th><td>{e.organization} — {e.title}</td><td>{e.evidenceType.toLowerCase()}</td><td>{e.date}</td></tr>)}</tbody>
          </table>
        </section>

        <section className="report-break-avoid">
          <h2>12. Recommended next steps</h2>
          <ol className="report-steps">{steps.map(s => <li key={s}>{s}</li>)}</ol>
        </section>

        <footer className="report-footer">
          Generated by the SHIPLOOP prototype (model {DEMO_DATA.version}) on {today}. All money in Indian rupees; ₹1 crore = ₹10 million.
        </footer>
      </motion.article>
    </div>,
    document.body,
  );
};

const tonnesFmt = (v: number) => `${int(v)} t`;
