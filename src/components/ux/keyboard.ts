/**
 * Shared rules for page-level keyboard shortcuts (chapter arrows, P, G, the
 * film's controls). A shortcut stands down while a modal dialog is open, or
 * while the key belongs to a form field or a control with its own keyboard
 * behaviour — so shortcuts never fight with typing, sliders or charts.
 */

/** A modal dialog (report, glossary, sources) other than `self` is open. */
export const otherDialogOpen = (self?: Element | null): boolean =>
  Array.from(document.querySelectorAll('[aria-modal="true"]')).some(d => d !== self);

const COMPOSITE = '[role="application"],[role="radiogroup"],[role="slider"],[role="listbox"],[role="menu"],[role="tablist"],[role="grid"]';

/** The key press is aimed at a field or a composite control. */
export const isInteractiveTarget = (e: KeyboardEvent): boolean => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return true;
  return t.closest(COMPOSITE) !== null;
};

/** Space / Enter on a focused button or link should press it, not trigger a shortcut. */
export const isActivationKey = (e: KeyboardEvent): boolean =>
  (e.key === ' ' || e.key === 'Enter') && e.target instanceof HTMLElement && e.target.closest('button, a[href], [role="button"]') !== null;
