'use client';

import { useId, useRef, useState, type FormEvent } from 'react';

export type NotifyTheme = {
  /** The "Keep me in the loop" button. */
  button: string;
  /** Text inputs. */
  input: string;
  /** Field labels. */
  label: string;
  /** Small print and helper text. */
  muted: string;
  /** Error text. */
  error: string;
  /** The panel the form sits in. */
  panel: string;
};

type Status = 'closed' | 'open' | 'submitting' | 'done';

/**
 * "Keep me in the loop": asks for a name and mobile number so we can invite
 * the number as a tester on the wedding RCS agent.
 */
export function NotifySignup({
  theme,
  align = 'center',
}: {
  theme: NotifyTheme;
  align?: 'center' | 'responsive';
}) {
  const id = useId();
  const [status, setStatus] = useState<Status>('closed');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // 'responsive': centered on phones, left-aligned beside the map on desktop.
  const alignClass =
    align === 'center' ? 'mx-auto text-center' : 'mx-auto text-center lg:mx-0 lg:text-left';

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setError(null);
    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, website: honeypot }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error ?? 'Something went sideways. Try again?');
      setStatus('done');
    } catch (err) {
      setStatus('open');
      setError(err instanceof Error ? err.message : 'Something went sideways. Try again?');
    }
  }

  if (status === 'done') {
    return (
      <div className={`w-full max-w-sm ${alignClass}`} role="status">
        <p className="font-display text-2xl">You’re on the list.</p>
        <p className={`mt-2 text-sm leading-relaxed ${theme.muted}`}>
          Watch for a message from our agent asking you to be a tester. Tap{' '}
          <span className="whitespace-nowrap font-medium">“Make me a tester”</span> so
          our updates can reach you.
        </p>
      </div>
    );
  }

  if (status === 'closed') {
    return (
      <div className={`w-full max-w-sm ${alignClass}`}>
        <button
          type="button"
          onClick={() => {
            setStatus('open');
            requestAnimationFrame(() => nameRef.current?.focus());
          }}
          className={theme.button}
        >
          Keep me in the loop
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`w-full max-w-sm text-left mx-auto ${align === 'responsive' ? 'lg:mx-0' : ''} ${theme.panel}`}
      noValidate
    >
      <div className="space-y-4">
        <div>
          <label htmlFor={`${id}-name`} className={theme.label}>
            Name
          </label>
          <input
            ref={nameRef}
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={theme.input}
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className={theme.label}>
            Mobile number
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={theme.input}
            placeholder="(513) 555-0123"
          />
        </div>
        {/* Honeypot: hidden from people, irresistible to bots. */}
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </label>
        </div>
      </div>

      <p className={`mt-4 text-xs leading-relaxed ${theme.muted}`}>
        You’ll get a message from our agent asking you to be a tester. Please
        select <span className="whitespace-nowrap font-medium">“Make me a tester.”</span>{' '}
        We’ll only use your number for wedding updates.
      </p>

      {error ? (
        <p className={`mt-3 text-sm ${theme.error}`} role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className={`mt-5 w-full disabled:opacity-60 ${theme.button}`}
      >
        {status === 'submitting' ? 'Adding you…' : 'Send me updates'}
      </button>
    </form>
  );
}
