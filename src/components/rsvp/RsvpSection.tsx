'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { copy } from '@/lib/copy';
import type { EventInfo } from '@/lib/events';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { invitationFor, type Guest, type HouseholdMember } from '@/lib/guest-types';

export function RsvpSection({
  guest,
  event,
  tone = 'bg-ob-bg',
}: {
  guest: Guest;
  event: EventInfo;
  tone?: string;
}) {
  const invitation = invitationFor(guest, event.slug);
  // Only household members invited to this event can be RSVP'd for.
  const householdOthers = useMemo(
    () => guest.householdMembers.filter((m) => invitationFor(m, event.slug)),
    [guest, event.slug],
  );

  const [attending, setAttending] = useState<boolean | null>(
    invitation?.attending ?? null,
  );
  const [dietary, setDietary] = useState(invitation?.dietaryRestrictions ?? '');
  const [includeIds, setIncludeIds] = useState<string[]>(() =>
    householdOthers.map((m) => m.id),
  );
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>(
    invitation?.respondedAt ? 'done' : 'idle',
  );
  const [savedAttending, setSavedAttending] = useState(invitation?.attending ?? null);
  const [error, setError] = useState<string | null>(null);

  function toggleMember(id: string) {
    setIncludeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (attending === null) {
      setError('Yes or no. We can handle either.');
      return;
    }
    setStatus('submitting');
    setError(null);

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: event.slug,
          attending,
          dietaryRestrictions: dietary,
          includePersonIds: includeIds,
          website: honeypot,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? 'Something went sideways.');
      }
      setSavedAttending(attending);
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Something went sideways.');
    }
  }

  return (
    <section
      id="rsvp"
      className={`scroll-mt-16 px-6 py-20 sm:py-28 ${tone}`}
    >
      <div className="mx-auto max-w-xl">
        <SectionHeading
          kicker={copy.rsvpKicker}
          title={copy.rsvpHeadline}
          sub={`${event.name} · ${event.dateLabel}. ${copy.rsvpSub}`}
        />

        {status === 'done' ? (
          <div className="mt-10 animate-fade-up border border-ob-gold/30 bg-ob-raised/60 px-6 py-8 text-center">
            <p className="font-display text-3xl text-ob-gold">{savedAttending ? 'See you there' : 'We’ll miss you'}</p>
            <p className="mt-3 text-lg font-light leading-relaxed text-ob-kicker">
              {savedAttending ? copy.rsvpSuccessYes : copy.rsvpSuccessNo}
            </p>
            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="mt-6 text-sm uppercase tracking-[0.22em] text-ob-muted underline-offset-4 hover:text-ob-gold"
            >
              Change your mind
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-10 space-y-6">
            <label className="block">
              <span className="kicker">
                {copy.rsvpNameLabel}
              </span>
              <input
                type="text"
                value={guest.displayName}
                readOnly
                disabled
                className="mt-3 w-full border border-ob-ink/10 bg-ob-ink/[0.03] px-4 py-3 text-lg text-ob-ink/70 outline-none"
              />
            </label>

            {householdOthers.length > 0 ? (
              <fieldset>
                <legend className="kicker">
                  {copy.rsvpHouseholdLabel}
                </legend>
                <div className="mt-3 space-y-2">
                  {householdOthers.map((member: HouseholdMember) => {
                    const checked = includeIds.includes(member.id);
                    return (
                      <label
                        key={member.id}
                        className="flex cursor-pointer items-center gap-3 border border-ob-ink/15 bg-ob-ink/[0.03] px-4 py-3 transition hover:border-ob-gold/50"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMember(member.id)}
                          className="h-4 w-4 accent-[#D4B370]"
                        />
                        <span className="text-base">
                          {member.displayName}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            <fieldset>
              <legend className="kicker">
                {copy.rsvpAttendingLabel}
              </legend>
              <div className="mt-3 flex gap-3">
                {[
                  { value: true, label: copy.rsvpAttendingYes },
                  { value: false, label: copy.rsvpAttendingNo },
                ].map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setAttending(opt.value)}
                    aria-pressed={attending === opt.value}
                    className={`flex-1 border px-4 py-3 text-sm uppercase tracking-[0.22em] transition ${
                      attending === opt.value
                        ? 'border-ob-gold bg-ob-gold/15 text-ob-gold'
                        : 'border-ob-ink/15 text-ob-kicker hover:border-ob-gold/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className="kicker">
                {copy.rsvpDietaryLabel}
              </span>
              <textarea
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
                rows={3}
                placeholder={copy.rsvpDietaryPlaceholder}
                className="mt-3 w-full resize-y border border-ob-ink/15 bg-ob-ink/[0.03] px-4 py-3 text-base text-ob-ink outline-none transition placeholder:italic placeholder:text-ob-muted/60 focus:border-ob-gold/70"
              />
            </label>

            {/* Honeypot */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />

            {error ? (
              <p className="text-sm text-ob-rose" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-solid w-full sm:w-auto"
            >
              {status === 'submitting' ? copy.rsvpSubmitting : copy.rsvpSubmit}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
