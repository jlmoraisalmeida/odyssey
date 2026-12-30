import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Headphones,
  History,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { toPartRoman } from '../data/books';
import { useOdyssey } from '../context/OdysseyContext';
import {
  formatAudioDuration,
  getChaptersCompletedThisWeek,
  getCurrentChapterId,
  getDaysSinceLastRead,
  getLastCompletedChapterId,
  getRemainingAudioMinutes,
} from '../lib/progress';
import type { BookData, Chapter } from '../types/book';
import { RelevanceBadge } from './Badges';

interface DashboardTabProps {
  book: BookData;
  onOpenChapter: (chapter: Chapter, tab: 'before' | 'after') => void;
  onChapterCompleted: (chapter: Chapter) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  book,
  onOpenChapter,
  onChapterCompleted,
}) => {
  const { progress, completeChapter } = useOdyssey();

  const completedIds = progress.completedChapters;
  const totalChapters = book.chapters.length;
  const completedCount = completedIds.length;
  const pct = totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;

  const currentChapterId = getCurrentChapterId(book, completedIds);
  const currentChapter = book.chapters.find((c) => c.id === currentChapterId) || null;
  const allComplete = totalChapters > 0 && completedCount >= totalChapters;

  const remainingMinutes = getRemainingAudioMinutes(book, completedIds);
  const daysSinceLastRead = getDaysSinceLastRead(progress.lastReadDate);
  const lastCompletedId = getLastCompletedChapterId(completedIds);
  const lastCompletedChapter = lastCompletedId
    ? book.chapters.find((c) => c.id === lastCompletedId) || null
    : null;
  const showResumeBanner = daysSinceLastRead >= 3 && Boolean(lastCompletedChapter);
  const weeklyCount = getChaptersCompletedThisWeek(progress.recentCompletions);

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);

  const handleMarkNextComplete = () => {
    if (!currentChapter) return;
    completeChapter(currentChapter.id, true);
    onChapterCompleted(currentChapter);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Progress Header Card */}
      <section className="rounded-3xl bg-[#111922] border border-[#D4AF6A]/18 p-5 shadow-lg">
        <div className="flex items-center gap-5">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke="rgba(240,232,216,0.08)"
                strokeWidth="6.5"
              />
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke="url(#odyssey-ring-grad)"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500 ease-out"
              />
              <defs>
                <linearGradient id="odyssey-ring-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#D4AF6A" />
                  <stop offset="100%" stopColor="#4A97BF" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold tracking-tight text-[#F0E8D8]">{pct}%</span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#F0E8D8] truncate">
                {book.title}
              </h2>
              <p className="text-xs text-[#9FB0BF] mt-0.5">
                {completedCount} of {totalChapters} books complete
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentChapter && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF6A]/12 border border-[#D4AF6A]/28 px-2.5 py-0.5 text-[11px] font-medium text-[#ECD5A1]">
                  <Compass className="w-3 h-3 text-[#D4AF6A]" />
                  <span>{allComplete ? 'Home in Ithaca' : currentChapter.arc}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-[#192430] border border-white/8 px-2.5 py-0.5 text-[11px] font-medium text-[#CED7DF]">
                <Headphones className="w-3 h-3 text-[#8FA2B2]" />
                <span>
                  {remainingMinutes > 0
                    ? `${formatAudioDuration(remainingMinutes)} audio left`
                    : 'Epic finished'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* "Where Was I?" Resume Banner */}
      {showResumeBanner && lastCompletedChapter && (
        <section className="rounded-3xl bg-gradient-to-br from-[#2B6282]/22 to-[#111922] border border-[#5AA3C9]/30 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#7EC1E3]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#B6DEF2]">
                Where Was I? · {daysSinceLastRead}d ago
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenChapter(lastCompletedChapter, 'after')}
              className="text-[11px] font-semibold text-[#D4AF6A] hover:text-[#ECD5A1] cursor-pointer"
            >
              Full recap →
            </button>
          </div>
          <p className="text-xs text-[#9FB0BF]">
            Last completed:{' '}
            <strong className="text-[#F0E8D8]">
              Book {lastCompletedChapter.chapterNumber} — {lastCompletedChapter.title}
            </strong>
          </p>
          <p className="text-xs text-[#D9D1C3] leading-relaxed">
            {lastCompletedChapter.afterYouRead.summary[0]}
          </p>
        </section>
      )}

      {/* Next-Up Hero Card */}
      {allComplete ? (
        <section className="rounded-3xl bg-gradient-to-br from-[#1C3B4F] via-[#12222E] to-[#0E161E] border border-[#D4AF6A]/35 p-6 text-center space-y-3 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-[#D4AF6A]/18 border border-[#D4AF6A]/35 flex items-center justify-center mx-auto">
            <Trophy className="w-6 h-6 text-[#D4AF6A]" />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-[#F0E8D8]">
            You Have Reached Ithaca
          </h3>
          <p className="text-xs text-[#CED7DF] leading-relaxed max-w-xs mx-auto">
            All 24 Books of Homer’s <em>The Odyssey</em> are complete. Revisit any Book recap or
            explore your unlocked Codex.
          </p>
        </section>
      ) : (
        currentChapter && (
          <section className="rounded-3xl bg-gradient-to-br from-[#152837] via-[#111B25] to-[#0E151C] border border-[#D4AF6A]/25 p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF6A]">
                  <span>
                    Part {toPartRoman(currentChapter.bookPart)} · Book{' '}
                    {currentChapter.chapterNumber}
                  </span>
                  <span className="text-white/25">•</span>
                  <span className="inline-flex items-center gap-1 text-[#9FB0BF] normal-case tracking-normal font-medium">
                    <Clock className="w-3 h-3" />~{currentChapter.estAudioMinutes} min
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#F0E8D8] leading-tight">
                  {currentChapter.title}
                </h3>
              </div>
              <Sparkles className="w-5 h-5 text-[#D4AF6A]/80 shrink-0 mt-1" />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <RelevanceBadge rating={currentChapter.relevance} compact />
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#B9C7D4]">
                {currentChapter.routeStop}
              </span>
            </div>

            <p className="text-sm text-[#D9D1C3] leading-relaxed">
              {currentChapter.beforeYouRead.hook}
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenChapter(currentChapter, 'before')}
                className="rounded-2xl bg-[#1A2633] hover:bg-[#223142] border border-[#D4AF6A]/25 text-[#F0E8D8] text-xs font-semibold py-3 px-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Before You Read</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D4AF6A]" />
              </button>

              <button
                type="button"
                onClick={handleMarkNextComplete}
                className="rounded-2xl bg-gradient-to-b from-[#2E6A8E] to-[#21506C] hover:from-[#34769E] hover:to-[#275C7D] border border-[#7EC1E3]/30 text-[#F0E8D8] text-xs font-semibold py-3 px-3 flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Mark Complete</span>
              </button>
            </div>
          </section>
        )
      )}

      {/* Momentum Stats */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#111922] border border-white/8 p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#9FB0BF]">
            <Flame className="w-3.5 h-3.5 text-[#D4AF6A]" />
            <span>Reading Streak</span>
          </div>
          <p className="mt-1.5 text-2xl font-bold text-[#F0E8D8]">
            {progress.streakDays}{' '}
            <span className="text-xs font-medium text-[#8FA2B2]">
              {progress.streakDays === 1 ? 'day' : 'days'}
            </span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#111922] border border-white/8 p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#9FB0BF]">
            <Compass className="w-3.5 h-3.5 text-[#5AA3C9]" />
            <span>Last 7 Days</span>
          </div>
          <p className="mt-1.5 text-2xl font-bold text-[#F0E8D8]">
            {weeklyCount}{' '}
            <span className="text-xs font-medium text-[#8FA2B2]">
              {weeklyCount === 1 ? 'book' : 'books'}
            </span>
          </p>
        </div>
      </section>

      {/* Recent Recap Shortcut */}
      {lastCompletedChapter && !showResumeBanner && (
        <button
          type="button"
          onClick={() => onOpenChapter(lastCompletedChapter, 'after')}
          className="w-full rounded-2xl bg-[#111922] hover:bg-[#16202B] border border-white/8 p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#8FA2B2]">
              Last Completed Recap
            </p>
            <p className="text-sm font-medium text-[#F0E8D8] truncate mt-0.5">
              Book {lastCompletedChapter.chapterNumber}: {lastCompletedChapter.title}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8FA2B2] shrink-0" />
        </button>
      )}
    </div>
  );
};
