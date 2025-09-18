import { z } from 'zod';

export const profileUpdateSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  image: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))
    .refine(
      (value) => value === null || /^https?:\/\//.test(value),
      'Image must be a valid URL'
    )
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
