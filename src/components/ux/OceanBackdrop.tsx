import React, { useEffect, useRef } from 'react';

/**
 * Full-page ambient "ocean current" flow field drawn on a canvas.
 * - Particles follow a slowly evolving vector field (like sea currents).
 * - They gently part around the cursor and speed up with scroll velocity.
 * - A soft spotlight follows the pointer.
 * - Pauses when the tab is hidden; renders a single still frame for
 *   visitors who prefer reduced motion.
 */
export const OceanBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: true })!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0, t = 0;
    let mouse = { x: -9999, y: -9999 };
    let scrollBoost = 0, lastY = window.scrollY;

    type P = { x: number; y: number; px: number; py: number; life: number; hue: number };
    let ps: P[] = [];

    const spawn = (p?: P): P => {
      const x = Math.random() * W, y = Math.random() * H;
      const n = p ?? ({} as P);
      n.x = n.px = x; n.y = n.py = y;
      n.life = 120 + Math.random() * 280;
      n.hue = Math.random() < 0.82 ? 186 : Math.random() < 0.5 ? 160 : 36; // cyan / emerald / amber
      return n;
    };

    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(900, (W * H) / 2600));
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

    const frame = () => {
      t += 16;
      scrollBoost *= 0.92;
      // fade trails
      ctx.fillStyle = 'rgba(2, 6, 23, 0.085)';
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1;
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
        p.x += vx; p.y += vy;
        p.life -= 1;
        if (p.life <= 0 || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) { spawn(p); continue; }
        const alpha = Math.min(1, p.life / 80) * 0.28;
        ctx.strokeStyle = `hsla(${p.hue}, 100%, 62%, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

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
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
    };

    resize();
    if (reduce) {
      for (let i = 0; i < 90; i++) { for (const p of ps) { const a = field(p.x, p.y); p.px = p.x; p.py = p.y; p.x += Math.cos(a) * 0.6; p.y += Math.sin(a) * 0.4; ctx.strokeStyle = 'hsla(186,100%,62%,0.05)'; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke(); } }
    } else {
      raf = requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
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
