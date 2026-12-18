import React, { useState, useEffect, useMemo } from 'react';
import { BrandSEOArticle } from '../data/brandArticles/types';
import { getBrandStudyPath } from '../data/brandArticles';
import { getBrandSourceLinks } from '../utils/brandSources';
import { SEOHead } from './SEOHead';
import { Link } from './Link';
import { AdSenseAd } from './AdSenseAd';
import { useApp } from '../context/AppContext';
import {
  ArrowLeft,
  BookOpen,
  TrendingUp,
  Users,
  Globe2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Building2,
  Share2,
  ChevronDown,
  MessageSquare,
  HelpCircle,
  ExternalLink,
  Award,
} from 'lucide-react';

interface BrandSEOArticleViewProps {
  article: BrandSEOArticle;
  onBack?: () => void;
}

export const BrandSEOArticleView: React.FC<BrandSEOArticleViewProps> = ({ article, onBack }) => {
  const { campaigns, startChat, setCurrentView } = useApp();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);

  const matchingCampaign = campaigns.find((c) => c.brandId === article.brandId);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setReadingProgress(currentProgress);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const dedicatedPath = getBrandStudyPath(article);
  const sourceLinks = useMemo(
    () => getBrandSourceLinks(article.brandId, article.brandName),
    [article.brandId, article.brandName]
  );

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      const fullUrl = `${window.location.origin}${dedicatedPath}`;
      navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleStartSurvey = () => {
    if (matchingCampaign) {
      startChat(matchingCampaign);
    } else {
      setCurrentView('surveys');
    }
  };

  const renderMarkdownContent = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let tableRows: string[][] = [];

    const flushTable = (keyPrefix: string) => {
      if (tableRows.length > 0) {
        const [header, ...rows] = tableRows;
        elements.push(
          <div
            key={`${keyPrefix}-tbl`}
            className="my-5 overflow-x-auto border border-stone-200 rounded-md bg-white"
          >
            <table className="w-full min-w-[460px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-[#F8F7F4]">
                  {header.map((cell, cIdx) => (
                    <th
                      key={cIdx}
                      className="py-2.5 px-3.5 font-mono text-[11px] uppercase tracking-wider text-stone-700 font-semibold"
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
                        className={`py-2.5 px-3.5 ${
                          cIdx === 0 ? 'font-medium text-[#141413]' : 'text-stone-700'
                        }`}
                      >
                        {cell.replace(/\*\*/g, '').trim()}
                      </td>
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

      if (trimmed.startsWith('|') && trimmed.includes('|')) {
        if (trimmed.includes('---')) {
          return;
        }
        const cells = trimmed.split('|').filter((c) => c.trim().length > 0);
        tableRows.push(cells);
        return;
      } else {
        flushTable(`tbl-${index}`);
      }

      if (trimmed.startsWith('## ')) {
        elements.push(
          <h2
            key={`h2-${index}`}
            id={`section-${index}`}
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] mt-10 mb-4 pt-6 border-t border-stone-200 tracking-tight"
          >
            {trimmed.replace('## ', '')}
          </h2>
        );
      } else if (trimmed.startsWith('### ')) {
        elements.push(
          <h3
            key={`h3-${index}`}
            className="font-serif text-lg sm:text-xl font-semibold text-[#141413] mt-6 mb-3 tracking-tight"
          >
            {trimmed.replace('### ', '')}
          </h3>
        );
      } else if (trimmed.startsWith('- ')) {
        const bulletText = trimmed.replace('- ', '');
        elements.push(
          <li
            key={`li-${index}`}
            className="ml-5 list-disc text-stone-700 leading-[1.7] text-sm sm:text-base my-1.5 marker:text-[#1E3A8A]"
          >
            <span
              dangerouslySetInnerHTML={{
                __html: bulletText.replace(
                  /\*\*(.*?)\*\*/g,
                  '<strong class="font-semibold text-[#141413]">$1</strong>'
                ),
              }}
            />
          </li>
        );
      } else if (
        trimmed.startsWith('1. ') ||
        trimmed.startsWith('2. ') ||
        trimmed.startsWith('3. ')
      ) {
        elements.push(
          <div
            key={`num-${index}`}
            className="flex items-start gap-3 my-3 bg-[#F8F7F4] p-4 rounded-md border border-stone-200"
          >
            <span className="w-6 h-6 rounded-sm bg-[#1E3A8A] text-white font-mono font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {trimmed.substring(0, 1)}
            </span>
            <div
              className="text-sm sm:text-base text-stone-800 leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: trimmed
                  .substring(3)
                  .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-[#141413]">$1</strong>'),
              }}
            />
          </div>
        );
      } else if (trimmed.startsWith('---')) {
        elements.push(<hr key={`hr-${index}`} className="my-8 border-stone-200" />);
      } else if (trimmed.length > 0) {
        elements.push(
          <p
            key={`p-${index}`}
            className="text-stone-700 text-base leading-[1.75] my-4 font-normal"
            dangerouslySetInnerHTML={{
              __html: trimmed.replace(
                /\*\*(.*?)\*\*/g,
                '<strong class="font-semibold text-[#141413]">$1</strong>'
              ),
            }}
          />
        );
      }
    });

    flushTable('final-tbl');
    return elements;
  };

  return (
    <div className="bg-[#F8F7F4] min-h-screen pb-16">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <SEOHead
          title={article.metaTitle}
          description={article.metaDescription}
          keywords={article.targetKeywords}
          canonicalPath={dedicatedPath}
          ogType="article"
          structuredData={[
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: article.metaTitle,
              description: article.metaDescription,
              author: {
                '@type': 'Person',
                name: article.author.name,
                jobTitle: article.author.role,
                worksFor: {
                  '@type': 'Organization',
                  name: article.author.organization,
                },
              },
              publisher: {
                '@type': 'Organization',
                name: 'Voice Flow 360',
              },
              datePublished: article.publishDate,
              dateModified: article.lastUpdated,
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id':
                  typeof window !== 'undefined'
                    ? `${window.location.origin}${dedicatedPath}`
                    : dedicatedPath,
              },
              wordCount: article.wordCount,
              about: {
                '@type': 'Brand',
                name: article.brandName,
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Home',
                  item: typeof window !== 'undefined' ? `${window.location.origin}/` : '/',
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'Brand Insights',
                  item:
                    typeof window !== 'undefined'
                      ? `${window.location.origin}/brand-insights`
                      : '/brand-insights',
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: `${article.brandName} Editorial Analysis`,
                  item:
                    typeof window !== 'undefined'
                      ? `${window.location.origin}${dedicatedPath}`
                      : dedicatedPath,
                },
              ],
            },
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: article.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            },
          ]}
        />

        {/* Progress Bar */}
        <div className="fixed top-0 left-0 right-0 h-1 bg-stone-200 z-50">
          <div
            className="h-full bg-[#1E3A8A] transition-all duration-150"
            style={{ width: `${readingProgress}%` }}
          />
        </div>

        {/* Breadcrumb & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            {onBack ? (
              <button
                onClick={onBack}
                className="min-h-[40px] inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] hover:underline pr-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Brand Insights</span>
              </button>
            ) : (
              <Link
                to="/brand-insights"
                className="min-h-[40px] inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] hover:underline pr-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Brand Insights</span>
              </Link>
            )}

            <span className="text-stone-400">/</span>
            <Link
              to={`/brands/${article.brandId}`}
              className="font-semibold text-[#141413] hover:text-[#1E3A8A] transition-colors"
            >
              {article.brandName}
            </Link>
            <span className="text-stone-400">/</span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-stone-600">
              Editorial Analysis
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleCopyLink}
              className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-[#141413] bg-white hover:bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
              title="Copy Dedicated URL"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Link Copied' : 'Share Study'}</span>
            </button>

            <button
              onClick={handleStartSurvey}
              className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] px-4 py-1.5 rounded-md transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Participate in Audit</span>
            </button>
          </div>
        </div>

        {/* Hero Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono uppercase tracking-[0.12em] text-stone-600">
            <span className="text-[#9A3412] font-semibold">Market Review</span>
            <span>·</span>
            <span>Editorial Analysis</span>
            <span>·</span>
            <span className="tabular-nums">
              {article.readingTimeMinutes} min read ({article.wordCount.toLocaleString()} words)
            </span>
          </div>

          <h1 className="font-serif text-[clamp(1.85rem,4vw,3rem)] font-semibold text-[#141413] tracking-tight leading-[1.12]">
            {article.brandName}: Consumer Sentiment, Demographics &amp; Strategic Brand Insights
          </h1>

          <div className="bg-white p-5 sm:p-6 rounded-md border border-stone-200 text-base text-stone-700 leading-relaxed">
            <strong className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A8A] block mb-1.5">
              Executive Summary
            </strong>
            {article.executiveSummary}
          </div>

          {/* Author Byline */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-y border-stone-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[#141413] text-white font-serif font-semibold flex items-center justify-center text-sm shrink-0">
                {article.author.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <div>
                <div className="text-sm font-semibold text-[#141413]">{article.author.name}</div>
                <div className="text-xs text-stone-500">
                  {article.author.role} · {article.author.organization}
                </div>
              </div>
            </div>
            <div className="text-xs font-mono text-stone-500 tabular-nums">
              Published {article.publishDate} · Updated {article.lastUpdated}
            </div>
          </div>
        </header>

        {/* Editorial Benchmark Indicators */}
        <section className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 bg-white rounded-md border border-stone-200">
          <div className="p-4">
            <div className="text-[11px] font-mono text-stone-500 uppercase tracking-wider mb-1">
              CSAT Benchmark
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#141413] tabular-nums">
              {article.keyMetrics.customerSatisfactionScore}%
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">Secondary Editorial Estimate</div>
          </div>

          <div className="p-4">
            <div className="text-[11px] font-mono text-stone-500 uppercase tracking-wider mb-1">
              Advocacy (NPS)
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-[#1E3A8A] tabular-nums">
              +{article.keyMetrics.npsScore}
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">Secondary Editorial Estimate</div>
          </div>

          <div className="p-4">
            <div className="text-[11px] font-mono text-stone-500 uppercase tracking-wider mb-1">
              Positive Sentiment
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-800 tabular-nums">
              {article.keyMetrics.positiveSentiment}%
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5 tabular-nums">
              {article.keyMetrics.negativeSentiment}% Neg / {article.keyMetrics.neutralSentiment}% Neut
            </div>
          </div>

          <div className="p-4">
            <div className="text-[11px] font-mono text-stone-500 uppercase tracking-wider mb-1">
              Classification
            </div>
            <div className="font-serif text-lg sm:text-xl font-semibold text-[#141413] mt-1">
              Editorial Analysis
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">Secondary Desk Synthesis</div>
          </div>
        </section>

        {/* Editorial Methodology & Sources */}
        <section className="bg-white rounded-md p-5 sm:p-7 border border-stone-200 text-xs sm:text-sm text-stone-700 space-y-4 leading-relaxed">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2 font-serif font-semibold text-[#141413] text-base">
              <ShieldCheck className="w-4 h-4 text-[#1E3A8A]" />
              <span>Editorial Methodology, Sources &amp; Transparency Disclosure</span>
            </div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Editorial Analysis
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
              <span className="font-mono font-semibold text-stone-600 uppercase tracking-wider block text-[11px]">
                Editorial Method
              </span>
              <p className="text-stone-700 text-xs sm:text-sm">{sourceLinks.editorialMethodText}</p>
            </div>

            <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-1">
              <span className="font-mono font-semibold text-stone-600 uppercase tracking-wider block text-[11px]">
                Author &amp; Reviewer
              </span>
              <p className="text-stone-700 text-xs sm:text-sm">
                <strong className="text-[#141413]">Author:</strong> {article.author.name} ({article.author.role})
                <br />
                <strong className="text-[#141413]">Audited by:</strong> Voice Flow 360 Research Standards Desk
              </p>
            </div>

            <div className="p-4 rounded-md bg-[#F8F7F4] border border-stone-200 space-y-2 md:col-span-2">
              <span className="font-mono font-semibold text-stone-600 uppercase tracking-wider block text-[11px]">
                Primary Linked Sources &amp; Public References
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  sourceLinks.officialPortal,
                  sourceLinks.corporateFilings,
                  sourceLinks.customerReviews,
                ].map((src, idx) => (
                  <li
                    key={idx}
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
              <span className="font-mono font-semibold text-[#9A3412] uppercase tracking-wider block text-[11px]">
                Editorial Limitations &amp; Separation Notice
              </span>
              <p className="text-stone-700 text-xs sm:text-sm leading-relaxed">
                This publication is an editorial desk synthesis based on secondary sources, not a direct respondent probability survey. Fieldwork dates, recruitment procedures, and panel sample sizes are excluded from editorial analyses because no primary panel was fielded for this report.
              </p>
            </div>
          </div>
        </section>

        {/* Consumer Perception Matrix: What People Say, Feel, Think */}
        <section className="bg-white p-5 sm:p-6 rounded-md border border-stone-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#1E3A8A]" />
              <h2 className="font-serif text-xl font-semibold text-[#141413]">
                What Consumers Say, Feel &amp; Think
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-stone-600">
              <span>
                Emotional Connection:{' '}
                <strong className="text-[#141413]">
                  {article.brandPerception.emotionalConnectionRating}/100
                </strong>
              </span>
              <span>·</span>
              <span>
                Brand Trust:{' '}
                <strong className="text-[#141413]">
                  {article.brandPerception.brandTrustScore}/100
                </strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#F8F7F4] p-4 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-[#1E3A8A] tracking-wider font-semibold">
                What People Say
              </h3>
              <ul className="divide-y divide-stone-200">
                {article.brandPerception.whatPeopleSay.map((quote, idx) => (
                  <li
                    key={idx}
                    className="py-2 first:pt-0 last:pb-0 text-xs sm:text-sm text-stone-700 italic leading-relaxed"
                  >
                    {quote}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F8F7F4] p-4 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-[#9A3412] tracking-wider font-semibold">
                What People Feel
              </h3>
              <ul className="divide-y divide-stone-200">
                {article.brandPerception.whatPeopleFeel.map((item, idx) => (
                  <li
                    key={idx}
                    className="py-2 first:pt-0 last:pb-0 text-xs sm:text-sm text-stone-700 leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F8F7F4] p-4 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-emerald-800 tracking-wider font-semibold">
                What People Think
              </h3>
              <ul className="divide-y divide-stone-200">
                {article.brandPerception.whatPeopleThink.map((item, idx) => (
                  <li
                    key={idx}
                    className="py-2 first:pt-0 last:pb-0 text-xs sm:text-sm text-stone-700 leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Demographic & Geographic Segregation */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-5 sm:p-6 rounded-md border border-stone-200 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1E3A8A]" />
              <h2 className="font-serif text-lg font-semibold text-[#141413]">
                Demographic Breakdown
              </h2>
            </div>

            <div className="space-y-3">
              <h3 className="text-[11px] font-mono uppercase text-stone-500 tracking-wider">
                Age Group Representation
              </h3>
              {article.demographicBreakdown.ageGroups.map((age, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#141413]">{age.label}</span>
                    <span className="font-mono text-[#1E3A8A] tabular-nums">{age.percentage}%</span>
                  </div>
                  <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1E3A8A] rounded-full"
                      style={{ width: `${age.percentage}%` }}
                    />
                  </div>
                  {age.description && (
                    <p className="text-[11px] text-stone-500">{age.description}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-stone-500 uppercase tracking-wider">
                Gender Split
              </span>
              <div className="flex gap-3 font-mono tabular-nums">
                {article.demographicBreakdown.genderSplit.map((g, idx) => (
                  <span key={idx} className="text-stone-700">
                    {g.label}: <strong className="text-[#141413]">{g.percentage}%</strong>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-md border border-stone-200 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-[#1E3A8A]" />
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#141413]">
                    Global Market Distribution
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    Secondary industry filings &amp; market share figures
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#1E3A8A] font-semibold">
                {article.geographicSegregation.dominantTerritory}
              </span>
            </div>

            <div className="space-y-3">
              {article.geographicSegregation.regions.map((reg, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#F8F7F4] rounded-md border border-stone-200 space-y-1.5"
                >
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#141413]">{reg.region}</span>
                    <span className="font-mono text-[#1E3A8A] tabular-nums">
                      {reg.sharePercentage}% Share
                    </span>
                  </div>
                  <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1E3A8A] rounded-full"
                      style={{ width: `${reg.sharePercentage}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-stone-600 pt-0.5 gap-2">
                    <span className="truncate">Key: {reg.keyMarkets}</span>
                    <span className="text-emerald-800 font-mono font-semibold shrink-0">
                      {reg.growthTrend}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-[#F8F7F4] rounded-md border border-stone-200 text-xs text-stone-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Fastest Growing Region:{' '}
                <strong className="text-[#141413]">
                  {article.geographicSegregation.fastestGrowingRegion}
                </strong>
              </span>
            </div>
          </div>
        </section>

        {/* SWOT Analysis Matrix */}
        <section className="bg-white p-5 sm:p-6 rounded-md border border-stone-200 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-[#9A3412]" />
            <h2 className="font-serif text-xl font-semibold text-[#141413]">
              Strategic SWOT Analysis Matrix
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#F8F7F4] p-5 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-emerald-800 tracking-wider font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Core Strengths &amp; Moats</span>
              </h3>
              <ul className="space-y-1.5">
                {article.swotAnalysis.strengths.map((str, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-stone-700 leading-relaxed flex items-start gap-2">
                    <span className="text-emerald-700 font-bold">·</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F8F7F4] p-5 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-rose-800 tracking-wider font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Weak Areas &amp; Consumer Friction</span>
              </h3>
              <ul className="space-y-1.5">
                {article.swotAnalysis.weaknesses.map((weak, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-stone-700 leading-relaxed flex items-start gap-2">
                    <span className="text-rose-700 font-bold">·</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F8F7F4] p-5 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-[#1E3A8A] tracking-wider font-semibold flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>Strategic Opportunities</span>
              </h3>
              <ul className="space-y-1.5">
                {article.swotAnalysis.opportunities.map((opp, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-stone-700 leading-relaxed flex items-start gap-2">
                    <span className="text-[#1E3A8A] font-bold">·</span>
                    <span>{opp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F8F7F4] p-5 rounded-md border border-stone-200 space-y-2.5">
              <h3 className="text-xs font-mono uppercase text-[#9A3412] tracking-wider font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Market Threats &amp; Headwinds</span>
              </h3>
              <ul className="space-y-1.5">
                {article.swotAnalysis.threats.map((thr, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-stone-700 leading-relaxed flex items-start gap-2">
                    <span className="text-[#9A3412] font-bold">·</span>
                    <span>{thr}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Mid-Article Ad Placement */}
        <AdSenseAd
          format="auto"
          responsive={true}
          className="my-8 bg-white border-stone-200"
          label="Advertisement"
          adPlacementKey="enableArticleInContentAd"
        />

        {/* Suggested Improvements & Strategic Roadmap */}
        <section className="bg-[#141413] text-stone-100 p-6 sm:p-8 rounded-md border border-stone-800 space-y-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-amber-400">
              Strategic Advisory
            </p>
            <h2 className="font-serif text-2xl font-semibold text-white tracking-tight">
              Suggested Improvements &amp; Roadmap
            </h2>
            <p className="text-xs sm:text-sm text-stone-300">
              Actionable priorities synthesized from market performance signals, competitor benchmarking, and consumer sentiment trends.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-stone-900/90 p-5 rounded-md border border-stone-800 space-y-3">
              <h3 className="text-xs font-mono uppercase text-amber-400 tracking-wider font-semibold">
                Immediate Action Priorities
              </h3>
              <ul className="space-y-2.5">
                {article.suggestedImprovements.immediatePriorities.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs sm:text-sm text-stone-200 leading-relaxed flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-sm bg-amber-400 text-[#141413] font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-stone-900/90 p-5 rounded-md border border-stone-800 space-y-3">
              <h3 className="text-xs font-mono uppercase text-blue-300 tracking-wider font-semibold">
                Long-Term Strategic Moves (2026–2030)
              </h3>
              <ul className="space-y-2.5">
                {article.suggestedImprovements.longTermStrategicMoves.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs sm:text-sm text-stone-200 leading-relaxed flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-sm bg-[#1E3A8A] text-white font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Full Editorial Deep Dive */}
        <section className="bg-white p-5 sm:p-8 rounded-md border border-stone-200 space-y-4">
          <div className="flex items-center gap-2 pb-4 border-b border-stone-200">
            <BookOpen className="w-5 h-5 text-[#1E3A8A]" />
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413]">
              Complete Research Report
            </h2>
          </div>

          <div className="max-w-none">{renderMarkdownContent(article.fullArticleMarkdown)}</div>
        </section>

        {/* Frequently Asked Questions Accordion */}
        <section className="bg-white p-5 sm:p-8 rounded-md border border-stone-200 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle className="w-5 h-5 text-[#1E3A8A]" />
            <h2 className="font-serif text-xl font-semibold text-[#141413]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-stone-200 border border-stone-200 rounded-md overflow-hidden">
            {article.faqs.map((faq, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div key={idx} className="bg-white">
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                    className="w-full min-h-[48px] text-left p-4 bg-[#F8F7F4] hover:bg-stone-100 font-medium text-sm text-[#141413] flex items-center justify-between gap-4 cursor-pointer transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#1E3A8A] shrink-0 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="p-4 bg-white text-sm text-stone-700 leading-relaxed border-t border-stone-200">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Enterprise CTA */}
        <section className="bg-[#141413] text-white p-7 sm:p-9 rounded-md border border-stone-800 text-center space-y-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-amber-400">
            Product Intelligence &amp; Brand Advisory
          </p>

          <h3 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight max-w-xl mx-auto">
            Want Direct Consumer Intelligence for {article.brandName}?
          </h3>

          <p className="text-sm text-stone-300 max-w-lg mx-auto">
            Voice Flow 360 conducts independent market audits and bespoke consumer panels to help product and research teams make evidence-backed decisions.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => setCurrentView('for-brands')}
              className="min-h-[44px] px-6 py-3 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-semibold text-sm rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Request Brand Intelligence Audit</span>
            </button>

            <button
              onClick={onBack || (() => setCurrentView('brand-insights'))}
              className="min-h-[44px] px-5 py-3 bg-stone-900 hover:bg-stone-800 text-stone-200 font-medium text-sm rounded-md border border-stone-700 transition-colors cursor-pointer"
            >
              Explore All Brand Insights
            </button>
          </div>
        </section>
      </article>
    </div>
  );
};
