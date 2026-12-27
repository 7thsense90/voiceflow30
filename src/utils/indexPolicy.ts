/**
 * Single source of truth for which public pages search engines may index.
 *
 * Pages listed here are served with a noindex robots tag (by the server
 * renderer and by SEOHead on the client) and are left out of the sitemap.
 * They stay reachable for visitors. Remove a path from this list once the
 * page has enough original content to be worth indexing.
 */
const NOINDEX_EXACT_PATHS = new Set<string>([
  '/360-earning',
  '/360-earning-for-everyone',
  '/news',
  '/news-updates',
  '/product-reviews',
  '/public-product-reviews',
  '/products',
  '/sitemap-directory',
  '/sitemap.html',
  '/brands',
  '/brand-directory',
  '/referrals',
  '/referral-program',
  '/surveys',
  '/start-earning',
]);

// Every page under these prefixes is noindex (auto-generated brand directory profiles).
const NOINDEX_PREFIXES = ['/brands/'];

export function isNoIndexPath(pathname: string): boolean {
  const clean = ((pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/').toLowerCase();
  if (NOINDEX_EXACT_PATHS.has(clean)) return true;
  return NOINDEX_PREFIXES.some((prefix) => clean.startsWith(prefix));
}
