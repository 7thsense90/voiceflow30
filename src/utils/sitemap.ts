import { FEATURED_BRAND_ARTICLES, getBrandStudyPath, isBrandArticleIndexed } from '../data/brandArticles';
import { INITIAL_RESEARCH_ARTICLES } from '../data/initialResearchArticles';
import { RESEARCH_METHODOLOGY_ARTICLES } from '../data/researchMethodologyArticles';

const SITE_ORIGIN = 'https://voiceflow360.com';

// Indexable static pages. Pages marked noindex in indexPolicy.ts are left out on purpose.
const STATIC_PATHS = [
  '/',
  '/about',
  '/how-to-earn',
  '/for-brands',
  '/brand-insights',
  '/brand-research-studies',
  '/research-methodology',
  '/rewards-and-withdrawals',
  '/earnings-disclaimer',
  '/faq',
  '/privacy',
  '/terms',
  '/contact',
];

/** Every indexable URL path on the site, in sitemap order. */
export function getSitemapPaths(): string[] {
  return [
    ...STATIC_PATHS,
    ...INITIAL_RESEARCH_ARTICLES.filter((a) => a.status === 'published').map((a) => `/brand-research-studies/${a.slug}`),
    ...RESEARCH_METHODOLOGY_ARTICLES.map((m) => `/research-methodology/${m.slug}`),
    ...FEATURED_BRAND_ARTICLES.filter((a) => isBrandArticleIndexed(a.brandId)).map((a) => getBrandStudyPath(a)),
  ];
}

/** Builds sitemap.xml. Used by the server route and written to dist/ at build time. */
export function buildSitemapXml(): string {
  const today = new Date().toISOString().split('T')[0];
  const urls = getSitemapPaths()
    .map((path) => `  <url>\n    <loc>${SITE_ORIGIN}${path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
