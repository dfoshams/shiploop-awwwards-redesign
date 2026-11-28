import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { FEET_DATA_RECORDS, FeetDataStatus } from '../../data/feetData';
import { BadgeKind, StatusBadge, EASE } from '../ui/kit';

const LABELS: Record<string, { label: string; value: string }> = {
  'FEET-001': { label: 'Fund close', value: 'Up to US$35M' },
  'FEET-002': { label: 'Upfront financing', value: 'Up to 100%' },
  'FEET-003': { label: 'Repayment basis', value: 'Pay-as-you-save' },
  'FEET-004': { label: 'Legal structure', value: 'Equipment lease' },
  'FEET-009': { label: 'Capital providers', value: 'GCMD · DBJ · DBS · ING' },
  'FEET-010': { label: 'First projects', value: '2 wind-assist ships' },
  'FEET-006': { label: 'Measured saving (pilot)', value: '7.2% power' },
  'FEET-005': { label: '2030 target', value: 'US$500M' },
  'FEET-008': { label: '2030 fleet target', value: '~200 ships' },
  'FEET-007': { label: 'Adoption gap', value: '< 0.5% of fleet' },
};
const ORDER = Object.keys(LABELS);

const kindOf = (s: FeetDataStatus): BadgeKind =>
  s === 'TARGET' ? 'target' : s === 'CONTEXTUAL MARKET DATA' ? 'illustrative' : s === 'PROPOSED' ? 'proposed' : s === 'SIMULATION' ? 'illustrative' : 'confirmed';
const badgeText = (s: FeetDataStatus) =>
  s === 'TARGET' ? 'Target' : s === 'CONTEXTUAL MARKET DATA' ? 'Compiled estimate' : s === 'VERIFIED PILOT DATA' ? 'Pilot data' : 'Confirmed';

/** The publicly reported FEET facts — select any tile to see the detail and source. */
export const FeetFacts: React.FC = () => {
  const reduce = useReducedMotion();
  const records = ORDER.map(id => FEET_DATA_RECORDS.find(r => r.id === id)!).filter(Boolean);
  const [sel, setSel] = useState(records[0].id);
  const rec = records.find(r => r.id === sel) ?? records[0];

  return (
    <div>
      <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label="FEET facts">
        {records.map(r => {
          const on = r.id === sel;
          return (
            <button key={r.id} type="button" aria-pressed={on} aria-controls="feet-fact-detail" onClick={() => setSel(r.id)} className={`ui-option !p-3 ${on ? 'is-active' : ''}`}>
              <span className="block ui-label">{LABELS[r.id].label}</span>
              <span className="block ui-figure mt-1.5 text-[16px] sm:text-[17px] leading-tight">{LABELS[r.id].value}</span>
              <span className="mt-2 block"><StatusBadge kind={kindOf(r.status)} label={badgeText(r.status)} /></span>
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={rec.id} id="feet-fact-detail" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}
          className="mt-3 grid gap-3 rounded-xl border border-line bg-ink-900 p-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-[16px] font-bold text-fg">{LABELS[rec.id].label}</span>
              <StatusBadge kind={kindOf(rec.status)} label={badgeText(rec.status)} />
              <span className="font-mono text-[11.5px] text-fg-subtle">{rec.id}</span>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-fg">{rec.description}</p>
            {rec.confidenceInterval && <p className="mt-1.5 text-[13px] text-fg-muted">95% confidence interval: <span className="ui-figure text-[13px]">{rec.confidenceInterval}</span></p>}
            {rec.notes && <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">{rec.notes}</p>}
          </div>
          <div className="md:border-l md:border-line md:pl-4">
            <div className="ui-label">Source</div>
            <p className="mt-1 text-[13px] text-fg">{rec.sourceName}</p>
            <a href={rec.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-accent hover:underline break-all">
              Open source <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden />
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
