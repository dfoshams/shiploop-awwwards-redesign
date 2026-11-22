import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, ChevronDown, LibraryBig, Maximize2, Minimize2, Menu, PlayCircle, Sliders, X } from 'lucide-react';
import { CHAPTERS } from '../data/storyGuide';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  isPresentationMode: boolean;
  onTogglePresentationMode: () => void;
  onOpenSources: () => void;
  onOpenGlossary?: () => void;
  onOpenQuickTour?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  isPresentationMode,
  onTogglePresentationMode,
  onOpenSources,
  onOpenGlossary,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const idx = Math.max(0, CHAPTERS.findIndex(c => c.id === activeSection));
  const cur = CHAPTERS[idx];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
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

  const go = (id: string) => { setMenuOpen(false); onNavigate(id); };

  const quick = [
    { id: 'how-it-works', label: 'How it works', icon: PlayCircle },
    { id: 'simulator', label: 'Calculator', icon: Sliders },
  ];

  return (
    <>
      <header
        id="shiploop-navbar"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || menuOpen ? 'py-2 bg-[#020617]/85 backdrop-blur-xl border-b border-white/10 shadow-2xl' : 'py-3 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Brand */}
          <button onClick={() => go('intro')} className="flex items-center gap-3 group shrink-0" id="nav-brand-logo" aria-label="SHIPLOOP — back to start">
            <div className="relative flex items-center justify-center w-8 h-8 border border-[#00F2FF] rotate-45 group-hover:shadow-[0_0_15px_rgba(0,242,255,0.6)] transition-all">
              <div className="w-3.5 h-3.5 bg-[#00F2FF] group-hover:scale-110 transition-transform flex items-center justify-center -rotate-45">
                <span className="w-1 h-1 bg-black rounded-full" />
              </div>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-base font-black tracking-wider text-white font-mono">
                  SHIP<span className="text-[#00F2FF]">LOOP</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00F2FF]/10 text-[#00F2FF] font-sans border border-[#00F2FF]/30 font-semibold">
                  Prototype
                </span>
              </div>
              <p className="text-[11px] text-white/50 font-sans hidden lg:block">Ship upgrades paid for by the fuel they save</p>
            </div>
          </button>

          {/* Centre: chapter menu trigger + current position */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            <button
              onClick={() => setMenuOpen(o => !o)}
              aria-expanded={menuOpen}
              aria-controls="chapter-menu"
              className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg hover:bg-white/5 text-white"
            >
              <span className="text-[12px] text-white/50 font-sans">Chapter</span>
                <motion.span
                  key={cur.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="text-[13px] font-sans font-semibold"
                  style={{ color: cur.accent }}
                >
                  {cur.num} · {cur.nav}
                </motion.span>
              <ChevronDown className={`w-4 h-4 text-white/60 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
            </button>
            <span className="w-px h-5 bg-white/10" />
            {quick.map(q => {
              const isActive = activeSection === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => go(q.id)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-sans transition-colors ${isActive ? 'text-black' : 'text-white/75 hover:text-white'}`}
                >
                  {isActive && <motion.span layoutId="nav-quick" className="absolute inset-0 rounded-lg bg-[#00F2FF]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <q.icon className="relative w-4 h-4" />
                  <span className="relative hidden lg:inline">{q.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={onOpenGlossary}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/85 border border-white/15 text-[13px] font-sans transition-colors"
              title="Plain-English glossary (G)"
            >
              <LibraryBig className="w-4 h-4 text-[#00F2FF]" />
              <span className="hidden xl:inline">Glossary</span>
            </button>
            <button
              id="btn-open-sources"
              onClick={onOpenSources}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/85 border border-white/15 text-[13px] font-sans transition-colors"
              title="Research sources and references"
            >
              <BookOpen className="w-4 h-4 text-[#00F2FF]" />
              <span className="hidden xl:inline">Sources</span>
            </button>
            <button
              id="btn-toggle-presentation-mode"
              onClick={onTogglePresentationMode}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-sans font-semibold bg-[#00F2FF] text-black hover:bg-white transition-colors"
              title={isPresentationMode ? 'Exit presentation (Esc)' : 'Present full-screen (P)'}
            >
              {isPresentationMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden lg:inline">{isPresentationMode ? 'Exit' : 'Present'}</span>
            </button>
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="md:hidden p-2 rounded-lg bg-white/5 border border-white/15 text-white"
              aria-label="Open chapter menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Chapter mega-menu */}
      <AnimatePresence>
        {menuOpen && [

            <motion.div
              key="menu-bg"
              className="fixed inset-0 z-[48] bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
            />,
            <motion.nav
              key="menu"
              id="chapter-menu"
              aria-label="All chapters"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="fixed left-2 right-2 sm:left-1/2 sm:-translate-x-1/2 sm:w-[min(960px,calc(100vw-2rem))] top-[64px] z-[49] max-h-[calc(100svh-80px)] overflow-y-auto rounded-2xl bg-[#0B1224]/95 backdrop-blur-xl border border-white/10 shadow-2xl p-3 sm:p-4"
            >
              <div className="flex items-center justify-between px-2 pb-3">
                <span className="text-[13px] text-white/60 font-sans">The story, start to finish — pick any chapter</span>
                <span className="text-[12px] text-white/35 font-sans hidden sm:inline">Tip: ↑ ↓ keys move between chapters</span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                {CHAPTERS.map((c, i) => {
                  const isActive = c.id === activeSection;
                  return (
                    <motion.button
                      key={c.id}
                      onClick={() => go(c.id)}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className={`relative text-left p-3 rounded-xl border transition-colors ${isActive ? 'border-white/20 bg-white/[0.07]' : 'border-transparent hover:bg-white/[0.05]'}`}
                    >
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[12px] font-mono font-bold" style={{ color: c.accent }}>{c.num}</span>
                        <span className="text-[14px] text-white font-sans font-semibold">{c.title}</span>
                        {isActive && <span className="ml-auto whitespace-nowrap shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-[#00F2FF] text-black font-sans font-bold">You’re here</span>}
                      </div>
                      <p className="text-[12.5px] leading-snug text-white/55 font-sans line-clamp-2">{c.oneLiner}</p>
                    </motion.button>
                  );
                })}
              </div>
              <div className="sm:hidden grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-white/10">
                <button onClick={() => { setMenuOpen(false); onTogglePresentationMode(); }} className="py-2.5 rounded-lg bg-[#00F2FF] text-black text-[13px] font-semibold font-sans">Present</button>
                <button onClick={() => { setMenuOpen(false); onOpenGlossary?.(); }} className="py-2.5 rounded-lg bg-white/10 text-white text-[13px] font-sans">Glossary</button>
              </div>
            </motion.nav>

        ]}
      </AnimatePresence>
    </>
  );
};
