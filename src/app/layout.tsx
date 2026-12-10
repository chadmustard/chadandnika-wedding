import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { copy } from '@/lib/copy';
import { parisienne, spectral } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: copy.brand,
    template: `%s · ${copy.brand}`,
  },
  description: copy.heroLine,
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: copy.brand,
    description: copy.heroLine,
    type: 'website',
  },
};

// Tints mobile browser bars to the Ominous Obsidian ground (DESIGN.md).
export const viewport: Viewport = {
  themeColor: '#0C0D10',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${parisienne.variable} ${spectral.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
