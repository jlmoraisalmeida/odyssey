import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { toPartRoman } from '../data/books';
import type { BookData, Chapter, CodexEntity } from '../types/book';
import { RelevanceBadge } from './Badges';

interface ChapterModalProps {
  book: BookData;
  chapter: Chapter | null;
  initialTab: 'before' | 'after';
  isCompleted: boolean;
  spoilerShieldEnabled: boolean;
  onClose: () => void;
  onComplete: (chapterId: number, completed: boolean) => void;
  onSelectEntity: (entity: CodexEntity) => void;
  onOpenNextChapter?: (nextChapterId: number) => void;
}

export const ChapterModal: React.FC<ChapterModalProps> = ({
  book,
  chapter,
  initialTab,
  isCompleted,
  spoilerShieldEnabled,
  onClose,
  onComplete,
  onSelectEntity,
  onOpenNextChapter,
}) => {
  const [activeTab, setActiveTab] = useState<'before' | 'after'>(initialTab);
  const [manualAfterRevealed, setManualAfterRevealed] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
    setManualAfterRevealed(false);
  }, [chapter?.id, initialTab]);

  useEffect(() => {
    if (!chapter) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chapter, onClose]);

  if (!chapter) return null;

  const isAfterVisible = isCompleted || !spoilerShieldEnabled || manualAfterRevealed;
  const nextChapter = book.chapters.find((c) => c.id === chapter.id + 1);
  const introducedEntities = chapter.entitiesIntroduced
    .map((id) => book.entities[id])
    .filter((ent): ent is CodexEntity => Boolean(ent));

  const handleToggleComplete = () => {
    onComplete(chapter.id, !isCompleted);
    if (!isCompleted) {
      setActiveTab('after');
      setManualAfterRevealed(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/78 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={chapter.title}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0F1720] border-t sm:border border-[#D4AF6A]/22 shadow-[0_-12px_60px_rgba(0,0,0,0.85)] overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-4 border-b border-white/8 bg-[#131D27]/95 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#F0E8D8]/15 mx-auto mb-3 sm:hidden" />

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF6A]">
                <span>
                  Part {toPartRoman(chapter.bookPart)} · Book {chapter.chapterNumber}
                </span>
                <span className="text-white/25">•</span>
                <span className="inline-flex items-center gap-1 text-[#9FB0BF] normal-case tracking-normal font-medium">
                  <Clock className="w-3 h-3" />~{chapter.estAudioMinutes} min
                </span>
                <span className="text-white/25">•</span>
                <span className="text-[#9FB0BF] normal-case tracking-normal font-medium truncate">
                  {chapter.routeStop}
                </span>
              </div>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F0E8D8] leading-tight">
                {chapter.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close book guide"
              className="w-8 h-8 rounded-full bg-[#1D2936] text-[#9FB0BF] hover:text-[#F0E8D8] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <RelevanceBadge rating={chapter.relevance} compact />
          </div>

          {/* Segmented Control */}
          <div
            role="tablist"
            aria-label="Book reading state"
            className="mt-4 grid grid-cols-2 p-1 rounded-2xl bg-[#0A1016] border border-white/8"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'before'}
              onClick={() => setActiveTab('before')}
              className={`rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'before'
                  ? 'bg-[#2B6282] text-[#F0E8D8] shadow-sm'
                  : 'text-[#8FA2B2] hover:text-[#F0E8D8]'
              }`}
            >
              Before You Read
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'after'}
              onClick={() => setActiveTab('after')}
              className={`rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'after'
                  ? 'bg-[#2B6282] text-[#F0E8D8] shadow-sm'
                  : 'text-[#8FA2B2] hover:text-[#F0E8D8]'
              }`}
            >
              After You Read
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {activeTab === 'before' ? (
            <>
              <div className="rounded-2xl bg-[#15202B] border border-[#D4AF6A]/18 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF6A] mb-1.5">
                  Opening Hook
                </p>
                <p className="text-sm text-[#F0E8D8] leading-relaxed">
                  {chapter.beforeYouRead.hook}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9FB0BF] flex items-center gap-1.5">
                  <BookmarkCheck className="w-3.5 h-3.5 text-[#5AA3C9]" />
                  <span>Keep in Mind</span>
                </h3>
                <ul className="space-y-2">
                  {chapter.beforeYouRead.remember.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl bg-[#131D27] border border-white/6 px-3.5 py-2.5 text-sm text-[#D9D1C3] leading-relaxed flex gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF6A] mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-amber-500/8 border border-amber-400/22 p-4 flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200 mb-1">
                    Watch Out For
                  </p>
                  <p className="text-xs text-[#E8DFCE] leading-relaxed">
                    {chapter.beforeYouRead.watchOut}
                  </p>
                </div>
              </div>
            </>
          ) : isAfterVisible ? (
            <>
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9FB0BF] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>Book {chapter.chapterNumber} Recap</span>
                </h3>
                <ul className="space-y-2.5">
                  {chapter.afterYouRead.summary.map((point, i) => (
                    <li
                      key={point}
                      className="rounded-2xl bg-[#141F2A] border border-white/8 px-4 py-3 text-sm text-[#E8E0D2] leading-relaxed flex gap-3"
                    >
                      <span className="text-xs font-bold text-[#D4AF6A] mt-0.5 shrink-0">
                        {i + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#162735] border border-[#5AA3C9]/25 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7EC1E3] mb-1.5">
                  Why It Matters
                </p>
                <p className="text-sm text-[#E6EFF5] leading-relaxed">
                  {chapter.afterYouRead.connects}
                </p>
              </div>

              {introducedEntities.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9FB0BF]">
                    Unlocked in Codex
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {introducedEntities.map((ent) => (
                      <button
                        key={ent.name}
                        type="button"
                        onClick={() => onSelectEntity(ent)}
                        className="rounded-full bg-[#192633] hover:bg-[#223446] border border-[#D4AF6A]/22 px-3 py-1.5 text-xs font-medium text-[#F0E8D8] transition-colors cursor-pointer"
                      >
                        {ent.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {nextChapter && onOpenNextChapter && (
                <button
                  type="button"
                  onClick={() => onOpenNextChapter(nextChapter.id)}
                  className="w-full rounded-2xl bg-[#15202B] hover:bg-[#1C2A38] border border-white/10 p-3.5 flex items-center justify-between text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#8FA2B2]">
                      Up Next
                    </p>
                    <p className="text-sm font-medium text-[#F0E8D8] truncate">
                      Book {nextChapter.chapterNumber}: {nextChapter.title}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#D4AF6A] shrink-0" />
                </button>
              )}
            </>
          ) : (
            <div className="rounded-3xl bg-[#131D27] border border-[#D4AF6A]/20 p-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#2B6282]/25 border border-[#D4AF6A]/25 flex items-center justify-center mx-auto">
                <Eye className="w-5 h-5 text-[#D4AF6A]" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-[#F0E8D8]">
                Recap Hidden Until You Finish
              </h3>
              <p className="text-xs text-[#9FB0BF] leading-relaxed max-w-xs mx-auto">
                Spoiler Shield is keeping Book {chapter.chapterNumber}’s summary tucked away until
                you mark it complete.
              </p>
              <button
                type="button"
                onClick={() => setManualAfterRevealed(true)}
                className="rounded-xl bg-[#1D2B38] hover:bg-[#253647] border border-white/10 text-xs font-semibold text-[#F0E8D8] px-4 py-2 cursor-pointer"
              >
                Reveal Recap Anyway
              </button>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="px-5 pt-3 pb-safe border-t border-white/8 bg-[#131D27]/95 shrink-0">
          <button
            type="button"
            onClick={handleToggleComplete}
            className={`w-full rounded-2xl py-3.5 px-4 text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isCompleted
                ? 'bg-[#1B2733] hover:bg-[#233241] border border-white/10 text-[#CED7DF]'
                : 'bg-gradient-to-b from-[#2E6A8E] to-[#21506C] hover:from-[#34769E] hover:to-[#275C7D] border border-[#7EC1E3]/30 text-[#F0E8D8] shadow-lg'
            }`}
          >
            {isCompleted ? (
              <>
                <Undo2 className="w-4 h-4" />
                <span>Mark Book {chapter.chapterNumber} Incomplete</span>
              </>
            ) : (
              <>
                {activeTab === 'after' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Complete Book {chapter.chapterNumber}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
