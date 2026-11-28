import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { radioKeyDown } from './radioKeys';

/** Segmented control (radio group) with a sliding selection indicator. */
export function Segmented<T extends string>({
  label, value, options, onChange, layoutId, size = 'md', idPrefix,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
  layoutId: string;
  size?: 'sm' | 'md';
  /** Optional: gives each option a stable id `${idPrefix}-${value lower-case}` (for tests and deep links). */
  idPrefix?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex p-0.5 rounded-md border border-line bg-ink-950/60">
      {options.map(o => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            id={idPrefix ? `${idPrefix}-${o.value.toLowerCase()}` : undefined}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            title={o.hint}
            onClick={() => onChange(o.value)}
            onKeyDown={e => radioKeyDown(e, options.map(x => x.value), value, onChange)}
            className={`relative ${size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-3 py-1.5 text-[13px]'} rounded-[5px] font-sans font-medium transition-colors ${active ? 'text-ink-950' : 'text-fg-muted hover:text-fg'}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[5px] bg-fg"
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
