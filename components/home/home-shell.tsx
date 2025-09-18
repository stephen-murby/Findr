'use client';

import { EventType } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { type Bounds, EventMap } from '@/components/map/EventMap';
import { EventCard } from '@/components/ui/event-card';
import { EventTypeFilter } from '@/components/ui/event-type-filter';
import { TimeSlider, type TimeWindow } from '@/components/ui/time-slider';
import type { EventSummary } from '@/types/events';

interface Props {
  initialEvents: EventSummary[];
  initialWindow: { from: string; to: string };
}

const buildQueryString = (params: Record<string, string | null>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      search.set(key, value);
    }
  });
  return search.toString();
};

export function HomeShell({ initialEvents, initialWindow }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedTypes, setSelectedTypes] = useState<EventType[]>(() => {
    const param = searchParams.get('type');
    if (!param) return [];
    return param.split(',').filter((value): value is EventType => value in EventType) as EventType[];
  });
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [timeWindow, setTimeWindow] = useState<{ from: string; to: string }>(initialWindow);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ name: string; latitude: number; longitude: number }>>([]);
  const [focus, setFocus] = useState<{ latitude: number; longitude: number } | null>(null);

  const queryKey = useMemo(
    () => [
      'events',
      {
        bounds,
        selectedTypes,
        timeWindow
      }
    ],
    [bounds, selectedTypes, timeWindow]
  );

  const { data: events = initialEvents, isFetching } = useQuery<EventSummary[]>({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (bounds) {
        params.set(
          'bbox',
          [bounds.minLon, bounds.minLat, bounds.maxLon, bounds.maxLat].map((value) => value.toFixed(6)).join(',')
        );
      }
      if (selectedTypes.length > 0) {
        params.set('type', selectedTypes.join(','));
      }
      params.set('from', timeWindow.from);
      params.set('to', timeWindow.to);

      const response = await fetch(`/api/events?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to load events');
      }
      const payload = await response.json();
      return payload.events as EventSummary[];
    },
    initialData: () => initialEvents,
    staleTime: 1000 * 30
  });

  useEffect(() => {
    const url = buildQueryString({
      type: selectedTypes.length ? selectedTypes.join(',') : null,
      from: timeWindow.from,
      to: timeWindow.to
    });
    router.replace(url ? `${pathname}?${url}` : pathname, { scroll: false });
  }, [pathname, router, selectedTypes, timeWindow]);

  useEffect(() => {
    if (searchQuery.length < 3) {
      setSearchResults([]);
      return;
    }

    const controller = new AbortController();

    const fetchLocations = async () => {
      try {
        const response = await fetch(`/api/locations/search?q=${encodeURIComponent(searchQuery)}`, {
          signal: controller.signal
        });
        const payload = await response.json();
        setSearchResults(payload.locations ?? []);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error(error);
        }
      }
    };

    const timeout = setTimeout(fetchLocations, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [searchQuery]);

  const handleTimeChange = useCallback(
    (window: TimeWindow) => {
      setTimeWindow({ from: window.from.toISOString(), to: window.to.toISOString() });
    },
    [setTimeWindow]
  );

  return (
    <div className="grid min-h-[calc(100vh-120px)] grid-cols-1 gap-6 p-6 lg:grid-cols-[2fr_1fr]">
      <div className="relative h-[70vh] overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 lg:h-full">
        <div className="absolute left-6 top-6 z-30 w-80 max-w-full space-y-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 backdrop-blur">
          <div>
            <label className="text-xs uppercase tracking-wide text-slate-400" htmlFor="map-search">
              Search places
            </label>
            <input
              id="map-search"
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Croyde Bay, Devon…"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
            />
            {searchResults.length > 0 ? (
              <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/90 p-2 text-sm">
                {searchResults.map((result) => (
                  <li key={`${result.name}-${result.latitude}`}>
                    <button
                      type="button"
                      className="w-full rounded-lg px-2 py-1 text-left text-slate-200 hover:bg-primary/10"
                      onClick={() => {
                        setFocus({ latitude: result.latitude, longitude: result.longitude });
                        setSearchQuery(result.name);
                        setSearchResults([]);
                      }}
                    >
                      <p className="font-medium">{result.name}</p>
                      <p className="text-xs text-slate-400">
                        {result.latitude.toFixed(4)}, {result.longitude.toFixed(4)}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <EventTypeFilter selected={selectedTypes} onChange={setSelectedTypes} />
          <TimeSlider
            onChange={handleTimeChange}
            initialWindow={{ from: new Date(initialWindow.from), to: new Date(initialWindow.to) }}
          />
        </div>
        <EventMap events={events} onBoundsChange={setBounds} onEventFocus={(event) => setFocus(event.location)} focus={focus} />
      </div>
      <aside className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">Events in view</h2>
          {isFetching ? <span className="text-xs text-slate-400">Refreshing…</span> : null}
        </div>
        {events.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-sm text-slate-400">
            No events match the filters. Try widening your search window or clearing filters.
          </p>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
