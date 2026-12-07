/**
 * Site-wide feature flags, read from env so they can be flipped per
 * environment in Vercel (a change needs a redeploy to take effect).
 */

/**
 * Save-the-date mode: every page shows the save-the-date landing page and the
 * invite flow is hidden. Set `SAVE_THE_DATE_MODE=true` to turn it on.
 */
export function isSaveTheDateMode(): boolean {
  return process.env.SAVE_THE_DATE_MODE === 'true';
}
