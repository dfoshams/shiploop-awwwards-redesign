import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { AssumptionRow } from './assumptions';
import { RISKS } from './assumptions';
import { SourceButton } from '../SourceButton';

/** Every assumption behind the results, plus the main risks and limitations. */
export const AssumptionsPanel: React.FC<{ rows: AssumptionRow[] }> = ({ rows }) => {
  const reduce = useReducedMotion();
  const groups = Array.from(new Set(rows.map(r => r.group)));
  return (
    <motion.section
      id="calc-assumptions"
      aria-labelledby="assumptions-title"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="calc-card"
    >
      <h3 id="assumptions-title" className="calc-card-title">Assumptions, risks and limitations</h3>
      <p className="mt-0.5 text-[12.5px] text-fg-muted">What produced the figures above — change any input and this list updates with it.</p>

      <div className="mt-4 grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="overflow-x-auto">
          <table className="calc-table">
            <caption className="sr-only">Assumptions behind the calculator results</caption>
            <thead><tr><th scope="col">Assumption</th><th scope="col">Value used</th><th scope="col">Basis</th></tr></thead>
            {groups.map(g => (
              <tbody key={g}>
                <tr className="calc-group-row"><th colSpan={3} scope="colgroup">{g}</th></tr>
                {rows.filter(r => r.group === g).map(r => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td>{r.value}</td>
                    <td className="text-fg-muted">
                      <span className="inline-flex items-center gap-1">{r.basis}{r.sourceId && <SourceButton evidenceId={r.sourceId} />}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <div>
          <h4 className="text-[13px] font-semibold text-fg">Risks to the result</h4>
          <ul className="mt-2 space-y-3">
            {RISKS.map(r => (
              <li key={r.title} className="border-l-2 border-warning/60 pl-3">
                <div className="flex items-center gap-1 text-[13px] font-medium text-fg">{r.title}{r.sourceId && <SourceButton evidenceId={r.sourceId} />}</div>
                <p className="text-[12.5px] text-fg-muted leading-snug mt-0.5">{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.section>
  );
};
