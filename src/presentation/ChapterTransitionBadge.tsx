import React, { useEffect, useState, useRef } from 'react';
import { usePresentation } from './PresentationContext';

export const ChapterTransitionBadge: React.FC = () => {
  const { currentScene, sceneTransitionKey } = usePresentation();
  const [visible, setVisible] = useState(false);
  const prevChapterRef = useRef(currentScene.chapterNumber);

  useEffect(() => {
    // Show on chapter change or initial scene load
    setVisible(true);
    prevChapterRef.current = currentScene.chapterNumber;

    const timer = setTimeout(() => {
      setVisible(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, [currentScene.chapterNumber, sceneTransitionKey]);

  if (!visible) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none transition-all duration-500 ease-out animate-fadeIn">
      <div className="flex items-center gap-3 px-4 py-2 bg-[#060E1B]/95 border border-[#22D3EE]/50 backdrop-blur-md tech-corner-accent">
        <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
        <div className="font-mono text-xs">
          <span className="text-[#22D3EE] font-black tracking-widest uppercase">
            CHAPTER {currentScene.chapterNumber}
          </span>
          <span className="text-white/40 mx-2">//</span>
          <span className="text-white font-bold tracking-wider uppercase">
            {currentScene.chapterTitle}
          </span>
        </div>
      </div>
    </div>
  );
};
