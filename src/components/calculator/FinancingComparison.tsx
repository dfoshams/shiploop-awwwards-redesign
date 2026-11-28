import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2, CircleAlert, XCircle } from 'lucide-react';
import { DSCR_THRESHOLDS, FINANCING_TERMS, analyseFinancingMatrix, analyseFinancingStructures } from '../../logic/projectAnalysis';
import { CHART } from './charts/theme';
import { cr, ratio } from './format';

type Matrix = ReturnType<typeof analyseFinancingMatrix>;
type Structures = ReturnType<typeof analyseFinancingStructures>;

/** Coverage band — the same thresholds as the Risk Lab. Always icon + label, never colour alone. */
export function coverageBand(dscr: number) {
  if (dscr >= DSCR_THRESHOLDS.comfortable) return { label: 'Optimal', color: CHART.status.good, Icon: CheckCircle2 };
  if (dscr >= DSCR_THRESHOLDS.moderate) return { label: 'Moderate', color: CHART.status.warning, Icon: CircleAlert };
  if (dscr >= DSCR_THRESHOLDS.vulnerable) return { label: 'Vulnerable', color: CHART.status.serious, Icon: AlertTriangle };
  return { label: 'Deficit', color: CHART.status.critical, Icon: XCircle };
}

export const FinancingComparison: React.FC<{
  matrix: Matrix; structures: Structures; currentRate: number; currentTerm: number; currentLtv: number; lifetime: number; id?: string;
}> = ({ matrix, structures, currentRate, currentTerm, currentLtv, lifetime, id }) => {
  const reduce = useReducedMotion();
  return (
    <motion.section
      id={id}
      aria-labelledby="fin-compare-title"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="calc-card"
    >
      <h3 id="fin-compare-title" className="calc-card-title">Financing comparison</h3>
      <p className="mt-0.5 text-[12.5px] text-fg-muted">
        Debt-service coverage (retained savings ÷ annual repayment) for different interest rates and loan terms, with the annual repayment below each value. Other inputs stay as entered.
      </p>

      <div className="mt-4 grid xl:grid-cols-[1.25fr_1fr] gap-6">
        <div className="overflow-x-auto">
          <table className="calc-table calc-matrix">
            <caption className="sr-only">Debt-service coverage by interest rate and loan term</caption>
            <thead>
              <tr>
                <th scope="col">Interest rate</th>
                {FINANCING_TERMS.map(t => <th key={t} scope="col">{t}-year term</th>)}
              </tr>
            </thead>
            <tbody>
              {matrix.map(row => (
                <tr key={row.rate}>
                  <th scope="row">{row.rate}% p.a.</th>
                  {row.cells.map(c => {
                    const band = coverageBand(c.dscr);
                    const current = row.rate === currentRate && c.term === currentTerm;
                    return (
                      <td key={c.term} className={current ? 'is-current' : ''}
                        title={`${row.rate}% over ${c.term} years: repayment ${cr(c.annualRepaymentCr)}/yr, total interest ${cr(c.totalInterestCr)}, coverage ${ratio(c.dscr)} (${band.label.toLowerCase()})`}>
                        <span className="flex items-center gap-1.5">
                          <band.Icon className="w-3.5 h-3.5 shrink-0" style={{ color: band.color }} aria-hidden />
                          <span className="font-mono font-semibold text-fg">{ratio(c.dscr)}</span>
                        </span>
                        <span className="block text-[11px] text-fg-muted">{band.label} · {cr(c.annualRepaymentCr, 2)}/yr</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[11.5px] text-fg-muted">
            Bands: optimal ≥ 1.35× · moderate 1.05–1.35× · vulnerable 0.85–1.05× · deficit &lt; 0.85× (the same bands as the Risk Lab).
            {!(matrix.some(r => r.rate === currentRate) && FINANCING_TERMS.includes(currentTerm)) && ' Your current inputs fall between the grid values.'}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="calc-table">
            <caption className="text-left text-[12px] font-medium text-fg mb-2">Financing structure</caption>
            <thead>
              <tr>
                <th scope="col">Financed share</th>
                <th scope="col">Owner pays upfront</th>
                <th scope="col">Repayment / yr</th>
                <th scope="col">Coverage</th>
                <th scope="col">Owner cash, {lifetime} yrs</th>
              </tr>
            </thead>
            <tbody>
              {structures.map(s => {
                const band = coverageBand(s.dscr);
                return (
                  <tr key={s.ltv} className={s.ltv === currentLtv ? 'is-current-row' : ''}>
                    <th scope="row">{s.ltv}%{s.ltv === currentLtv && <span className="calc-optional ml-1.5">Current</span>}</th>
                    <td>{cr(s.equityCr)}</td>
                    <td>{cr(s.annualRepaymentCr)}</td>
                    <td><span className="inline-flex items-center gap-1"><band.Icon className="w-3.5 h-3.5" style={{ color: band.color }} aria-hidden />{ratio(s.dscr)}</span></td>
                    <td>{cr(s.cumulativeOwnerCr)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[11.5px] text-fg-muted">
            A lower financed share means a smaller loan and higher coverage, but the owner funds the difference upfront.
          </p>
        </div>
      </div>
    </motion.section>
  );
};
