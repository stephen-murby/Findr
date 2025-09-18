'use client';

import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { AttendButton } from '@/components/events/attend-button';
import type { EventSummary } from '@/types/events';

interface Props {
  event: EventSummary;
  onFocus?: () => void;
}

export function EventPreviewCard({ event, onFocus }: Props) {
  const router = useRouter();

  const handleViewDetails = useCallback(() => {
    onFocus?.();
    router.push(`/events/${event.id}`);
  }, [event.id, onFocus, router]);

  const start = format(new Date(event.startTime), 'EEE d MMM, HH:mm');
  const end = format(new Date(event.endTime), 'EEE d MMM, HH:mm');

  const handleShare = async () => {
    const url = `${window.location.origin}/events/${event.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.name,
          text: `${event.name} at ${event.location.name}`,
          url
        });
      } catch (error) {
        console.error(error);
      }
    } else {
      await navigator.clipboard.writeText(url);
      alert('Link copied to clipboard');
    }
  };

  return (
    <article className="space-y-3">
      <header>
        <p className="text-xs uppercase tracking-wide text-primary">{event.type.replace('_', ' ')}</p>
        <h3 className="text-lg font-semibold text-slate-50">{event.name}</h3>
      </header>
      <div className="space-y-2 text-sm text-slate-300">
        <p>
          {start} - {end}
        </p>
        <p className="font-medium text-slate-200">{event.location.name}</p>
        <p>{event.attendeeCount} attending</p>
        {event.ticketCostGBP ? <p>£{event.ticketCostGBP.toFixed(2)} entry</p> : <p>Free entry</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <AttendButton
          eventId={event.id}
          initialAttending={event.isAttending}
          initialCount={event.attendeeCount}
          capacity={event.capacity}
          variant="compact"
          showCount={false}
          attendLabel="Attend"
          leaveLabel="Leave"
        />
        <button
          type="button"
          onClick={handleShare}
          className="rounded-full border border-slate-600 px-3 py-1 text-xs uppercase tracking-wide text-slate-300 hover:border-primary hover:text-primary"
        >
          Share
        </button>
        <button
          type="button"
          onClick={handleViewDetails}
          className="rounded-full bg-primary px-4 py-1 text-sm font-semibold text-white shadow-card hover:bg-primary/90"
        >
          View details
        </button>
        <Link href={`/events/${event.id}`} className="text-xs text-slate-400 underline">
          Open in tab
        </Link>
      </div>
    </article>
  );
}
