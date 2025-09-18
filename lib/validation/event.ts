import { EventType } from '@prisma/client';
import { z } from 'zod';

export const locationSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  capacity: z.number().int().positive().optional(),
  indoor: z.boolean().optional(),
  facilities: z.array(z.string()).default([])
});

export const eventSchema = z
  .object({
    name: z.string().min(3),
    description: z.string().max(5000).optional().or(z.literal('')),
    type: z.nativeEnum(EventType),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
    capacity: z.number().int().positive().optional(),
    ticketCostGBP: z.coerce
      .number({ invalid_type_error: 'Ticket cost must be a number' })
      .nonnegative()
      .optional(),
    location: locationSchema
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'End time must be after start time',
    path: ['endTime']
  });

export const filterSchema = z.object({
  bbox: z
    .string()
    .optional()
    .transform((bbox) => bbox?.split(',').map((value) => Number(value)) ?? undefined)
    .refine((bbox) => !bbox || bbox.length === 4, {
      message: 'Bounding box must have four comma separated numbers'
    })
    .refine((bbox) => !bbox || bbox.every((value) => Number.isFinite(value)), {
      message: 'Bounding box must use numeric coordinates'
    }),
  types: z
    .string()
    .optional()
    .transform((types) => types?.split(',').filter(Boolean) ?? [])
    .pipe(z.array(z.nativeEnum(EventType)).optional()),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});

export const attendSchema = z.object({
  eventId: z.string(),
  userId: z.string()
});
