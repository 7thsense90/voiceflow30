import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getBrandSourceLinks } from '../utils/brandSources';
import { INITIAL_RESEARCH_ARTICLES, isConnectorArticle, hasThirdPartyBrand } from '../data/initialResearchArticles';
import { getEditorialCoverSpec } from '../utils/editorialMedia';
import { AdSenseAd } from './AdSenseAd';
import { SEOHead } from './SEOHead';
import {
  BookOpen,
  Calendar,
  Clock,
  ArrowLeft,
  ShieldCheck,
  Share2,
  FileText,
  AlertCircle,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

interface BrandResearchStudyDetailProps {
  slug?: string;
}

export const BrandResearchStudyDetail: React.FC<BrandResearchStudyDetailProps> = ({
  slug: propSlug,
}) => {
  const {
    currentUser,
    researchArticles,
    selectedArticleSlug,
    navigateToResearchArticle,
    setCurrentView,
    showToast,
  } = useApp();

  const [heroImgError, setHeroImgError] = useState(false);

  const activeSlug =
    propSlug ||
    selectedArticleSlug ||
    (typeof window !== 'undefined'
      ? window.location.pathname.match(/^\/brand-research-studies\/([a-zA-Z0-9_-]+)/)?.[1] ||
        window.location.pathname.split('/').pop() ||
        ''
      : '');

  const rawArticle = useMemo(() => {
    if (!activeSlug) return null;
    const cleanSlug = activeSlug.toLowerCase().replace(/_/g, '-');

    let match = researchArticles.find((a) => a.slug.toLowerCase() === cleanSlug);
    if (!match) {
      match = INITIAL_RESEARCH_ARTICLES.find((a) => a.slug.toLowerCase() === cleanSlug);
    }
    if (!match) {
      match = researchArticles.find((a) => a.id.toLowerCase() === cleanSlug);
    }
    if (!match) {
      match = INITIAL_RESEARCH_ARTICLES.find((a) => a.id.toLowerCase() === cleanSlug);
    }

    if (
      !match &&
      (cleanSlug === 'apple-watch-series-12' || cleanSlug === 'apple-watch-series-12-2026')
    ) {
      match =
        researchArticles.find((a) => a.slug === 'apple-watch-series-12-2026') ||
        INITIAL_RESEARCH_ARTICLES.find((a) => a.slug === 'apple-watch-series-12-2026');
    }

    if (
      !match &&
      (cleanSlug === 'sony-wf-1000xm6-2026' ||
        cleanSlug === 'sony-wf-1000xm6' ||
        cleanSlug === 'sony-wh1000xm6' ||
        cleanSlug === 'sony-wh-1000xm6')
    ) {
      match =
        researchArticles.find((a) => a.slug === 'sony-wf-1000xm6-2026') ||
        INITIAL_RESEARCH_ARTICLES.find((a) => a.slug === 'sony-wf-1000xm6-2026');
    }

    return match || null;
  }, [researchArticles, activeSlug]);

  const article = useMemo(() => {
    if (!rawArticle) return null;
    if (rawArticle.status !== 'published' && currentUser?.role !== 'admin') {
      return null;
    }
    return rawArticle;
  }, [rawArticle, currentUser?.role]);

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const pool =
      researchArticles.filter((a) => a.status === 'published').length > 0
        ? researchArticles
        : INITIAL_RESEARCH_ARTICLES;
    return pool.filter((a) => a.id !== article.id && a.status === 'published').slice(0, 3);
  }, [researchArticles, article]);

  const sourceLinks = useMemo(
    () => getBrandSourceLinks(article?.brand_id, article?.brand_name, article?.slug),
    [article?.brand_id, article?.brand_name, article?.slug]
  );

  const coverSpec = useMemo(
    () =>
      article
        ? getEditorialCoverSpec(
            article.slug,
            article.brand_id,
            article.brand_name,
            article.category
          )
        : null,
    [article]
  );

  const readTimeMinutes = useMemo(() => {
    if (!article?.body) return 3;
    const words = article.body.split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(words / 200));
  }, [article]);

  const formattedDate = useMemo(() => {
    if (!article?.published_at) return 'Recent Analysis';
    return new Date(article.published_at).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [article]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      if (navigator.share) {
        navigator
          .share({
            title: article?.title || 'Brand Research Study',
            text: article?.excerpt,
            url: window.location.href,
          })
          .catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        showToast('Article link copied to clipboard!', 'success');
      }
    }
  };

  if (!article) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#F8F7F4]">
        <SEOHead
          title="Study Not Found (404) | Voice Flow 360"
          description="The requested brand research study could not be located on Voice Flow 360 or may have been archived."
          canonicalPath="/404"
        />
        <div className="max-w-md w-full bg-white rounded-md p-8 border border-stone-200 text-center space-y-4">
          <div className="w-12 h-12 rounded-md bg-[#F8F7F4] border border-stone-200 text-[#1E3A8A] flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-[#141413]">Study Not Found</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            The requested brand research study could not be located or may have been archived.
          </p>
          <button
            onClick={() => setCurrentView('brand-research-studies')}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to All Research Studies</span>
          </button>
        </div>
      </div>
    );
  }

  const parseInlineMarkdown = (text: string) => {
    let output = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    output = output.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-[#141413]">$1</strong>');
    output = output.replace(/\*(.*?)\*/g, '<em class="italic text-stone-800">$1</em>');
    output = output.replace(
      /\[(.*?)\]\((https?:\/\/.*?)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#1E3A8A] hover:text-[#1E40AF] underline underline-offset-2 font-medium">$1</a>'
    );

    return output;
  };

  const renderFormattedBody = (rawText: string) => {
    const lines = rawText.split('\n');
    const elements: React.ReactNode[] = [];
    let inList = false;
    let listItems: string[] = [];
    let tableRows: string[][] = [];

    const flushList = (keyPrefix: string) => {
      if (inList && listItems.length > 0) {
        elements.push(
          <ul
            key={`${keyPrefix}-list`}
            className="my-5 space-y-2.5 pl-5 list-disc text-stone-700 leading-[1.75] text-base"
          >
            {listItems.map((item, idx) => (
              <li key={idx} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(item) }} />
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    const flushTable = (keyPrefix: string) => {
      if (tableRows.length > 0) {
        const [header, ...rows] = tableRows;
        elements.push(
          <div
            key={`${keyPrefix}-table`}
            className="my-6 overflow-x-auto border border-stone-200 rounded-md bg-white"
          >
            <table className="w-full min-w-[480px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-[#F8F7F4]">
                  {header.map((cell, cIdx) => (
                    <th
                      key={cIdx}
                      className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-stone-700 font-semibold"
                    >
                      {cell.replace(/\*\*/g, '').trim()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-3 px-4 ${
                          cIdx === 0 ? 'font-medium text-[#141413]' : 'text-stone-700'
                        }`}
                        dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(cell.trim()) }}
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
      }
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      // Markdown table detection
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flushList(`flush-${index}`);
        if (trimmed.replace(/[|\s:-]/g, '').length === 0) {
          return; // skip divider row
        }
        const cells = trimmed
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        tableRows.push(cells);
        return;
      } else {
        flushTable(`flush-tbl-${index}`);
      }

      if (trimmed.startsWith('## ')) {
        flushList(`flush-${index}`);
        elements.push(
          <h2
            key={index}
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] tracking-tight mt-10 mb-4 pt-6 border-t border-stone-200"
          >
            {trimmed.replace(/^##\s+/, '')}
          </h2>
        );
        return;
      }

      if (trimmed.startsWith('### ')) {
        flushList(`flush-${index}`);
        elements.push(
          <h3
            key={index}
            className="font-serif text-xl font-semibold text-[#141413] tracking-tight mt-7 mb-3"
          >
            {trimmed.replace(/^###\s+/, '')}
          </h3>
        );
        return;
      }

      if (trimmed.startsWith('> ')) {
        flushList(`flush-${index}`);
        elements.push(
          <blockquote
            key={index}
            className="my-6 py-4 border-y border-stone-200 font-serif italic text-stone-700 text-base sm:text-lg leading-relaxed"
          >
            {trimmed.replace(/^>\s+/, '')}
          </blockquote>
        );
        return;
      }

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        inList = true;
        listItems.push(trimmed.replace(/^[-*]\s+/, ''));
        return;
      }

      if (!trimmed) {
        flushList(`flush-${index}`);
        return;
      }

      flushList(`flush-${index}`);
      elements.push(
        <p
          key={index}
          className="my-4 text-stone-700 text-base leading-[1.75]"
          dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(trimmed) }}
        />
      );
    });

    flushList('final');
    flushTable('final-tbl');
    return elements;
  };

  const isEmpiricalSurvey = Boolean(
    article.valid_responses_count && article.valid_responses_count > 0 && !article.is_illustrative_demo
  );

  const heroImageSrc = coverSpec?.imageSrc || article.cover_image_url;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141413] pb-20">
      <SEOHead
        title={article.title}
        description={article.excerpt}
        canonicalPath={`/brand-research-studies/${article.slug}`}
        ogType="article"
        ogImage={heroImageSrc || article.cover_image_url}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.excerpt,
          image: heroImageSrc || article.cover_image_url,
          datePublished: article.published_at || article.created_at,
          dateModified: article.updated_at || article.published_at || article.created_at,
          author: {
            '@type': 'Organization',
            name: 'Voice Flow 360 Research Team',
          },
          publisher: {
            '@type': 'Organization',
            name: 'Voice Flow 360',
          },
          about: {
            '@type': 'Brand',
            name: article.brand_name,
          },
        }}
      />

      {/* Top Editorial Breadcrumb Bar */}
      <div className="bg-white border-b border-stone-200 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-stone-500 min-w-0"
          >
            <button
              onClick={() => setCurrentView('landing')}
              className="hover:text-[#141413] transition-colors cursor-pointer shrink-0"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <button
              onClick={() => setCurrentView('brand-research-studies')}
              className="hover:text-[#141413] transition-colors cursor-pointer truncate"
            >
              Research Studies
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span className="text-[#141413] font-semibold truncate">{article.brand_name}</span>
          </nav>

          <button
            onClick={handleShare}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-stone-200 bg-[#F8F7F4] hover:bg-stone-100 text-[#141413] text-xs font-medium transition-colors cursor-pointer shrink-0"
            title="Share article"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {/* Main Monograph Container */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        {/* Article Meta Header */}
        <header className="space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono uppercase tracking-[0.12em] text-stone-600">
            <span className="text-[#9A3412] font-semibold">{article.brand_name}</span>
            <span>·</span>
            <span>{article.category}</span>
            <span>·</span>
            <span>{isEmpiricalSurvey ? 'Verified Empirical Survey' : 'Editorial Analysis'}</span>
            <span>·</span>
            <span>
              {article.study_type_classification === 'commissioned'
                ? 'Commissioned Study'
                : 'Independent Research (Not Commissioned)'}
            </span>
            {article.is_illustrative_demo && (
              <>
                <span>·</span>
                <span>Illustrative Case Example</span>
              </>
            )}
          </div>

          <h1 className="font-serif text-[clamp(1.85rem,4vw,3rem)] font-semibold text-[#141413] tracking-tight leading-[1.12]">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
            {article.excerpt}
          </p>

          <div className="py-4 border-y border-stone-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-600">
            <span>
              By <strong className="text-[#141413] font-semibold">Voice Flow 360 Research Desk</strong>
            </span>
            <span className="text-stone-400">·</span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              {formattedDate}
            </span>
            <span className="text-stone-400">·</span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              {readTimeMinutes} min read
            </span>
          </div>
        </header>

        {/* Featured Cover Photo */}
        <figure className="mb-8 rounded-md overflow-hidden border border-stone-200 bg-white">
          {heroImageSrc && !heroImgError ? (
            <div className="aspect-[16/9] bg-stone-200 overflow-hidden">
              <img
                src={heroImageSrc}
                alt={article.title}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className={`aspect-[16/9] ${
                coverSpec?.surfaceClass || 'bg-[#EBE6DF]'
              } flex items-center justify-center p-8 text-center`}
            >
              <span
                className="font-serif text-4xl sm:text-5xl font-semibold"
                style={{ color: coverSpec?.accentColor || '#1E3A8A' }}
              >
                {coverSpec?.monogram || article.brand_name}
              </span>
            </div>
          )}
          <figcaption className="px-4 py-2.5 bg-white border-t border-stone-200 text-[11px] font-mono text-stone-500 flex items-center justify-between">
            <span>Independent Market Evaluation · {article.brand_name}</span>
            <span>Voice Flow 360</span>
          </figcaption>
        </figure>

        {/* Top In-Article Ad Placement Zone */}
        <div className="my-8">
          <AdSenseAd
            slot="research-study-mid"
            className="my-0 bg-white border-stone-200"
            label="Advertisement"
          />
        </div>

        {/* Article Body Content */}
        <div className="article-body bg-white border border-stone-200 rounded-md p-5 sm:p-8">
          {renderFormattedBody(article.body)}
        </div>

        {/* Mid-Article Ad Placement Zone */}
        <div className="my-8">
          <AdSenseAd
            slot="research-study-bottom"
            className="my-0 bg-white border-stone-200"
            label="Advertisement"
          />
        </div>

        {/* Research Transparency & Methodology Audit Box */}
        {isConnectorArticle(article) ? (
          <section className="my-8 p-5 bg-white rounded-md border border-stone-200 text-sm text-stone-700 leading-relaxed">
            <strong className="text-[#141413]">About this article:</strong> Written by the Voice Flow 360 Editorial Team from the public sources listed above. It is not a survey and contains no Voice Flow 360 panel data.
          </section>
        ) : (
<section className="my-8 p-5 sm:p-7 bg-white rounded-md border border-stone-200 space-y-5">
          <div className="flex items-start justify-between flex-wrap gap-3 pb-4 border-b border-stone-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[#F8F7F4] border border-stone-200 text-[#1E3A8A] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[#141413]">
                  {isEmpiricalSurvey
                    ? 'Empirical Survey Methodology & Data Integrity Disclosure'
                    : 'Editorial Analysis & Sourcing Methodology Disclosure'}
                </h3>
                <p className="text-xs text-stone-500">
                  Voice Flow 360 Research Transparency Standards
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#1E3A8A]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isEmpiricalSurvey ? 'Verified Empirical Survey' : 'Editorial Analysis'}</span>
            </span>
          </div>

          {isEmpiricalSurvey ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              {article.research_question && (
                <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 md:col-span-2">
                  <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block mb-1">
                    Primary Research Question
                  </span>
                  <p className="text-[#141413] leading-relaxed">{article.research_question}</p>
                </div>
              )}

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Fieldwork Dates
                </span>
                <p className="text-stone-700">
                  {article.fieldwork_dates || 'Verified platform research period'}
                </p>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Verified Sample Size (n)
                </span>
                <p className="font-semibold text-[#1E3A8A] font-mono tabular-nums">
                  {article.valid_responses_count?.toLocaleString()} accepted responses
                </p>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Recruitment Method
                </span>
                <p className="text-stone-700">
                  {article.recruitment_method ||
                    'Opt-in conversational survey panel with double-blind qualification'}
                </p>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Geographic Scope
                </span>
                <p className="text-stone-700">
                  {article.participant_geography || 'Target panel geographic distribution'}
                </p>
              </div>

              {article.participant_demographics && (
                <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1 md:col-span-2">
                  <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                    Participant Characteristics
                  </span>
                  <p className="text-stone-700">{article.participant_demographics}</p>
                </div>
              )}

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1 md:col-span-2">
                <span className="font-mono text-[11px] font-semibold text-[#9A3412] uppercase tracking-wider block">
                  Sample Limitations &amp; Potential Bias
                </span>
                <p className="text-stone-700 leading-relaxed">
                  {article.sample_limitations ||
                    'Convenience sample derived from opted-in panel respondents. Percentages reflect sample responses and are not generalized as representative of the entire population without demographic weighting.'}
                </p>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-2 md:col-span-2">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Primary Linked Sources &amp; Public References
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {[
                    sourceLinks.officialPortal,
                    sourceLinks.corporateFilings,
                    sourceLinks.customerReviews,
                  ].map((src, i) => (
                    <li
                      key={i}
                      className="flex flex-col p-3 bg-white rounded-md border border-stone-200 space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[#1E3A8A]">
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline truncate"
                        >
                          {src.label}
                        </a>
                      </div>
                      <span className="text-[11px] text-stone-500 leading-snug">{src.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 md:col-span-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                    Auditor / Reviewer
                  </span>
                  <p className="text-[#141413] font-medium">
                    {article.reviewer_name || 'Voice Flow 360 Editorial Team'}
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="font-mono text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                    Research Classification
                  </span>
                  <span className="text-[#141413] font-medium">
                    {article.study_type_classification === 'commissioned'
                      ? 'Commissioned Enterprise Study'
                      : 'Independent Research (Uncommissioned)'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Editorial Method
                </span>
                <p className="text-stone-700 leading-relaxed">{sourceLinks.editorialMethodText}</p>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Author &amp; Reviewer
                </span>
                <p className="text-stone-700 leading-relaxed">
                  <strong className="text-[#141413]">Author:</strong> Voice Flow 360 Editorial Team
                  <br />
                  <strong className="text-[#141413]">Reviewer:</strong>{' '}
                  {article.reviewer_name || 'Voice Flow 360 Editorial Team'}
                </p>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-2 md:col-span-2">
                <span className="font-mono text-[11px] font-semibold text-stone-600 uppercase tracking-wider block">
                  Primary Linked Sources &amp; Public References
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {[
                    sourceLinks.officialPortal,
                    sourceLinks.corporateFilings,
                    sourceLinks.customerReviews,
                  ].map((src, i) => (
                    <li
                      key={i}
                      className="flex flex-col p-3 bg-white rounded-md border border-stone-200 space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[#1E3A8A]">
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline truncate"
                        >
                          {src.label}
                        </a>
                      </div>
                      <span className="text-[11px] text-stone-500 leading-snug">{src.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1 md:col-span-2">
                <span className="font-mono text-[11px] font-semibold text-[#9A3412] uppercase tracking-wider block">
                  Editorial Limitations &amp; Scope
                </span>
                <p className="text-stone-700 leading-relaxed text-xs sm:text-sm">
                  Editorial synthesis based on publicly available market filings, corporate disclosures, and secondary benchmarking. This article does not use a direct respondent survey panel; fieldwork dates, panel recruitment, and convenience sample counts are excluded. Empirical study classifications are reserved strictly for genuine survey research conducted with verified respondents.
                </p>
              </div>
            </div>
          )}

          {article.sources_note && (
            <div className="pt-3 border-t border-stone-200 text-xs text-stone-600 leading-relaxed">
              <strong className="text-[#141413]">Source Note:</strong> {article.sources_note}
            </div>
          )}
        </section>
        )}

        {/* Persistent Footer Disclaimer */}
        {hasThirdPartyBrand(article) && (
        <div className="my-8 p-5 bg-white border border-stone-200 rounded-md text-center">
          <div className="flex items-center justify-center gap-1.5 text-[#141413] font-semibold text-xs mb-1">
            <AlertCircle className="w-4 h-4 text-[#9A3412] shrink-0" />
            <span>Editorial Notice</span>
          </div>
          <p className="text-xs text-stone-600 leading-relaxed">
            Independent analysis by Voice Flow 360. Not affiliated with, endorsed by, or sponsored by{' '}
            {article.brand_name}.
          </p>
        </div>
        )}

        {/* Related Studies Grid */}
        {relatedArticles.length > 0 && (
          <div className="mt-12 pt-8 border-t border-stone-200">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif text-xl font-semibold text-[#141413]">
                More Brand Research Studies
              </h3>
              <button
                onClick={() => setCurrentView('brand-research-studies')}
                className="min-h-[44px] text-xs sm:text-sm font-semibold text-[#1E3A8A] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View all studies</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedArticles.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => navigateToResearchArticle(rel.slug)}
                  className="bg-white hover:border-stone-400 rounded-md p-4 border border-stone-200 transition-colors cursor-pointer group flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500">
                      {rel.brand_name}
                    </span>
                    <h4 className="font-serif text-sm sm:text-base font-semibold text-[#141413] group-hover:text-[#1E3A8A] transition-colors line-clamp-2 leading-snug">
                      {rel.title}
                    </h4>
                    <p className="text-xs text-stone-600 line-clamp-2">{rel.excerpt}</p>
                  </div>
                  <div className="pt-3 text-xs font-semibold text-[#1E3A8A] flex items-center gap-1 mt-2">
                    <span>Read Analysis</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Return Button */}
        <div className="mt-10 text-center">
          <button
            onClick={() => setCurrentView('brand-research-studies')}
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 bg-[#141413] hover:bg-stone-800 text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to All Brand Research Studies</span>
          </button>
        </div>
      </article>
    </div>
  );
};
