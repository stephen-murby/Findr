'use client';

import { EventType } from '@prisma/client';
import React from 'react';
import { useMemo } from 'react';

interface Props {
  selected: EventType[];
  onChange: (types: EventType[]) => void;
}

const labels: Record<EventType, string> = {
  [EventType.LIVE_MUSIC]: 'Live music',
  [EventType.CRAFT]: 'Craft',
  [EventType.SPORTS]: 'Sports',
  [EventType.FOOD_DRINK]: 'Food & drink',
  [EventType.THEATRE]: 'Theatre',
  [EventType.FAMILY]: 'Family',
  [EventType.OTHER]: 'Other'
};

export function EventTypeFilter({ selected, onChange }: Props) {
  const types = useMemo(() => Object.values(EventType), []);

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by event type">
      {types.map((type) => {
        const isActive = selected.includes(type);
        return (
          <button
            key={type}
            type="button"
            className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition ${
              isActive
                ? 'border-primary bg-primary/20 text-primary'
                : 'border-slate-700 text-slate-300 hover:border-primary hover:text-primary'
            }`}
            onClick={() =>
              isActive ? onChange(selected.filter((value) => value !== type)) : onChange([...selected, type])
            }
          >
            {labels[type]}
          </button>
        );
      })}
    </div>
  );
}
