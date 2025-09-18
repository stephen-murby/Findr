import { format } from 'date-fns';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';

import { ProfileForm } from '@/components/profile/profile-form';
import { EventCard } from '@/components/ui/event-card';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/signin');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      hostedEvents: {
        include: {
          location: true,
          attendees: true,
          host: { select: { id: true, name: true, image: true } }
        },
        orderBy: { startTime: 'asc' }
      },
      attending: {
        include: {
          event: {
            include: {
              location: true,
              attendees: true,
              host: { select: { id: true, name: true, image: true } }
            }
          }
        }
      }
    }
  });

  if (!user) {
    redirect('/');
  }

  const userId = session.user.id;
  const hosted = user.hostedEvents.map((event) => serializeEvent(event, userId));
  const attending = user.attending.map((attendance) => serializeEvent(attendance.event, userId));

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-10">
      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <header className="flex flex-col gap-2 rounded-3xl border border-slate-800 bg-slate-900/60 p-8">
          <h1 className="text-3xl font-semibold text-slate-100">{user.name ?? 'Your profile'}</h1>
          <p className="text-sm text-slate-400">Joined {format(user.createdAt, 'MMMM yyyy')}</p>
          <p className="text-sm text-slate-400">{user.email}</p>
        </header>
        <ProfileForm defaultValues={{ name: user.name ?? '', image: user.image ?? '' }} />
      </section>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-100">Hosted events</h2>
          <a href="/events/new" className="text-sm text-primary underline">
            Create new
          </a>
        </div>
        {hosted.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-sm text-slate-400">
            You haven&apos;t hosted any events yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {hosted.map((event) => (
              <div key={event.id} className="space-y-2">
                <EventCard event={event} />
                <div className="flex gap-3 text-xs">
                  <a href={`/events/${event.id}/edit`} className="text-primary underline">
                    Edit
                  </a>
                  <a href={`/events/${event.id}`} className="text-slate-400 underline">
                    View
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-100">Attending</h2>
        {attending.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-sm text-slate-400">
            You&apos;re not attending any events yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {attending.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
