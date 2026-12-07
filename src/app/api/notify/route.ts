import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { normalizePhone } from '@/lib/phone';
import { rateLimit } from '@/lib/rate-limit';
import { isSaveTheDateMode } from '@/lib/flags';
import { isDevBypassEnabled } from '@/lib/session-edge';

const NAME_MAX = 80;

function clientKey(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Save-the-date sign-up: stores a name + phone so Chad can invite the number
 * as a tester on the wedding RCS agent. Anyone can type any number, so
 * review entries before inviting them as testers.
 *
 * Closed for now: the landing page has no form yet, and middleware blocks
 * this path in save-the-date mode. Add it to `SAVE_THE_DATE_PATHS` when a
 * form ships.
 */
export async function POST(request: NextRequest) {
  if (!isSaveTheDateMode() && !isDevBypassEnabled()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  let body: { name?: unknown; phone?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend it worked.
  if (body.website) {
    return NextResponse.json({ ok: true });
  }

  const name =
    typeof body.name === 'string'
      ? body.name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX)
      : '';
  if (!name) {
    return NextResponse.json({ error: 'Tell us your name.' }, { status: 400 });
  }

  const phone =
    typeof body.phone === 'string' ? normalizePhone(body.phone.slice(0, 40)) : null;
  if (!phone) {
    return NextResponse.json(
      { error: 'Enter a mobile number, area code and all.' },
      { status: 400 },
    );
  }

  const allowed = await rateLimit(`notify:${clientKey(request)}`, {
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many tries. Give it a few minutes.' },
      { status: 429 },
    );
  }

  // Only counts real sign-up attempts, so typos don't lock anyone out.
  // A number that's already signed up keeps its original name: re-submitting
  // it can't rename someone else's entry, and the reply is the same either
  // way, so it doesn't reveal who signed up.
  await prisma.notifySignup.upsert({
    where: { phone },
    create: { name, phone },
    update: {},
  });

  return NextResponse.json({ ok: true });
}
