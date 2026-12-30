import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  applyChapterCompletion,
  createDefaultProgress,
  loadProgress,
  sanitizeProgress,
  saveProgress,
} from '../lib/progress';
import type { UserProgress } from '../types/book';

interface OdysseyContextValue {
  progress: UserProgress;
  toggleSpoilerShield: (enabled: boolean) => void;
  completeChapter: (chapterId: number, completed?: boolean) => void;
  resetProgress: () => void;
}

const OdysseyContext = createContext<OdysseyContextValue | null>(null);

export function OdysseyProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const updateProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    const next = sanitizeProgress(updater(progressRef.current));
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const toggleSpoilerShield = useCallback(
    (enabled: boolean) => {
      updateProgress((prev) => ({
        ...prev,
        spoilerShieldEnabled: enabled,
        updatedAt: new Date().toISOString(),
      }));
    },
    [updateProgress]
  );

  const completeChapter = useCallback(
    (chapterId: number, completed = true) => {
      if (completed && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(14);
        } catch {
          // Ignore unsupported haptic environments
        }
      }
      updateProgress((prev) => applyChapterCompletion(prev, chapterId, completed));
    },
    [updateProgress]
  );

  const resetProgress = useCallback(() => {
    const fresh = { ...createDefaultProgress(), updatedAt: new Date().toISOString() };
    progressRef.current = fresh;
    setProgress(fresh);
    saveProgress(fresh);
  }, []);

  return (
    <OdysseyContext.Provider
      value={{
        progress,
        toggleSpoilerShield,
        completeChapter,
        resetProgress,
      }}
    >
      {children}
    </OdysseyContext.Provider>
  );
}

export function useOdyssey(): OdysseyContextValue {
  const ctx = useContext(OdysseyContext);
  if (!ctx) {
    throw new Error('useOdyssey must be used within OdysseyProvider');
  }
  return ctx;
}
