import { describe, expect, it } from 'vitest';

import { profileUpdateSchema } from '@/lib/validation/profile';

describe('profileUpdateSchema', () => {
  it('accepts valid profile data', () => {
    const result = profileUpdateSchema.safeParse({
      name: 'Findr Fan',
      image: 'https://example.com/avatar.png'
    });

    expect(result.success).toBe(true);
    expect(result.success && result.data.image).toBe('https://example.com/avatar.png');
  });

  it('allows clearing the profile image', () => {
    const result = profileUpdateSchema.parse({
      name: 'Findr Fan',
      image: ''
    });

    expect(result.image).toBeNull();
  });

  it('rejects invalid URLs', () => {
    const result = profileUpdateSchema.safeParse({
      name: 'Findr Fan',
      image: 'ftp://avatar'
    });

    expect(result.success).toBe(false);
  });
});
