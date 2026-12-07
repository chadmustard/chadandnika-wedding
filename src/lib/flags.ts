/**
 * Site-wide feature flags, read from env so they can be flipped per
 * environment in Vercel (a change needs a redeploy to take effect).
 */

/**
 * Save-the-date mode: every page shows the save-the-date landing page and the
 * rest of the site (invite flow, APIs, public images) is unreachable.
 *
 * On by default, so a missing or mistyped env var keeps the site locked.
 * Only `SAVE_THE_DATE_MODE=false` turns it off.
 */
export function isSaveTheDateMode(): boolean {
  return process.env.SAVE_THE_DATE_MODE?.trim().toLowerCase() !== 'false';
}
