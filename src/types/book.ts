export type BookId = 'odyssey';

export type RelevanceRating = 'skippable' | 'normal' | 'high' | 'decisive';

export type EntityType = 'person' | 'god' | 'place' | 'lore';

export interface BeforeYouRead {
  hook: string;
  remember: string[];
  watchOut: string;
}

export interface AfterYouRead {
  summary: string[];
  connects: string;
}

export interface Chapter {
  id: number;
  bookPart: number;
  chapterNumber: number;
  title: string;
  estAudioMinutes: number;
  arc: string;
  routeStop: string;
  relevance: RelevanceRating;
  beforeYouRead: BeforeYouRead;
  afterYouRead: AfterYouRead;
  entitiesIntroduced: string[];
}

export interface CodexEntity {
  name: string;
  type: EntityType;
  firstIntroducedChapter: number;
  spoilerFreeDesc: string;
}

export interface BookData {
  bookId: BookId;
  title: string;
  subtitle?: string;
  shortTitle: string;
  estTotalHours?: string;
  partTitles: Record<number, string>;
  chapters: Chapter[];
  entities: Record<string, CodexEntity>;
}

export interface UserProgress {
  completedChapters: number[];
  streakDays: number;
  lastReadDate: string | null;
  spoilerShieldEnabled: boolean;
  updatedAt: string;
  recentCompletions: string[];
}
