import { format, intervalToDuration } from 'date-fns';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { AttendButton } from '@/components/events/attend-button';
import { EventMap } from '@/components/map/EventMap';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';

const formatDuration = (start: Date, end: Date) => {
  const duration = intervalToDuration({ start, end });
  const parts = [] as string[];
  if (duration.hours) parts.push(`${duration.hours}h`);
  if (duration.minutes) parts.push(`${duration.minutes}m`);
  return parts.join(' ');
};

export default async function EventPage({ params }: { params: { id: string } }) {
  const event = await prisma.event.findUnique({
    where: { id: params.id },
    include: {
      location: true,
      attendees: {
        include: {
          user: {
            select: { id: true, name: true, image: true }
          }
        }
      },
      host: { select: { id: true, name: true, image: true } }
    }
  });

  if (!event) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  const serialized = serializeEvent(event, session?.user?.id ?? null);
  const start = new Date(serialized.startTime);
  const end = new Date(serialized.endTime);
  const duration = formatDuration(start, end);

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 lg:grid-cols-[2fr_1fr]">
      <article className="space-y-6">
        <header className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-8">
          <p className="text-xs uppercase tracking-wide text-primary">{serialized.type.replace('_', ' ')}</p>
          <h1 className="text-3xl font-semibold text-slate-100">{serialized.name}</h1>
          <p className="text-sm text-slate-300">
            {format(start, 'EEEE d MMM yyyy, HH:mm')} → {format(end, 'HH:mm')} ({duration})
          </p>
          <div className="flex flex-wrap gap-2 text-sm text-slate-300">
            <span className="rounded-full border border-slate-700 px-3 py-1">
              Hosted by {serialized.host.name ?? 'Unknown host'}
            </span>
            {serialized.capacity ? (
              <span className="rounded-full border border-slate-700 px-3 py-1">
                Capacity {serialized.capacity}
              </span>
            ) : null}
            {serialized.ticketCostGBP ? (
              <span className="rounded-full border border-slate-700 px-3 py-1">
                £{serialized.ticketCostGBP.toFixed(2)}
              </span>
            ) : (
              <span className="rounded-full border border-slate-700 px-3 py-1">Free entry</span>
            )}
          </div>
        </header>
        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-sm leading-relaxed text-slate-200">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{serialized.description ?? 'No description yet.'}</ReactMarkdown>
        </section>
        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8">
          <h2 className="text-lg font-semibold text-slate-100">Location</h2>
          <p className="mt-2 text-sm text-slate-300">{serialized.location.name}</p>
          <p className="text-xs text-slate-500">
            {serialized.location.latitude.toFixed(4)}, {serialized.location.longitude.toFixed(4)}
          </p>
          {serialized.location.facilities.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
              {serialized.location.facilities.map((facility) => (
                <span key={facility} className="rounded-full border border-slate-700 px-3 py-1">
                  {facility}
                </span>
              ))}
            </div>
          ) : null}
          <div className="mt-6 h-72 overflow-hidden rounded-2xl border border-slate-800">
            <EventMap
              events={[serialized]}
              focus={{ latitude: serialized.location.latitude, longitude: serialized.location.longitude }}
            />
          </div>
        </section>
      </article>
      <aside className="space-y-6">
        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
          <AttendButton
            eventId={serialized.id}
            initialAttending={serialized.isAttending}
            initialCount={serialized.attendeeCount}
            capacity={serialized.capacity}
          />
        </section>
        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
          <h3 className="text-sm font-semibold text-slate-100">Attendees</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            {event.attendees.length === 0 ? <li>No attendees yet.</li> : null}
            {event.attendees.map((attendance) => (
              <li key={attendance.id} className="flex items-center gap-3">
                {attendance.user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={attendance.user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs uppercase text-slate-300">
                    {attendance.user.name?.[0] ?? '?'}
                  </span>
                )}
                <span>{attendance.user.name ?? 'Findr member'}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
