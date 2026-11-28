import React, { useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Info } from 'lucide-react';

/**
 * Small, accessible explanation popover. Opens on hover, keyboard focus or tap;
 * the text is linked to the trigger with aria-describedby.
 */
export const InfoTip: React.FC<{ label: string; children: React.ReactNode; align?: 'left' | 'right' }> = ({ label, children, align = 'left' }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const timer = useRef<number | null>(null);
  const show = () => { if (timer.current) window.clearTimeout(timer.current); setOpen(true); };
  const hide = () => { timer.current = window.setTimeout(() => setOpen(false), 100); };

  return (
    <span className="relative inline-flex align-middle" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-label={`About ${label}`}
        aria-describedby={open ? id : undefined}
        onFocus={show}
        onBlur={hide}
        onClick={show}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full text-fg-subtle hover:text-fg focus-visible:text-fg transition-colors"
      >
        <Info className="w-3.5 h-3.5" aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className={`absolute top-full mt-2 z-[70] w-64 max-w-[78vw] rounded-md border border-line-strong bg-ink-800 p-3 text-left text-[12.5px] leading-relaxed text-fg font-sans normal-case tracking-normal font-normal shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)] ${align === 'right' ? 'right-0' : 'left-0'}`}
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};
