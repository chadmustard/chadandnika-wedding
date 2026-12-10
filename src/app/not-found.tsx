import Link from 'next/link';
import { copy } from '@/lib/copy';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ob-bg px-6 text-center text-ob-ink">
      <p className="kicker">{copy.brand}</p>
      <h1 className="mt-4 font-display text-7xl text-ob-gold">{copy.notFoundTitle}</h1>
      <p className="mt-4 max-w-sm text-lg font-light text-ob-kicker/90">{copy.notFoundBody}</p>
      <Link
        href="/"
        className="btn-gold mt-10"
      >
        {copy.notFoundCta}
      </Link>
    </main>
  );
}
