import type { Metadata, Viewport } from 'next';
import { Parisienne, Spectral } from 'next/font/google';
import { notFound } from 'next/navigation';
import { isSaveTheDateMode } from '@/lib/flags';
import { isDevBypassEnabled } from '@/lib/session-edge';
import { SaveTheDate } from '@/components/save-the-date/SaveTheDate';
import './save-the-date.css';

// Typography from DESIGN.md: Parisienne (display) + Spectral (body).
const parisienne = Parisienne({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-parisienne',
  display: 'swap',
});

const spectral = Spectral({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-spectral',
  display: 'swap',
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Save the Date — 11 · 11 · 27' },
  description: 'Chad & Veronika · Cabo San Lucas, Mexico · November 11, 2027',
  openGraph: {
    title: 'Save the Date — 11 · 11 · 27',
    description: 'Chad & Veronika · Cabo San Lucas, Mexico',
    type: 'website',
  },
};

// Not in the reference file: tints the mobile browser bar to match the page.
export const viewport: Viewport = {
  themeColor: '#0C0D10',
  colorScheme: 'dark',
};

/**
 * The save-the-date landing page. While `SAVE_THE_DATE_MODE` is on (the
 * default), middleware rewrites every page here.
 */
export default function SaveTheDatePage() {
  if (!isSaveTheDateMode() && !isDevBypassEnabled()) notFound();

  return (
    <div className={`std-root ${parisienne.variable} ${spectral.variable}`}>
      <SaveTheDate />
    </div>
  );
}
