import { copy } from '@/lib/copy';
import type { EventInfo } from '@/lib/events';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function DetailsSection({ event, tone = 'bg-ob-bg' }: { event: EventInfo; tone?: string }) {
  return (
    <section id="details" className={`scroll-mt-16 px-6 py-20 sm:py-28 ${tone}`}>
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          kicker={copy.detailsKicker}
          title={copy.detailsHeadline}
          sub={copy.detailsSub}
        />

        <dl className="mt-12 grid gap-px overflow-hidden border border-ob-gold/25 bg-ob-gold/25 sm:grid-cols-2">
          <div className="bg-ob-raised px-6 py-10 text-center">
            <dt className="kicker">{copy.detailsWhen}</dt>
            <dd className="mt-4 font-display text-3xl text-ob-ink sm:text-4xl">{event.dateLabel}</dd>
            {event.timeLabel ? (
              <dd className="mt-2 text-sm uppercase tracking-[0.26em] text-ob-gold tabular">
                {event.timeLabel}
              </dd>
            ) : null}
          </div>
          <div className="bg-ob-raised px-6 py-10 text-center">
            <dt className="kicker">{copy.detailsWhere}</dt>
            <dd className="mt-4 font-display text-4xl text-ob-ink">{event.venue ?? 'TBD'}</dd>
            {event.city ? (
              <dd className="mt-2 text-sm uppercase tracking-[0.26em] text-ob-gold">
                {event.city}
              </dd>
            ) : null}
            {event.mapUrl ? (
              <dd className="mt-5">
                <a
                  href={event.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm italic text-ob-kicker underline decoration-ob-gold/50 underline-offset-4 transition hover:text-ob-gold"
                >
                  {copy.detailsMap} ↗
                </a>
              </dd>
            ) : null}
          </div>
        </dl>

        <p className="mx-auto mt-10 max-w-xl text-center text-lg font-light leading-relaxed text-ob-kicker/90">
          {copy.detailsBody}
        </p>
      </div>
    </section>
  );
}
