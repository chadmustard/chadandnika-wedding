import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  verifySessionToken,
  isDevBypassEnabled,
} from '@/lib/session-edge';
import { anyEventOpen } from '@/lib/events';
import { isSaveTheDateMode } from '@/lib/flags';

const PUBLIC_PATHS = ['/i', '/gate', '/api/unlock'];

/**
 * Exact paths anyone can open once save-the-date mode is off. The
 * save-the-date page stays up so it can still be shared after the site opens.
 */
const PUBLIC_FILES = ['/save-the-date'];

/**
 * The only paths reachable while save-the-date mode is on (prefix matches).
 * `/_vercel/insights` and `/_vercel/speed-insights` serve Vercel Analytics;
 * the rest of `/_vercel` (e.g. its image service) stays blocked.
 */
const SAVE_THE_DATE_PATHS = ['/_vercel/insights', '/_vercel/speed-insights'];
/**
 * Exact matches. `/save-the-date/x` is rewritten to the landing page instead.
 * `/og-save-the-date.png` is the link-preview card (no date, no map).
 */
const SAVE_THE_DATE_FILES = [
  '/save-the-date',
  '/robots.txt',
  '/favicon.svg',
  '/og-save-the-date.png',
];

/** Static files in `public/` that the normal site serves without a session. */
const PUBLIC_FILE = /\.(?:svg|png|jpg|jpeg|gif|webp|ico)$/i;

function matches(pathname: string, paths: string[]) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isPublic(pathname: string) {
  return matches(pathname, PUBLIC_PATHS) || PUBLIC_FILES.includes(pathname);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Next internals (dev HMR, etc.) and, in dev, the error overlay's endpoints.
  // `/_next/image` is checked below, but Next usually answers it before
  // middleware runs. Its fetch of the source image does go through middleware,
  // so in save-the-date mode it gets a 404 and the optimizer returns 400.
  if (
    (pathname.startsWith('/_next/') && !pathname.startsWith('/_next/image')) ||
    (process.env.NODE_ENV === 'development' && pathname.startsWith('/__nextjs'))
  ) {
    return NextResponse.next();
  }

  // Save-the-date mode: every page shows the landing page (URL unchanged) and
  // the rest of the site, including its APIs and public images, is hidden.
  // Local dev can still see the full site with the dev bypass cookie.
  const devBypass =
    isDevBypassEnabled() &&
    request.cookies.get('wedding_dev_bypass')?.value === '1';
  if (isSaveTheDateMode() && !devBypass) {
    if (
      matches(pathname, SAVE_THE_DATE_PATHS) ||
      SAVE_THE_DATE_FILES.includes(pathname) ||
      // Let local dev set the bypass cookie in the first place.
      (pathname === '/i/dev-bypass' && isDevBypassEnabled())
    ) {
      return NextResponse.next();
    }
    // APIs, the image optimizer and static files: plain 404.
    if (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/_next/image') ||
      PUBLIC_FILE.test(pathname)
    ) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const landing = request.nextUrl.clone();
    landing.pathname = '/save-the-date';
    return NextResponse.rewrite(landing);
  }

  // Normal mode: public images, the image optimizer and robots.txt need no session.
  if (
    pathname.startsWith('/_next/image') ||
    PUBLIC_FILE.test(pathname) ||
    pathname === '/robots.txt'
  ) {
    return NextResponse.next();
  }

  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  // Dev bypass cookie (local only)
  if (devBypass) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // No event open yet: keep guests gated, but allow sessions in local dev.
  if (!anyEventOpen()) {
    if (isDevBypassEnabled() && session) {
      return NextResponse.next();
    }
    const gateUrl = request.nextUrl.clone();
    gateUrl.pathname = '/gate';
    gateUrl.search = '';
    return NextResponse.redirect(gateUrl);
  }

  if (session) {
    return NextResponse.next();
  }

  const gateUrl = request.nextUrl.clone();
  gateUrl.pathname = '/gate';
  gateUrl.search = '';
  return NextResponse.redirect(gateUrl);
}

export const config = {
  // Everything except build assets, so save-the-date mode can also hide
  // public images and the image optimizer. Normal mode lets those through above.
  matcher: ['/((?!_next/static).*)'],
};
