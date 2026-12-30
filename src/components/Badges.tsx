import React from 'react';
import { Crown, FastForward, Flame, MapPin, ScrollText, Sparkles, User } from 'lucide-react';
import type { EntityType, RelevanceRating } from '../types/book';

const RELEVANCE_CONFIG: Record<
  RelevanceRating,
  { label: string; classes: string; icon: React.ReactNode }
> = {
  decisive: {
    label: 'Key Turning Point',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
    icon: <Flame className="w-3 h-3 shrink-0" />,
  },
  high: {
    label: 'High Impact',
    classes: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    icon: <Sparkles className="w-3 h-3 shrink-0" />,
  },
  normal: {
    label: 'Standard Pace',
    classes: 'bg-slate-500/15 text-slate-300 border-slate-400/25',
    icon: null,
  },
  skippable: {
    label: 'Optional · Skim Safe',
    classes: 'bg-teal-500/14 text-teal-300 border-teal-400/30',
    icon: <FastForward className="w-3 h-3 shrink-0" />,
  },
};

export const RelevanceBadge: React.FC<{ rating: RelevanceRating; compact?: boolean }> = ({
  rating,
  compact = false,
}) => {
  const cfg = RELEVANCE_CONFIG[rating];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium tracking-tight ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      } ${cfg.classes}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};

const ENTITY_CONFIG: Record<
  EntityType,
  { label: string; classes: string; icon: React.ReactNode }
> = {
  person: {
    label: 'Person',
    classes: 'bg-sky-500/15 text-sky-200 border-sky-400/25',
    icon: <User className="w-3 h-3" />,
  },
  god: {
    label: 'God / Immortal',
    classes: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
    icon: <Crown className="w-3 h-3" />,
  },
  place: {
    label: 'Place',
    classes: 'bg-teal-500/15 text-teal-200 border-teal-400/25',
    icon: <MapPin className="w-3 h-3" />,
  },
  lore: {
    label: 'Lore & Relic',
    classes: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/25',
    icon: <ScrollText className="w-3 h-3" />,
  },
};

export const EntityTypeBadge: React.FC<{ type: EntityType }> = ({ type }) => {
  const cfg = ENTITY_CONFIG[type];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.classes}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};
