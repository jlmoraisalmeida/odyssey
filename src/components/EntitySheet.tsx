import React, { useEffect } from 'react';
import { BookOpen, ShieldCheck, X } from 'lucide-react';
import type { CodexEntity } from '../types/book';
import { EntityTypeBadge } from './Badges';

interface EntitySheetProps {
  entity: CodexEntity | null;
  onClose: () => void;
}

export const EntitySheet: React.FC<EntitySheetProps> = ({ entity, onClose }) => {
  useEffect(() => {
    if (!entity) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entity, onClose]);

  if (!entity) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/72 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={entity.name}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#111922] border-t sm:border border-[#D4AF6A]/22 p-6 pb-safe shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#F0E8D8]/15 mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <EntityTypeBadge type={entity.type} />
              <span className="inline-flex items-center gap-1 text-[11px] text-[#9FB0BF]">
                <BookOpen className="w-3 h-3 text-[#D4AF6A]" />
                First in Book {entity.firstIntroducedChapter}
              </span>
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[#F0E8D8]">{entity.name}</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close entry"
            className="w-8 h-8 rounded-full bg-[#1C2733] text-[#9FB0BF] hover:text-[#F0E8D8] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#D9D1C3] leading-relaxed">{entity.spoilerFreeDesc}</p>

        <div className="mt-5 pt-3 border-t border-white/8 flex items-center gap-1.5 text-[11px] text-[#8FA2B2]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/90" />
          <span>Spoiler-free entry scoped to Book {entity.firstIntroducedChapter}.</span>
        </div>
      </div>
    </div>
  );
};
