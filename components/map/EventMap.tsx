'use client';

import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';

import { EventPreviewCard } from '@/components/ui/event-preview-card';
import type { EventSummary } from '@/types/events';

export interface Bounds {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
}

interface Props {
  events: EventSummary[];
  onBoundsChange?: (bounds: Bounds) => void;
  onEventFocus?: (event: EventSummary) => void;
  focus?: {
    latitude: number;
    longitude: number;
  } | null;
}

const createIcon = () =>
  L.divIcon({
    className: 'findr-marker',
    html: '<div class="h-4 w-4 rounded-full border-2 border-white bg-primary shadow-lg"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });

const icon = createIcon();

const MapEventListener = ({ onBoundsChange }: { onBoundsChange?: (bounds: Bounds) => void }) => {
  useMapEvents({
    load: (event) => {
      const bounds = event.target.getBounds();
      onBoundsChange?.({
        minLat: bounds.getSouth(),
        maxLat: bounds.getNorth(),
        minLon: bounds.getWest(),
        maxLon: bounds.getEast()
      });
    },
    moveend: (event) => {
      const bounds = event.target.getBounds();
      onBoundsChange?.({
        minLat: bounds.getSouth(),
        maxLat: bounds.getNorth(),
        minLon: bounds.getWest(),
        maxLon: bounds.getEast()
      });
    }
  });
  return null;
};

const MapFocus = ({ focus }: { focus?: { latitude: number; longitude: number } | null }) => {
  const map = useMap();

  useEffect(() => {
    if (focus) {
      map.flyTo([focus.latitude, focus.longitude], 13, { duration: 0.8 });
    }
  }, [focus, map]);

  return null;
};

export function EventMap({ events, onBoundsChange, onEventFocus, focus }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const markers = useMemo(
    () =>
      events.map((event) => (
        <Marker key={event.id} position={[event.location.latitude, event.location.longitude]} icon={icon}>
          <Popup minWidth={320} maxWidth={360} className="rounded-xl">
            <EventPreviewCard event={event} onFocus={() => onEventFocus?.(event)} />
          </Popup>
        </Marker>
      )),
    [events, onEventFocus]
  );

  if (!mounted) {
    return <div className="flex h-full items-center justify-center text-sm text-slate-400">Loading map…</div>;
  }

  return (
    <MapContainer
      center={[51.130985, -4.240429]}
      zoom={7}
      className="h-full w-full"
      scrollWheelZoom
      preferCanvas
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <MapFocus focus={focus} />
      <MapEventListener onBoundsChange={onBoundsChange} />
      <MarkerClusterGroup chunkedLoading maxClusterRadius={60}>
        {markers}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
