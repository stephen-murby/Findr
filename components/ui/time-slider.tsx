'use client';

import { addDays, differenceInDays, isBefore, subDays } from 'date-fns';
import React from 'react';
import { useEffect, useMemo, useState } from 'react';

export interface TimeWindow {
  from: Date;
  to: Date;
}

interface Props {
  onChange: (window: TimeWindow) => void;
  initialWindow?: TimeWindow;
}

export function TimeSlider({ onChange, initialWindow }: Props) {
  const now = useMemo(() => new Date(), []);
  const [daysAhead, setDaysAhead] = useState(() => {
    if (!initialWindow) {
      return 14;
    }
    return Math.min(90, Math.max(1, differenceInDays(initialWindow.to, now)));
  });
  const [includePastWeek, setIncludePastWeek] = useState(() => {
    if (!initialWindow) {
      return true;
    }
    return isBefore(initialWindow.from, now);
  });

  useEffect(() => {
    const current = new Date();
    const from = includePastWeek ? subDays(current, 7) : current;
    const to = addDays(current, daysAhead);
    onChange({ from, to });
  }, [daysAhead, includePastWeek, onChange]);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-sm">
      <header className="flex items-center justify-between">
        <span className="font-semibold text-slate-100">Time window</span>
        <span className="text-xs text-slate-400">Next {daysAhead} day(s)</span>
      </header>
      <input
        type="range"
        min={1}
        max={90}
        value={daysAhead}
        onChange={(event) => setDaysAhead(Number(event.target.value))}
        aria-label="Select days ahead"
        className="w-full accent-primary"
      />
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={includePastWeek}
          onChange={(event) => setIncludePastWeek(event.target.checked)}
        />
        Include past week
      </label>
    </section>
  );
}
