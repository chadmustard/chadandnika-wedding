'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { copy } from '@/lib/copy';
import { HOME_FUND, venmoPayUrl } from '@/lib/registry';

/**
 * Contribution sheet for the Home Fund. The guest picks a suggested amount
 * (or types one) and we hand them to Venmo with the amount and a note already
 * filled in, so it feels like a gift, not a payment request. On a computer,
 * the same link is shown as a QR code to scan with a phone.
 */
export function HomeFundDialog({
  guestName,
  onClose,
}: {
  guestName: string;
  onClose: () => void;
}) {
  const [tier, setTier] = useState<number | 'other'>(HOME_FUND.tiers[1]!.amount);
  const [other, setOther] = useState('');
  const [qr, setQr] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const amount = tier === 'other' ? Math.round(Number(other)) || null : tier;
  const note = `${HOME_FUND.note} · from ${guestName}`;
  const url = useMemo(() => venmoPayUrl(amount, note), [amount, note]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, {
      margin: 1,
      width: 320,
      color: { dark: '#0C0D10', light: '#F7F1E4' },
    })
      .then((data) => !cancelled && setQr(data))
      .catch(() => !cancelled && setQr(null));
    return () => {
      cancelled = true;
    };
  }, [url]);

  // Escape closes; lock page scroll while open.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ob-page/80 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="home-fund-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92svh] w-full max-w-2xl animate-fade-up overflow-y-auto border border-ob-gold/40 bg-ob-raised px-6 pb-8 pt-10 text-ob-ink shadow-2xl sm:px-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-3 text-3xl font-light leading-none text-ob-muted transition hover:text-ob-gold"
        >
          ×
        </button>

        <div className="text-center">
          <p className="kicker">{HOME_FUND.title}</p>
          <h3 id="home-fund-title" className="mt-3 font-display text-5xl text-ob-ink">
            {HOME_FUND.headline}
          </h3>
          <div className="flourish mt-3 justify-center" aria-hidden="true">
            <span className="text-[8px]">◆</span>
          </div>
        </div>

        <fieldset className="mt-8">
          <legend className="kicker mx-auto mb-4 block text-center">{copy.fundPickAmount}</legend>
          <div className="grid grid-cols-2 gap-3">
            {HOME_FUND.tiers.map((t) => (
              <AmountTile
                key={t.amount}
                selected={tier === t.amount}
                onSelect={() => setTier(t.amount)}
                amount={`$${t.amount}`}
                label={t.label}
              />
            ))}
          </div>
          <label
            className={`mt-3 flex items-center gap-3 border px-4 py-3 transition ${
              tier === 'other' ? 'border-ob-gold bg-ob-gold/10' : 'border-ob-ink/15'
            }`}
          >
            <span className="shrink-0 text-xs uppercase tracking-[0.26em] text-ob-muted">
              {copy.fundOther}
            </span>
            <span className="ml-auto text-2xl font-light text-ob-gold">$</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={other}
              onFocus={() => setTier('other')}
              onChange={(e) => {
                setTier('other');
                setOther(e.target.value);
              }}
              placeholder="—"
              className="w-20 bg-transparent text-left text-2xl font-light text-ob-ink outline-none placeholder:text-ob-muted/50 tabular"
            />
          </label>
        </fieldset>

        <div className="mt-8 grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div className="text-center sm:text-left">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!amount}
              className={`btn-solid w-full sm:w-auto ${amount ? '' : 'pointer-events-none opacity-40'}`}
            >
              {copy.fundSendWith}
              {amount ? ` · $${amount}` : ''}
            </a>
            <p className="mt-3 text-sm italic text-ob-muted">“{note}”</p>
            <p className="mt-4 hidden text-sm font-light leading-relaxed text-ob-kicker/80 sm:block">
              {copy.fundScan}
            </p>
          </div>
          {qr ? (
            <div className="mx-auto hidden border border-ob-gold/40 p-2 sm:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="QR code that opens Venmo with this gift" className="h-36 w-36" />
            </div>
          ) : null}
        </div>

        <p className="mt-8 border-t border-ob-ink/10 pt-5 text-center text-sm font-light text-ob-muted">
          {copy.fundFine}
        </p>
      </div>
    </div>
  );
}

function AmountTile({
  amount,
  label,
  selected,
  onSelect,
}: {
  amount: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex flex-col items-center gap-1 border px-3 py-4 transition ${
        selected
          ? 'border-ob-gold bg-ob-gold/10'
          : 'border-ob-ink/15 hover:border-ob-gold/50'
      }`}
    >
      <span className={`font-display text-4xl ${selected ? 'text-ob-gold' : 'text-ob-ink'}`}>
        {amount}
      </span>
      <span className="text-xs italic text-ob-muted">{label}</span>
    </button>
  );
}
