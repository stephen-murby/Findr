import { addDays, subDays } from 'date-fns';
import { getServerSession } from 'next-auth';

import { HomeShell } from '@/components/home/home-shell';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';

export default async function HomePage() {
  const now = new Date();
  const from = subDays(now, 7);
  const to = addDays(now, 90);
  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id ?? null;

  const events = await prisma.event.findMany({
    where: {
      startTime: {
        gte: from,
        lte: to
      }
    },
    include: {
      location: true,
      attendees: true,
      host: { select: { id: true, name: true, image: true } }
    },
    orderBy: { startTime: 'asc' }
  });

  return (
    <HomeShell
      initialEvents={events.map((event) => serializeEvent(event, currentUserId))}
      initialWindow={{ from: from.toISOString(), to: to.toISOString() }}
    />
  );
}
