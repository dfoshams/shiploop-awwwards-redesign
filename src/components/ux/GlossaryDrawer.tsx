import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Search, X } from 'lucide-react';
import { GLOSSARY, GlossaryTerm } from '../../data/storyGuide';
import { useStory } from '../../context/StoryContext';

const GROUPS: GlossaryTerm['group'][] = ['Money', 'Shipping', 'Technology', 'Proof', 'Policy'];
const GROUP_COLOR: Record<GlossaryTerm['group'], string> = {
  Money: '#10B981',
  Shipping: '#38BDF8',
  Technology: '#A78BFA',
  Proof: '#22D3EE',
  Policy: '#FB923C',
};

export const GlossaryDrawer: React.FC = () => {
  const { glossaryOpen, glossaryFocus, closeGlossary } = useStory();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<GlossaryTerm['group'] | 'All'>('All');
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!glossaryOpen) return;
    setQ('');
    setGroup('All');
    const t = window.setTimeout(() => {
      if (glossaryFocus) {
        const el = document.getElementById(`gloss-${glossaryFocus}`);
        el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el?.classList.add('gloss-flash');
        window.setTimeout(() => el?.classList.remove('gloss-flash'), 1600);
      } else {
        inputRef.current?.focus();
      }
    }, 320);
    return () => window.clearTimeout(t);
  }, [glossaryOpen, glossaryFocus]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return GLOSSARY.filter(g =>
      (group === 'All' || g.group === group) &&
      (!s || g.term.toLowerCase().includes(s) || g.plain.toLowerCase().includes(s)),
    );
  }, [q, group]);

  return (
    <AnimatePresence>
      {glossaryOpen && [

          <motion.div
            key="gloss-bg"
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeGlossary}
          />,
          <motion.aside
            key="gloss-panel"
            id="glossary-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Glossary of terms"
            className="fixed right-0 top-0 bottom-0 z-[91] w-full sm:w-[460px] bg-[#070D1C] border-l border-white/10 flex flex-col shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="p-5 border-b border-white/10">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 text-white">
                  <BookOpen className="w-5 h-5 text-[#22D3EE]" />
                  <h2 className="text-lg font-semibold font-sans">Glossary</h2>
                </div>
                <button onClick={closeGlossary} aria-label="Close glossary" className="p-2 rounded-lg hover:bg-white/10 text-white/70">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[13px] text-slate-400 font-sans mb-4">
                Every technical term on this site, in plain English. Press <kbd className="kbd">G</kbd> anytime.
              </p>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  ref={inputRef}
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Search e.g. DSCR, charter, CII…"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#22D3EE]/60 font-sans"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {(['All', ...GROUPS] as const).map(g => (
                  <button
                    key={g}
                    onClick={() => setGroup(g)}
                    className={`px-3 py-1 rounded-full text-[12px] font-sans border transition-colors ${
                      group === g ? 'bg-white text-black border-white' : 'border-white/15 text-white/70 hover:border-white/40'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div ref={listRef} className="flex-1 overflow-y-auto p-5 space-y-3">
              {filtered.length === 0 && (
                <p className="text-sm text-slate-500 font-sans">No terms match “{q}”.</p>
              )}
              {filtered.map((g, i) => (
                <motion.div
                  key={g.key}
                  id={`gloss-${g.key}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.015, 0.3) }}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[15px] font-semibold text-white font-sans">{g.term}</h3>
                    <span
                      className="shrink-0 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-sans"
                      style={{ color: GROUP_COLOR[g.group], background: `${GROUP_COLOR[g.group]}1A` }}
                    >
                      {g.group}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-slate-300 font-sans">{g.plain}</p>
                  {g.example && (
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-400 font-sans">
                      <span className="text-[#22D3EE] font-medium">Example: </span>{g.example}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.aside>

      ]}
    </AnimatePresence>
  );
};
