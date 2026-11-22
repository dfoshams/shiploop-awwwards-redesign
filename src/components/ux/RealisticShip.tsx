import React, { useId } from 'react';

/**
 * Side-profile illustration of a ~75,000 DWT Panamax bulk carrier fitted with
 * four Flettner rotor sails — the vessel used in SHIPLOOP's base case.
 * Stern on the left, bow on the right. Waterline at y = 200 in a 1000 × 250 box.
 */

const WL = 200;                                   // waterline
const deckY = (x: number) => 121 - (x - 60) * 0.018; // gentle sheer, rising to the bow
const HATCHES = [210, 304, 398, 492, 586, 680, 774]; // 7 cargo holds
const HATCH_W = 64;
const ROTORS = [289, 477, 665, 759];              // between hatch covers

export const RealisticShip: React.FC<{
  className?: string;
  rotorsSpinning?: boolean;
  smoke?: number;            // 0 – 1 exhaust intensity
  accent?: string;           // funnel band colour
  animate?: boolean;
  showReflection?: boolean;
  svgProps?: React.SVGProps<SVGSVGElement>;
  rotors?: boolean;          // false = conventional ship without rotor sails
}> = ({ className, rotors = true, rotorsSpinning = true, smoke = 0.5, accent = '#00F2FF', animate = true, showReflection = true, svgProps }) => {
  const uid = useId().replace(/:/g, '');
  const id = (s: string) => `${s}-${uid}`;

  const hullPath = `M60,${deckY(60)} L948,${deckY(948) - 6} C944,140 934,176 922,${WL} L84,${WL} C72,176 64,150 60,${deckY(60)} Z`;

  const hull = (
    <g>
      {/* topsides */}
      <path d={hullPath} fill={`url(#${id('topsides')})`} />
      {/* boot-top / anti-fouling band just above the waterline (ship in ballast) */}
      <g clipPath={`url(#${id('hullClip')})`}>
        <rect x="40" y={WL - 16} width="940" height="16" fill="#8B1E1E" />
        <rect x="40" y={WL - 17} width="940" height="1.5" fill="#E5E7EB" opacity="0.65" />
        {/* subtle plating seams */}
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={i} x1={100 + i * 38} y1={deckY(100 + i * 38) + 4} x2={100 + i * 38} y2={WL - 17} stroke="#000" strokeOpacity="0.18" strokeWidth="1" />
        ))}
        {/* specular highlight along the hull */}
        <rect x="40" y={deckY(500) + 6} width="940" height="10" fill={`url(#${id('hl')})`} opacity="0.5" />
      </g>
      {/* deck edge highlight */}
      <path d={`M60,${deckY(60)} L948,${deckY(948) - 6}`} stroke="#CBD5E1" strokeOpacity="0.55" strokeWidth="1.5" fill="none" />
      {/* forecastle */}
      <path d={`M858,${deckY(858)} L948,${deckY(948) - 6} L948,${deckY(948) - 16} L866,${deckY(866) - 10} Z`} fill="#111827" stroke="#CBD5E1" strokeOpacity="0.4" />
      {/* anchor & hawse pipe */}
      <circle cx="905" cy="132" r="4" fill="#0B1220" stroke="#64748B" />
      <path d="M905,136 l0,14 m-5,-4 l5,5 l5,-5" stroke="#64748B" strokeWidth="1.2" fill="none" />
      {/* name */}
      <text x="800" y="160" fontSize="13" letterSpacing="3" fill="#E2E8F0" fillOpacity="0.85" fontFamily="'JetBrains Mono', monospace" fontWeight="700">SHIPLOOP</text>
      {/* draught marks at bow */}
      {[0, 1, 2, 3].map(i => (
        <rect key={i} x="912" y={160 + i * 9} width="5" height="2" fill="#E5E7EB" opacity="0.6" />
      ))}
    </g>
  );

  const deck = (
    <g>
      {/* hatch covers */}
      {HATCHES.map(x => {
        const y = deckY(x + HATCH_W / 2);
        return (
          <g key={x}>
            <rect x={x} y={y - 15} width={HATCH_W} height="15" rx="2" fill={`url(#${id('hatch')})`} stroke="#0B1220" strokeWidth="1" />
            {[1, 2, 3, 4, 5].map(k => (
              <line key={k} x1={x + (HATCH_W / 6) * k} y1={y - 14} x2={x + (HATCH_W / 6) * k} y2={y - 1} stroke="#000" strokeOpacity="0.25" />
            ))}
            <rect x={x - 3} y={y - 3} width={HATCH_W + 6} height="3" fill="#374151" />
          </g>
        );
      })}

      {/* Flettner rotor sails */}
      {rotors && ROTORS.map((x, i) => {
        const base = deckY(x);
        const top = base - 136;
        return (
          <g key={x}>
            {/* foundation */}
            <path d={`M${x - 17},${base} L${x + 17},${base} L${x + 13},${base - 10} L${x - 13},${base - 10} Z`} fill="#374151" stroke="#1F2937" />
            {/* cylinder */}
            <rect x={x - 13} y={top} width="26" height="126" fill={`url(#${id('rotor')})`} />
            {/* spinning surface bands */}
            <g clipPath={`url(#${id('rotorClip')}-${i})`}>
              <rect x={x - 40} y={top} width="80" height="126" fill={`url(#${id('spin')})`} opacity={rotorsSpinning ? 0.55 : 0.2} />
            </g>
            <clipPath id={`${id('rotorClip')}-${i}`}>
              <rect x={x - 13} y={top} width="26" height="126" />
            </clipPath>
            {/* end plate */}
            <ellipse cx={x} cy={top} rx="22" ry="4.5" fill="#E2E8F0" stroke="#94A3B8" />
            <ellipse cx={x} cy={top - 1} rx="22" ry="3" fill="#F8FAFC" opacity="0.6" />
            {/* aviation warning light */}
            <circle cx={x} cy={top - 4} r="1.6" fill="#F87171" className={animate ? 'ship-blink' : ''} style={{ animationDelay: `${i * 0.35}s` }} />
          </g>
        );
      })}

      {/* aft accommodation block */}
      <g>
        <rect x="74" y="58" width="98" height={deckY(120) - 58} fill={`url(#${id('house')})`} stroke="#94A3B8" strokeOpacity="0.5" />
        <rect x="82" y="38" width="86" height="20" fill={`url(#${id('house')})`} stroke="#94A3B8" strokeOpacity="0.5" />
        {/* bridge with wings */}
        <rect x="66" y="24" width="116" height="15" fill="#F1F5F9" stroke="#94A3B8" strokeOpacity="0.6" />
        <rect x="70" y="27" width="108" height="6" fill="#0F172A" />
        <rect x="70" y="27" width="108" height="2" fill="#38BDF8" opacity="0.35" />
        {/* window rows */}
        {[66, 80, 94, 108].map(y => (
          <g key={y}>
            {Array.from({ length: 8 }).map((_, k) => (
              <rect key={k} x={82 + k * 11} y={y} width="6" height="5" fill="#0F172A" />
            ))}
          </g>
        ))}
        {Array.from({ length: 7 }).map((_, k) => (
          <rect key={k} x={88 + k * 11} y="45" width="6" height="5" fill="#0F172A" />
        ))}
        {/* lifeboat (free-fall, aft) */}
        <path d="M56,92 L76,84 L76,100 L60,104 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="0.8" />
        {/* mast + radar */}
        <line x1="140" y1="24" x2="140" y2="2" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="128" y="9" width="24" height="2.5" fill="#CBD5E1" className={animate ? 'ship-radar' : ''} style={{ transformOrigin: '140px 10px' }} />
        <circle cx="140" cy="1.5" r="1.8" fill="#FFFFFF" className={animate ? 'ship-glow' : ''} />
        {/* funnel */}
        <path d="M92,24 L96,4 L124,4 L122,24 Z" fill="#1F2937" stroke="#0B1220" />
        <rect x="95" y="10" width="28" height="5" fill={accent} opacity="0.95" />
        <rect x="96" y="2" width="28" height="3" fill="#0B1220" />
      </g>

      {/* exhaust */}
      {smoke > 0.02 && (
        <g opacity={0.25 + smoke * 0.55}>
          {[0, 1, 2, 3].map(k => (
            <circle
              key={k}
              cx={108 - k * 10}
              cy={-4 - k * 9}
              r={(4 + k * 3) * (0.6 + smoke * 0.6)}
              fill="#94A3B8"
              className={animate ? 'ship-smoke' : ''}
              style={{ animationDelay: `${k * 0.5}s` }}
            />
          ))}
        </g>
      )}
    </g>
  );

  return (
    <svg viewBox="-10 -40 1010 330" {...svgProps} className={className} role="img" aria-label={rotors ? 'Panamax bulk carrier fitted with four Flettner rotor sails' : 'Conventional Panamax bulk carrier'} overflow="visible">
      <defs>
        <linearGradient id={id('topsides')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#273449" />
          <stop offset="55%" stopColor="#111827" />
          <stop offset="100%" stopColor="#0A0F1A" />
        </linearGradient>
        <linearGradient id={id('hl')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('hatch')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6B7280" />
          <stop offset="100%" stopColor="#374151" />
        </linearGradient>
        <linearGradient id={id('house')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="45%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        {/* cylinder shading: dark edges, bright highlight left of centre */}
        <linearGradient id={id('rotor')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="30%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <pattern id={id('spin')} width="18" height="126" patternUnits="userSpaceOnUse">
          <rect width="5" height="126" fill="#FFFFFF" opacity="0.5" />
          {animate && rotorsSpinning && (
            <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="18 0" dur="0.45s" repeatCount="indefinite" />
          )}
        </pattern>
        <clipPath id={id('hullClip')}>
          <path d={hullPath} />
        </clipPath>
        <linearGradient id={id('reflFade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={id('reflMask')}>
          <rect x="-20" y={WL} width="1040" height="90" fill={`url(#${id('reflFade')})`} />
        </mask>
        <filter id={id('blur')}><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>

      {/* reflection on the water */}
      {showReflection && (
        <g mask={`url(#${id('reflMask')})`} opacity="0.35" filter={`url(#${id('blur')})`}>
          <g transform={`translate(0 ${WL * 2}) scale(1 -1)`}>
            {hull}
            {deck}
          </g>
        </g>
      )}

      {deck}
      {hull}

      {/* bow wave & hull wash */}
      <g className={animate ? 'ship-foam' : ''}>
        <path d={`M868,${WL} Q900,${WL - 9} 926,${WL - 3} Q944,${WL + 2} 984,${WL + 1}`} stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
        <path d={`M840,${WL + 3} Q890,${WL - 2} 940,${WL + 4}`} stroke="#E0F2FE" strokeWidth="1.6" fill="none" opacity="0.6" />
      </g>
      <path
        d={`M84,${WL + 1} L900,${WL + 1}`}
        stroke="#E0F2FE" strokeWidth="1.4" strokeDasharray="18 26" opacity="0.5"
        className={animate ? 'ship-wash' : ''}
      />
      <path d={`M20,${WL + 3} Q50,${WL - 1} 84,${WL + 2}`} stroke="#E0F2FE" strokeWidth="2" fill="none" opacity="0.5" className={animate ? 'ship-foam' : ''} />
    </svg>
  );
};
