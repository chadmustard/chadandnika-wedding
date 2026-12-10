# Chad & Nika Wedding

Invite-only site for our **engagement party** and **wedding**. Guests unlock with their phone number (or an invite-token link / QR) and land straight on their event page; they see only the events they're invited to. The save-the-date was the invitation, so there's no envelope or invite card. No passwords, no OAuth, no SMS codes. Open each event by flipping its `open` flag in [`src/lib/events.ts`](./src/lib/events.ts).

See [WEDDING_WEBSITE_PLAN.md](./WEDDING_WEBSITE_PLAN.md) for product scope and [docs/DEPLOY.md](./docs/DEPLOY.md) for Supabase + Vercel + QR print notes.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind
- Prisma 7 → Supabase Postgres
- Signed httpOnly session cookie — phone unlock or `/i/{token}` sets the session
- Vercel hosting

Architecture mirrors [mustards-masters](../mustards-masters) (Prisma adapter, env split, yarn scripts) without Supabase Auth.

## Quick start

```bash
docker compose up -d
cp .env.example .env.local
yarn install
yarn prisma:migrate
yarn prisma:seed:local
yarn dev
```

Then open [http://localhost:3000/i/dev-bypass](http://localhost:3000/i/dev-bypass) (save-the-date mode is on by default) and [http://localhost:3000/i/dev-chad](http://localhost:3000/i/dev-chad).

## Save-the-date mode

**On by default.** Every page URL shows the save-the-date landing page (designed in [DESIGN.md](./DESIGN.md), reference file [`docs/design/save-the-date-11-11-27.html`](./docs/design/save-the-date-11-11-27.html)) and nothing else is reachable. Other pages show the landing page with the URL unchanged. APIs and public images return 404, the image optimizer returns 400, and `/robots.txt` disallows all crawlers. Set `SAVE_THE_DATE_MODE=false` (in `.env.local`, or in Vercel and redeploy) to open the normal invite flow. A missing or mistyped value keeps the site locked. `/save-the-date` itself stays public either way.

Locally, visit `/i/dev-bypass` first (needs `ALLOW_DEV_BYPASS=true`) to see the full site while the mode is on.

## Guest list & timelines

**The real guest list is never committed** (this repo is public). Keep it at `prisma/guests.csv`, which is gitignored. Copy [`prisma/guests.example.csv`](./prisma/guests.example.csv) to start. The seed reads `GUESTS_CSV` if set, then `prisma/guests.csv`, then falls back to the example.

Columns are matched by header name:

| Column | |
|---|---|
| `Name` | Required. |
| `Phone` | What the guest types to unlock. US numbers in any format; international with a leading `+`. People sharing a number get a "who's holding the phone?" step. |
| `Events` | `engagement`, `wedding`, or `"engagement,wedding"`. Defaults to `wedding`. |
| `Timeline` | Places lived, for the wedding atlas (required for wedding guests). US entries use **state names**; international places use `Ukraine`, `Italy`, or `Singapore`. |
| `Household` | Shared labels group people for joint RSVPs and the "For …" line on the event page. |
| `Address` | Mailing address. |

Event details (date, time, venue, open/closed) live in [`src/lib/events.ts`](./src/lib/events.ts).

Then re-seed (this **wipes** existing guests and RSVPs):

```bash
yarn prisma:seed:local   # or :remote
yarn qr:generate:local   # regenerate print QR PNGs
```

Stable dev invite URLs for the couple: `/i/dev-chad`, `/i/dev-nika`.

Test phone numbers from the example list (local only; enter them on `/gate`):

| Phone | Guest | Invited to |
|---|---|---|
| (555) 010-0001 | Chad Mustard | Engagement party + wedding |
| (555) 010-0020 | Jordan Sample | Wedding only |
| (555) 010-0040 | Casey Example | Engagement party only |
| (555) 010-0030 | Pat / Sam Placeholder | Engagement only, shared number ("who's holding the phone?") |

Unlocking is rate-limited to 10 tries per 15 minutes per IP. Locally, clear it with `DELETE FROM "RateLimit";`.

## Scripts

| Script | Purpose |
|--------|---------|
| `yarn dev` | Next.js dev server |
| `yarn prisma:deploy:local` / `:remote` | Migrate using `.env.local` / `.env.supabase` |
| `yarn prisma:seed:local` / `:remote` | Seed guests + timelines |
| `yarn qr:generate:local` | Print-ready QR PNGs → `qr-codes/` |

## Sections

Every page follows [DESIGN.md](./DESIGN.md) (Parisienne + Spectral, Ominous Obsidian).

1. **Hero** — full-bleed photo sunk into the obsidian ground; links to the guest's other event when they have two
2. **RSVP** — tied to invite session
3. **Details** — engagement party only
4. **Travel** — wedding only; booking card for the room block. Link, resort and book-by date live in [`src/lib/travel.ts`](./src/lib/travel.ts)
5. **Registry** — store registry card + the Home Fund (suggested amounts that open Venmo prefilled, with a QR code on desktop). Links and amounts live in [`src/lib/registry.ts`](./src/lib/registry.ts)
6. **Schedule** — placeholder
7. **History** — globe atlas of where everyone has lived

`/save-the-date` stays public after save-the-date mode is turned off, so the page can still be shared.
