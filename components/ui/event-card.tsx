import { format } from 'date-fns';
import Link from 'next/link';

import type { EventSummary } from '@/types/events';

interface Props {
  event: EventSummary;
}

const typeLabel = (type: string) => type.replace('_', ' ');

export function EventCard({ event }: Props) {
  const start = format(new Date(event.startTime), 'EEE d MMM, HH:mm');
  const end = format(new Date(event.endTime), 'EEE d MMM, HH:mm');

  return (
    <article className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-card">
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-primary">{typeLabel(event.type)}</p>
          <h3 className="text-lg font-semibold text-slate-100">{event.name}</h3>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs text-slate-400">
          <span>{event.attendeeCount} attending</span>
          {event.isAttending ? (
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
              You&apos;re going
            </span>
          ) : null}
        </div>
      </header>
      <p className="text-sm text-slate-300">
        {start} – {end}
      </p>
      <p className="text-sm font-medium text-slate-200">{event.location.name}</p>
      <p className="text-xs text-slate-400">Hosted by {event.host.name ?? 'Unknown host'}</p>
      <div className="flex items-center justify-between text-sm text-slate-300">
        {event.ticketCostGBP ? <span>£{event.ticketCostGBP.toFixed(2)}</span> : <span>Free</span>}
        <div className="flex items-center gap-2">
          <Link href={`/events/${event.id}`} className="text-primary underline">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
