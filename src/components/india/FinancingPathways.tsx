import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FINANCING_PATHWAYS } from '../../data/indiaFinance';
import { SourceButton } from '../SourceButton';
import { StatusBadge, EASE } from '../ui/kit';

/**
 * Explore the potential financing routes in India. Each instrument shows its
 * official name, institution, status, beneficiaries, eligibility, support type,
 * whether retrofits are explicitly eligible, relevance and source.
 */
export const FinancingPathways: React.FC<{ active: string; onSelect: (key: string) => void }> = ({ active, onSelect }) => {
  const reduce = useReducedMotion();
  const idx = Math.max(0, FINANCING_PATHWAYS.findIndex(p => p.key === active));
  const pw = FINANCING_PATHWAYS[idx];
  return (
    <div id="india-pathways" className="ui-card scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h3 className="ui-subtitle">Potential financing pathways in India</h3>
          <p className="mt-1 text-[13.5px] text-fg-muted">A confirmed option means a source states it exists and applies. Everything marked “potentially relevant” exists, but its eligibility for a maritime retrofit has not been confirmed.</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11.5px]">
          <StatusBadge kind="confirmed" label="Confirmed" /><StatusBadge kind="potential" label="Potentially relevant" /><StatusBadge kind="proposed" label="Proposed by SHIPLOOP" /><StatusBadge kind="draft" label="Draft" /><StatusBadge kind="na" label="Not directly applicable" />
        </div>
      </div>

      <div role="tablist" aria-label="Financing pathways" className="mt-5 grid gap-1.5 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {FINANCING_PATHWAYS.map((p, i) => (
          <button key={p.key} id={`pw-tab-${i}`} role="tab" type="button" aria-selected={i === idx} aria-controls="pw-panel" tabIndex={i === idx ? 0 : -1}
            onClick={() => onSelect(p.key)}
            onKeyDown={e => {
              const n = e.key === 'ArrowRight' ? (i + 1) % FINANCING_PATHWAYS.length : e.key === 'ArrowLeft' ? (i - 1 + FINANCING_PATHWAYS.length) % FINANCING_PATHWAYS.length : -1;
              if (n >= 0) { e.preventDefault(); onSelect(FINANCING_PATHWAYS[n].key); document.getElementById(`pw-tab-${n}`)?.focus(); }
            }}
            className={`ui-option !py-2.5 !px-3 text-[13px] font-semibold ${i === idx ? 'is-active text-fg' : 'text-fg-muted'}`}>
            <span className="font-mono text-[11px] text-fg-subtle mr-1.5">{String(i + 1).padStart(2, '0')}</span>{p.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={pw.key} id="pw-panel" role="tabpanel" aria-labelledby={`pw-tab-${idx}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="mt-5">
          <p className="max-w-3xl text-[14.5px] leading-relaxed text-fg">{pw.summary}</p>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {pw.instruments.map(ins => (
              <article key={ins.name} className="rounded-xl border border-line bg-ink-950/50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="font-display text-[15.5px] font-bold text-fg leading-snug max-w-[26rem]">{ins.name}</h4>
                  <div className="flex items-center gap-1.5">{ins.sourceId && <SourceButton evidenceId={ins.sourceId} />}</div>
                </div>
                <div className="mt-2"><StatusBadge kind={ins.kind} label={ins.kindLabel} /></div>
                <dl className="mt-3 grid gap-x-4 gap-y-2 text-[13px] sm:grid-cols-[9.5rem_minmax(0,1fr)]">
                  <dt className="text-fg-subtle">Institution</dt><dd className="text-fg">{ins.institution}</dd>
                  <dt className="text-fg-subtle">Status</dt><dd className="text-fg">{ins.status}</dd>
                  <dt className="text-fg-subtle">Intended beneficiaries</dt><dd className="text-fg">{ins.beneficiaries}</dd>
                  <dt className="text-fg-subtle">Eligibility</dt><dd className="text-fg">{ins.eligibility}</dd>
                  <dt className="text-fg-subtle">Type of support</dt><dd className="text-fg">{ins.support}</dd>
                  <dt className="text-fg-subtle">Retrofits explicitly eligible?</dt><dd className={ins.retrofit.startsWith('No') ? 'text-negative' : 'text-warning'}>{ins.retrofit}</dd>
                  <dt className="text-fg-subtle">Relevance to SHIPLOOP</dt><dd className="text-fg-muted">{ins.relevance}</dd>
                </dl>
              </article>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <p className="mt-5 border-t border-line pt-3 text-[12.5px] text-fg-muted">
        No directly applicable, confirmed public scheme for retrofitting existing merchant ships was identified in this research (Nov 2026). The realistic route today is a bank or maritime-NBFC loan supported by verified savings data, with public programmes to be tested for eligibility.
      </p>
    </div>
  );
};
