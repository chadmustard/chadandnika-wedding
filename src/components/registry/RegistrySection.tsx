'use client';

import { useState } from 'react';
import { copy } from '@/lib/copy';
import { HOME_FUND, REGISTRY_STORES } from '@/lib/registry';
import type { Guest } from '@/lib/guest-types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HomeFundDialog } from './HomeFundDialog';

/**
 * Two gift cards side by side: the store registry (opens the store's own
 * registry page in a new tab) and the Home Fund (opens a contribution sheet).
 */
export function RegistrySection({ guest, tone = 'bg-ob-bg' }: { guest: Guest; tone?: string }) {
  const [fundOpen, setFundOpen] = useState(false);

  return (
    <section id="registry" className={`scroll-mt-16 px-6 py-20 sm:py-28 ${tone}`}>
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          kicker={copy.registryKicker}
          title={copy.registryHeadline}
          sub={copy.registrySub}
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {REGISTRY_STORES.map((store) => (
            <GiftCard
              key={store.name}
              kicker={store.name}
              title={store.title}
              blurb={store.blurb}
              action={
                store.url ? (
                  <a
                    href={store.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold"
                  >
                    {copy.registryView} ↗
                  </a>
                ) : (
                  <span className="btn-gold cursor-default opacity-60" aria-disabled="true">
                    {copy.registrySoon}
                  </span>
                )
              }
            />
          ))}

          <GiftCard
            kicker={HOME_FUND.title}
            title={HOME_FUND.headline}
            blurb={HOME_FUND.blurb}
            featured
            action={
              <button type="button" onClick={() => setFundOpen(true)} className="btn-solid">
                {copy.fundCta}
              </button>
            }
          />
        </div>
      </div>

      {fundOpen ? (
        <HomeFundDialog guestName={guest.displayName} onClose={() => setFundOpen(false)} />
      ) : null}
    </section>
  );
}

function GiftCard({
  kicker,
  title,
  blurb,
  action,
  featured = false,
}: {
  kicker: string;
  title: string;
  blurb: string;
  action: React.ReactNode;
  featured?: boolean;
}) {
  return (
    <article
      className={`relative flex flex-col items-center overflow-hidden border px-8 py-12 text-center sm:px-12 sm:py-14 ${
        featured ? 'border-ob-gold/45 bg-ob-raised' : 'border-ob-ink/15 bg-ob-raised/60'
      }`}
    >
      {/* Inset hairline, like a printed card. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-2.5 border ${
          featured ? 'border-ob-gold/20' : 'border-ob-ink/[0.06]'
        }`}
      />
      {featured ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, var(--color-glow-a), transparent 65%)' }}
        />
      ) : null}
      <p className="kicker relative">{kicker}</p>
      <h3 className="relative mt-4 font-display text-5xl leading-tight text-ob-ink">{title}</h3>
      <div className="flourish relative mt-3" aria-hidden="true">
        <span className="text-[8px]">◆</span>
      </div>
      <p className="relative mt-5 max-w-sm flex-1 text-lg font-light leading-relaxed text-ob-kicker/90">
        {blurb}
      </p>
      <div className="relative mt-9">{action}</div>
    </article>
  );
}
