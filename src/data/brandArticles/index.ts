import { BrandSEOArticle } from './types';
import { playstationArticle } from './playstationArticle';
import { nintendoArticle } from './nintendoArticle';
import { steamArticle } from './steamArticle';
import { xboxArticle } from './xboxArticle';
import { epicGamesArticle } from './epicGamesArticle';
import { riotGamesArticle } from './riotGamesArticle';
import { robloxArticle } from './robloxArticle';
import { blizzardArticle } from './blizzardArticle';
import { eaSportsArticle } from './eaSportsArticle';
import { rockstarArticle } from './rockstarArticle';

// --- 20 Extended Brand Articles ---
import {
  ubisoftArticle,
  cdprojektArticle,
  capcomArticle,
  squareEnixArticle,
} from './gamingExtendedArticles';
import {
  appleArticle,
  samsungArticle,
  googlePixelArticle,
  microsoftSurfaceArticle,
} from './hardwareMobileArticles';
import {
  boseArticle,
  sonyElectronicsArticle,
  djiArticle,
  logitechArticle,
  razerArticle,
} from './peripheralsAudioArticles';
import {
  openAiArticle,
  notionArticle,
  figmaArticle,
  discordArticle,
} from './saasAiArticles';
import {
  dellArticle,
  asusRogArticle,
  unityArticle,
} from './techFinalArticles';

import {
  generateBrandSEOArticle,
  getPublishedBrandArticles,
  findBrandBySlugOrId,
  slugifyBrandName,
} from './dynamicGenerator';

export * from './types';
export { generateBrandSEOArticle, getPublishedBrandArticles, findBrandBySlugOrId, slugifyBrandName };

const RAW_BRAND_ARTICLES: BrandSEOArticle[] = [
  playstationArticle,
  nintendoArticle,
  steamArticle,
  xboxArticle,
  epicGamesArticle,
  riotGamesArticle,
  robloxArticle,
  blizzardArticle,
  eaSportsArticle,
  rockstarArticle,
  // 20 Extended Brands
  ubisoftArticle,
  cdprojektArticle,
  capcomArticle,
  squareEnixArticle,
  appleArticle,
  samsungArticle,
  googlePixelArticle,
  microsoftSurfaceArticle,
  boseArticle,
  sonyElectronicsArticle,
  djiArticle,
  logitechArticle,
  razerArticle,
  openAiArticle,
  notionArticle,
  figmaArticle,
  discordArticle,
  dellArticle,
  asusRogArticle,
  unityArticle,
];

/**
 * Editorial byline used on every brand analysis page.
 * Change these three values to put a named author on all pages at once.
 */
export const EDITORIAL_AUTHOR = {
  name: 'Voice Flow 360 Editorial Team',
  role: 'Editorial',
  organization: 'Voice Flow 360',
};

/**
 * Brand analysis pages that stay indexable. Every other brand page is
 * served with noindex and left out of the sitemap until it is rewritten.
 */
export const INDEXED_BRAND_IDS: ReadonlySet<string> = new Set([
  'br_playstation',
  'br_nintendo',
  'br_steam',
  'br_xbox',
  'br_epicgames',
  'br_rockstar',
  'br_apple',
  'br_samsung',
  'br_sony_electronics',
  'br_openai',
  'br_notion',
  'br_discord',
]);

export function isBrandArticleIndexed(brandId: string): boolean {
  return INDEXED_BRAND_IDS.has(brandId);
}

// Text that claims survey results or panel data the site has not collected.
const SURVEY_CLAIM = /survey|respondent|CSAT|\bNPS\b|net promoter|customer research identifies|satisfaction (score|rating|benchmark|metric|level)/i;
// Sentences that announce sections (satisfaction scores, demographics) that are no longer on the page.
const SECTION_PROMISE = /this editorial analysis (evaluates|explores|examines|deconstructs)/i;
const FAQ_CLAIM = /survey|CSAT|\bNPS\b|net promoter|satisfaction|demographic|gender|average age|sentiment|\d+\s?%/i;
const DROPPED_SECTION = /^## \d*\.?\s*(What .* Say|Customer Satisfaction|Customer Demographic|Demographics)/i;

function dropClaimSentences(text: string): string {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z"“*])/)
    .filter((sentence) => !SURVEY_CLAIM.test(sentence) && !SECTION_PROMISE.test(sentence))
    .join(' ')
    .trim();
}

function dropClaimItems(items: string[]): string[] {
  return items.filter((item) => !SURVEY_CLAIM.test(item) && !/gender|brand awareness reaches/i.test(item));
}

function cleanMarkdown(markdown: string): string {
  const sections = markdown.split(/\n(?=## )/).filter((section) => !DROPPED_SECTION.test(section.trim()));
  let counter = 0;
  return sections
    .map((section) => {
      const lines = section.split('\n').map((line) => {
        if (/^## \d+\.\s/.test(line)) {
          counter += 1;
          return line.replace(/^## \d+\.\s/, `## ${counter}. `);
        }
        if (!line.trim() || line.startsWith('#') || line.startsWith('|') || line.trim() === '---') return line;
        if (/^\s*([-*]|\d+\.)\s/.test(line)) return SURVEY_CLAIM.test(line) ? null : line;
        return dropClaimSentences(line);
      });
      return lines.filter((line) => line !== null).join('\n');
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Removes everything from a brand article that reads as survey output:
 * satisfaction and NPS figures, sentiment splits, demographic and regional
 * shares, quoted "consumer" statements and personal bylines. What is left
 * is the editorial analysis: overview, products, SWOT and outlook.
 */
function toEditorialAnalysis(article: BrandSEOArticle): BrandSEOArticle {
  const fullArticleMarkdown = cleanMarkdown(article.fullArticleMarkdown);
  return {
    ...article,
    metaTitle: `${article.brandName} Brand Analysis: Products, SWOT & Outlook (2026)`,
    metaDescription: `Editorial analysis of ${article.brandName}: flagship products, strengths and weaknesses, market opportunities, competitive threats and outlook, based on public sources.`,
    targetKeywords: article.targetKeywords.filter((k) => !/sentiment|satisfaction|demographic|survey|research study/i.test(k)),
    author: EDITORIAL_AUTHOR,
    wordCount: fullArticleMarkdown.split(/\s+/).length,
    executiveSummary: dropClaimSentences(article.executiveSummary),
    productsServicesReview: {
      ...article.productsServicesReview,
      summary: dropClaimSentences(article.productsServicesReview.summary),
      keyStrengths: dropClaimItems(article.productsServicesReview.keyStrengths),
    },
    swotAnalysis: {
      strengths: dropClaimItems(article.swotAnalysis.strengths),
      weaknesses: dropClaimItems(article.swotAnalysis.weaknesses),
      opportunities: dropClaimItems(article.swotAnalysis.opportunities),
      threats: dropClaimItems(article.swotAnalysis.threats),
    },
    suggestedImprovements: {
      immediatePriorities: dropClaimItems(article.suggestedImprovements.immediatePriorities),
      longTermStrategicMoves: dropClaimItems(article.suggestedImprovements.longTermStrategicMoves),
    },
    creativeOutlook: {
      aiIntegration: dropClaimSentences(article.creativeOutlook.aiIntegration),
      ecosystemEvolution: dropClaimSentences(article.creativeOutlook.ecosystemEvolution),
      nextGenConsumerTrends: dropClaimSentences(article.creativeOutlook.nextGenConsumerTrends),
    },
    faqs: article.faqs.filter((f) => !FAQ_CLAIM.test(`${f.question} ${f.answer}`)),
    fullArticleMarkdown,
  };
}

export const FEATURED_BRAND_ARTICLES: BrandSEOArticle[] = RAW_BRAND_ARTICLES.map(toEditorialAnalysis);

export const BRAND_ARTICLES_MAP: Record<string, BrandSEOArticle> = Object.fromEntries(
  FEATURED_BRAND_ARTICLES.map((article) => [article.brandId, article])
);

/**
 * Canonical paths for brand analysis pages: /brand-insights/[brand-name]-brand-analysis
 * The older "-user-research-study" URLs still resolve and are redirected to these.
 */
export const BRAND_STUDY_PATHS: Record<string, string> = {
  br_playstation: '/brand-insights/sony-playstation-brand-analysis',
  br_nintendo: '/brand-insights/nintendo-brand-analysis',
  br_steam: '/brand-insights/valve-steam-brand-analysis',
  br_xbox: '/brand-insights/microsoft-xbox-brand-analysis',
  br_epicgames: '/brand-insights/epic-games-brand-analysis',
  br_riotgames: '/brand-insights/riot-games-brand-analysis',
  br_roblox: '/brand-insights/roblox-corporation-brand-analysis',
  br_blizzard: '/brand-insights/blizzard-entertainment-brand-analysis',
  br_ea_sports: '/brand-insights/ea-sports-brand-analysis',
  br_rockstar: '/brand-insights/rockstar-games-brand-analysis',
  // 20 Extended Brands
  br_ubisoft: '/brand-insights/ubisoft-connect-brand-analysis',
  br_cdprojekt: '/brand-insights/cd-projekt-red-brand-analysis',
  br_capcom: '/brand-insights/capcom-brand-analysis',
  br_square_enix: '/brand-insights/square-enix-brand-analysis',
  br_apple: '/brand-insights/apple-brand-analysis',
  br_samsung: '/brand-insights/samsung-electronics-brand-analysis',
  br_google_pixel: '/brand-insights/google-pixel-brand-analysis',
  br_microsoft_surface: '/brand-insights/microsoft-surface-brand-analysis',
  br_bose: '/brand-insights/bose-brand-analysis',
  br_sony_electronics: '/brand-insights/sony-audio-cameras-brand-analysis',
  br_dji: '/brand-insights/dji-drones-gimbals-brand-analysis',
  br_logitech: '/brand-insights/logitech-g-mx-brand-analysis',
  br_razer: '/brand-insights/razer-brand-analysis',
  br_openai: '/brand-insights/openai-chatgpt-brand-analysis',
  br_notion: '/brand-insights/notion-brand-analysis',
  br_figma: '/brand-insights/figma-brand-analysis',
  br_discord: '/brand-insights/discord-brand-analysis',
  br_dell: '/brand-insights/dell-technologies-brand-analysis',
  br_asus_rog: '/brand-insights/asus-rog-brand-analysis',
  br_unity: '/brand-insights/unity-technologies-brand-analysis',
};

/**
 * Common slug aliases for flexible routing and maximum Google crawl compatibility
 */
export const BRAND_STUDY_ALIASES: Record<string, string> = {
  'playstation-user-research-study': 'br_playstation',
  'sony-playstation-user-research-study': 'br_playstation',
  'sony-playstation': 'br_playstation',
  'nintendo-user-research-study': 'br_nintendo',
  'nintendo': 'br_nintendo',
  'valve-steam-user-research-study': 'br_steam',
  'steam-user-research-study': 'br_steam',
  'steam': 'br_steam',
  'microsoft-xbox-user-research-study': 'br_xbox',
  'xbox-user-research-study': 'br_xbox',
  'xbox': 'br_xbox',
  'epic-games-user-research-study': 'br_epicgames',
  'epicgames-user-research-study': 'br_epicgames',
  'epic-games': 'br_epicgames',
  'riot-games-user-research-study': 'br_riotgames',
  'riotgames-user-research-study': 'br_riotgames',
  'riot-games': 'br_riotgames',
  'roblox-corporation-user-research-study': 'br_roblox',
  'roblox-user-research-study': 'br_roblox',
  'roblox': 'br_roblox',
  'blizzard-entertainment-user-research-study': 'br_blizzard',
  'blizzard-user-research-study': 'br_blizzard',
  'blizzard': 'br_blizzard',
  'ea-sports-user-research-study': 'br_ea_sports',
  'easports-user-research-study': 'br_ea_sports',
  'ea-sports': 'br_ea_sports',
  'rockstar-games-user-research-study': 'br_rockstar',
  'rockstargames-user-research-study': 'br_rockstar',
  'rockstar-games': 'br_rockstar',
  // 20 Extended Brands Aliases
  'ubisoft-user-research-study': 'br_ubisoft',
  'ubisoft-connect-user-research-study': 'br_ubisoft',
  'ubisoft': 'br_ubisoft',
  'cd-projekt-red-user-research-study': 'br_cdprojekt',
  'cdprojekt-user-research-study': 'br_cdprojekt',
  'cd-projekt-red': 'br_cdprojekt',
  'cd-projekt': 'br_cdprojekt',
  'capcom-user-research-study': 'br_capcom',
  'capcom': 'br_capcom',
  'square-enix-user-research-study': 'br_square_enix',
  'squareenix-user-research-study': 'br_square_enix',
  'square-enix': 'br_square_enix',
  'apple-iphone-intelligence-macbook-consumer-research-study': 'br_apple',
  'apple-user-research-study': 'br_apple',
  'apple': 'br_apple',
  'samsung-user-research-study': 'br_samsung',
  'samsung-electronics-user-research-study': 'br_samsung',
  'samsung': 'br_samsung',
  'google-pixel-user-research-study': 'br_google_pixel',
  'pixel-user-research-study': 'br_google_pixel',
  'google-pixel': 'br_google_pixel',
  'microsoft-surface-user-research-study': 'br_microsoft_surface',
  'surface-user-research-study': 'br_microsoft_surface',
  'microsoft-surface': 'br_microsoft_surface',
  'bose-user-research-study': 'br_bose',
  'bose': 'br_bose',
  'sony-wh1000xm-alpha-cameras-consumer-research-study': 'br_sony_electronics',
  'sony-wh1000xm5': 'br_sony_electronics',
  'sony-wh-1000xm5': 'br_sony_electronics',
  'sony-1000x': 'br_sony_electronics',
  'sony-audio-cameras-user-research-study': 'br_sony_electronics',
  'sony-electronics-user-research-study': 'br_sony_electronics',
  'sony-electronics': 'br_sony_electronics',
  'dji-user-research-study': 'br_dji',
  'dji-drones-gimbals-user-research-study': 'br_dji',
  'dji': 'br_dji',
  'logitech-user-research-study': 'br_logitech',
  'logitech-g-mx-user-research-study': 'br_logitech',
  'logitech': 'br_logitech',
  'razer-user-research-study': 'br_razer',
  'razer': 'br_razer',
  'openai-user-research-study': 'br_openai',
  'openai-chatgpt-user-research-study': 'br_openai',
  'chatgpt-user-research-study': 'br_openai',
  'openai': 'br_openai',
  'notion-user-research-study': 'br_notion',
  'notion': 'br_notion',
  'figma-user-research-study': 'br_figma',
  'figma': 'br_figma',
  'discord-user-research-study': 'br_discord',
  'discord': 'br_discord',
  'dell-user-research-study': 'br_dell',
  'dell-technologies-user-research-study': 'br_dell',
  'dell': 'br_dell',
  'asus-rog-user-research-study': 'br_asus_rog',
  'rog-user-research-study': 'br_asus_rog',
  'asus-rog': 'br_asus_rog',
  'unity-user-research-study': 'br_unity',
  'unity-technologies-user-research-study': 'br_unity',
  'unity': 'br_unity',
  // Current canonical slugs
  'sony-playstation-brand-analysis': 'br_playstation',
  'nintendo-brand-analysis': 'br_nintendo',
  'valve-steam-brand-analysis': 'br_steam',
  'microsoft-xbox-brand-analysis': 'br_xbox',
  'epic-games-brand-analysis': 'br_epicgames',
  'riot-games-brand-analysis': 'br_riotgames',
  'roblox-corporation-brand-analysis': 'br_roblox',
  'blizzard-entertainment-brand-analysis': 'br_blizzard',
  'ea-sports-brand-analysis': 'br_ea_sports',
  'rockstar-games-brand-analysis': 'br_rockstar',
  'ubisoft-connect-brand-analysis': 'br_ubisoft',
  'cd-projekt-red-brand-analysis': 'br_cdprojekt',
  'capcom-brand-analysis': 'br_capcom',
  'square-enix-brand-analysis': 'br_square_enix',
  'apple-brand-analysis': 'br_apple',
  'samsung-electronics-brand-analysis': 'br_samsung',
  'google-pixel-brand-analysis': 'br_google_pixel',
  'microsoft-surface-brand-analysis': 'br_microsoft_surface',
  'bose-brand-analysis': 'br_bose',
  'sony-audio-cameras-brand-analysis': 'br_sony_electronics',
  'dji-drones-gimbals-brand-analysis': 'br_dji',
  'logitech-g-mx-brand-analysis': 'br_logitech',
  'razer-brand-analysis': 'br_razer',
  'openai-chatgpt-brand-analysis': 'br_openai',
  'notion-brand-analysis': 'br_notion',
  'figma-brand-analysis': 'br_figma',
  'discord-brand-analysis': 'br_discord',
  'dell-technologies-brand-analysis': 'br_dell',
  'asus-rog-brand-analysis': 'br_asus_rog',
  'unity-technologies-brand-analysis': 'br_unity',
};

/**
 * Returns the canonical URL for a brand analysis page: /brand-insights/[brand-slug]-brand-analysis
 */
export function getBrandStudyPath(brandIdOrArticle: string | BrandSEOArticle): string {
  const brandId = typeof brandIdOrArticle === 'string' ? brandIdOrArticle : brandIdOrArticle.brandId;
  if (BRAND_STUDY_PATHS[brandId]) {
    return BRAND_STUDY_PATHS[brandId];
  }
  const article = BRAND_ARTICLES_MAP[brandId];
  if (article) {
    const slugName = slugifyBrandName(article.brandName);
    return `/brand-insights/${slugName}-brand-analysis`;
  }
  // Lookup any brand in the 100 brands directory
  const brandMeta = findBrandBySlugOrId(brandId);
  if (brandMeta) {
    const slugName = slugifyBrandName(brandMeta.name);
    return `/brand-insights/${slugName}-brand-analysis`;
  }
  const cleanId = brandId.replace(/^br_/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `/brand-insights/${cleanId}-brand-analysis`;
}

/**
 * Maps an old "/brand-insights/...-user-research-study" URL to its current
 * canonical path, or returns undefined when no redirect is needed.
 */
export function getBrandStudyRedirect(pathname: string): string | undefined {
  const clean = (pathname || '').split('?')[0].replace(/\/+$/, '').toLowerCase();
  const match = clean.match(/^\/(?:brand-insights|brands)\/([a-z0-9_-]+?)(?:\/user-research-study)?$/);
  if (!match) return undefined;
  const slug = match[1];
  if (!/user-research-study$/.test(clean)) return undefined;
  const brandId = BRAND_STUDY_ALIASES[slug] || BRAND_STUDY_ALIASES[`${slug}-user-research-study`];
  if (!brandId) return undefined;
  const target = getBrandStudyPath(brandId);
  return target !== clean ? target : undefined;
}

/**
 * Resolves a BrandSEOArticle from a URL path, slug, or brand ID.
 */
export function findBrandArticleBySlugOrPath(param: string): BrandSEOArticle | undefined {
  if (!param) return undefined;
  const raw = param.trim().toLowerCase().replace(/^\/+/, '').replace(/\/+$/, '');
  const slug = raw.split('/').pop() || raw;

  // 1. Direct match on FEATURED_BRAND_ARTICLES by slug or brandId
  const directFeatured = FEATURED_BRAND_ARTICLES.find(
    (a) =>
      a.slug.toLowerCase() === slug ||
      a.brandId.toLowerCase() === slug ||
      a.brandId.toLowerCase().replace(/^br_/, '') === slug
  );
  if (directFeatured) return directFeatured;

  // 2. Alias lookup
  const aliasedBrandId = BRAND_STUDY_ALIASES[slug];
  if (aliasedBrandId) {
    if (BRAND_ARTICLES_MAP[aliasedBrandId]) {
      return BRAND_ARTICLES_MAP[aliasedBrandId];
    }
    const brandMeta = findBrandBySlugOrId(aliasedBrandId);
    if (brandMeta) {
      return BRAND_ARTICLES_MAP[brandMeta.id] || generateBrandSEOArticle(brandMeta);
    }
  }

  // 3. Exact legacy study path match
  for (const [bId, path] of Object.entries(BRAND_STUDY_PATHS)) {
    if (path.toLowerCase().endsWith(slug) || path.toLowerCase() === `/${raw}`) {
      if (BRAND_ARTICLES_MAP[bId]) {
        return BRAND_ARTICLES_MAP[bId];
      }
      const brandMeta = findBrandBySlugOrId(bId);
      if (brandMeta) {
        return BRAND_ARTICLES_MAP[brandMeta.id] || generateBrandSEOArticle(brandMeta);
      }
    }
  }

  // 4. Direct brandId map lookup
  if (BRAND_ARTICLES_MAP[slug]) return BRAND_ARTICLES_MAP[slug];
  if (BRAND_ARTICLES_MAP[`br_${slug}`]) return BRAND_ARTICLES_MAP[`br_${slug}`];

  // 5. Match by brand directory meta
  const brandMeta = findBrandBySlugOrId(slug);
  if (brandMeta) {
    if (BRAND_ARTICLES_MAP[brandMeta.id]) {
      return BRAND_ARTICLES_MAP[brandMeta.id];
    }
    return generateBrandSEOArticle(brandMeta);
  }

  return undefined;
}

export function getBrandArticle(brandId: string): BrandSEOArticle | undefined {
  if (!brandId) return undefined;
  if (BRAND_ARTICLES_MAP[brandId]) return BRAND_ARTICLES_MAP[brandId];
  if (BRAND_ARTICLES_MAP[`br_${brandId}`]) return BRAND_ARTICLES_MAP[`br_${brandId}`];

  const brandMeta = findBrandBySlugOrId(brandId);
  if (brandMeta) {
    if (BRAND_ARTICLES_MAP[brandMeta.id]) {
      return BRAND_ARTICLES_MAP[brandMeta.id];
    }
    const generated = generateBrandSEOArticle(brandMeta);
    if (generated) return generated;
  }
  return findBrandArticleBySlugOrPath(brandId);
}

export function hasBrandArticle(brandId: string): boolean {
  return Boolean(getBrandArticle(brandId));
}
