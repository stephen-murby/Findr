import { describe, expect, it } from 'vitest';

import { eventSchema, filterSchema } from '@/lib/validation/event';

describe('eventSchema', () => {
  it('validates a correct event payload', () => {
    const result = eventSchema.safeParse({
      name: 'Test event',
      description: 'Details',
      type: 'LIVE_MUSIC',
      startTime: new Date(),
      endTime: new Date(Date.now() + 60 * 60 * 1000),
      location: {
        name: 'Venue',
        latitude: 51,
        longitude: -4,
        facilities: []
      }
    });

    expect(result.success).toBe(true);
  });

  it('rejects when end time is before start', () => {
    const result = eventSchema.safeParse({
      name: 'Invalid',
      type: 'LIVE_MUSIC',
      startTime: new Date(),
      endTime: new Date(Date.now() - 1000),
      location: {
        name: 'Venue',
        latitude: 51,
        longitude: -4,
        facilities: []
      }
    });

    expect(result.success).toBe(false);
  });
});

describe('filterSchema', () => {
  it('parses csv type filters', () => {
    const result = filterSchema.parse({
      bbox: '-5,50,-4,51',
      types: 'LIVE_MUSIC,SPORTS',
      from: new Date().toISOString(),
      to: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    });

    expect(result.types).toEqual(['LIVE_MUSIC', 'SPORTS']);
  });
});
