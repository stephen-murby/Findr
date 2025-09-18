import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';

import { UpdateEventForm } from '@/components/forms/update-event-form';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';
export default async function EditEventPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/signin');
  }

  const event = await prisma.event.findUnique({
    where: { id: params.id },
    include: {
      location: true,
      attendees: true,
      host: { select: { id: true, name: true, image: true } }
    }
  });

  if (!event) {
    redirect('/');
  }

  if (event.hostId !== session.user.id) {
    redirect(`/events/${event.id}`);
  }

  const serialized = serializeEvent(event, session.user.id);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-slate-100">Edit event</h1>
      <div className="mt-8">
        <UpdateEventForm event={serialized} />
      </div>
    </div>
  );
}
