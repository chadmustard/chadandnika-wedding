import { Parisienne, Spectral } from 'next/font/google';

/**
 * Typography from DESIGN.md: Parisienne (display) + Spectral (body).
 * Shared by the root layout and the save-the-date page so both use the same
 * self-hosted files.
 */
export const parisienne = Parisienne({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-parisienne',
  display: 'swap',
});

export const spectral = Spectral({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-spectral',
  display: 'swap',
});
