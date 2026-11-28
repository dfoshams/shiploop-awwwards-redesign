import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, BookOpen, ExternalLink, Search, X } from 'lucide-react';
import { useEvidence } from '../context/EvidenceContext';
import { EVIDENCE_REGISTRY, EvidenceRecord, EvidenceType, SOURCE_GROUPS, SourceGroup } from '../data/references';

const TYPE_LABEL: Record<EvidenceType, string> = {
  'VERIFIED': 'Verified',
  'POLICY': 'Official / policy',
  'REAL-WORLD REFERENCE': 'Real-world reference',
  'TECHNICAL DATA': 'Technical',
  'RESEARCH': 'Research',
  'INDUSTRY DATA': 'Industry data',
  'PEER-REVIEWED': 'Peer-reviewed',
  'DRAFT POLICY': 'Draft policy',
};
const TYPE_KIND: Record<EvidenceType, string> = {
  'VERIFIED': 'is-confirmed', 'POLICY': 'is-confirmed', 'REAL-WORLD REFERENCE': 'is-confirmed', 'TECHNICAL DATA': 'is-model',
  'RESEARCH': 'is-target', 'INDUSTRY DATA': 'is-illustrative', 'PEER-REVIEWED': 'is-proposed', 'DRAFT POLICY': 'is-draft',
};

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

/**
 * Sources & evidence drawer. Every claim marked with the eye icon opens here
 * on its record; the full library is grouped by theme and searchable.
 */
export const SourceDrawer: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({ isOpen, onClose }) => {
  const ctx = useEvidence();
  const open = isOpen ?? ctx.isDrawerOpen;
  const close = onClose ?? ctx.closeSource;
  const { activeRecord, selectEvidence } = ctx;
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<SourceGroup | 'all'>('all');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return EVIDENCE_REGISTRY.filter(r =>
      (group === 'all' || r.group === group) &&
      (!needle || [r.claim, r.organization, r.title, r.id, r.topic, r.explanation].some(t => t.toLowerCase().includes(needle))),
    );
  }, [q, group]);

  return (
    <AnimatePresence>
      {open && [
        <motion.div key="bg" className="fixed inset-0 z-[80] bg-ink-950/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />,
        <motion.aside
          key="panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          className="fixed right-0 top-0 bottom-0 z-[81] flex w-full sm:w-[520px] flex-col border-l border-line-strong bg-ink-900 shadow-[-24px_0_60px_-20px_rgba(0,0,0,0.8)]"
          initial={reduce ? false : { x: '100%' }} animate={{ x: 0 }} exit={reduce ? undefined : { x: '100%' }}
          transition={{ type: 'spring', stiffness: 380, damping: 40 }}
        >
          <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg border border-line-strong text-accent"><BookOpen className="w-4 h-4" aria-hidden /></span>
              <div>
                <h2 id="drawer-title" className="font-display text-[17px] font-bold text-fg">Sources &amp; evidence</h2>
                <p className="text-[12px] text-fg-muted">{EVIDENCE_REGISTRY.length} references · grouped by theme</p>
              </div>
            </div>
            <button type="button" onClick={close} autoFocus className="nav-util" aria-label="Close sources (Esc)"><X className="w-5 h-5" aria-hidden /></button>
          </header>

          <div className="flex-1 overflow-y-auto overscroll-contain">
            {activeRecord ? (
              <RecordDetail record={activeRecord} onBack={() => selectEvidence('')} />
            ) : (
              <div className="px-5 py-4">
                <label className="relative block">
                  <span className="sr-only">Search sources</span>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" aria-hidden />
                  <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by topic, organisation or claim" className="w-full h-10 rounded-lg border border-line-strong bg-ink-950 pl-9 pr-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none" />
                </label>
                <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by theme">
                  {[{ key: 'all' as const, label: 'All' }, ...SOURCE_GROUPS].map(g => (
                    <button key={g.key} type="button" aria-pressed={group === g.key} onClick={() => setGroup(g.key)}
                      className={`calc-jump !h-7 !text-[12px] ${group === g.key ? '!border-accent !text-fg bg-[rgb(34_211_238/0.08)]' : ''}`}>
                      {g.key === 'all' ? 'All' : g.label.split(' & ')[0].replace('Maritime ', '')}
                    </button>
                  ))}
                </div>

                {SOURCE_GROUPS.filter(g => group === 'all' || g.key === group).map(g => {
                  const items = filtered.filter(r => r.group === g.key);
                  if (!items.length) return null;
                  return (
                    <section key={g.key} className="mt-6">
                      <h3 className="ui-label">{g.label} <span className="text-fg-subtle">· {items.length}</span></h3>
                      <ul className="mt-2 grid gap-1.5">
                        {items.map(r => (
                          <li key={r.id}>
                            <button type="button" onClick={() => selectEvidence(r.id)} className="w-full rounded-lg border border-line px-3 py-2.5 text-left hover:border-line-strong hover:bg-ink-850 transition-colors">
                              <span className="flex items-start justify-between gap-2">
                                <span className="text-[13.5px] font-semibold text-fg leading-snug">{r.topic}</span>
                                <span className={`ui-badge ${TYPE_KIND[r.evidenceType]} shrink-0`}>{TYPE_LABEL[r.evidenceType]}</span>
                              </span>
                              <span className="mt-1 block text-[12px] text-fg-muted">{r.organization} · {r.date}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
                {filtered.length === 0 && <p className="mt-8 text-center text-[13.5px] text-fg-muted">No sources match “{q}”.</p>}
              </div>
            )}
          </div>

          <footer className="border-t border-line px-5 py-3 text-[11.5px] leading-relaxed text-fg-subtle">
            Each link points to the publishing organisation’s page or document as found in November 2026. External pages can move or change; where a figure rests on press reporting rather than the primary document, the record says so.
          </footer>
        </motion.aside>,
      ]}
    </AnimatePresence>
  );
};

const RecordDetail: React.FC<{ record: EvidenceRecord; onBack: () => void }> = ({ record: r, onBack }) => (
  <div className="px-5 py-4">
    <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] text-accent hover:underline"><ArrowLeft className="w-4 h-4" aria-hidden /> All sources</button>
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className={`ui-badge ${TYPE_KIND[r.evidenceType]}`}>{TYPE_LABEL[r.evidenceType]}</span>
      <span className="font-mono text-[11.5px] text-fg-subtle">{r.id}</span>
    </div>
    <h3 className="mt-2 font-display text-[19px] font-bold leading-snug text-fg">{r.topic}</h3>
    <div className="mt-4 ui-label">The claim</div>
    <p className="mt-1.5 text-[14.5px] leading-relaxed text-fg">{r.claim}</p>
    <div className="mt-4 ui-label">What it supports</div>
    <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">{r.explanation}</p>
    <div className="mt-5 rounded-xl border border-line bg-ink-950/50 p-4">
      <div className="ui-label">Source</div>
      <p className="mt-1.5 text-[14px] font-semibold text-fg leading-snug">{r.title}</p>
      <p className="mt-1 text-[12.5px] text-fg-muted">{r.organization} · {r.date}</p>
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-accent hover:underline">
        Open on {host(r.url)} <ExternalLink className="w-3.5 h-3.5" aria-hidden />
      </a>
    </div>
    {r.additionalSources && r.additionalSources.length > 0 && (
      <div className="mt-3 space-y-2">
        <div className="ui-label">Also see</div>
        {r.additionalSources.map(s => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-line px-3 py-2.5 hover:border-line-strong">
            <span className="block text-[13px] font-medium text-fg">{s.title}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-fg-muted">{s.organization}{s.date ? ` · ${s.date}` : ''} <ExternalLink className="w-3 h-3" aria-hidden /></span>
          </a>
        ))}
      </div>
    )}
  </div>
);
