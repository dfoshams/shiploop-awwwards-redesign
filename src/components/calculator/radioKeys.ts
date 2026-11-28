import type React from 'react';

/**
 * Arrow-key behaviour for a custom radio group (WAI-ARIA radio pattern):
 * ←/↑ and →/↓ select the previous / next option (wrapping), Home / End jump to
 * the ends, and focus follows the selection. Pair with a roving tabindex
 * (only the checked radio has tabIndex 0).
 */
export function radioKeyDown<T extends string>(
  e: React.KeyboardEvent<HTMLElement>,
  values: readonly T[],
  current: T,
  select: (v: T) => void,
): void {
  const i = values.indexOf(current);
  let n = -1;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % values.length;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + values.length) % values.length;
  else if (e.key === 'Home') n = 0;
  else if (e.key === 'End') n = values.length - 1;
  if (n < 0) return;
  e.preventDefault();
  select(values[n]);
  const group = e.currentTarget.closest('[role="radiogroup"]');
  const radios = group ? Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]')) : [];
  radios[n]?.focus();
}
