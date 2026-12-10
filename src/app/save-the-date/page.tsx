import type { Metadata, Viewport } from 'next';
import { parisienne, spectral } from '@/lib/fonts';
import { SaveTheDate } from '@/components/save-the-date/SaveTheDate';
import './save-the-date.css';

export const dynamic = 'force-dynamic';

// Link previews (iMessage etc.) must not give the date or the place away:
// guests open the page to find out. The share image is a fixed card with no
// date and no map, so a preview never shows a page snapshot mid-reveal.
export const metadata: Metadata = {
  metadataBase: new URL('https://chadandveronika.wedding'),
  title: { absolute: 'Save the Date' },
  description: 'Chad & Veronika',
  openGraph: {
    title: 'Save the Date',
    description: 'Chad & Veronika',
    type: 'website',
    images: [
      {
        url: '/og-save-the-date.png',
        width: 1200,
        height: 630,
        alt: 'Save the Date — Chad & Veronika',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Save the Date',
    description: 'Chad & Veronika',
    images: ['/og-save-the-date.png'],
  },
};

// Not in the reference file: tints the mobile browser bar to match the page.
export const viewport: Viewport = {
  themeColor: '#0C0D10',
  colorScheme: 'dark',
};

/**
 * The save-the-date landing page. While `SAVE_THE_DATE_MODE` is on (the
 * default), middleware rewrites every page here. Once it is off, the page
 * stays public at `/save-the-date` so it can still be shared.
 */
export default function SaveTheDatePage() {
  return (
    <div className={`std-root ${parisienne.variable} ${spectral.variable}`}>
      <SaveTheDate />
    </div>
  );
}
