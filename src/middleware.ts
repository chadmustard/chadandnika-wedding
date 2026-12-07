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
 * Reachable while save-the-date mode is on. `/_vercel` serves Vercel
 * Analytics; robots.txt should 404 normally, not return the landing page.
 */
const SAVE_THE_DATE_PATHS = ['/save-the-date', '/api/notify', '/_vercel', '/robots.txt'];

function matches(pathname: string, paths: string[]) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isPublic(pathname: string) {
  return matches(pathname, PUBLIC_PATHS);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Save-the-date mode: every page shows the landing page (URL unchanged) and
  // the rest of the site, including its APIs, is hidden. Local dev can still
  // see the full site with the dev bypass cookie.
  const devBypass =
    isDevBypassEnabled() &&
    request.cookies.get('wedding_dev_bypass')?.value === '1';
  if (isSaveTheDateMode() && !devBypass) {
    if (
      matches(pathname, SAVE_THE_DATE_PATHS) ||
      // Let local dev set the bypass cookie in the first place.
      (pathname === '/i/dev-bypass' && isDevBypassEnabled())
    ) {
      return NextResponse.next();
    }
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const landing = request.nextUrl.clone();
    landing.pathname = '/save-the-date';
    return NextResponse.rewrite(landing);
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
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
