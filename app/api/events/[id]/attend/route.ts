import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { logError } from '@/lib/logger';
import { prisma } from '@/lib/prisma';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  try {
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      include: { attendees: true }
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    if (event.capacity && event.attendees.length >= event.capacity) {
      return NextResponse.json({ error: 'Event is at capacity' }, { status: 400 });
    }

    await prisma.attendance.create({
      data: {
        eventId: params.id,
        userId: session.user.id
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return NextResponse.json({ error: 'Already attending' }, { status: 400 });
    }

    logError('Failed to attend event', error);
    return NextResponse.json({ error: 'Failed to attend event' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  try {
    await prisma.attendance.delete({
      where: {
        userId_eventId: {
          userId: session.user.id,
          eventId: params.id
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logError('Failed to unattend event', error);
    return NextResponse.json({ error: 'Failed to unattend event' }, { status: 500 });
  }
}
