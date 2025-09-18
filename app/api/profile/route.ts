import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { logError } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';
import { profileUpdateSchema } from '@/lib/validation/profile';

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        hostedEvents: {
          include: {
            attendees: true,
            location: true,
            host: { select: { id: true, name: true, image: true } }
          },
          orderBy: { startTime: 'asc' }
        },
        attending: {
          include: {
            event: {
              include: {
                attendees: true,
                location: true,
                host: { select: { id: true, name: true, image: true } }
              }
            }
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userId = session.user.id;
    const hosted = user.hostedEvents.map((event) => serializeEvent(event, userId));
    const attending = user.attending.map((attendance) => serializeEvent(attendance.event, userId));

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image
      },
      hosted,
      attending
    });
  } catch (error) {
    logError('Failed to fetch profile', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const json = await request.json();
  const parsed = profileUpdateSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: parsed.data.name,
        image: parsed.data.image
      }
    });

    return NextResponse.json({
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        image: updated.image
      }
    });
  } catch (error) {
    logError('Failed to update profile', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
