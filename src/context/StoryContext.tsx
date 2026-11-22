import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface StoryContextValue {
  glossaryOpen: boolean;
  glossaryFocus: string | null;
  openGlossary: (termKey?: string) => void;
  closeGlossary: () => void;
}

const StoryContext = createContext<StoryContextValue | null>(null);

export const StoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [glossaryOpen, setOpen] = useState(false);
  const [glossaryFocus, setFocus] = useState<string | null>(null);

  const openGlossary = useCallback((termKey?: string) => {
    setFocus(termKey ?? null);
    setOpen(true);
  }, []);
  const closeGlossary = useCallback(() => setOpen(false), []);

  // "G" toggles the glossary from anywhere (except while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      const tag = (e.target as HTMLElement)?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'g' || e.key === 'G') {
        setFocus(null);
        setOpen(o => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <StoryContext.Provider value={{ glossaryOpen, glossaryFocus, openGlossary, closeGlossary }}>
      {children}
    </StoryContext.Provider>
  );
};

export const useStory = () => {
  const ctx = useContext(StoryContext);
  if (!ctx) throw new Error('useStory must be used inside StoryProvider');
  return ctx;
};
