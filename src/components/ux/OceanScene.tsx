import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RealisticShip } from './RealisticShip';

/**
 * Realistic night-ocean scene: star field, moon, horizon glow, perspective
 * waves with moonlight glitter, and the base-case Panamax bulk carrier with
 * spinning rotor sails sailing through foreground swell.
 */
export const OceanScene: React.FC<{ horizon?: number; className?: string }> = ({ horizon = 0.7, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext('2d')!;
    // Decorative canvas: a modest pixel density keeps every frame cheap on phones
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let W = 0, H = 0, raf = 0, last = 0, t = 0, visible = true;
    let stars: { x: number; y: number; r: number; p: number }[] = [];
    // Sky, moon, horizon glow and sea body never move: render them once per resize
    const bg = document.createElement('canvas');
    const bgx = bg.getContext('2d')!;
    const ROWS = 46, LEVELS = 4;

    const geometry = () => {
      const hy = H * horizon;
      return { hy, moonX: W * 0.8, moonY: H * 0.16, moonR: Math.max(16, Math.min(W, H) * 0.028) };
    };

    const paintStatic = () => {
      const { hy, moonX, moonY, moonR } = geometry();
      bg.width = W * dpr; bg.height = H * dpr;
      bgx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = bgx.createLinearGradient(0, 0, 0, hy);
      sky.addColorStop(0, '#010309'); sky.addColorStop(0.55, '#04101F'); sky.addColorStop(1, '#0B2440');
      bgx.fillStyle = sky; bgx.fillRect(0, 0, W, hy + 1);
      const halo = bgx.createRadialGradient(moonX, moonY, moonR * 0.8, moonX, moonY, moonR * 9);
      halo.addColorStop(0, 'rgba(210,230,255,0.22)'); halo.addColorStop(1, 'rgba(210,230,255,0)');
      bgx.fillStyle = halo; bgx.fillRect(0, 0, W, hy);
      const disc = bgx.createRadialGradient(moonX - moonR * 0.3, moonY - moonR * 0.3, moonR * 0.1, moonX, moonY, moonR);
      disc.addColorStop(0, '#FFFDF5'); disc.addColorStop(1, '#D9E3F0');
      bgx.fillStyle = disc; bgx.beginPath(); bgx.arc(moonX, moonY, moonR, 0, Math.PI * 2); bgx.fill();
      bgx.fillStyle = 'rgba(150,165,190,0.25)';
      [[-0.3, 0.1, 0.22], [0.25, -0.25, 0.15], [0.1, 0.35, 0.12]].forEach(([dx, dy, rr]) => {
        bgx.beginPath(); bgx.arc(moonX + dx * moonR, moonY + dy * moonR, rr * moonR, 0, Math.PI * 2); bgx.fill();
      });
      const glow = bgx.createLinearGradient(0, hy - 60, 0, hy + 20);
      glow.addColorStop(0, 'rgba(0,242,255,0)'); glow.addColorStop(0.75, 'rgba(56,189,248,0.12)'); glow.addColorStop(1, 'rgba(0,242,255,0)');
      bgx.fillStyle = glow; bgx.fillRect(0, hy - 60, W, 80);
      const sea = bgx.createLinearGradient(0, hy, 0, H);
      sea.addColorStop(0, '#0A2238'); sea.addColorStop(0.35, '#061628'); sea.addColorStop(1, '#020812');
      bgx.fillStyle = sea; bgx.fillRect(0, hy, W, H - hy);
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((W * H) / 9000);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H * horizon * 0.92,
        r: Math.random() < 0.9 ? Math.random() * 0.9 + 0.2 : Math.random() * 1.4 + 0.8,
        p: Math.random() * Math.PI * 2,
      }));
      paintStatic();
      draw();
    };

    const draw = () => {
      const { hy, moonX } = geometry();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(bg, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // twinkling stars, batched into a few brightness levels
      const starPaths = Array.from({ length: LEVELS }, () => new Path2D());
      for (const s of stars) {
        const a = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.0012 + s.p))) * (s.y / hy < 0.8 ? 1 : 0.4);
        const path = starPaths[Math.min(LEVELS - 1, Math.floor(a * LEVELS))];
        path.moveTo(s.x + s.r, s.y); path.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      }
      starPaths.forEach((path, l) => { ctx.fillStyle = `rgba(226,240,255,${((l + 0.5) / LEVELS).toFixed(3)})`; ctx.fill(path); });

      // perspective swell lines + moonlight glitter (glitter batched by depth band and brightness)
      const glitter = new Map<number, Path2D>();
      for (let i = 0; i < ROWS; i++) {
        const d = i / (ROWS - 1);                    // 0 at horizon → 1 at foreground
        const y0 = hy + Math.pow(d, 1.9) * (H - hy);
        const amp = 0.4 + d * d * 9;
        const len = 40 + d * 260;
        const speed = 0.02 + d * 0.06;
        ctx.beginPath();
        for (let x = -10; x <= W + 10; x += 8) {
          const ph = (x + t * speed) / len;
          const y = y0 + Math.sin(ph * Math.PI * 2 + i * 1.7) * amp + Math.sin(ph * 5.3 + i) * amp * 0.25;
          x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(125,200,255,${0.035 + d * 0.11})`;
        ctx.lineWidth = 0.6 + d * 1.4;
        ctx.stroke();

        const spread = 18 + d * W * 0.22;
        const n = Math.round(3 + d * 14);
        const band = Math.floor(i / 6);
        for (let k = 0; k < n; k++) {
          const seed = Math.sin(i * 91.7 + k * 13.3) * 43758.5453;
          const fx = (seed - Math.floor(seed)) * 2 - 1;
          const gx = moonX + fx * spread + Math.sin(t * 0.001 + k + i) * 4;
          const flick = 0.5 + 0.5 * Math.sin(t * 0.006 + k * 2.1 + i * 0.7);
          const a = (1 - Math.abs(fx)) * flick * (0.25 + d * 0.55);
          if (a < 0.04) continue;
          const key = band * LEVELS + Math.min(LEVELS - 1, Math.floor(a * LEVELS));
          let path = glitter.get(key);
          if (!path) { path = new Path2D(); glitter.set(key, path); }
          path.moveTo(gx - (2 + d * 10), y0); path.lineTo(gx + (2 + d * 10), y0);
        }
      }
      glitter.forEach((path, key) => {
        const band = Math.floor(key / LEVELS), level = key % LEVELS;
        const d = Math.min(1, (band * 6 + 3) / (ROWS - 1));
        ctx.strokeStyle = `rgba(255,246,220,${((level + 0.5) / LEVELS).toFixed(3)})`;
        ctx.lineWidth = 1 + d * 1.6;
        ctx.stroke(path);
      });
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (now - last < 33) return;                   // ~30 fps is plenty for swell
      t += now - last > 200 ? 33 : now - last;
      last = now;
      draw();
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(wrap);
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [horizon, reduce]);

  return (
    <div ref={wrapRef} className={`absolute inset-0 overflow-hidden ${className ?? ''}`} aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0" />
      {/* soft vignette (static CSS layer instead of a per-frame canvas fill) */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_80%_at_50%_55%,transparent_45%,rgba(1,4,9,0.65)_100%)]" />

      {/* the vessel */}
      <motion.div
        className="absolute hidden sm:block right-[3%] w-[34vw] max-w-[540px] bottom-[calc(13%-3vw)] [@media(max-height:780px)]:w-[26vw] [@media(max-height:780px)]:bottom-[calc(12.5%-2.3vw)]"
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      >
        <div className={reduce ? '' : 'ship-bob'}>
          <RealisticShip className="w-full h-auto drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]" smoke={0.25} animate={!reduce} />
        </div>
      </motion.div>

      {/* foreground swell washing past the hull */}
      <svg className={`absolute left-0 bottom-0 w-[200%] h-[22%] will-change-transform ${reduce ? '' : 'sea-front-2'}`} viewBox="0 0 2000 200" preserveAspectRatio="none">
        <path d="M0,70 Q125,40 250,70 T500,70 T750,70 T1000,70 T1250,70 T1500,70 T1750,70 T2000,70 V200 H0 Z" fill="#041222" opacity="0.75" />
      </svg>
      <svg className={`absolute left-0 bottom-0 w-[200%] h-[22%] will-change-transform ${reduce ? '' : 'sea-front'}`} viewBox="0 0 2000 200" preserveAspectRatio="none">
        <path d="M0,110 Q100,85 200,110 T400,110 T600,110 T800,110 T1000,110 T1200,110 T1400,110 T1600,110 T1800,110 T2000,110 V200 H0 Z" fill="#020A16" />
        <path d="M0,110 Q100,85 200,110 T400,110 T600,110 T800,110 T1000,110 T1200,110 T1400,110 T1600,110 T1800,110 T2000,110" fill="none" stroke="rgba(160,215,255,0.25)" strokeWidth="1.5" />
      </svg>

      {/* readability scrim behind the centred text */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_45%,rgba(1,4,9,0.55),transparent_70%)]" />
    </div>
  );
};
