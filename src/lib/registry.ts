/**
 * Registry and Home Fund settings. Everything guests see on the Registry
 * section comes from here, so links can change without touching the layout.
 */

export type RegistryStore = {
  name: string;
  /** Public registry link. `null` shows the card with a "coming soon" button. */
  url: string | null;
  title: string;
  blurb: string;
};

export type FundTier = { amount: number; label: string };

export const REGISTRY_STORES: RegistryStore[] = [
  {
    name: 'Crate & Barrel',
    // TODO: paste the public Crate & Barrel registry link.
    url: null,
    title: 'For the home',
    blurb:
      'A few things for the kitchen and the table. Everything ships straight to us, so there’s nothing to carry.',
  },
];

export const HOME_FUND = {
  title: 'The Home Fund',
  headline: 'Our first home',
  blurb:
    'We’re saving for a down payment on our first house. A gift of any size goes straight toward the keys.',
  /** Public Venmo username, without the @. */
  venmo: 'chadmustard',
  /** Prefilled payment note. The guest’s name is added after it. */
  note: 'C&V Home Fund',
  /** Suggested amounts. Guests can also type their own. */
  tiers: [
    { amount: 50, label: 'The welcome mat' },
    { amount: 100, label: 'A fresh coat of paint' },
    { amount: 250, label: 'The front door' },
    { amount: 500, label: 'A room of our own' },
  ] satisfies FundTier[],
} as const;

/**
 * Venmo link that opens the app (or venmo.com on desktop) with the payment
 * filled in: recipient, amount and note.
 */
export function venmoPayUrl(amount: number | null, note: string): string {
  // encodeURIComponent, not URLSearchParams: Venmo shows a `+` literally.
  const query = [`txn=pay`, `note=${encodeURIComponent(note)}`];
  if (amount && amount > 0) query.push(`amount=${amount}`);
  return `https://venmo.com/${HOME_FUND.venmo}?${query.join('&')}`;
}
