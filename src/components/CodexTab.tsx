import React, { useMemo, useState } from 'react';
import { ChevronRight, Lock, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { useOdyssey } from '../context/OdysseyContext';
import { getCurrentChapterId, getHighestUnlockedChapterId } from '../lib/progress';
import type { BookData, CodexEntity, EntityType } from '../types/book';
import { EntityTypeBadge } from './Badges';

type CodexFilter = 'all' | EntityType;

interface CodexTabProps {
  book: BookData;
  onSelectEntity: (entity: CodexEntity) => void;
}

export const CodexTab: React.FC<CodexTabProps> = ({ book, onSelectEntity }) => {
  const { progress } = useOdyssey();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<CodexFilter>('all');

  const completedIds = progress.completedChapters;
  const highestUnlocked = getHighestUnlockedChapterId(book, completedIds);
  const currentChapterId = getCurrentChapterId(book, completedIds);

  const allEntities = useMemo(() => Object.values(book.entities), [book.entities]);
  const unlockedEntities = useMemo(
    () =>
      allEntities
        .filter(
          (ent) => !progress.spoilerShieldEnabled || ent.firstIntroducedChapter <= highestUnlocked
        )
        .sort((a, b) =>
          a.firstIntroducedChapter !== b.firstIntroducedChapter
            ? b.firstIntroducedChapter - a.firstIntroducedChapter
            : a.name.localeCompare(b.name)
        ),
    [allEntities, highestUnlocked, progress.spoilerShieldEnabled]
  );

  // Simple linear voyage strip (text-only, no map)
  const routeStops = useMemo(() => {
    const stops: { stop: string; isCurrent: boolean; isCompleted: boolean }[] = [];
    const seen = new Set<string>();
    const completedSet = new Set(completedIds);

    for (const ch of book.chapters) {
      if (progress.spoilerShieldEnabled && ch.id > highestUnlocked) break;
      if (seen.has(ch.routeStop)) {
        const existing = stops.find((s) => s.stop === ch.routeStop);
        if (existing) {
          if (ch.id === currentChapterId) existing.isCurrent = true;
          if (!completedSet.has(ch.id)) existing.isCompleted = false;
        }
        continue;
      }
      seen.add(ch.routeStop);
      stops.push({
        stop: ch.routeStop,
        isCurrent: ch.id === currentChapterId,
        isCompleted: completedSet.has(ch.id),
      });
    }
    return stops;
  }, [book.chapters, completedIds, currentChapterId, highestUnlocked, progress.spoilerShieldEnabled]);

  const counts = useMemo(
    () => ({
      all: unlockedEntities.length,
      person: unlockedEntities.filter((e) => e.type === 'person').length,
      god: unlockedEntities.filter((e) => e.type === 'god').length,
      place: unlockedEntities.filter((e) => e.type === 'place').length,
      lore: unlockedEntities.filter((e) => e.type === 'lore').length,
    }),
    [unlockedEntities]
  );

  const visibleEntities = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return unlockedEntities.filter((ent) => {
      if (typeFilter !== 'all' && ent.type !== typeFilter) return false;
      if (!normalized) return true;
      return (
        ent.name.toLowerCase().includes(normalized) ||
        ent.spoilerFreeDesc.toLowerCase().includes(normalized)
      );
    });
  }, [unlockedEntities, typeFilter, query]);

  const hiddenCount = Math.max(0, allEntities.length - unlockedEntities.length);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Text-only Voyage So Far Strip */}
      <section className="rounded-3xl bg-[#111922] border border-[#D4AF6A]/18 p-4 space-y-3">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#D4AF6A] shrink-0" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#ECD5A1]">
            Voyage So Far
          </h2>
          <span className="text-[11px] text-[#7D90A0] truncate">
            · {routeStops.length} {routeStops.length === 1 ? 'stop' : 'stops'}
          </span>
        </div>

        <div className="overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
          <div className="inline-flex items-start min-w-full">
            {routeStops.map((node, index) => (
              <div key={node.stop} className="flex items-start shrink-0">
                <div className="flex flex-col items-center w-24 text-center">
                  <div className="flex items-center w-full">
                    <div
                      className={`h-0.5 flex-1 ${
                        index === 0 ? 'bg-transparent' : 'bg-[#2B6282]/80'
                      }`}
                    />
                    <div
                      className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                        node.isCurrent
                          ? 'bg-[#D4AF6A] border-[#F0E8D8] animate-pulse-bronze'
                          : node.isCompleted
                            ? 'bg-[#2B6282] border-[#D4AF6A]'
                            : 'bg-[#192430] border-[#D4AF6A]/65'
                      }`}
                    />
                    <div
                      className={`h-0.5 flex-1 ${
                        index === routeStops.length - 1 ? 'bg-transparent' : 'bg-[#2B6282]/80'
                      }`}
                    />
                  </div>
                  <span
                    className={`mt-2 text-[11px] leading-tight px-1 ${
                      node.isCurrent ? 'font-semibold text-[#F0E8D8]' : 'text-[#8FA2B2]'
                    }`}
                  >
                    {node.stop}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#7D90A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people, gods, places, lore…"
          className="w-full rounded-2xl bg-[#111922] border border-white/10 focus:border-[#D4AF6A]/40 pl-10 pr-9 py-3 text-sm text-[#F0E8D8] placeholder:text-[#6E8090] outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D90A0] hover:text-[#F0E8D8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: 'All', count: counts.all },
            { id: 'person', label: 'People', count: counts.person },
            { id: 'god', label: 'Gods', count: counts.god },
            { id: 'place', label: 'Places', count: counts.place },
            { id: 'lore', label: 'Lore', count: counts.lore },
          ] as const
        ).map((pill) => {
          const active = typeFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setTypeFilter(pill.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[#2B6282] text-[#F0E8D8] border-[#D4AF6A]/35'
                  : 'bg-[#111922] text-[#9FB0BF] border-white/10 hover:text-[#F0E8D8]'
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`text-[10px] rounded-full px-1.5 ${
                  active ? 'bg-black/25 text-[#ECD5A1]' : 'bg-white/6 text-[#7D90A0]'
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Spoiler Gate Notice */}
      <div className="flex items-center justify-between px-1 text-[11px] text-[#8FA2B2]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/90" />
          <span>
            Showing {visibleEntities.length} of {unlockedEntities.length} unlocked entries
          </span>
        </span>
        {hiddenCount > 0 && (
          <span className="inline-flex items-center gap-1 text-[#7D90A0]">
            <Lock className="w-3 h-3" />
            {hiddenCount} locked
          </span>
        )}
      </div>

      {/* Entity List */}
      <div className="space-y-2.5">
        {visibleEntities.length === 0 ? (
          <div className="rounded-2xl bg-[#111922] border border-white/8 p-6 text-center">
            <p className="text-sm text-[#9FB0BF]">No matching entries unlocked yet.</p>
          </div>
        ) : (
          visibleEntities.map((entity) => (
            <button
              key={entity.name}
              type="button"
              onClick={() => onSelectEntity(entity)}
              className="w-full rounded-2xl bg-[#111922] hover:bg-[#16202B] border border-white/8 hover:border-[#D4AF6A]/22 p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-serif text-base font-semibold text-[#F0E8D8]">
                    {entity.name}
                  </span>
                  <EntityTypeBadge type={entity.type} />
                </div>
                <p className="text-xs text-[#9FB0BF] leading-relaxed line-clamp-2">
                  {entity.spoilerFreeDesc}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7D90A0] shrink-0" />
            </button>
          ))
        )}
      </div>
    </div>
  );
};
