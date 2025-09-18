'use client';

import { EventForm, type EventFormValues } from '@/components/forms/event-form';

const createEvent = async (values: EventFormValues) => {
  const response = await fetch('/api/events', {
    method: 'POST',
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
    throw new Error(payload.error ?? 'Failed to create event');
  }

  const data = await response.json();
  return data.event as { id: string };
};

export function CreateEventForm() {
  const handleSubmit = async (values: EventFormValues) => {
    const event = await createEvent(values);
    return { redirectTo: `/events/${event.id}` };
  };

  return <EventForm onSubmit={handleSubmit} submitLabel="Publish event" />;
}
