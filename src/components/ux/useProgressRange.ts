import { MotionValue, useTransform } from 'motion/react';

/**
 * `useTransform` for a 0→1 scroll progress, with keyframes pinned at 0 and 1.
 *
 * Motion hands scroll-linked opacity to a native ScrollTimeline/ViewTimeline
 * animation and emits only the keyframes inside the input range. Outside that
 * range the browser interpolates back to the element's starting inline value,
 * so a fade such as [0.5, 0.58] → [1, 0] would drift back to 1 by the end of
 * the scroll. Pinning both ends keeps the value clamped, as the JS path does.
 */
export function useProgressRange<T extends number | string>(progress: MotionValue<number>, input: number[], output: T[]): MotionValue<T> {
  const i = [...input];
  const o = [...output];
  if (i[0] > 0) { i.unshift(0); o.unshift(o[0]); }
  if (i[i.length - 1] < 1) { i.push(1); o.push(o[o.length - 1]); }
  return useTransform(progress, i, o);
}
