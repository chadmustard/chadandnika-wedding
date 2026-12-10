import { copy } from './copy';
import type { EventInfo } from './events';

/** 2027-05-08T18:00:00-04:00 → 20270508T220000Z */
function utcStamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** "Add to calendar" links for an event with a set time, else null. */
export function calendarLinks(event: EventInfo) {
  if (!event.calendar) return null;
  const start = utcStamp(event.calendar.start);
  const end = utcStamp(event.calendar.end);
  const title = `${copy.brand} · ${event.name}`;
  const location = [event.venue, event.address].filter(Boolean).join(', ');

  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    location,
  }).toString()}`;

  // Commas and semicolons must be escaped in .ics text values.
  const esc = (v: string) => v.replace(/[\\,;]/g, (c) => `\\${c}`);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//chadandveronika//EN',
    'BEGIN:VEVENT',
    `UID:${event.slug}-${start}@chadandveronika.wedding`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${esc(title)}`,
    `LOCATION:${esc(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return {
    google,
    ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
    icsName: `${event.slug}.ics`,
  };
}
