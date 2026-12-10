/**
 * The events this site invites people to. Guests get an `Invitation` row per
 * event (see `prisma/schema.prisma`); everything else about an event lives here.
 *
 * Flip `open` to let guests unlock the site for that event. While no event is
 * open, everyone stays on /gate (local dev bypass still works).
 */
export type EventSlug = 'engagement' | 'wedding';

export type EventInfo = {
  slug: EventSlug;
  name: string;
  dateLabel: string;
  timeLabel: string | null;
  venue: string | null;
  city: string | null;
  /** Street address under the venue name. */
  address: string | null;
  /** Google Maps search link, when there's a venue. */
  mapUrl: string | null;
  /** Start/end for "Add to calendar" (ISO with UTC offset), when the time is set. */
  calendar: { start: string; end: string } | null;
  /** Short "good to know" lines on the Details section. */
  notes: { label: string; value: string }[];
  /** Guests can unlock + RSVP for this event. */
  open: boolean;
  /** Seed-time label used in guests.csv's Events column. */
  csvKey: string;
};

export const EVENTS: Record<EventSlug, EventInfo> = {
  engagement: {
    slug: 'engagement',
    name: 'Engagement Party',
    // PLACEHOLDER venue and details so the flow can be built and reviewed.
    // Swap in the real restaurant, time and notes once it's booked.
    dateLabel: 'May 8, 2027',
    timeLabel: '6:00 – 10:00 PM',
    venue: 'Boca',
    city: 'Cincinnati, Ohio',
    address: '114 E 6th St, Cincinnati, OH 45202',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Boca+114+E+6th+St+Cincinnati+OH',
    calendar: { start: '2027-05-08T18:00:00-04:00', end: '2027-05-08T22:00:00-04:00' },
    notes: [
      { label: 'Dress', value: 'Cocktail attire' },
      { label: 'The evening', value: 'Dinner, drinks and a short toast' },
      { label: 'Parking', value: 'Street parking and garages nearby' },
    ],
    open: false,
    csvKey: 'engagement',
  },
  wedding: {
    slug: 'wedding',
    name: 'Wedding',
    // From the save-the-date. Venue and time to come.
    dateLabel: 'November 11, 2027',
    timeLabel: null,
    venue: null,
    city: 'Cabo San Lucas, Mexico',
    address: null,
    mapUrl: null,
    calendar: null,
    notes: [],
    open: false,
    csvKey: 'wedding',
  },
};

/** Display order: soonest first. */
export const EVENT_ORDER: EventSlug[] = ['engagement', 'wedding'];

export function isEventSlug(value: unknown): value is EventSlug {
  return typeof value === 'string' && value in EVENTS;
}

export function anyEventOpen(): boolean {
  return EVENT_ORDER.some((slug) => EVENTS[slug].open);
}

export function sortEvents<T extends { event: string }>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      EVENT_ORDER.indexOf(a.event as EventSlug) -
      EVENT_ORDER.indexOf(b.event as EventSlug),
  );
}
