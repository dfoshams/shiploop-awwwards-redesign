import React, { useEffect, useId, useState } from 'react';
import { InfoTip } from './InfoTip';
import { SourceButton } from '../SourceButton';

export interface FieldProps {
  id: string;
  label: string;
  unit?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  info?: React.ReactNode;
  optional?: boolean;
  sourceId?: string;
  /** Reference points shown under the slider, e.g. { at: 7.5, label: 'Flettner rotors' } */
  marks?: { at: number; label: string }[];
  /** id kept on the slider for backwards compatibility (e.g. "slider-fuel-price") */
  sliderId?: string;
  decimals?: number;
  prefix?: string;
  hint?: React.ReactNode;
}

const decimalsOf = (step: number) => (String(step).split('.')[1] || '').length;
const grouped = (v: number, d: number) => v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });

/**
 * Number input + slider, kept in sync. Typing allows precise values; the slider
 * allows quick exploration. Out-of-range or non-numeric entries are flagged
 * inline and never reach the model; leaving the field restores the last valid value.
 */
export const Field: React.FC<FieldProps> = ({
  id, label, unit, value, min, max, step, onChange, info, optional, sourceId, marks, sliderId, decimals, prefix, hint,
}) => {
  const d = decimals ?? decimalsOf(step);
  const [draft, setDraft] = useState(grouped(value, d));
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errId = useId();

  useEffect(() => { if (!focused) setDraft(grouped(value, d)); }, [value, d, focused]);

  const commit = (raw: string) => {
    setDraft(raw);
    const n = Number(raw.replace(/,/g, ''));
    if (raw.trim() === '' || !Number.isFinite(n)) { setError('Enter a number.'); return; }
    if (n < min || n > max) {
      setError(`Enter a value from ${prefix ?? ''}${min.toLocaleString('en-IN')} to ${prefix ?? ''}${max.toLocaleString('en-IN')}${unit ? ` ${unit}` : ''}.`);
      return;
    }
    setError(null);
    onChange(Number(n.toFixed(Math.max(d, 2))));
  };

  const pctPos = ((value - min) / (max - min)) * 100;

  return (
    <div className="calc-field">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
          {label}
          {optional && <span className="calc-optional">Optional</span>}
          {info && <InfoTip label={label}>{info}</InfoTip>}
          {sourceId && <SourceButton evidenceId={sourceId} />}
        </label>
        <div className={`calc-number ${error ? 'is-invalid' : ''}`}>
          {prefix && <span className="calc-affix">{prefix}</span>}
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={draft}
            aria-invalid={!!error}
            aria-describedby={error ? errId : undefined}
            onFocus={e => { setFocused(true); setDraft(value.toFixed(d)); requestAnimationFrame(() => e.target.select()); }}
            onBlur={() => { setFocused(false); setError(null); setDraft(grouped(value, d)); }}
            onChange={e => commit(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                const next = Math.min(max, Math.max(min, value + (e.key === 'ArrowUp' ? step : -step)));
                onChange(Number(next.toFixed(Math.max(d, 2))));
                setDraft(next.toFixed(d));
                setError(null);
              }
            }}
          />
          {unit && <span className="calc-affix">{unit}</span>}
        </div>
      </div>

      <input
        id={sliderId}
        type="range"
        className="calc-range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={`${label}${unit ? `, ${unit}` : ''}`}
        style={{ ['--pct' as string]: `${Math.min(100, Math.max(0, pctPos))}%` }}
        onChange={e => { setError(null); onChange(Number(e.target.value)); }}
      />

      {marks && marks.length > 0 && (
        <div className="relative h-4 mt-0.5" aria-hidden>
          {marks.map((m, i) => {
            const left = ((m.at - min) / (max - min)) * 100;
            const align = i === 0 ? 'translate-x-0' : i === marks.length - 1 ? '-translate-x-full' : '-translate-x-1/2';
            return (
              <span key={m.label} className={`absolute top-0 ${align} whitespace-nowrap text-[11px] text-fg-subtle`} style={{ left: `${left}%` }}>
                {m.label}
              </span>
            );
          })}
        </div>
      )}

      {error ? (
        <p id={errId} role="alert" className="mt-1 text-[12px] text-negative">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-[12px] text-fg-subtle">{hint}</p>
      ) : null}
    </div>
  );
};

/** Labelled native select (keeps full keyboard and screen-reader support). */
export const SelectField: React.FC<{
  id: string; label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; info?: React.ReactNode; hint?: React.ReactNode;
}> = ({ id, label, value, onChange, options, info, hint }) => (
  <div className="calc-field">
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
        {label}
        {info && <InfoTip label={label}>{info}</InfoTip>}
      </label>
      <div className="calc-select">
        <select id={id} value={value} onChange={e => onChange(e.target.value)}>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    </div>
    {hint && <p className="mt-1 text-[12px] text-fg-subtle">{hint}</p>}
  </div>
);

/** Read-only fact shown alongside inputs (e.g. fuel type the model assumes). */
export const FixedField: React.FC<{ label: string; value: React.ReactNode; info?: React.ReactNode }> = ({ label, value, info }) => (
  <div className="calc-field">
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
        {label}
        {info && <InfoTip label={label}>{info}</InfoTip>}
      </span>
      <span className="text-[13px] text-fg-muted text-right">{value}</span>
    </div>
  </div>
);
