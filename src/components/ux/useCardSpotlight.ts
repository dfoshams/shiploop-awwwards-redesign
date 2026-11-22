import { useEffect } from 'react';

const SELECTOR = '.tech-corner-accent, .guide-card, [class*="bg-white/[0.02]"]';

/**
 * One global pointer listener that gives every panel on the site a soft
 * highlight following the cursor (see `.spot-on` in index.css).
 * Desktop / fine pointers only; no per-component changes needed.
 */
export function useCardSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current: HTMLElement | null = null;
    let raf = 0;
    let lastEvent: PointerEvent | null = null;

    const apply = () => {
      raf = 0;
      const e = lastEvent;
      if (!e) return;
      const el = (e.target as Element | null)?.closest?.(SELECTOR) as HTMLElement | null;
      if (el !== current) {
        current?.classList.remove('spot-on');
        current = el;
        current?.classList.add('spot-on');
      }
      if (current) {
        const r = current.getBoundingClientRect();
        current.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
        current.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => { lastEvent = e; if (!raf) raf = requestAnimationFrame(apply); };
    const onLeave = () => { current?.classList.remove('spot-on'); current = null; };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      current?.classList.remove('spot-on');
    };
  }, []);
}
