'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { copy } from '@/lib/copy';

type Choice = { id: string; firstName: string };

export function GateUnlockForm() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [choices, setChoices] = useState<Choice[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function unlock(personId?: string) {
    setStatus('submitting');
    setError(null);
    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, personId, website: honeypot }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        choose?: Choice[];
      } | null;
      if (!res.ok) {
        throw new Error(data?.error ?? 'Something went sideways.');
      }
      if (data?.choose) {
        setChoices(data.choose);
        setStatus('idle');
        return;
      }
      router.replace('/');
      router.refresh();
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Something went sideways.');
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void unlock();
  }

  if (choices) {
    return (
      <div className="mx-auto mt-10 w-full max-w-sm text-left">
        <p className="text-base font-light italic text-ob-kicker/90">
          {copy.gateChooseLabel}
        </p>
        <div className="mt-3 space-y-2">
          {choices.map((c) => (
            <button
              key={c.id}
              type="button"
              disabled={status === 'submitting'}
              onClick={() => void unlock(c.id)}
              className="w-full border border-ob-ink/15 bg-ob-ink/[0.03] px-4 py-3 text-left text-ob-ink transition hover:border-ob-gold/60 disabled:opacity-60"
            >
              I’m {c.firstName}
            </button>
          ))}
        </div>
        {error ? (
          <p className="mt-3 text-sm text-ob-rose" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => setChoices(null)}
          className="mt-4 text-sm text-ob-muted underline-offset-4 hover:underline"
        >
          Use a different number
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 w-full max-w-sm text-left">
      <label className="block">
        <span className="kicker">
          {copy.gatePhoneLabel}
        </span>
        <input
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel"
          required
          placeholder={copy.gatePhonePlaceholder}
          className="mt-2 w-full border border-ob-ink/15 bg-ob-ink/[0.03] px-4 py-3 text-lg tracking-wide text-ob-ink outline-none transition placeholder:text-ob-muted focus:border-ob-gold/70"
        />
      </label>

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
        <p className="mt-3 text-sm text-ob-rose" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="btn-solid mt-6 w-full"
      >
        {status === 'submitting' ? copy.gateSubmitting : copy.gateSubmit}
      </button>
    </form>
  );
}
