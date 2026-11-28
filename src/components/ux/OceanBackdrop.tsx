import React, { useEffect, useRef } from 'react';

/**
 * Full-page ambient "ocean current" flow field drawn on a canvas.
 * - Particles follow a slowly evolving vector field (like sea currents).
 * - They gently part around the cursor and speed up with scroll velocity.
 * - A soft spotlight follows the pointer.
 * - Pauses when the tab is hidden; renders a single still frame for
 *   visitors who prefer reduced motion.
 * Performance: starts after the page has loaded, runs at ~30 fps, sleeps
 * while the welcome screen covers it, and draws particles in a dozen batched
 * strokes (grouped by colour and brightness) instead of one per particle.
 */
export const OceanBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: true })!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0, t = 0, last = 0, startTimer = 0;
    const STEP = 2;                       // movement per frame at ~30 fps (≈ the old 60 fps speed)
    const HUES = [186, 160, 36];          // cyan, emerald, amber
    const LEVELS = 4;                     // brightness buckets per hue
    let mouse = { x: -9999, y: -9999 };
    let scrollBoost = 0, lastY = window.scrollY;

    type P = { x: number; y: number; px: number; py: number; life: number; hue: number };
    let ps: P[] = [];

    const spawn = (p?: P): P => {
      const x = Math.random() * W, y = Math.random() * H;
      const n = p ?? ({} as P);
      n.x = n.px = x; n.y = n.py = y;
      n.life = 120 + Math.random() * 280;
      n.hue = Math.random() < 0.82 ? 0 : Math.random() < 0.5 ? 1 : 2; // index into HUES
      return n;
    };

    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(560, (W * H) / 3600));
      ps = Array.from({ length: count }, () => spawn());
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, W, H);
    };

    const field = (x: number, y: number) => {
      const s = 0.0016;
      const a =
        Math.sin(x * s + t * 0.00025) * 1.4 +
        Math.cos(y * s * 1.3 - t * 0.0002) * 1.2 +
        Math.sin((x + y) * s * 0.6 + t * 0.00012);
      return a;
    };

    // The welcome screen / film is opaque — nothing here would be visible behind it
    const covered = () => {
      const r = document.getElementById('intro')?.getBoundingClientRect();
      return !!r && r.top <= 1 && r.bottom >= window.innerHeight * 0.92;
    };

    const paths: Path2D[] = Array.from({ length: HUES.length * LEVELS }, () => new Path2D());
    const frame = () => {
      t += 16 * STEP;
      scrollBoost *= 0.85;
      // fade trails
      ctx.fillStyle = 'rgba(2, 6, 23, 0.16)';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < paths.length; i++) paths[i] = new Path2D();
      const speed = 0.55 + Math.min(scrollBoost, 6);
      for (const p of ps) {
        const a = field(p.x, p.y);
        let vx = Math.cos(a) * speed + 0.25; // slight eastward drift, like a current
        let vy = Math.sin(a) * speed * 0.6;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 22000) {
          const f = (1 - d2 / 22000) * 2.2;
          const d = Math.sqrt(d2) || 1;
          vx += (dx / d) * f; vy += (dy / d) * f;
        }
        p.px = p.x; p.py = p.y;
        p.x += vx * STEP; p.y += vy * STEP;
        p.life -= STEP;
        if (p.life <= 0 || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) { spawn(p); continue; }
        const level = Math.min(LEVELS - 1, Math.floor(Math.min(1, p.life / 80) * LEVELS));
        const path = paths[p.hue * LEVELS + level];
        path.moveTo(p.px, p.py);
        path.lineTo(p.x, p.y);
      }
      ctx.lineWidth = 1;
      for (let h = 0; h < HUES.length; h++) {
        for (let l = 0; l < LEVELS; l++) {
          ctx.strokeStyle = `hsla(${HUES[h]}, 100%, 62%, ${(((l + 1) / LEVELS) * 0.28).toFixed(3)})`;
          ctx.stroke(paths[h * LEVELS + l]);
        }
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 32) return;        // ~30 fps
      last = now;
      if (covered()) return;
      frame();
    };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };

    const onMove = (e: PointerEvent) => {
      mouse = { x: e.clientX, y: e.clientY };
      if (spotRef.current) spotRef.current.style.transform = `translate3d(${e.clientX - 300}px, ${e.clientY - 300}px, 0)`;
    };
    const onLeave = () => { mouse = { x: -9999, y: -9999 }; };
    const onScroll = () => {
      const y = window.scrollY;
      scrollBoost = Math.min(8, scrollBoost + Math.abs(y - lastY) * 0.02);
      lastY = y;
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce && !startTimer) start();
    };

    resize();
    if (reduce) {
      for (let i = 0; i < 90; i++) { for (const p of ps) { const a = field(p.x, p.y); p.px = p.x; p.py = p.y; p.x += Math.cos(a) * 0.6; p.y += Math.sin(a) * 0.4; ctx.strokeStyle = 'hsla(186,100%,62%,0.05)'; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke(); } }
    } else {
      // Begin once the page has finished loading, so it never competes with start-up work
      const begin = () => { startTimer = window.setTimeout(() => { startTimer = 0; start(); }, 400); };
      if (document.readyState === 'complete') begin(); else window.addEventListener('load', begin, { once: true });
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(startTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="fixed inset-0 z-0 pointer-events-none opacity-70" />
      <div
        ref={spotRef}
        aria-hidden
        className="fixed top-0 left-0 z-0 w-[600px] h-[600px] rounded-full pointer-events-none hidden md:block"
        style={{ background: 'radial-gradient(circle, rgba(0,242,255,0.07) 0%, transparent 60%)', transform: 'translate3d(-9999px,0,0)' }}
      />
    </>
  );
};
