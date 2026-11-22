import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, ChevronDown, ChevronUp } from 'lucide-react';
import { CHAPTERS } from '../../data/storyGuide';

/**
 * Floating "where am I / what's next" dock, bottom-right.
 * Always tells the visitor their position and the next chapter's name.
 */
export const ChapterDock: React.FC<{
  activeSection: string;
  onNavigate: (id: string) => void;
  hidden?: boolean;
}> = ({ activeSection, onNavigate, hidden }) => {
  const idx = CHAPTERS.findIndex(c => c.id === activeSection);
  const cur = CHAPTERS[idx];
  const next = CHAPTERS[idx + 1];
  const prev = CHAPTERS[idx - 1];
  const show = !hidden && idx > 0 && !!cur;

  // Expanded for a few seconds after each chapter change (or while hovered),
  // then it shrinks to a compact pill so it never sits on top of content.
  const [expanded, setExpanded] = useState(true);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    setExpanded(true);
    const t = window.setTimeout(() => setExpanded(false), 3500);
    return () => window.clearTimeout(t);
  }, [activeSection]);
  const open = expanded || hovered;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60] flex items-center gap-1 p-1.5 rounded-2xl bg-[#0B1224]/85 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)]"
        >
          <button
            onClick={() => prev && onNavigate(prev.id)}
            disabled={!prev}
            aria-label={prev ? `Previous chapter: ${prev.title}` : 'No previous chapter'}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white/70 hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          <motion.div
            className="min-w-0 overflow-hidden"
            initial={false}
            animate={{ width: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
          <div className="px-2 min-w-0 whitespace-nowrap">
              <motion.div
                key={cur.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="text-[11px] text-white/45 font-sans leading-tight">
                  Chapter {cur.num} of {CHAPTERS[CHAPTERS.length - 1].num} · <span style={{ color: cur.accent }}>{cur.nav}</span>
                </div>
                {next && (
                  <button onClick={() => onNavigate(next.id)} className="text-[13px] text-white font-sans font-medium leading-tight hover:underline max-w-[44vw] sm:max-w-[220px] truncate block text-left">
                    Next: {next.title}
                  </button>
                )}
                {!next && <div className="text-[13px] text-white font-sans font-medium leading-tight">You’ve reached the end</div>}
              </motion.div>
          </div>
          </motion.div>

          {next ? (
            <button
              onClick={() => onNavigate(next.id)}
              aria-label={`Next chapter: ${next.title}`}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#00F2FF] text-black hover:bg-white transition-colors"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => onNavigate('intro')}
              aria-label="Back to the start"
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#00F2FF] text-black hover:bg-white transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
