import odysseyRaw from './odyssey.json';
import type { BookData } from '../types/book';

export const ODYSSEY_BOOK = odysseyRaw as BookData;

const ROMAN_PARTS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

export function toPartRoman(part: number): string {
  return ROMAN_PARTS[part] || String(part);
}
