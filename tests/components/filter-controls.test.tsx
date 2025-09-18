import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { EventTypeFilter } from '@/components/ui/event-type-filter';
import { TimeSlider } from '@/components/ui/time-slider';

describe('EventTypeFilter', () => {
  it('toggles event types', () => {
    const handleChange = vi.fn();
    render(<EventTypeFilter selected={[]} onChange={handleChange} />);

    const button = screen.getByRole('button', { name: /live music/i });
    fireEvent.click(button);

    expect(handleChange).toHaveBeenCalledWith(['LIVE_MUSIC']);
  });
});

describe('TimeSlider', () => {
  it('emits time window on change', () => {
    const handleChange = vi.fn();
    render(<TimeSlider onChange={handleChange} />);

    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '30' } });

    expect(handleChange).toHaveBeenCalled();
  });
});
