import React from 'react';

export interface TooltipRow { label: string; value: string; color?: string; kind?: 'bar' | 'line' }

/**
 * Tooltip body shared by all charts: the value leads (strong), the series name
 * follows, each keyed by a short stroke in the series colour.
 */
export const TooltipBox: React.FC<{ title: string; rows: TooltipRow[]; note?: string }> = ({ title, rows, note }) => (
  <div className="rounded-md border border-line-strong bg-ink-800/95 px-3 py-2 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.7)] min-w-[180px]">
    <div className="text-[11px] font-medium text-fg-muted mb-1">{title}</div>
    <ul className="space-y-0.5">
      {rows.map(r => (
        <li key={r.label} className="flex items-center gap-2 text-[12px]">
          {r.color && <span aria-hidden className="inline-block w-3 h-[2px] rounded-full shrink-0" style={{ background: r.color }} />}
          <span className="font-mono font-semibold text-fg tabular-nums">{r.value}</span>
          <span className="text-fg-muted">{r.label}</span>
        </li>
      ))}
    </ul>
    {note && <div className="mt-1.5 pt-1.5 border-t border-line text-[11px] text-fg-muted">{note}</div>}
  </div>
);
