import { copy } from '@/lib/copy';
import type { EventInfo } from '@/lib/events';
import { TRAVEL } from '@/lib/travel';
import { SectionHeading } from '@/components/ui/SectionHeading';

/**
 * Wedding travel. The booking link from our travel agent opens in a new tab
 * from a card styled like a hotel key / ticket stub. Agents' booking portals
 * don't allow being framed inside another site and are cramped on phones, so
 * we link out rather than embed.
 */
export function TravelSection({ event, tone = 'bg-ob-bg' }: { event: EventInfo; tone?: string }) {
  const facts = [
    { label: copy.travelWhen, value: event.dateLabel },
    { label: copy.travelFly, value: `${TRAVEL.airport.code} · ${TRAVEL.airport.name}` },
  ];

  return (
    <section id="travel" className={`scroll-mt-16 px-6 py-20 sm:py-28 ${tone}`}>
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          kicker={copy.travelKicker}
          title={copy.travelHeadline}
          sub={copy.travelSub}
        />

        <div className="relative mx-auto mt-14 max-w-2xl overflow-hidden border border-ob-gold/35 bg-ob-raised sm:flex">
          {/* Main panel */}
          <div className="flex-1 px-7 py-10 sm:px-10">
            <p className="kicker">{copy.travelStay}</p>
            <p className="mt-4 whitespace-nowrap font-display text-3xl leading-tight text-ob-ink sm:text-4xl">
              {TRAVEL.resort ?? copy.travelResortTbd}
            </p>
            <p className="mt-2 text-sm uppercase tracking-[0.26em] text-ob-gold">
              {event.city}
            </p>
            {TRAVEL.bookBy ? (
              <p className="mt-6 font-light italic text-ob-kicker/90">
                {copy.travelBookBy} {TRAVEL.bookBy} for the group rate.
              </p>
            ) : null}
          </div>

          {/* Perforated stub */}
          <div className="flex flex-col items-center justify-center gap-4 border-t border-dashed border-ob-gold/35 px-7 py-8 sm:w-64 sm:border-l sm:border-t-0">
            <span className="font-display text-5xl text-ob-gold" aria-hidden="true">
              C &amp; V
            </span>
            {TRAVEL.bookingCode ? (
              <span className="flex flex-col items-center gap-1">
                <span className="text-[11px] uppercase tracking-[0.34em] text-ob-muted">
                  {copy.travelCode}
                </span>
                <span className="text-2xl font-light tracking-[0.4em] text-ob-ink tabular">
                  {TRAVEL.bookingCode}
                </span>
              </span>
            ) : null}
            {TRAVEL.bookingUrl ? (
              <a
                href={TRAVEL.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-solid w-full whitespace-nowrap px-4 tracking-[0.16em]"
              >
                {copy.travelBook} ↗
              </a>
            ) : (
              <span className="btn-gold w-full cursor-default whitespace-nowrap px-4 tracking-[0.16em] opacity-60" aria-disabled="true">
                {copy.travelBookSoon}
              </span>
            )}
          </div>
        </div>

        <dl className="mx-auto mt-12 grid max-w-xl gap-8 text-center sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="kicker">{fact.label}</dt>
              <dd className="mt-3 text-lg font-light text-ob-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
