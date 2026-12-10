'use client';

import { useEffect, useState } from 'react';
import { copy } from '@/lib/copy';
import { EVENTS, type EventInfo } from '@/lib/events';
import type { Guest } from '@/lib/guest-types';
import { Hero } from '@/components/hero/Hero';
import { RsvpSection } from '@/components/rsvp/RsvpSection';
import { RegistrySection } from '@/components/registry/RegistrySection';
import { ScheduleSection } from '@/components/schedule/ScheduleSection';
import { DetailsSection } from '@/components/details/DetailsSection';
import { TravelSection } from '@/components/travel/TravelSection';
import { HistorySection } from '@/components/history/HistorySection';
import type { AtlasPerson } from '@/components/history/AtlasMap';

export type SectionId = 'rsvp' | 'details' | 'travel' | 'registry' | 'schedule' | 'history';

/** Sections per event. Travel and the atlas are wedding-only; the registry is shared. */
const SECTIONS: Record<EventInfo['slug'], SectionId[]> = {
  engagement: ['rsvp', 'details', 'registry'],
  wedding: ['rsvp', 'travel', 'registry', 'schedule', 'history'],
};

const HERO_IMAGE: Record<EventInfo['slug'], string> = {
  engagement: '/hero/proposal-2.jpg',
  wedding: '/hero/proposal-3.jpg',
};

/** One event's page: hero, sticky section nav, and that event's sections. */
export function SiteShell({
  event,
  guest,
  historyPeople = [],
}: {
  event: EventInfo;
  guest: Guest;
  historyPeople?: AtlasPerson[];
}) {
  const sections = SECTIONS[event.slug];
  const nav = sections.map((id) => ({ id, label: copy.nav[id] }));
  const [active, setActive] = useState<SectionId>('rsvp');
  const other = guest.invitations.find((i) => i.event !== event.slug);
  const otherEvent = other ? EVENTS[other.event] : null;

  // Underline whichever section is in the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  function goTo(id: SectionId) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="min-h-screen bg-ob-bg text-ob-ink">
      <Hero
        event={event}
        addressee={guest.addressee}
        line={event.slug === 'engagement' ? copy.engagementHeroLine : copy.heroLine}
        image={HERO_IMAGE[event.slug]}
        otherEvent={otherEvent}
        onCta={() => goTo('rsvp')}
        onNavigate={goTo}
        nav={nav}
      />

      <nav
        aria-label="Sections"
        className="sticky top-0 z-40 border-b border-ob-ink/10 bg-ob-bg/85 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-3 sm:justify-center sm:gap-4">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(item.id)}
              className={`shrink-0 px-3 py-1.5 text-xs uppercase tracking-[0.26em] transition sm:text-[13px] ${
                active === item.id
                  ? 'text-ob-gold underline decoration-ob-gold/60 decoration-1 underline-offset-[10px]'
                  : 'text-ob-muted hover:text-ob-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main>
        {sections.map((id, i) => {
          // Alternate the ground so sections read as separate panels.
          const tone = i % 2 === 0 ? 'bg-ob-bg' : 'bg-ob-surface';
          switch (id) {
            case 'rsvp':
              return <RsvpSection key={id} guest={guest} event={event} tone={tone} />;
            case 'details':
              return <DetailsSection key={id} event={event} tone={tone} />;
            case 'travel':
              return <TravelSection key={id} event={event} tone={tone} />;
            case 'registry':
              return <RegistrySection key={id} guest={guest} tone={tone} />;
            case 'schedule':
              return <ScheduleSection key={id} tone={tone} />;
            case 'history':
              return (
                <HistorySection
                  key={id}
                  people={historyPeople}
                  viewerPersonId={guest.id}
                  tone={tone}
                />
              );
          }
        })}
      </main>

      <footer className="border-t border-ob-ink/10 bg-ob-page px-6 py-14 text-center">
        <p className="font-display text-4xl text-ob-gold">{copy.brand}</p>
        <p className="mt-3 text-sm font-light italic text-ob-muted">{copy.footerLine}</p>
      </footer>
    </div>
  );
}
