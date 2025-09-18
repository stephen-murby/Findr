'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { EventType } from '@prisma/client';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { type LocationFormValues,LocationPicker } from '@/components/forms/location-picker';
import { eventSchema } from '@/lib/validation/event';

export type EventFormValues = z.infer<typeof eventSchema>;

interface Props {
  initialValues?: Partial<EventFormValues>;
  onSubmit: (values: EventFormValues) => Promise<{ redirectTo?: string } | void>;
  submitLabel?: string;
  redirectTo?: string;
}

const defaultLocation: LocationFormValues = {
  name: '',
  latitude: 51.130985,
  longitude: -4.240429,
  capacity: undefined,
  indoor: undefined,
  facilities: []
};

export function EventForm({ initialValues, onSubmit, submitLabel = 'Save event', redirectTo }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      description: initialValues?.description ?? '',
      type: initialValues?.type ?? EventType.LIVE_MUSIC,
      startTime: initialValues?.startTime ? new Date(initialValues.startTime) : new Date(),
      endTime: initialValues?.endTime ? new Date(initialValues.endTime) : new Date(),
      capacity: initialValues?.capacity,
      ticketCostGBP: initialValues?.ticketCostGBP,
      location: initialValues?.location ?? defaultLocation
    }
  });

  const {
    handleSubmit,
    register,
    control,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = form;

  const location = watch('location');

  const handleLocationChange = (next: LocationFormValues) => {
    setValue('location', next, { shouldValidate: true });
  };

  const convertDate = (value: Date) => format(value, "yyyy-MM-dd'T'HH:mm");

  const submitHandler = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const result = await onSubmit(values);
      const destination = result?.redirectTo ?? redirectTo ?? '/';
      router.push(destination);
      router.refresh();
    } catch (error) {
      setServerError((error as Error).message);
    }
  });

  return (
    <form onSubmit={submitHandler} className="space-y-6">
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <header>
              <h2 className="text-lg font-semibold text-slate-100">Event details</h2>
              <p className="text-sm text-slate-400">Tell people why they should join.</p>
            </header>
            <label className="block text-xs uppercase tracking-wide text-slate-400">
              Name
              <input
                {...register('name')}
                type="text"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
                placeholder="Croyde Weekend Sessions"
              />
              {errors.name ? <span className="text-xs text-red-400">{errors.name.message}</span> : null}
            </label>
            <label className="block text-xs uppercase tracking-wide text-slate-400">
              Description (markdown supported)
              <textarea
                {...register('description')}
                className="mt-1 min-h-[160px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
                placeholder="Share the vibe, what to bring, and how to prepare."
              />
              {errors.description ? (
                <span className="text-xs text-red-400">{errors.description.message}</span>
              ) : null}
            </label>
            <label className="block text-xs uppercase tracking-wide text-slate-400">
              Type
              <select
                {...register('type')}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
              >
                {Object.values(EventType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <Controller
                control={control}
                name="startTime"
                render={({ field }) => (
                  <label className="block text-xs uppercase tracking-wide text-slate-400">
                    Start time
                    <input
                      type="datetime-local"
                      value={convertDate(field.value)}
                      onChange={(event) => field.onChange(new Date(event.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
                      required
                    />
                    {errors.startTime ? (
                      <span className="text-xs text-red-400">{errors.startTime.message}</span>
                    ) : null}
                  </label>
                )}
              />
              <Controller
                control={control}
                name="endTime"
                render={({ field }) => (
                  <label className="block text-xs uppercase tracking-wide text-slate-400">
                    End time
                    <input
                      type="datetime-local"
                      value={convertDate(field.value)}
                      onChange={(event) => field.onChange(new Date(event.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
                      required
                    />
                    {errors.endTime ? (
                      <span className="text-xs text-red-400">{errors.endTime.message}</span>
                    ) : null}
                  </label>
                )}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-xs uppercase tracking-wide text-slate-400">
                Capacity
                <input
                  type="number"
                  min={1}
                  {...register('capacity', { valueAsNumber: true })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
                />
                {errors.capacity ? (
                  <span className="text-xs text-red-400">{errors.capacity.message}</span>
                ) : null}
              </label>
              <label className="block text-xs uppercase tracking-wide text-slate-400">
                Ticket cost (£)
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  {...register('ticketCostGBP', { valueAsNumber: true })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
                />
                {errors.ticketCostGBP ? (
                  <span className="text-xs text-red-400">{errors.ticketCostGBP.message}</span>
                ) : null}
              </label>
            </div>
          </div>
          <LocationPicker value={location ?? defaultLocation} onChange={handleLocationChange} />
        </div>
        <aside className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300">
          <h3 className="text-base font-semibold text-slate-100">Publishing checklist</h3>
          <ul className="space-y-2 list-inside list-disc">
            <li>Make sure timings and capacity are accurate.</li>
            <li>Provide travel or accessibility info in the description.</li>
            <li>Once published you can edit later from your profile.</li>
          </ul>
          {serverError ? <p className="text-sm text-red-400">{serverError}</p> : null}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-card hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Saving…' : submitLabel}
          </button>
        </aside>
      </section>
    </form>
  );
}
