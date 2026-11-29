import React, { useEffect, useRef } from 'react';

/**
 * A quiet cursor companion for the cinematic chapters only (fine pointers,
 * motion allowed). The native cursor stays; the ring trails it and opens up
 * over anything clickable. It hides over the calculator and other product
 * surfaces, where precision matters more than atmosphere.
 */
export const CursorRing: React.FC<{ reduced: boolean }> = ({ reduced }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const el = ref.current!;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, on = false, big = false;
    const tick = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${big ? 1.7 : 1})`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      const t = e.target as Element | null;
      const story = !!t?.closest('.story-pin');
      const formish = !!t?.closest('input, select, textarea, [role="slider"]');
      on = story && !formish;
      big = on && !!t?.closest('button, a, [role="tab"]');
      el.dataset.on = on ? '1' : '0';
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { el.dataset.on = '0'; };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, [reduced]);
  if (reduced) return null;
  return <div ref={ref} className="cursor-ring" data-on="0" aria-hidden />;
};
