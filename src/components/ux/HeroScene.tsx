import React, { useEffect, useRef } from 'react';
import { MotionValue, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';

/**
 * Hero backdrop: deep navy sky with a faint chart graticule, a hairline horizon
 * with chart ticks, and a wireframe sea of perspective swell lines and shipping
 * lanes. Deliberately quiet — no particles, stars, moon or glows.
 *
 * `progress` (0 → 1 as the hero scrolls away) drives a gentle parallax.
 */
export const HeroScene: React.FC<{ horizon: number; vanishX: number; progress?: MotionValue<number> }> = ({ horizon, vanishX, progress }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const still = useMotionValue(0);
  const p = progress ?? still;
  const skyY = useTransform(p, [0, 1], [0, reduce ? 0 : 110]);
  const seaY = useTransform(p, [0, 1], [0, reduce ? 0 : 48]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0, last = 0, t = 0, visible = true;
    const ROWS = 26;
    // Sea body and shipping lanes never move: paint them once per resize
    const bg = document.createElement('canvas');
    const bgx = bg.getContext('2d')!;

    const paintStatic = () => {
      const hy = H * horizon;
      const vx = W * vanishX;
      bg.width = W * dpr; bg.height = H * dpr;
      bgx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sea = bgx.createLinearGradient(0, hy, 0, H);
      sea.addColorStop(0, '#0b1d33'); sea.addColorStop(0.45, '#081527'); sea.addColorStop(1, '#060e1b');
      bgx.fillStyle = sea; bgx.fillRect(0, hy, W, H - hy);
      // lanes converging on the vanishing point
      const lane = bgx.createLinearGradient(0, hy, 0, H);
      lane.addColorStop(0, 'rgba(34,211,238,0)'); lane.addColorStop(1, 'rgba(34,211,238,0.07)');
      bgx.strokeStyle = lane; bgx.lineWidth = 1;
      bgx.beginPath();
      for (let k = -12; k <= 12; k++) {
        bgx.moveTo(vx + k * 1.2, hy);
        bgx.lineTo(vx + k * W * 0.11, H);
      }
      bgx.stroke();
    };

    const draw = () => {
      if (!W || !H) return;                         // not laid out (yet)
      const hy = H * horizon;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bg, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 1; i < ROWS; i++) {
        const d = i / (ROWS - 1);                   // 0 at the horizon → 1 in the foreground
        const y0 = hy + Math.pow(d, 1.85) * (H - hy);
        const amp = 0.3 + d * d * 5;
        const len = 60 + d * 300;
        const speed = 0.012 + d * 0.04;
        ctx.beginPath();
        for (let x = -10; x <= W + 10; x += 10) {
          const ph = (x + t * speed) / len;
          const y = y0 + Math.sin(ph * Math.PI * 2 + i * 1.7) * amp + Math.sin(ph * 4.7 + i) * amp * 0.3;
          if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(148,197,235,${(0.03 + d * 0.085).toFixed(3)})`;
        ctx.lineWidth = 0.6 + d * 0.8;
        ctx.stroke();
      }
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      paintStatic();
      draw();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (now - last < 33) return;                  // ~30 fps is plenty for slow swell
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
  }, [horizon, vanishX, reduce]);

  const ease = [0.16, 1, 0.3, 1] as const;
  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden bg-ink-950" aria-hidden>
      <motion.div className="absolute inset-x-0 top-0 hero-sky" style={{ y: skyY, height: `${horizon * 100}%` }}>
        <motion.div
          className="absolute inset-0 hero-graticule"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, ease, delay: 0.1 }}
        />
      </motion.div>
      <motion.div className="absolute inset-0" style={{ y: seaY }}>
        <motion.canvas
          ref={canvasRef}
          className="absolute inset-0"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease }}
        />
        <motion.div
          className="absolute inset-x-0 hero-horizon"
          style={{ top: `${horizon * 100}%`, transformOrigin: `${vanishX * 100}% center` }}
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.4, ease, delay: 0.15 }}
        />
      </motion.div>
    </div>
  );
};
