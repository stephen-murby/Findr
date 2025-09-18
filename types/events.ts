import { EventType } from '@prisma/client';

export interface EventSummary {
  id: string;
  name: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  type: EventType;
  capacity: number | null;
  ticketCostGBP: number | null;
  location: {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    capacity?: number;
    indoor?: boolean;
    facilities: string[];
  };
  attendeeCount: number;
  isAttending: boolean;
  host: {
    id: string;
    name: string | null;
    image: string | null;
  };
}
