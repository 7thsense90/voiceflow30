/**
 * Static Site Generation (SSG) & Route Pre-rendering Script
 * 
 * Runs after `vite build` to pre-render full semantic HTML, route-specific
 * <title>, <meta description>, <link rel="canonical">, Open Graph tags,
 * and Schema.org JSON-LD for every platform page, brand directory item,
 * and featured brand user research study.
 * 
 * Solves the critical AdSense / Search Console crawler issue where static
 * single-page app hosting serves an unrendered root shell with empty <body>
 * and identical homepage canonical URLs.
 */

import fs from 'fs';
import path from 'path';
import { injectSeoAndContent } from '../server/seoRenderer';
import { APP_ROUTES } from '../src/utils/routes';
import { RAW_100_BRANDS } from '../src/data/brandsData';
import { FEATURED_BRAND_ARTICLES, getBrandStudyPath } from '../src/data/brandArticles';
import { INITIAL_RESEARCH_ARTICLES } from '../src/data/initialResearchArticles';
import { buildSitemapXml } from '../src/utils/sitemap';

async function runPrerender() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error('[SSG Prerender] Error: dist/index.html not found. Run `vite build` first.');
    process.exit(1);
  }

  const baseTemplate = await fs.promises.readFile(indexHtmlPath, 'utf-8');
  console.log('[SSG Prerender] Base index.html loaded. Collecting routes for static generation...');

  // 1. Gather all unique paths to pre-render
  const routeSet = new Set<string>();

  // Homepage and root variants
  routeSet.add('/');

  // Private routes excluded from static generation and indexing
  const privatePaths = new Set([
    '/dashboard',
    '/my-earnings',
    '/profile',
    '/wallet',
    '/earnings',
    '/login',
    '/register',
    '/admin',
  ]);

  // All registered application public routes
  for (const route of APP_ROUTES) {
    if (route.path && !privatePaths.has(route.path)) {
      routeSet.add(route.path);
    }
  }

  // Core static & SEO landing pages
  const corePaths = [
    '/about',
    '/about-voiceflow',
    '/about-us',
    '/for-brands',
    '/brand-research',
    '/market-research',
    '/how-to-earn',
    '/360-earning',
    '/360-earning-for-everyone',
    '/earnings-disclaimer',
    '/faq',
    '/privacy',
    '/terms',
    '/contact',
    '/sitemap-directory',
    '/brands',
    '/brand-insights',
    '/product-reviews',
    '/public-product-reviews',
    '/news',
    '/referrals',
    '/surveys',
    '/start-earning',
    '/quizzes',
  ];
  for (const p of corePaths) {
    routeSet.add(p);
  }

  // Brand analysis pages: one canonical URL each. Older URL variants are
  // handled by 301 redirects and are not pre-rendered as separate pages.
  for (const article of FEATURED_BRAND_ARTICLES) {
    routeSet.add(getBrandStudyPath(article));
  }

  // Published Brand Research Studies
  for (const ra of INITIAL_RESEARCH_ARTICLES) {
    if (ra.status !== 'published') continue;
    routeSet.add(`/brand-research-studies/${ra.slug}`);
  }

  // Brand directory profiles (served noindex): one URL per brand.
  for (const brand of RAW_100_BRANDS) {
    routeSet.add(`/brands/${brand.id}`);
  }

  const allRoutes = Array.from(routeSet);
  console.log(`[SSG Prerender] Starting pre-render for ${allRoutes.length} unique routes...`);

  let renderedCount = 0;

  for (const routePath of allRoutes) {
    try {
      const renderedHtml = injectSeoAndContent(baseTemplate, routePath);

      if (routePath === '/') {
        // Overwrite dist/index.html so root request gets homepage SEO & content immediately
        await fs.promises.writeFile(indexHtmlPath, renderedHtml, 'utf-8');
        renderedCount++;
        continue;
      }

      // Format target file paths:
      // e.g. /about -> dist/about/index.html AND dist/about.html
      const cleanPath = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
      const segments = cleanPath.split('/');

      // 1. Directory-based: dist/about/index.html
      const targetDir = path.join(distDir, ...segments);
      await fs.promises.mkdir(targetDir, { recursive: true });
      const targetFile = path.join(targetDir, 'index.html');
      await fs.promises.writeFile(targetFile, renderedHtml, 'utf-8');

      // 2. Extension-based: dist/about.html (for static hosts that resolve /about to /about.html)
      const targetHtmlFile = path.join(distDir, `${cleanPath}.html`);
      const parentDir = path.dirname(targetHtmlFile);
      if (!fs.existsSync(parentDir)) {
        await fs.promises.mkdir(parentDir, { recursive: true });
      }
      await fs.promises.writeFile(targetHtmlFile, renderedHtml, 'utf-8');

      renderedCount++;
    } catch (err) {
      console.error(`[SSG Prerender] Failed to pre-render route "${routePath}":`, err);
    }
  }

  // Sitemap is generated at build time so newly published articles are always included.
  await fs.promises.writeFile(path.join(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');

  console.log(`[SSG Prerender] Successfully generated static pre-rendered HTML for ${renderedCount} routes into dist/!`);
}

runPrerender().catch((err) => {
  console.error('[SSG Prerender] Fatal error:', err);
  process.exit(1);
});
