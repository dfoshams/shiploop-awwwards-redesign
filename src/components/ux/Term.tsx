import React, { useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen } from 'lucide-react';
import { GLOSSARY_BY_KEY } from '../../data/storyGuide';
import { useStory } from '../../context/StoryContext';

/**
 * A glossary chip. Hover / focus / tap shows a plain-English definition;
 * clicking "Full glossary" opens the drawer focused on that term.
 */
export const Term: React.FC<{ k: string; accent?: string }> = ({ k, accent = '#22D3EE' }) => {
  const entry = GLOSSARY_BY_KEY[k];
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const { openGlossary } = useStory();
  const id = useId();
  const closeTimer = useRef<number | null>(null);
  if (!entry) return null;

  const show = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) setAlignRight(r.left > window.innerWidth / 2);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  };

  return (
    <span ref={wrapRef} className="relative inline-block" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        onFocus={show}
        onBlur={hide}
        onClick={show}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
        className="term-chip"
        style={{ ['--chip' as string]: accent }}
      >
        {entry.term.split(' (')[0]}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`absolute ${alignRight ? 'right-0' : 'left-0'} top-full mt-2 z-[60] w-72 max-w-[80vw] rounded-xl border border-white/15 bg-[#0B1224] p-4 text-left shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8)]`}
          >
            <span className="block text-sm font-semibold text-white mb-1">{entry.term}</span>
            <span className="block text-[13px] leading-relaxed text-slate-300 font-sans">{entry.plain}</span>
            {entry.example && (
              <span className="block mt-2 text-[12px] leading-relaxed text-slate-400 font-sans">
                <span style={{ color: accent }} className="font-semibold">Example: </span>
                {entry.example}
              </span>
            )}
            <button
              type="button"
              onClick={() => { setOpen(false); openGlossary(k); }}
              className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium hover:underline"
              style={{ color: accent }}
            >
              <BookOpen className="w-3.5 h-3.5" /> Full glossary
            </button>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};
