import type { MetadataRoute } from 'next';

/** Invite-only site: keep crawlers out entirely. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
