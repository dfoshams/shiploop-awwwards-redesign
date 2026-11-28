import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

/* ───────────────────────────────────────────────────────────────────────────
   Shared building blocks for every story section, so the whole site reads as
   one product: one section shell, one card, one badge vocabulary, one metric
   style, one interactive stage rail.
   ─────────────────────────────────────────────────────────────────────────── */

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Section frame: eyebrow, title, lede and an optional aside (e.g. a toggle). */
export const SectionShell: React.FC<{
  id: string;
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ id, eyebrow, title, lede, aside, children, className }) => {
  const headingId = useId();
  return (
    <section id={id} aria-labelledby={headingId} className={`story-section ${className ?? ''}`}>
      <div className="story-inner">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="ui-eyebrow">{eyebrow}</div>
            <h2 id={headingId} className="ui-title mt-2">{title}</h2>
            {lede && <p className="ui-lede mt-3">{lede}</p>}
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </header>
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </section>
  );
};

/** A sub-heading inside a section. */
export const SubHeading: React.FC<{ eyebrow?: React.ReactNode; title: React.ReactNode; lede?: React.ReactNode; aside?: React.ReactNode; className?: string }> = ({ eyebrow, title, lede, aside, className }) => (
  <div className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${className ?? ''}`}>
    <div className="max-w-3xl">
      {eyebrow && <div className="ui-label">{eyebrow}</div>}
      <h3 className="ui-subtitle mt-1">{title}</h3>
      {lede && <p className="mt-1.5 text-[14px] leading-relaxed text-fg-muted">{lede}</p>}
    </div>
    {aside}
  </div>
);

export type BadgeKind = 'confirmed' | 'potential' | 'proposed' | 'illustrative' | 'target' | 'draft' | 'na' | 'model';

const BADGE_TEXT: Record<BadgeKind, string> = {
  confirmed: 'Confirmed',
  potential: 'Potentially relevant',
  proposed: 'Proposed by SHIPLOOP',
  illustrative: 'Illustrative',
  target: 'Target',
  draft: 'Draft',
  na: 'Not directly applicable',
  model: 'From the model',
};

/** Evidence badge — words always accompany colour. */
export const StatusBadge: React.FC<{ kind: BadgeKind; label?: string; className?: string }> = ({ kind, label, className }) => (
  <span className={`ui-badge is-${kind} ${className ?? ''}`}>{label ?? BADGE_TEXT[kind]}</span>
);

/** Label / big figure / optional unit and note. */
export const Metric: React.FC<{
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  note?: React.ReactNode;
  tone?: 'default' | 'positive' | 'warning' | 'negative' | 'accent';
  size?: 'md' | 'lg';
  className?: string;
}> = ({ label, value, unit, note, tone = 'default', size = 'md', className }) => (
  <div className={`ui-metric ${className ?? ''}`}>
    <div className="ui-label">{label}</div>
    <div className={`ui-figure tone-${tone} ${size === 'lg' ? 'text-[26px] sm:text-[30px]' : 'text-[20px] sm:text-[22px]'} mt-1`}>
      {value}{unit && <span className="ui-unit"> {unit}</span>}
    </div>
    {note && <div className="mt-1 text-[12.5px] leading-snug text-fg-muted">{note}</div>}
  </div>
);

/** Labelled range slider in the calculator's style (keeps legacy ids). */
export const RangeField: React.FC<{
  id: string;
  label: React.ReactNode;
  ariaLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: React.ReactNode;
  ticks?: React.ReactNode[];
  icon?: React.ReactNode;
  tone?: 'default' | 'warning' | 'negative' | 'positive';
}> = ({ id, label, ariaLabel, value, min, max, step, onChange, display, ticks, icon, tone = 'default' }) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="calc-field">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="flex items-center gap-1.5 text-[13.5px] font-medium text-fg">{icon}{label}</label>
        <span className={`ui-figure text-[13.5px] tone-${tone}`}>{display}</span>
      </div>
      <input
        id={id}
        type="range"
        className="calc-range mt-2"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        style={{ ['--pct' as string]: `${Math.min(100, Math.max(0, pct))}%` }}
        onChange={e => onChange(Number(e.target.value))}
      />
      {ticks && (
        <div className="mt-1 flex justify-between gap-2 text-[11.5px] text-fg-subtle">
          {ticks.map((t, i) => <span key={i} className={i === ticks.length - 1 ? 'text-right' : i > 0 ? 'text-center' : ''}>{t}</span>)}
        </div>
      )}
    </div>
  );
};

/** Pauses an auto-advancing sequence when off-screen, hovered, or under reduced motion. */
export function useAutoAdvance(count: number, active: number, setActive: (i: number) => void, intervalMs = 4200) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-20% 0px -20% 0px' });
  const reduce = useReducedMotion();
  const [held, setHeld] = useState(false);       // the visitor took control
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (!inView || reduce || held || hover) return;
    const t = window.setTimeout(() => setActive((active + 1) % count), intervalMs);
    return () => window.clearTimeout(t);
  }, [inView, reduce, held, hover, active, count, intervalMs, setActive]);
  return {
    ref,
    playing: inView && !reduce && !held && !hover,
    held,
    hold: () => setHeld(true),
    resume: () => setHeld(false),
    hoverProps: { onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false) },
  };
}

/**
 * Interactive stage rail: numbered nodes joined by connectors. The connector
 * up to the active stage fills in and a small marker travels along it, so the
 * direction of the process is always visible. Keyboard: tablist semantics.
 */
export const StageRail: React.FC<{
  stages: { key: string; label: string; sub?: string }[];
  active: number;
  onSelect: (i: number) => void;
  idPrefix: string;
  ariaLabel: string;
  playing?: boolean;
}> = ({ stages, active, onSelect, idPrefix, ariaLabel, playing }) => {
  const reduce = useReducedMotion();
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % stages.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + stages.length) % stages.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = stages.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onSelect(n);
    document.getElementById(`${idPrefix}-tab-${n}`)?.focus();
  };
  const fill = stages.length > 1 ? (active / (stages.length - 1)) * 100 : 0;
  return (
    <div>
    <div role="tablist" aria-label={ariaLabel} aria-orientation="horizontal" className="ui-rail" style={{ ['--rail-n' as string]: stages.length }}>
      <div className="ui-rail-track" aria-hidden>
        <motion.div className="ui-rail-fill" initial={false} animate={{ width: `${fill}%` }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE }} />
        {!reduce && playing !== false && <div className="ui-rail-pulse" style={{ left: `${fill}%` }} />}
      </div>
      {stages.map((s, i) => {
        const state = i === active ? 'is-active' : i < active ? 'is-done' : '';
        return (
          <button
            key={s.key}
            id={`${idPrefix}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => onSelect(i)}
            onKeyDown={e => onKey(e, i)}
            className={`ui-rail-node ${state}`}
          >
            <span className="ui-rail-dot" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
            <span className="ui-rail-label">{s.label}</span>
            {s.sub && <span className="ui-rail-sub">{s.sub}</span>}
          </button>
        );
      })}
    </div>
    <p className="ui-rail-caption" aria-hidden>
      <span className="font-mono text-fg-subtle">{String(active + 1).padStart(2, '0')}/{String(stages.length).padStart(2, '0')}</span> {stages[active]?.label}
    </p>
    </div>
  );
};

/** Small list with a check/arrow glyph — consistent bullet style. */
export const Bullets: React.FC<{ items: React.ReactNode[]; tone?: 'default' | 'muted'; className?: string }> = ({ items, tone = 'default', className }) => (
  <ul className={`ui-bullets ${tone === 'muted' ? 'is-muted' : ''} ${className ?? ''}`}>
    {items.map((it, i) => <li key={i}>{it}</li>)}
  </ul>
);

/** Fade-and-rise entrance used by cards across sections. */
export const Rise: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
};

/** A plain-language caveat line (amber rule), used for limitations. */
export const Caveat: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <p className={`ui-caveat ${className ?? ''}`}>{children}</p>
);
