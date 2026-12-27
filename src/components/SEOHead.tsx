import React, { useEffect } from 'react';
import { isNoIndexPath } from '../utils/indexPolicy';

export interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string[];
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
  noIndex?: boolean;
}

/**
 * Reusable SEO Head component providing dynamic meta tags, Open Graph tags,
 * canonical links, and Schema.org JSON-LD structured data.
 * React 19 natively hoists title/meta/link to <head>, and this component
 * also ensures DOM meta tags and canonical links are immediately synced for
 * external crawlers, social share bots, and browser history.
 */
function clampSeoTitle(raw: string, maxLen = 64): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Voice Flow 360 – Consumer Research & Brand Studies';
  if (clean.length <= maxLen && /voice flow 360/i.test(clean)) return clean;

  const brandSuffix = ' | Voice Flow 360';
  const stripped = clean
    .replace(/\s*\|\s*Voice Flow 360 Research Methodology$/i, '')
    .replace(/\s*[|\-–]\s*Voice Flow 360$/i, '')
    .trim();

  if (stripped.length + brandSuffix.length <= maxLen) {
    return `${stripped}${brandSuffix}`;
  }
  if (stripped.length <= maxLen) {
    return stripped;
  }

  const yearMatch = stripped.match(/(\s*\(20\d{2}\))$/);
  const yearSuffix = yearMatch ? yearMatch[1] : '';
  const core = yearSuffix ? stripped.slice(0, -yearSuffix.length).trim() : stripped;

  const sepIdx = core.search(/[:–|]/);
  if (sepIdx >= 24) {
    const left = core.slice(0, sepIdx).trim();
    if (left.length + yearSuffix.length + brandSuffix.length <= maxLen) {
      return `${left}${yearSuffix}${brandSuffix}`;
    }
    if (left.length + yearSuffix.length <= maxLen) {
      return `${left}${yearSuffix}`;
    }
  }

  const budget = maxLen - yearSuffix.length - 1;
  const sliced = core.slice(0, budget);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;–\-&\s]+$/, '');
  return `${trimmed}…${yearSuffix}`;
}

function clampSeoDescription(raw: string, maxLen = 158): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:\s]+$/, '') + '…';
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords,
  canonicalPath = '',
  ogType = 'website',
  ogImage,
  structuredData,
  noIndex = false,
}) => {
  // Format formatted brand title
  const siteName = 'Voice Flow 360';
  const fullTitle = clampSeoTitle(title);
  const cleanDescription = clampSeoDescription(description);

  // Compute canonical URL
  const origin =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    !window.location.hostname.includes('.run.app')
      ? window.location.origin
      : 'https://voiceflow360.com';
  const cleanPath = canonicalPath ? (canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`) : '';
  const canonicalUrl = `${origin}${cleanPath}`;
  const defaultImage = `${origin}/og-image.png`;
  const shareImage =
    ogImage && /^https?:\/\//i.test(ogImage)
      ? ogImage
      : ogImage && ogImage.startsWith('/')
      ? `${origin}${ogImage}`
      : defaultImage;

  const defaultKeywords = [
    'market research',
    'consumer feedback',
    'voice flow 360',
    'chat surveys',
    'brand insights',
    'research honorariums',
    'consumer rewards',
    'user research studies',
    'verified opinions',
  ];
  const combinedKeywords = keywords && keywords.length > 0 
    ? Array.from(new Set([...keywords, ...defaultKeywords])).join(', ')
    : defaultKeywords.join(', ');

  // Direct DOM Head synchronization for crawlers, social bots & dynamic SPA updates
  useEffect(() => {
    // 1. Update Title
    document.title = fullTitle;

    // Helper to upsert meta tag
    const upsertMeta = (attributeName: string, attributeValue: string, content: string) => {
      let tag = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attributeName, attributeValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // Helper to upsert link tag
    const upsertLink = (rel: string, href: string) => {
      let tag = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!tag) {
        tag = document.createElement('link');
        tag.setAttribute('rel', rel);
        document.head.appendChild(tag);
      }
      tag.setAttribute('href', href);
    };

    // 2. Standard Meta Tags
    upsertMeta('name', 'description', cleanDescription);
    upsertMeta('name', 'keywords', combinedKeywords);
    const pageIsNoIndex = noIndex || isNoIndexPath(window.location.pathname);
    upsertMeta('name', 'robots', pageIsNoIndex ? 'noindex, follow' : 'index, follow');

    // 3. Canonical Link
    upsertLink('canonical', canonicalUrl);

    // 4. Open Graph Tags
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', cleanDescription);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:image', shareImage);
    upsertMeta('property', 'og:locale', 'en_US');

    // 5. Twitter Card Tags
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', cleanDescription);
    upsertMeta('name', 'twitter:image', shareImage);
    upsertMeta('name', 'twitter:url', canonicalUrl);

    // 6. Structured Data (JSON-LD)
    const scriptId = 'dynamic-seo-structured-data';
    let scriptTag = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (structuredData) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = scriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.text = JSON.stringify(structuredData);
    } else if (scriptTag) {
      scriptTag.remove();
    }
  }, [fullTitle, cleanDescription, combinedKeywords, canonicalUrl, shareImage, ogType, noIndex, structuredData, siteName]);

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={cleanDescription} />
      <meta name="keywords" content={combinedKeywords} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={cleanDescription} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={shareImage} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={cleanDescription} />
      <meta name="twitter:image" content={shareImage} />
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
    </>
  );
};
