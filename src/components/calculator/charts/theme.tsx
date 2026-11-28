import React from 'react';

/**
 * Chart colours — validated with the data-viz palette checker against the
 * SHIPLOOP card surface (#0a1527, dark mode):
 *   categorical (adjacent pairs): worst CVD ΔE 11.1, normal-vision ΔE 21.1, all ≥ 3:1
 *   ordinal scenario ramp: monotone lightness, adjacent ΔL ≥ 0.06, light end 2.61:1
 * Status colours are reserved for good / warning / serious / critical states and
 * always ship with an icon and a text label.
 */
export const CHART = {
  surface: '#0a1527',
  text: '#e8eef6',
  textMuted: '#9aa8ba',
  grid: '#1b2a42',
  axis: '#33445e',
  deemphasis: '#64748b',

  // categorical, fixed order (never cycled)
  slot1: '#338ced', // blue
  slot2: '#e76624', // orange
  slot3: '#00a888', // aqua
  slot4: '#d28e05', // yellow

  // ordinal ramp: conservative → expected → optimistic
  ramp: ['#1757ac', '#257de0', '#6aabf1'],

  // diverging pair (sensitivity): unfavourable ↔ favourable
  divDown: '#eb6263',
  divUp: '#338ced',

  status: { good: '#0aac23', warning: '#fbb315', serious: '#f18a59', critical: '#dc3c3d' },
} as const;

/** Value label just past the end of a horizontal bar (no wrapping, text token colour). */
export const endLabel = (format: (v: number) => string) => (props: any) => {
  const { x = 0, y = 0, width = 0, height = 0, value } = props;
  const neg = Number(value) < 0;
  return React.createElement('text', {
    x: neg ? x + width - 6 : x + width + 6, y: y + height / 2, dy: 4,
    textAnchor: neg ? 'end' : 'start', fill: CHART.text, fontSize: 12, fontFamily: 'var(--font-mono)',
  }, format(Number(value)));
};

/** Round, evenly spaced ticks for a symmetric axis around zero. */
export const symmetricTicks = (maxAbs: number) => {
  const raw = Math.max(maxAbs, 0.5) / 2;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) ?? raw;
  const limit = Math.ceil(maxAbs / step) * step;
  const ticks: number[] = [];
  for (let v = -limit; v <= limit + 1e-9; v += step) ticks.push(Number(v.toFixed(6)));
  return { ticks, domain: [-limit, limit] as [number, number] };
};

export const tickStyle = { fill: CHART.textMuted, fontSize: 11, fontFamily: 'var(--font-mono)' };
export const axisLine = { stroke: CHART.axis };
export const ANIM = { duration: 550, easing: 'ease-out' as const };
