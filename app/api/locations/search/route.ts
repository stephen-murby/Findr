import { NextResponse } from 'next/server';

import { logError } from '@/lib/logger';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get('q');

  if (!query) {
    return NextResponse.json({ error: 'Missing query' }, { status: 400 });
  }

  try {
    const response = await fetch(
      `${NOMINATIM_URL}?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'Findr/1.0 (+https://findr.local)'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Geocoding failed');
    }

    const payload = (await response.json()) as Array<{ [key: string]: unknown }>;

    const results = payload.map((item) => ({
      name: String(item.display_name),
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      type: item.type
    }));

    return NextResponse.json({ locations: results });
  } catch (error) {
    logError('Failed to fetch locations', error);
    return NextResponse.json({ error: 'Failed to search locations' }, { status: 500 });
  }
}
