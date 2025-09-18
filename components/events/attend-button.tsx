'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signIn, useSession } from 'next-auth/react';
import { useState } from 'react';

interface Props {
  eventId: string;
  initialAttending: boolean;
  initialCount: number;
  capacity?: number | null;
  variant?: 'default' | 'compact';
  showCount?: boolean;
  attendLabel?: string;
  leaveLabel?: string;
  onStateChange?: (state: { attending: boolean; count: number }) => void;
}

export function AttendButton({
  eventId,
  initialAttending,
  initialCount,
  capacity,
  variant = 'default',
  showCount = true,
  attendLabel = 'Attend event',
  leaveLabel = 'Leave event',
  onStateChange
}: Props) {
  const { status } = useSession();
  const [attending, setAttending] = useState(initialAttending);
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const attendMutation = useMutation({
    mutationFn: async (nextState: boolean) => {
      const method = nextState ? 'POST' : 'DELETE';
      const response = await fetch(`/api/events/${eventId}/attend`, { method });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? 'Failed to update attendance');
      }
      return nextState;
    },
    onMutate: async (nextState) => {
      setError(null);
      const previous = attending;
      const previousCount = count;
      setAttending(nextState);
      const nextCount = Math.max(0, previousCount + (nextState ? 1 : -1));
      setCount(nextCount);
      onStateChange?.({ attending: nextState, count: nextCount });
      return { previous, previousCount };
    },
    onError: (mutationError, _variables, context) => {
      if (context) {
        setAttending(context.previous);
        setCount(context.previousCount);
        onStateChange?.({ attending: context.previous, count: context.previousCount });
      }
      setError((mutationError as Error).message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] }).catch(() => {
        // ignore cache errors
      });
    }
  });

  const handleClick = () => {
    if (status !== 'authenticated') {
      signIn();
      return;
    }

    if (capacity && !attending && count >= capacity) {
      setError('This event is at capacity.');
      return;
    }

    attendMutation.mutate(!attending);
  };

  const containerClasses =
    variant === 'compact' ? 'flex flex-col items-start space-y-1' : 'space-y-2';
  const buttonClasses =
    variant === 'compact'
      ? `rounded-full px-3 py-1 text-xs font-semibold shadow-card transition ${
          attending
            ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
            : 'bg-primary text-white hover:bg-primary/90'
        }`
      : `rounded-full px-6 py-2 text-sm font-semibold shadow-card transition ${
          attending
            ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
            : 'bg-primary text-white hover:bg-primary/90'
        }`;
  const label = attending ? leaveLabel : attendLabel;

  return (
    <div className={containerClasses}>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        {label}
      </button>
      {showCount ? <p className="text-xs text-slate-400">{count} attending</p> : null}
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
