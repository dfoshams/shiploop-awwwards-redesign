import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, ChevronDown, FileText, LibraryBig, Maximize2, Menu, Minimize2, X } from 'lucide-react';
import { CHAPTERS } from '../data/storyGuide';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  isPresentationMode: boolean;
  onTogglePresentationMode: () => void;
  onOpenSources: () => void;
  onOpenGlossary?: () => void;
  onOpenReport?: () => void;
  onOpenQuickTour?: () => void;
}

type Dest = { key: string; label: string; target?: string; action?: 'report'; isActive?: (s: string) => boolean };

/** Primary destinations — every one maps to a real section or workflow. */
const DESTINATIONS: Dest[] = [
  { key: 'overview', label: 'Overview', target: 'how-it-works', isActive: s => s === 'intro' || s === 'how-it-works' },
  { key: 'calculator', label: 'Calculator', target: 'simulator', isActive: s => s === 'simulator' },
  { key: 'analysis', label: 'Analysis', target: 'calc-analysis' },
  { key: 'scenarios', label: 'Scenarios', target: 'calc-scenarios' },
  { key: 'report', label: 'Report', action: 'report' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection, onNavigate, isPresentationMode, onTogglePresentationMode, onOpenSources, onOpenGlossary, onOpenReport,
}) => {
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const idx = Math.max(0, CHAPTERS.findIndex(c => c.id === activeSection));
  const cur = CHAPTERS[idx];
  const storyActive = !['intro', 'how-it-works', 'simulator'].includes(activeSection);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const go = (d: Dest) => {
    setMenuOpen(false);
    if (d.action === 'report') onOpenReport?.();
    else if (d.target) onNavigate(d.target);
  };
  const goChapter = (id: string) => { setMenuOpen(false); onNavigate(id); };
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 520, damping: 40 };

  return (
    <>
      <header
        id="shiploop-navbar"
        className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 border-b ${
          scrolled || menuOpen ? 'bg-ink-950/88 backdrop-blur-md border-line' : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand */}
          <button onClick={() => goChapter('intro')} className="flex items-center gap-2.5 shrink-0 group" id="nav-brand-logo" title="Back to the start">
            <span className="relative flex items-center justify-center w-7 h-7" aria-hidden>
              <span className="absolute inset-[3px] border border-accent rotate-45 rounded-[2px]" />
              <span className="w-2.5 h-2.5 bg-accent rounded-[1px] transition-transform group-hover:scale-110" />
            </span>
            <span className="font-display text-[17px] font-bold tracking-[0.02em] text-fg">SHIP<span className="text-accent">LOOP</span></span>
            <span className="hidden sm:inline-flex text-[10.5px] font-medium px-1.5 py-[1px] rounded border border-line-strong text-fg-muted">Prototype</span>
          </button>

          {/* Primary navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {DESTINATIONS.map(d => {
              const active = d.isActive?.(activeSection) ?? false;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => go(d)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3 h-14 text-[13.5px] font-medium transition-colors ${active ? 'text-fg' : 'text-fg-muted hover:text-fg'}`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {d.action === 'report' && <FileText className="w-3.5 h-3.5" aria-hidden />}
                    {d.label}
                  </span>
                  {active && <motion.span layoutId="nav-underline" className="absolute left-3 right-3 bottom-[-1px] h-[2px] rounded-full bg-accent" transition={spring} />}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMenuOpen(o => !o)}
              aria-expanded={menuOpen}
              aria-controls="chapter-menu"
              className={`relative px-3 h-14 text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors ${storyActive ? 'text-fg' : 'text-fg-muted hover:text-fg'}`}
            >
              Story
              {storyActive && <span className="font-mono text-[11.5px] text-fg-subtle">· {cur.num}</span>}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${menuOpen ? 'rotate-180' : ''}`} aria-hidden />
              {storyActive && <motion.span layoutId="nav-underline" className="absolute left-3 right-3 bottom-[-1px] h-[2px] rounded-full bg-accent" transition={spring} />}
            </button>
          </nav>

          {/* Utilities */}
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={onOpenGlossary} className="nav-util" title="Plain-English glossary (G)">
              <LibraryBig className="w-4 h-4" aria-hidden /><span className="hidden xl:inline">Glossary</span>
              <span className="sr-only xl:hidden">Glossary</span>
            </button>
            <button id="btn-open-sources" onClick={onOpenSources} className="nav-util" title="Research sources and references">
              <BookOpen className="w-4 h-4" aria-hidden /><span className="hidden xl:inline">Sources</span>
              <span className="sr-only xl:hidden">Sources</span>
            </button>
            <button
              id="btn-toggle-presentation-mode"
              onClick={onTogglePresentationMode}
              className="hidden sm:inline-flex nav-util nav-util-strong"
              title={isPresentationMode ? 'Exit presentation (Esc)' : 'Present full-screen (P)'}
            >
              {isPresentationMode ? <Minimize2 className="w-4 h-4" aria-hidden /> : <Maximize2 className="w-4 h-4" aria-hidden />}
              <span>{isPresentationMode ? 'Exit' : 'Present'}</span>
            </button>
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="lg:hidden nav-util"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="chapter-menu"
            >
              {menuOpen ? <X className="w-5 h-5" aria-hidden /> : <Menu className="w-5 h-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {/* Story chapters (and, on small screens, the primary destinations) */}
      <AnimatePresence>
        {menuOpen && [
          <motion.div
            key="menu-bg"
            className="fixed inset-0 z-[48] bg-ink-950/70"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
          />,
          <motion.nav
            key="menu"
            id="chapter-menu"
            aria-label="Chapters"
            initial={reduce ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-2 right-2 sm:left-1/2 sm:-translate-x-1/2 sm:w-[min(980px,calc(100vw-2rem))] top-[60px] z-[49] max-h-[calc(100svh-76px)] overflow-y-auto rounded-xl bg-ink-900 border border-line-strong shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] p-3 sm:p-4"
          >
            <div className="lg:hidden grid grid-cols-2 gap-1.5 pb-3 mb-3 border-b border-line">
              {DESTINATIONS.map(d => (
                <button key={d.key} onClick={() => go(d)} className="text-left px-3 py-2.5 rounded-md border border-line text-[13.5px] font-medium text-fg hover:bg-ink-800">
                  {d.label}
                </button>
              ))}
              <button onClick={() => { setMenuOpen(false); onTogglePresentationMode(); }} className="text-left px-3 py-2.5 rounded-md border border-line text-[13.5px] font-medium text-fg hover:bg-ink-800 sm:hidden">Present</button>
            </div>
            <div className="flex items-center justify-between px-1 pb-2.5">
              <span className="text-[12.5px] text-fg-muted">The SHIPLOOP story, start to finish</span>
              <span className="text-[12px] text-fg-subtle hidden sm:inline">↑ ↓ keys move between chapters</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1">
              {CHAPTERS.map(c => {
                const isActive = c.id === activeSection;
                return (
                  <button
                    key={c.id}
                    onClick={() => goChapter(c.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`text-left p-3 rounded-lg border transition-colors ${isActive ? 'border-line-strong bg-ink-850' : 'border-transparent hover:bg-ink-850'}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11.5px] text-fg-subtle w-5">{c.num}</span>
                      <span className="text-[13.5px] font-semibold text-fg font-display">{c.title}</span>
                      {isActive && <span className="ml-auto calc-optional">Current</span>}
                    </div>
                    <p className="mt-0.5 pl-7 text-[12.5px] leading-snug text-fg-muted line-clamp-2">{c.oneLiner}</p>
                  </button>
                );
              })}
            </div>
          </motion.nav>,
        ]}
      </AnimatePresence>
    </>
  );
};
