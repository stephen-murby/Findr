import type { Attendance, Event, Location, User } from '@prisma/client';

import type { EventSummary } from '@/types/events';

export interface EventWithRelations extends Event {
  location: Location;
  host: Pick<User, 'id' | 'name' | 'image'>;
  attendees: Attendance[];
}

export const serializeEvent = (
  event: EventWithRelations,
  currentUserId?: string | null
): EventSummary => {
  const { attendees, ...rest } = event;
  const isAttending = currentUserId
    ? attendees.some((attendance) => attendance.userId === currentUserId)
    : false;

  return {
    id: rest.id,
    name: rest.name,
    description: rest.description,
    startTime: rest.startTime.toISOString(),
    endTime: rest.endTime.toISOString(),
    type: rest.type,
    capacity: rest.capacity ?? null,
    ticketCostGBP: rest.ticketCostGBP ? Number(rest.ticketCostGBP) : null,
    attendeeCount: attendees.length,
    isAttending,
    host: event.host,
    location: {
      id: event.location.id,
      name: event.location.name,
      latitude: event.location.latitude,
      longitude: event.location.longitude,
      capacity: event.location.capacity ?? undefined,
      indoor: event.location.indoor ?? undefined,
      facilities: event.location.facilities ?? []
    }
  };
};
