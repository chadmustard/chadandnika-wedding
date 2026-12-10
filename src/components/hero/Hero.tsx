'use client';

import Link from 'next/link';
import { copy } from '@/lib/copy';
import type { EventInfo } from '@/lib/events';
import type { SectionId } from '@/components/SiteShell';

type NavItem = { id: SectionId; label: string };

/**
 * Full-bleed photo hero in the save-the-date style: the photo sinks into the
 * obsidian ground, with a Spectral kicker over the couple's names in
 * Parisienne and a thin gold flourish.
 */
export function Hero({
  event,
  addressee,
  line,
  image,
  otherEvent,
  onCta,
  onNavigate,
  nav,
}: {
  event: EventInfo;
  addressee: string;
  line: string;
  image: string;
  /** The guest's other event, when they're invited to both. */
  otherEvent: EventInfo | null;
  onCta: () => void;
  onNavigate: (id: SectionId) => void;
  nav: NavItem[];
}) {
  return (
    <header className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ob-page text-ob-ink">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 animate-ken-burns bg-cover bg-center opacity-80"
          style={{ backgroundImage: `url('${image}')` }}
        />
        {/* Sink the photo into the obsidian ground, warmest near the names. */}
        <div className="absolute inset-0 bg-gradient-to-t from-ob-bg via-ob-bg/70 to-ob-page/30" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 20% 85%, var(--color-glow-a), transparent 55%), radial-gradient(ellipse at 85% 10%, var(--color-glow-b), transparent 50%)',
          }}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
        <span className="whitespace-nowrap font-display text-3xl text-ob-gold" aria-label={copy.brand}>
          C &amp; V
        </span>
        {otherEvent ? (
          <Link
            href={`/${otherEvent.slug}`}
            className="kicker whitespace-nowrap transition hover:text-ob-gold"
          >
            <span className="hidden sm:inline">{copy.switchTo} </span>
            {otherEvent.name} →
          </Link>
        ) : null}
      </div>

      <div className="relative z-10 mx-auto mt-auto w-full max-w-6xl px-6 pb-16 sm:px-10 sm:pb-20">
        <p className="kicker animate-fade-up">For {addressee}</p>
        <h1 className="mt-5 animate-fade-up font-display text-[clamp(3.6rem,13vw,8rem)] leading-[1.05] lg:whitespace-nowrap">
          {copy.brand}
        </h1>
        <div
          className="flourish mt-4 animate-fade-up"
          style={{ animationDelay: '80ms' }}
          aria-hidden="true"
        >
          <span className="text-[8px]">◆</span>
        </div>
        <p
          className="mt-5 animate-fade-up font-sans text-xs uppercase leading-loose tracking-[0.28em] sm:text-sm text-ob-gold tabular"
          style={{ animationDelay: '120ms' }}
        >
          <span>{event.name}</span>
          <span className="hidden sm:inline"> · </span>
          <span className="block sm:inline">{event.dateLabel}</span>
          {event.city ? (
            <>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">{event.city}</span>
            </>
          ) : null}
        </p>
        <p
          className="mt-3 max-w-md animate-fade-up text-lg font-light italic leading-relaxed text-ob-kicker/90"
          style={{ animationDelay: '160ms' }}
        >
          {line}
        </p>
        <div
          className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 animate-fade-up"
          style={{ animationDelay: '220ms' }}
        >
          <button type="button" onClick={onCta} className="btn-solid">
            {copy.heroCta}
          </button>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {nav
              .filter((item) => item.id !== 'rsvp')
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-sm uppercase tracking-[0.22em] text-ob-kicker/70 transition hover:text-ob-gold"
                >
                  {item.label}
                </button>
              ))}
          </div>
        </div>
      </div>
    </header>
  );
}
