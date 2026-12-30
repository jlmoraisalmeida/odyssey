import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Compass, Library, Settings, Sparkles } from 'lucide-react';
import { ODYSSEY_BOOK } from './data/books';
import { OdysseyProvider, useOdyssey } from './context/OdysseyContext';
import { ChapterModal } from './components/ChapterModal';
import { CodexTab } from './components/CodexTab';
import { DashboardTab } from './components/DashboardTab';
import { EntitySheet } from './components/EntitySheet';
import { JourneyTab } from './components/JourneyTab';
import { OdysseyLogo } from './components/OdysseyLogo';
import { SettingsSheet } from './components/SettingsSheet';
import type { Chapter, CodexEntity } from './types/book';

type ActiveTab = 'dashboard' | 'journey' | 'codex';

interface ToastState {
  message: string;
  chapter?: Chapter;
}

const MainShell: React.FC = () => {
  const { progress, completeChapter } = useOdyssey();

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedChapter, setSelectedChapter] = useState<{
    chapter: Chapter;
    tab: 'before' | 'after';
  } | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<CodexEntity | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const book = ODYSSEY_BOOK;
  const completedIds = progress.completedChapters;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleOpenChapter = useCallback((chapter: Chapter, tab: 'before' | 'after') => {
    setSelectedChapter({ chapter, tab });
  }, []);

  const handleChapterCompletedToast = useCallback((chapter: Chapter) => {
    setToast({
      message: `Completed Book ${chapter.chapterNumber}: ${chapter.title}`,
      chapter,
    });
  }, []);

  return (
    <div className="min-h-[100dvh] max-w-lg mx-auto flex flex-col relative">
      {/* Header */}
      <header className="sticky top-0 z-30 pt-safe pb-3 px-5 bg-[#0B1117]/84 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <OdysseyLogo className="w-9 h-9" />
            <div className="min-w-0">
              <h1 className="font-serif text-lg font-semibold tracking-tight text-[#F0E8D8] leading-none">
                The Odyssey
              </h1>
              <p className="text-[11px] text-[#8FA2B2] mt-0.5 truncate">
                Spoiler-Free Reading Companion
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="w-9 h-9 rounded-full bg-[#16202B] hover:bg-[#1E2B3A] border border-white/10 text-[#CED7DF] hover:text-[#F0E8D8] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-4 pb-tabbar">
        {activeTab === 'dashboard' && (
          <DashboardTab
            book={book}
            onOpenChapter={handleOpenChapter}
            onChapterCompleted={handleChapterCompletedToast}
          />
        )}
        {activeTab === 'journey' && (
          <JourneyTab
            book={book}
            onOpenChapter={handleOpenChapter}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}
        {activeTab === 'codex' && (
          <CodexTab book={book} onSelectEntity={(ent) => setSelectedEntity(ent)} />
        )}
      </main>

      {/* Completion Toast */}
      {toast && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 w-[calc(100%-2rem)] max-w-md animate-fade-up">
          <div className="rounded-2xl bg-[#142230]/96 border border-[#D4AF6A]/35 shadow-2xl px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-[#D4AF6A] shrink-0" />
              <p className="text-xs font-medium text-[#F0E8D8] truncate">{toast.message}</p>
            </div>
            {toast.chapter && (
              <button
                type="button"
                onClick={() => {
                  const ch = toast.chapter!;
                  setToast(null);
                  setSelectedChapter({ chapter: ch, tab: 'after' });
                }}
                className="text-xs font-semibold text-[#ECD5A1] hover:underline shrink-0 cursor-pointer"
              >
                Recap →
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3-Tab Bottom Navigation Bar (No Map) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-30 bg-[#0D151D]/92 backdrop-blur-2xl border-t border-[#D4AF6A]/15 px-2 pt-2 pb-safe"
      >
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'dashboard', label: 'Dashboard', icon: Compass },
              { id: 'journey', label: 'Journey', icon: BookOpen },
              { id: 'codex', label: 'Codex', icon: Library },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-colors cursor-pointer ${
                  active ? 'text-[#ECD5A1]' : 'text-[#7D90A0] hover:text-[#CED7DF]'
                }`}
              >
                <div
                  className={`px-4 py-1 rounded-full transition-colors ${
                    active ? 'bg-[#2B6282]/45 border border-[#D4AF6A]/25' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Chapter Modal */}
      <ChapterModal
        book={book}
        chapter={selectedChapter?.chapter ?? null}
        initialTab={selectedChapter?.tab ?? 'before'}
        isCompleted={
          selectedChapter ? completedIds.includes(selectedChapter.chapter.id) : false
        }
        spoilerShieldEnabled={progress.spoilerShieldEnabled}
        onClose={() => setSelectedChapter(null)}
        onComplete={(chapterId, completed) => completeChapter(chapterId, completed)}
        onSelectEntity={(ent) => setSelectedEntity(ent)}
        onOpenNextChapter={(nextId) => {
          const next = book.chapters.find((c) => c.id === nextId);
          if (next) {
            setSelectedChapter({
              chapter: next,
              tab: completedIds.includes(next.id) ? 'after' : 'before',
            });
          }
        }}
      />

      {/* Entity Bottom Sheet */}
      <EntitySheet entity={selectedEntity} onClose={() => setSelectedEntity(null)} />

      {/* Settings Sheet */}
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <OdysseyProvider>
      <MainShell />
    </OdysseyProvider>
  );
}
