import React, { useMemo, useState } from 'react';
import { Check, Clock, Lock, Shield } from 'lucide-react';
import { useOdyssey } from '../context/OdysseyContext';
import { getCurrentChapterId, getHighestUnlockedChapterId } from '../lib/progress';
import type { BookData, Chapter } from '../types/book';
import { RelevanceBadge } from './Badges';

type JourneyFilter = 'all' | 'decisive' | 'high';

interface JourneyTabProps {
  book: BookData;
  onOpenChapter: (chapter: Chapter, tab: 'before' | 'after') => void;
  onOpenSettings: () => void;
}

export const JourneyTab: React.FC<JourneyTabProps> = ({
  book,
  onOpenChapter,
  onOpenSettings,
}) => {
  const { progress } = useOdyssey();
  const [filter, setFilter] = useState<JourneyFilter>('all');
  const [lockedNoticeId, setLockedNoticeId] = useState<number | null>(null);

  const completedIds = progress.completedChapters;
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const currentChapterId = getCurrentChapterId(book, completedIds);
  const highestUnlocked = getHighestUnlockedChapterId(book, completedIds);

  const counts = useMemo(
    () => ({
      all: book.chapters.length,
      decisive: book.chapters.filter((c) => c.relevance === 'decisive').length,
      high: book.chapters.filter(
        (c) => c.relevance === 'decisive' || c.relevance === 'high'
      ).length,
    }),
    [book.chapters]
  );

  const filteredChapters = useMemo(() => {
    if (filter === 'decisive') {
      return book.chapters.filter((c) => c.relevance === 'decisive');
    }
    if (filter === 'high') {
      return book.chapters.filter(
        (c) => c.relevance === 'decisive' || c.relevance === 'high'
      );
    }
    return book.chapters;
  }, [book.chapters, filter]);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: 'All Books', count: counts.all },
            { id: 'decisive', label: 'Key Turning Points', count: counts.decisive },
            { id: 'high', label: 'Key + High Impact', count: counts.high },
          ] as const
        ).map((pill) => {
          const active = filter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[#2B6282] text-[#F0E8D8] border-[#D4AF6A]/35 shadow-sm'
                  : 'bg-[#111922] text-[#9FB0BF] border-white/10 hover:text-[#F0E8D8]'
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`text-[10px] rounded-full px-1.5 py-0.2 ${
                  active ? 'bg-black/25 text-[#ECD5A1]' : 'bg-white/6 text-[#7D90A0]'
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Spoiler Shield Status Bar */}
      <div className="flex items-center justify-between px-1 text-[11px] text-[#9FB0BF]">
        <span className="inline-flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-[#D4AF6A]" />
          <span>
            {progress.spoilerShieldEnabled
              ? `Spoiler Shield on — unlocked through Book ${highestUnlocked}`
              : 'Spoiler Shield off — all Books browsable'}
          </span>
        </span>
        <button
          type="button"
          onClick={onOpenSettings}
          className="text-[#D4AF6A] hover:underline font-medium cursor-pointer"
        >
          Adjust
        </button>
      </div>

      {/* Vertical Timeline */}
      <div className="relative space-y-3">
        {filteredChapters.map((chapter, idx) => {
          const prevChapter = idx > 0 ? filteredChapters[idx - 1] : null;
          const showPartHeader = !prevChapter || prevChapter.bookPart !== chapter.bookPart;
          const isCompleted = completedSet.has(chapter.id);
          const isCurrent = chapter.id === currentChapterId && !isCompleted;
          const isFuture = chapter.id > highestUnlocked;
          const isLocked = isFuture && progress.spoilerShieldEnabled;

          const handleCardPress = () => {
            if (isLocked) {
              setLockedNoticeId((prev) => (prev === chapter.id ? null : chapter.id));
              return;
            }
            setLockedNoticeId(null);
            onOpenChapter(chapter, isCompleted ? 'after' : 'before');
          };

          return (
            <React.Fragment key={chapter.id}>
              {showPartHeader && book.partTitles[chapter.bookPart] && (
                <div className="pt-2 pb-1 flex items-center gap-3">
                  <span className="font-serif text-sm font-semibold text-[#D4AF6A] tracking-wide">
                    {book.partTitles[chapter.bookPart]}
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-[#D4AF6A]/28 to-transparent" />
                </div>
              )}

              <div className="relative flex gap-3.5">
                {/* Timeline Spine */}
                <div className="flex flex-col items-center shrink-0 pt-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border text-[11px] font-bold transition-all ${
                      isCompleted
                        ? 'bg-[#2B6282] border-[#D4AF6A] text-[#F0E8D8]'
                        : isCurrent
                          ? 'bg-[#D4AF6A] border-[#F0E8D8] text-[#0B1117] animate-pulse-bronze'
                          : isLocked
                            ? 'bg-[#111922] border-white/10 text-[#687A8A]'
                            : 'bg-[#16202B] border-[#D4AF6A]/35 text-[#ECD5A1]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : isLocked ? (
                      <Lock className="w-3 h-3" />
                    ) : (
                      chapter.chapterNumber
                    )}
                  </div>
                  {idx < filteredChapters.length - 1 && (
                    <div
                      className={`w-0.5 flex-1 mt-1.5 min-h-[20px] rounded-full ${
                        isCompleted ? 'bg-[#2B6282]/75' : 'bg-white/[0.07]'
                      }`}
                    />
                  )}
                </div>

                {/* Chapter Card */}
                <button
                  type="button"
                  onClick={handleCardPress}
                  className={`flex-1 min-w-0 text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#152533] border-[#D4AF6A]/35 shadow-md'
                      : isCompleted
                        ? 'bg-[#101820] border-white/8 hover:border-[#2B6282]/50'
                        : isLocked
                          ? 'bg-[#0E141B] border-white/5 opacity-75 hover:opacity-90'
                          : 'bg-[#111922] border-white/10 hover:border-[#D4AF6A]/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#8FA2B2]">
                        Book {chapter.chapterNumber} · {chapter.routeStop}
                      </p>
                      <h3
                        className={`font-serif text-base font-semibold mt-0.5 leading-snug ${
                          isLocked ? 'text-[#8FA2B2]' : 'text-[#F0E8D8]'
                        }`}
                      >
                        {chapter.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#7D90A0] shrink-0 pt-0.5">
                      <Clock className="w-3 h-3" />
                      {chapter.estAudioMinutes}m
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <RelevanceBadge rating={chapter.relevance} compact />
                    {isCompleted && (
                      <span className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                        Done
                      </span>
                    )}
                    {isCurrent && (
                      <span className="inline-flex items-center rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/15 px-2 py-0.5 text-[11px] font-semibold text-[#ECD5A1]">
                        Up Next
                      </span>
                    )}
                  </div>

                  {!isLocked && (
                    <p className="mt-2 text-xs text-[#A5B4C2] leading-relaxed line-clamp-2">
                      {isCompleted
                        ? chapter.afterYouRead.summary[0]
                        : chapter.beforeYouRead.hook}
                    </p>
                  )}

                  {isLocked && lockedNoticeId === chapter.id && (
                    <p className="mt-2.5 text-[11px] text-[#D4AF6A] bg-[#D4AF6A]/10 border border-[#D4AF6A]/20 rounded-xl px-3 py-2">
                      Locked by Spoiler Shield to protect upcoming twists. Finish earlier Books
                      or toggle Spoiler Shield off in Settings.
                    </p>
                  )}
                </button>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
