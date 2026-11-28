import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RealisticShip } from './RealisticShip';

/** A labelled point on the ship. Coordinates are in RealisticShip's own units
 *  (x −10…1000, waterline at y = 200; the box runs y −40…290). */
export interface HeroCallout {
  x: number;              // anchor on the ship
  y: number;
  to: number;             // y where the leader line ends and the label sits
  align: 'left' | 'right';
  label: string;
  value: string;
}

const CALLOUT_SPACE = 210;  // extra units above the ship for leader lines and labels

/**
 * The base-case Panamax bulk carrier with fine technical callouts. Lines draw
 * in once the ship has arrived; labels are HTML so they stay crisp and readable
 * at any ship size.
 */
export const HeroShip: React.FC<{ callouts?: HeroCallout[]; delay?: number; className?: string }> = ({ callouts = [], delay = 0, className }) => {
  const reduce = useReducedMotion();
  const top = -40 - (callouts.length ? CALLOUT_SPACE : 0);
  const h = 290 - top;
  const left = (x: number) => `${((x + 10) / 1010) * 100}%`;
  const topPct = (y: number) => `${((y - top) / h) * 100}%`;
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <div className={`relative w-full ${className ?? ''}`} style={{ aspectRatio: `1010 / ${h}` }}>
      <div className={`absolute inset-0 ${reduce ? '' : 'hero-bob'}`}>
        <div className="absolute inset-x-0 bottom-0">
          <RealisticShip className="w-full h-auto" smoke={0} animate={!reduce} />
        </div>
        {callouts.length > 0 && (
          <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={`-10 ${top} 1010 ${h}`} aria-hidden>
            {callouts.map((c, i) => (
              <g key={c.label}>
                <motion.path
                  d={`M${c.x},${c.y} V${c.to}`}
                  fill="none"
                  stroke="rgba(148,163,184,0.55)"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ delay: delay + i * 0.14, duration: 0.7, ease }}
                />
                <motion.circle
                  cx={c.x} cy={c.y} r={5} fill="#22d3ee"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: delay + i * 0.14, duration: 0.3 }}
                />
                <motion.circle
                  cx={c.x} cy={c.y} r={12} fill="none" stroke="rgba(34,211,238,0.4)" strokeWidth={1} vectorEffect="non-scaling-stroke"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: delay + i * 0.14 + 0.1, duration: 0.3 }}
                />
              </g>
            ))}
          </svg>
        )}
      </div>

      {callouts.map((c, i) => (
        <div key={c.label} className={`hero-callout ${c.align === 'right' ? 'is-right' : ''}`} style={{ left: left(c.x), top: topPct(c.to) }}>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.35 + i * 0.14, duration: 0.5, ease }}
          >
            <span className="hero-callout-label">{c.label}</span>
            <span className="hero-callout-value">{c.value}</span>
          </motion.div>
        </div>
      ))}
    </div>
  );
};
