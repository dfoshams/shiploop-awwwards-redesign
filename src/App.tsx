import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { CinematicIntro } from './components/CinematicIntro';
import { TheProblem } from './components/TheProblem';
import { TheInsight } from './components/TheInsight';
import { LoopEngine } from './components/LoopEngine';
import { VesselSimulator } from './components/VesselSimulator';
import { FinancialWaterfall } from './components/FinancialWaterfall';
import { CharterSimulator } from './components/CharterSimulator';
import { VerificationLayer } from './components/VerificationLayer';
import { FeetBenchmark } from './components/FeetBenchmark';
import { RiskLab } from './components/RiskLab';
import { GlobalAndIndia } from './components/GlobalAndIndia';
import { EcosystemAndBusiness } from './components/EcosystemAndBusiness';
import { ScaleSimulator } from './components/ScaleSimulator';
import { AhaAndFinalCTA } from './components/AhaAndFinalCTA';
import { FinalQRPage } from './components/FinalQRPage';
import { SourceDrawer } from './components/SourceDrawer';
import { DEMO_DATA } from './data/demoData';
import { SimulationParams } from './types';
import { calculateSimulation } from './logic/financialModel';
import { EvidenceProvider, useEvidence } from './context/EvidenceContext';
import { StoryProvider, useStory } from './context/StoryContext';
import { VerticalScrubber } from './components/VerticalScrubber';
import { CHAPTERS } from './data/storyGuide';
import { ChapterIntro } from './components/ux/ChapterIntro';
import { Reveal } from './components/ux/Reveal';
import { HowItWorks } from './components/ux/HowItWorks';
import { OceanBackdrop } from './components/ux/OceanBackdrop';
import { ScrollProgress } from './components/ux/ScrollProgress';
import { ChapterDock } from './components/ux/ChapterDock';
import { GlossaryDrawer } from './components/ux/GlossaryDrawer';
import { useCardSpotlight } from './components/ux/useCardSpotlight';

const SECTION_IDS = CHAPTERS.map(c => c.id);
const TOTAL = Number(CHAPTERS[CHAPTERS.length - 1].num); // last chapter number (00 = welcome)

/** Chapter opener + animated section, in one call. */
const Chapter: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <>
    <ChapterIntro id={id} total={TOTAL} index={SECTION_IDS.indexOf(id)} />
    <Reveal>{children}</Reveal>
  </>
);

function MainAppContent() {
  const [params, setParams] = useState<SimulationParams>(DEMO_DATA.defaultSimulationParams);
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const { openSource } = useEvidence();
  const { openGlossary } = useStory();
  useCardSpotlight();

  // Live real-time financial simulation calculations
  const result = calculateSimulation(params);

  const isAutoScrolling = useRef(false);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Smooth scroll to a chapter — lands on its plain-English opener when there is one
  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(`guide-${sectionId}`) ?? document.getElementById(sectionId);
    if (!el) return;
    isAutoScrolling.current = true;
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    setActiveSection(sectionId);
    const top = el.getBoundingClientRect().top + window.scrollY - (sectionId === 'intro' ? 0 : 8);
    window.scrollTo({ top, behavior: 'smooth' });
    scrollTimeout.current = setTimeout(() => {
      isAutoScrolling.current = false;
      window.dispatchEvent(new Event('scroll')); // re-sync once the jump settles
    }, 1100);
  }, []);

  // Presentation mode also goes full-screen
  const setPresentation = useCallback((on: boolean) => {
    setIsPresentationMode(on);
    try {
      if (on && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    } catch { /* fullscreen not available — presentation still works */ }
  }, []);

  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement) setIsPresentationMode(false); };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Keyboard: P = present, Esc = exit, ↑/↓ or PgUp/PgDn = previous / next chapter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'p' || e.key === 'P') { setPresentation(!isPresentationMode); return; }
      if (e.key === 'Escape' && isPresentationMode) { setPresentation(false); return; }
      const i = SECTION_IDS.indexOf(activeSection);
      if ((e.key === 'ArrowDown' || e.key === 'PageDown') && i < SECTION_IDS.length - 1) {
        e.preventDefault();
        scrollToSection(SECTION_IDS[i + 1]);
      } else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && i > 0) {
        e.preventDefault();
        scrollToSection(SECTION_IDS[i - 1]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection, isPresentationMode, scrollToSection, setPresentation]);

  // Track the active chapter: the last chapter whose opener (or section) has passed 40% of the screen.
  // A rAF-throttled scroll check is deterministic, even after long smooth-scroll jumps.
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (isAutoScrolling.current) return;
      const line = window.innerHeight * 0.4;
      let current = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(`guide-${id}`) ?? document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActiveSection(prev => (prev === current ? prev : current));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className={`min-h-screen bg-[#020617] text-[#E2E8F0] selection:bg-[#00F2FF]/30 antialiased font-sans relative ${isPresentationMode ? 'presentation-mode-active' : ''}`}>
      <OceanBackdrop />
      <div className="fixed inset-0 tech-grid-bg opacity-20 pointer-events-none z-0" />
      <ScrollProgress />

      <VerticalScrubber
        activeSection={activeSection}
        onNavigate={scrollToSection}
        isPresentationMode={isPresentationMode}
        onExitPresentationMode={() => setPresentation(false)}
      />

      {!isPresentationMode && (
        <Navbar
          activeSection={activeSection}
          onNavigate={scrollToSection}
          isPresentationMode={isPresentationMode}
          onTogglePresentationMode={() => setPresentation(true)}
          onOpenSources={() => openSource()}
          onOpenGlossary={() => openGlossary()}
        />
      )}

      <main className="relative z-10 transition-all duration-300 md:ml-12">
        {/* 00 · Welcome + animated film */}
        <div id="intro">
          <CinematicIntro
            onExplore={() => scrollToSection('how-it-works')}
            onGoToSimulator={() => scrollToSection('simulator')}
          />
        </div>

        {/* ★ · The whole idea in 60 seconds (scroll-driven) */}
        <HowItWorks />

        <Chapter id="problem"><TheProblem /></Chapter>
        <Chapter id="insight"><TheInsight /></Chapter>
        <Chapter id="engine"><LoopEngine /></Chapter>
        <Chapter id="simulator">
          <VesselSimulator params={params} onParamsChange={setParams} result={result} />
        </Chapter>
        <Chapter id="waterfall">
          <FinancialWaterfall params={params} onParamsChange={setParams} result={result} />
        </Chapter>
        <Chapter id="charter">
          <CharterSimulator params={params} onParamsChange={setParams} result={result} />
        </Chapter>
        <Chapter id="verification">
          <VerificationLayer params={params} result={result} />
        </Chapter>
        <Chapter id="feet"><FeetBenchmark /></Chapter>
        <Chapter id="risk"><RiskLab params={params} /></Chapter>
        <Chapter id="india"><GlobalAndIndia /></Chapter>
        <Chapter id="ecosystem"><EcosystemAndBusiness /></Chapter>
        <Chapter id="scale">
          <ScaleSimulator baseParams={params} baseResult={result} />
        </Chapter>
        <Chapter id="aha-cta">
          <AhaAndFinalCTA
            onGoToSimulator={() => scrollToSection('simulator')}
            onGoToEngine={() => scrollToSection('engine')}
            onRestart={() => scrollToSection('intro')}
            onOpenSources={() => openSource()}
          />
        </Chapter>

        <div id="scan-qr">
          <FinalQRPage />
        </div>
      </main>

      <SourceDrawer />
      <GlossaryDrawer />
      <ChapterDock activeSection={activeSection} onNavigate={scrollToSection} hidden={isPresentationMode || activeSection === 'scan-qr' || activeSection === 'how-it-works'} />

      {activeSection !== 'scan-qr' && (
        <footer className="relative z-10 border-t border-white/10 bg-[#020617]/95 backdrop-blur-md py-8 px-4 sm:px-8 text-[13px] font-sans text-white/55 md:ml-12">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 border border-[#00F2FF] rotate-45 flex items-center justify-center">
                  <div className="w-1 h-1 bg-[#00F2FF]" />
                </div>
                <span className="text-white font-bold font-mono tracking-tight">SHIPLOOP</span>
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-300 border border-amber-400/30">Prototype</span>
              </div>
              <p className="max-w-xl text-[12.5px] leading-relaxed text-white/45">
                An interactive concept. Figures are modelled from public research and illustrative assumptions — not live vessel data
                or a financial offer. Tap the eye icon beside any claim, or open Sources, to see where it comes from.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => openGlossary()} className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#00F2FF]/60 hover:text-white transition-colors">Glossary <kbd className="kbd ml-1">G</kbd></button>
              <button onClick={() => openSource()} className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#00F2FF]/60 hover:text-white transition-colors">Sources</button>
              <button onClick={() => setPresentation(!isPresentationMode)} className="px-3 py-1.5 rounded-lg bg-[#00F2FF]/15 text-[#00F2FF] border border-[#00F2FF]/40 hover:bg-[#00F2FF]/25 transition-colors">
                {isPresentationMode ? 'Exit presentation' : 'Present'} <kbd className="kbd ml-1">P</kbd>
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <EvidenceProvider>
      <StoryProvider>
        <MainAppContent />
      </StoryProvider>
    </EvidenceProvider>
  );
}
