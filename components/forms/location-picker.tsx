'use client';

import { useEffect, useMemo, useState } from 'react';

export interface LocationFormValues {
  id?: string;
  name: string;
  latitude: number;
  longitude: number;
  capacity?: number;
  indoor?: boolean;
  facilities: string[];
}

interface Props {
  value: LocationFormValues;
  onChange: (value: LocationFormValues) => void;
}

interface SearchResult {
  name: string;
  latitude: number;
  longitude: number;
}

const facilityOptions = ['toilets', 'bar', 'food', 'accessible'];

export function LocationPicker({ value, onChange }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length < 3) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const fetchLocations = async () => {
      try {
        const response = await fetch(`/api/locations/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal
        });
        const payload = await response.json();
        setResults(payload.locations ?? []);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error(error);
        }
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchLocations, 400);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  const selectedFacilities = useMemo(() => new Set(value.facilities), [value.facilities]);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <header>
        <h3 className="text-sm font-semibold text-slate-100">Location</h3>
        <p className="text-xs text-slate-400">Search for a venue or enter coordinates manually.</p>
      </header>
      <div className="space-y-3">
        <label className="block text-xs uppercase tracking-wide text-slate-400">
          Search
          <input
            type="text"
            placeholder="Croyde Bay..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
          />
        </label>
        {loading ? <p className="text-xs text-slate-500">Searching…</p> : null}
        {results.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {results.map((result) => (
              <li key={`${result.name}-${result.latitude}`}>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      name: result.name,
                      latitude: result.latitude,
                      longitude: result.longitude
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-left hover:border-primary"
                >
                  <p className="font-medium text-slate-100">{result.name}</p>
                  <p className="text-xs text-slate-400">
                    {result.latitude.toFixed(4)}, {result.longitude.toFixed(4)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Name
          <input
            type="text"
            value={value.name}
            onChange={(event) => onChange({ ...value, name: event.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
            required
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Capacity
          <input
            type="number"
            min={1}
            value={value.capacity ?? ''}
            onChange={(event) =>
              onChange({ ...value, capacity: event.target.value ? Number(event.target.value) : undefined })
            }
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Latitude
          <input
            type="number"
            step="0.0001"
            value={value.latitude}
            onChange={(event) => onChange({ ...value, latitude: Number(event.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
            required
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-slate-400">
          Longitude
          <input
            type="number"
            step="0.0001"
            value={value.longitude}
            onChange={(event) => onChange({ ...value, longitude: Number(event.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
            required
          />
        </label>
        <label className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
          <input
            type="checkbox"
            checked={value.indoor ?? false}
            onChange={(event) => onChange({ ...value, indoor: event.target.checked })}
          />
          Indoor venue
        </label>
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-slate-400">Facilities</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {facilityOptions.map((facility) => {
            const isSelected = selectedFacilities.has(facility);
            return (
              <button
                key={facility}
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    facilities: isSelected
                      ? value.facilities.filter((item) => item !== facility)
                      : [...value.facilities, facility]
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition ${
                  isSelected
                    ? 'border-primary bg-primary/20 text-primary'
                    : 'border-slate-700 text-slate-300 hover:border-primary hover:text-primary'
                }`}
              >
                {facility}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
