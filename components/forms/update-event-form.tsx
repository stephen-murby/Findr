'use client';

import { EventForm, type EventFormValues } from '@/components/forms/event-form';
import type { EventSummary } from '@/types/events';

interface Props {
  event: EventSummary;
}

const updateEvent = async (eventId: string, values: EventFormValues) => {
  const response = await fetch(`/api/events/${eventId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ...values,
      startTime: values.startTime.toISOString(),
      endTime: values.endTime.toISOString()
    })
  });

  if (!response.ok) {
    const payload = await response.json();
    throw new Error(payload.error ?? 'Failed to update event');
  }
};

export function UpdateEventForm({ event }: Props) {
  const handleSubmit = async (values: EventFormValues) => {
    await updateEvent(event.id, values);
    return { redirectTo: `/events/${event.id}` };
  };

  return (
    <EventForm
      onSubmit={handleSubmit}
      submitLabel="Update event"
      redirectTo={`/events/${event.id}`}
      initialValues={{
        ...event,
        description: event.description ?? '',
        startTime: new Date(event.startTime),
        endTime: new Date(event.endTime),
        capacity: event.capacity ?? undefined,
        ticketCostGBP: event.ticketCostGBP ?? undefined,
        location: {
          ...event.location,
          capacity: event.location.capacity ?? undefined,
          indoor: event.location.indoor ?? undefined
        }
      }}
    />
  );
}
