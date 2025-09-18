import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { logError } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';
import { eventSchema } from '@/lib/validation/event';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  try {
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      include: {
        location: true,
        attendees: true,
        host: { select: { id: true, name: true, image: true } }
      }
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json({ event: serializeEvent(event, session?.user?.id ?? null) });
  } catch (error) {
    logError('Failed to fetch event', error);
    return NextResponse.json({ error: 'Failed to fetch event' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const existing = await prisma.event.findUnique({ where: { id: params.id } });

  if (!existing) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  if (existing.hostId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const json = await request.json();
  const parsed = eventSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { location, ...eventData } = parsed.data;

  try {
    let locationId = location.id ?? existing.locationId;

    if (!location.id) {
      const createdLocation = await prisma.location.create({
        data: {
          name: location.name,
          latitude: location.latitude,
          longitude: location.longitude,
          capacity: location.capacity,
          indoor: location.indoor,
          facilities: location.facilities
        }
      });
      locationId = createdLocation.id;
    } else if (location.id === existing.locationId) {
      await prisma.location.update({
        where: { id: existing.locationId },
        data: {
          name: location.name,
          latitude: location.latitude,
          longitude: location.longitude,
          capacity: location.capacity,
          indoor: location.indoor,
          facilities: location.facilities
        }
      });
    }

    const event = await prisma.event.update({
      where: { id: params.id },
      data: {
        ...eventData,
        ticketCostGBP: eventData.ticketCostGBP
          ? new Prisma.Decimal(eventData.ticketCostGBP)
          : null,
        locationId
      },
      include: {
        location: true,
        attendees: true,
        host: { select: { id: true, name: true, image: true } }
      }
    });

    return NextResponse.json({ event: serializeEvent(event, session.user.id) });
  } catch (error) {
    logError('Failed to update event', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const existing = await prisma.event.findUnique({ where: { id: params.id } });

  if (!existing) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }

  if (existing.hostId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await prisma.event.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    logError('Failed to delete event', error);
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 });
  }
}
