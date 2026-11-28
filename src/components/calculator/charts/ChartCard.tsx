import React, { useId, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { BarChart3, Table2 } from 'lucide-react';

export interface TableSpec {
  columns: string[];
  rows: (string | number)[][];
  caption: string;
}

/**
 * Frame for every chart: title, one-line explanation with units, optional legend,
 * and a table view (the accessible equivalent of the chart — values are never
 * reachable only by hovering).
 */
export const ChartCard: React.FC<{
  id?: string;
  title: string;
  subtitle: React.ReactNode;
  legend?: React.ReactNode;
  table: TableSpec;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ id, title, subtitle, legend, table, footer, children, className }) => {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const reduce = useReducedMotion();
  const headingId = useId();

  return (
    <motion.section
      id={id}
      aria-labelledby={headingId}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`calc-card flex flex-col ${className ?? ''}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={headingId} className="calc-card-title">{title}</h3>
          <p className="mt-0.5 text-[12.5px] leading-snug text-fg-muted">{subtitle}</p>
        </div>
        <div role="group" aria-label={`${title} view`} className="shrink-0 inline-flex rounded-md border border-line p-0.5">
          {(['chart', 'table'] as const).map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              title={v === 'chart' ? 'Chart view' : 'Table view'}
              className={`p-1.5 rounded-[4px] transition-colors ${view === v ? 'bg-ink-800 text-fg' : 'text-fg-subtle hover:text-fg'}`}
            >
              {v === 'chart' ? <BarChart3 className="w-3.5 h-3.5" aria-hidden /> : <Table2 className="w-3.5 h-3.5" aria-hidden />}
              <span className="sr-only">{v === 'chart' ? 'Chart view' : 'Table view'}</span>
            </button>
          ))}
        </div>
      </header>

      {legend && view === 'chart' && <div className="mt-3">{legend}</div>}

      <div className="mt-3">
        {view === 'chart' ? children : (
          <div className="overflow-x-auto">
            <table className="calc-table">
              <caption className="sr-only">{table.caption}</caption>
              <thead><tr>{table.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={i}>{r.map((cell, j) => j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {footer && <div className="mt-auto pt-3"><div className="pt-3 border-t border-line text-[12px] text-fg-muted leading-relaxed">{footer}</div></div>}
    </motion.section>
  );
};

/** Legend row — swatch mirrors the mark (rect for bars, line for lines). */
export const Legend: React.FC<{ items: { label: string; color: string; kind?: 'bar' | 'line' }[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
    {items.map(i => (
      <li key={i.label} className="inline-flex items-center gap-2 text-[12px] text-fg-muted">
        {i.kind === 'line'
          ? <span aria-hidden className="inline-block w-4 h-[2px] rounded-full" style={{ background: i.color }} />
          : <span aria-hidden className="inline-block w-2.5 h-2.5 rounded-[3px]" style={{ background: i.color }} />}
        {i.label}
      </li>
    ))}
  </ul>
);

/**
 * Mounts a chart only when it comes near the viewport. The chart's parent keeps
 * its fixed height, so nothing shifts; the chart's own entrance animation then
 * plays when the reader actually reaches it — and the page loads lighter.
 */
export const WhenVisible: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '240px 0px' });
  return <div ref={ref} className="w-full h-full">{inView ? children : null}</div>;
};
