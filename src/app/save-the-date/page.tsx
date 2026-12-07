import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { isSaveTheDateMode } from '@/lib/flags';
import { isDevBypassEnabled } from '@/lib/session-edge';
import {
  GildedVariant,
  HorizonVariant,
  TideVariant,
  isVariant,
  type Variant,
} from '@/components/save-the-date/variants';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Save the date · 11/11/27' },
  description: 'Chad & Veronika · Cabo San Lucas, Mexico · November 11, 2027',
  openGraph: {
    title: 'Save the date · 11/11/27',
    description: 'Chad & Veronika · Cabo San Lucas, Mexico',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0b0a08',
  colorScheme: 'dark',
};

const DEFAULT_VARIANT: Variant = 'gilded';

type Props = { searchParams?: { v?: string } };

/**
 * The save-the-date landing page. Middleware rewrites every page here while
 * `SAVE_THE_DATE_MODE=true`. `?v=` previews a design direction.
 */
export default function SaveTheDatePage({ searchParams }: Props) {
  if (!isSaveTheDateMode() && !isDevBypassEnabled()) notFound();

  const v = isVariant(searchParams?.v) ? searchParams.v : DEFAULT_VARIANT;

  return (
    <>
      {/* Dark page behind iOS overscroll and the browser chrome. */}
      <style>{'html,body{background:#0b0a08}'}</style>
      {v === 'tide' ? <TideVariant /> : v === 'horizon' ? <HorizonVariant /> : <GildedVariant />}
    </>
  );
}
