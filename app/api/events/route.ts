import { Prisma } from '@prisma/client';
import { addDays, subDays } from 'date-fns';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { logError } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { serializeEvent } from '@/lib/transformers';
import { eventSchema, filterSchema } from '@/lib/validation/event';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  const now = new Date();
  const session = await getServerSession(authOptions);
  const parsed = filterSchema.safeParse({
    bbox: params.bbox,
    types: params.type,
    from: params.from ?? subDays(now, 7).toISOString(),
    to: params.to ?? addDays(now, 90).toISOString()
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { bbox, types, from, to } = parsed.data;
  const where: Prisma.EventWhereInput = {
    startTime: {
      gte: from ? new Date(from) : undefined,
      lte: to ? new Date(to) : undefined
    }
  };

  if (types && types.length > 0) {
    where.type = { in: types };
  }

  if (bbox) {
    const [minLon, minLat, maxLon, maxLat] = bbox;
    where.location = {
      latitude: {
        gte: Math.min(minLat, maxLat),
        lte: Math.max(minLat, maxLat)
      },
      longitude: {
        gte: Math.min(minLon, maxLon),
        lte: Math.max(minLon, maxLon)
      }
    };
  }

  try {
    const events = await prisma.event.findMany({
      where,
      include: {
        location: true,
        attendees: true,
        host: {
          select: { id: true, name: true, image: true }
        }
      },
      orderBy: { startTime: 'asc' }
    });

    const userId = session?.user?.id ?? null;
    return NextResponse.json({ events: events.map((event) => serializeEvent(event, userId)) });
  } catch (error) {
    logError('Failed to fetch events', error);
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const json = await request.json();
  const parsed = eventSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { location, ...eventData } = parsed.data;

  try {
    const locationId = location.id
      ? location.id
      : (
          await prisma.location.create({
            data: {
              name: location.name,
              latitude: location.latitude,
              longitude: location.longitude,
              capacity: location.capacity,
              indoor: location.indoor,
              facilities: location.facilities
            }
          })
        ).id;

    const event = await prisma.event.create({
      data: {
        ...eventData,
        ticketCostGBP: eventData.ticketCostGBP
          ? new Prisma.Decimal(eventData.ticketCostGBP)
          : undefined,
        hostId: session.user.id,
        locationId
      },
      include: {
        location: true,
        attendees: true,
        host: { select: { id: true, name: true, image: true } }
      }
    });

    return NextResponse.json({ event: serializeEvent(event, session.user.id) }, { status: 201 });
  } catch (error) {
    logError('Failed to create event', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}
