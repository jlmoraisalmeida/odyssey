import type { BookData, UserProgress } from '../types/book';

const STORAGE_KEY = 'odyssey_companion_progress_v1';

export function createDefaultProgress(): UserProgress {
  return {
    completedChapters: [],
    streakDays: 0,
    lastReadDate: null,
    spoilerShieldEnabled: true,
    updatedAt: new Date(0).toISOString(),
    recentCompletions: [],
  };
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDateToUtcMidnight(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function getDaysBetweenDates(fromDateStr: string, toDateStr: string): number | null {
  const fromMs = parseIsoDateToUtcMidnight(fromDateStr);
  const toMs = parseIsoDateToUtcMidnight(toDateStr);
  if (fromMs === null || toMs === null) return null;
  return Math.floor((toMs - fromMs) / 86_400_000);
}

export function getDaysSinceLastRead(lastReadDate: string | null): number {
  if (!lastReadDate) return 0;
  const diff = getDaysBetweenDates(lastReadDate, getTodayIsoDate());
  return diff !== null && diff > 0 ? diff : 0;
}

export function sanitizeProgress(raw: Partial<UserProgress> | null | undefined): UserProgress {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;

  const unique = new Set<number>();
  if (Array.isArray(raw.completedChapters)) {
    for (const n of raw.completedChapters) {
      if (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 24) {
        unique.add(n);
      }
    }
  }

  const cleanRecent = Array.isArray(raw.recentCompletions)
    ? raw.recentCompletions
        .filter((item): item is string => typeof item === 'string' && item.length <= 40)
        .slice(-100)
    : [];

  return {
    completedChapters: Array.from(unique).sort((a, b) => a - b),
    streakDays:
      typeof raw.streakDays === 'number' && Number.isInteger(raw.streakDays) && raw.streakDays >= 0
        ? Math.min(raw.streakDays, 10000)
        : 0,
    lastReadDate:
      typeof raw.lastReadDate === 'string' && raw.lastReadDate.length <= 40
        ? raw.lastReadDate
        : null,
    spoilerShieldEnabled:
      typeof raw.spoilerShieldEnabled === 'boolean' ? raw.spoilerShieldEnabled : true,
    updatedAt:
      typeof raw.updatedAt === 'string' && raw.updatedAt.length <= 40
        ? raw.updatedAt
        : new Date().toISOString(),
    recentCompletions: cleanRecent,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    return sanitizeProgress(JSON.parse(raw) as Partial<UserProgress>);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getCurrentChapterId(book: BookData, completedIds: number[]): number {
  if (book.chapters.length === 0) return 1;
  const completedSet = new Set(completedIds);
  const nextChapter = book.chapters.find((ch) => !completedSet.has(ch.id));
  if (nextChapter) return nextChapter.id;
  return book.chapters[book.chapters.length - 1].id;
}

export function getHighestUnlockedChapterId(book: BookData, completedIds: number[]): number {
  if (book.chapters.length === 0) return 0;
  const currentId = getCurrentChapterId(book, completedIds);
  const maxCompleted = completedIds.length > 0 ? Math.max(...completedIds) : 0;
  return Math.max(currentId, maxCompleted);
}

export function getLastCompletedChapterId(completedIds: number[]): number | null {
  if (completedIds.length === 0) return null;
  return Math.max(...completedIds);
}

export function getRemainingAudioMinutes(book: BookData, completedIds: number[]): number {
  const completedSet = new Set(completedIds);
  return book.chapters.reduce(
    (sum, ch) => (completedSet.has(ch.id) ? sum : sum + ch.estAudioMinutes),
    0
  );
}

export function formatAudioDuration(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function getChaptersCompletedThisWeek(recentCompletions?: string[]): number {
  if (!recentCompletions || recentCompletions.length === 0) return 0;
  const today = getTodayIsoDate();
  const seenKeys = new Set<string>();
  for (const entry of recentCompletions) {
    const parts = entry.split(':');
    if (parts.length !== 2) continue;
    const [chId, dateStr] = parts;
    const daysAgo = getDaysBetweenDates(dateStr, today);
    if (daysAgo !== null && daysAgo >= 0 && daysAgo < 7) {
      seenKeys.add(chId);
    }
  }
  return seenKeys.size;
}

export function applyChapterCompletion(
  progress: UserProgress,
  chapterId: number,
  markComplete: boolean
): UserProgress {
  const existing = new Set(progress.completedChapters);
  const today = getTodayIsoDate();
  let nextRecent = [...progress.recentCompletions];
  let nextStreak = progress.streakDays;
  let nextLastReadDate = progress.lastReadDate;

  const entryPrefix = `${chapterId}:`;

  if (markComplete) {
    existing.add(chapterId);
    nextRecent = nextRecent.filter((e) => !e.startsWith(entryPrefix));
    nextRecent.push(`${entryPrefix}${today}`);
    if (nextRecent.length > 100) {
      nextRecent = nextRecent.slice(-100);
    }

    if (!progress.lastReadDate) {
      nextStreak = 1;
    } else {
      const gap = getDaysBetweenDates(progress.lastReadDate, today);
      if (gap === 0) {
        nextStreak = Math.max(1, progress.streakDays);
      } else if (gap === 1) {
        nextStreak = progress.streakDays + 1;
      } else if (gap !== null && gap > 1) {
        nextStreak = 1;
      }
    }
    nextLastReadDate = today;
  } else {
    existing.delete(chapterId);
    nextRecent = nextRecent.filter((e) => !e.startsWith(entryPrefix));
  }

  return {
    ...progress,
    completedChapters: Array.from(existing).sort((a, b) => a - b),
    streakDays: nextStreak,
    lastReadDate: nextLastReadDate,
    recentCompletions: nextRecent,
    updatedAt: new Date().toISOString(),
  };
}
