import { copy } from '@/lib/copy';
import { calendarLinks } from '@/lib/calendar';
import type { EventInfo } from '@/lib/events';
import { SectionHeading } from '@/components/ui/SectionHeading';

const linkClass =
  'text-sm italic text-ob-kicker underline decoration-ob-gold/50 underline-offset-4 transition hover:text-ob-gold';

/** When and where for an event with a set venue (the engagement party). */
export function DetailsSection({ event, tone = 'bg-ob-bg' }: { event: EventInfo; tone?: string }) {
  const cal = calendarLinks(event);

  return (
    <section id="details" className={`scroll-mt-16 px-6 py-20 sm:py-28 ${tone}`}>
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          kicker={copy.detailsKicker}
          title={copy.detailsHeadline}
          sub={copy.detailsSub}
        />

        <dl className="mt-12 grid gap-px overflow-hidden border border-ob-gold/25 bg-ob-gold/25 sm:grid-cols-2">
          <div className="flex flex-col items-center bg-ob-raised px-6 py-10 text-center">
            <dt className="kicker">{copy.detailsWhen}</dt>
            <dd className="mt-4 whitespace-nowrap font-display text-4xl text-ob-ink">
              {event.dateLabel}
            </dd>
            {event.timeLabel ? (
              <dd className="mt-2 text-sm uppercase tracking-[0.26em] text-ob-gold tabular">
                {event.timeLabel}
              </dd>
            ) : null}
            {cal ? (
              <dd className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2">
                <a href={cal.google} target="_blank" rel="noreferrer" className={linkClass}>
                  {copy.detailsCalGoogle} ↗
                </a>
                <a href={cal.ics} download={cal.icsName} className={linkClass}>
                  {copy.detailsCalIcs}
                </a>
              </dd>
            ) : null}
          </div>
          <div className="flex flex-col items-center bg-ob-raised px-6 py-10 text-center">
            <dt className="kicker">{copy.detailsWhere}</dt>
            <dd className="mt-4 font-display text-4xl text-ob-ink">{event.venue ?? 'TBD'}</dd>
            {event.address ? (
              <dd className="mt-2 font-light text-ob-kicker/90">{event.address}</dd>
            ) : event.city ? (
              <dd className="mt-2 text-sm uppercase tracking-[0.26em] text-ob-gold">
                {event.city}
              </dd>
            ) : null}
            {event.mapUrl ? (
              <dd className="mt-5">
                <a href={event.mapUrl} target="_blank" rel="noreferrer" className={linkClass}>
                  {copy.detailsMap} ↗
                </a>
              </dd>
            ) : null}
          </div>
        </dl>

        {event.notes.length > 0 ? (
          <dl className="mx-auto mt-12 grid gap-8 text-center sm:grid-cols-3">
            {event.notes.map((note) => (
              <div key={note.label}>
                <dt className="kicker">{note.label}</dt>
                <dd className="mt-3 text-lg font-light text-ob-ink">{note.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <p className="mx-auto mt-12 max-w-xl text-center text-lg font-light italic leading-relaxed text-ob-kicker/80">
          {copy.detailsBody}
        </p>
      </div>
    </section>
  );
}
