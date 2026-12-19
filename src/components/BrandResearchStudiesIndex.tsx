import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { INITIAL_RESEARCH_ARTICLES } from '../data/initialResearchArticles';
import { ResearchArticle } from '../types';
import { getEditorialCoverSpec } from '../utils/editorialMedia';
import { AdSenseAd } from './AdSenseAd';
import { Pagination } from './Pagination';
import { SEOHead } from './SEOHead';
import {
  BookOpen,
  Search,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  X,
} from 'lucide-react';

const ResearchCardCover: React.FC<{ article: ResearchArticle; readTimeMinutes: number }> = ({
  article,
  readTimeMinutes,
}) => {
  const [imgError, setImgError] = useState(false);
  const spec = getEditorialCoverSpec(
    article.slug,
    article.brand_id,
    article.brand_name,
    article.category
  );

  const src = spec.imageSrc || article.cover_image_url;

  if (src && !imgError) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-200 border-b border-stone-200">
        <img
          src={src}
          alt={article.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`aspect-[16/10] ${spec.surfaceClass} border-b border-stone-200 p-5 flex flex-col justify-between`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-stone-600">
        <span>{article.category}</span>
        <span className="tabular-nums">{readTimeMinutes}M READ</span>
      </div>
      <div className="my-auto flex items-baseline justify-between gap-2">
        <span
          className="font-serif text-3xl font-semibold leading-none"
          style={{ color: spec.accentColor }}
        >
          {spec.monogram}
        </span>
        <span className="text-xs font-medium text-stone-700 truncate">{article.brand_name}</span>
      </div>
      <div className="pt-2 border-t border-stone-300/70 text-[10px] font-mono uppercase tracking-[0.12em] text-stone-500">
        Voice Flow 360 Research Desk
      </div>
    </div>
  );
};

export const BrandResearchStudiesIndex: React.FC = () => {
  const { researchArticles, navigateToResearchArticle, setCurrentView } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const publishedArticles = useMemo(() => {
    const list = researchArticles.filter((a) => a.status === 'published');
    if (list.length === 0) {
      return INITIAL_RESEARCH_ARTICLES.filter((a) => a.status === 'published');
    }
    const ids = new Set(list.map((a) => a.id));
    const missing = INITIAL_RESEARCH_ARTICLES.filter(
      (a) => a.status === 'published' && !ids.has(a.id)
    );
    return missing.length > 0 ? [...list, ...missing] : list;
  }, [researchArticles]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    publishedArticles.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return ['All', ...Array.from(set)];
  }, [publishedArticles]);

  const filteredArticles = useMemo(() => {
    return publishedArticles.filter((article) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.brand_name.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All' || article.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [publishedArticles, searchQuery, selectedCategory]);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / pageSize));
  const paginatedArticles = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredArticles.slice(start, start + pageSize);
  }, [filteredArticles, currentPage, pageSize]);

  const seoStructuredData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Brand Research Studies & Consumer Intelligence',
      url: 'https://voiceflow360.com/brand-research-studies',
      description:
        'Independent editorial analysis of consumer products, brand strategies, and market trends with full public citations and scope notes.',
      publisher: {
        '@type': 'Organization',
        name: 'Voice Flow 360',
        url: 'https://voiceflow360.com',
      },
      hasPart: publishedArticles.map((article) => ({
        '@type': 'Article',
        headline: article.title,
        url: `https://voiceflow360.com/brand-research-studies/${article.slug}`,
        about: article.brand_name,
        datePublished: article.published_at || article.created_at,
      })),
    }),
    [publishedArticles]
  );

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141413] pb-16">
      <SEOHead
        title="Brand Research Studies & Intelligence"
        description="Independent editorial analysis of consumer products, brand strategies, and market trends with full public citations and scope notes."
        canonicalPath="/brand-research-studies"
        keywords={[
          'brand research studies',
          'product intelligence',
          'market evaluations',
          'consumer tech analysis',
        ]}
        structuredData={seoStructuredData}
      />
      {/* Archival Research Header */}
      <header className="bg-[#F8F7F4] border-b border-stone-200 pt-8 sm:pt-12 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-stone-500 mb-5"
          >
            <button
              onClick={() => setCurrentView('landing')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-[#141413] font-semibold">Brand Research Studies</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
              Independent Intelligence Archive · {publishedArticles.length} Publications
            </p>

            <h1 className="font-serif text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-tight text-[#141413] leading-[1.1]">
              Brand Research Studies
            </h1>

            <p className="text-base text-stone-600 leading-relaxed">
              Independent editorial analysis of consumer products, brand positioning, and market reception based on documented manufacturer specifications and public sources. Each monograph details its citations and scope limitations.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-mono text-stone-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1E3A8A]" />
                <span>Independent &amp; Non-Affiliated</span>
              </span>
              <span>·</span>
              <span className="tabular-nums">{publishedArticles.length} Verified Studies</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-md p-4 sm:p-5 border border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="input-search-research-studies"
              placeholder="Search by brand, model, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-9 py-2 bg-[#F8F7F4] border border-stone-200 rounded-md text-sm text-[#141413] placeholder-stone-500 focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-500 hover:text-[#141413] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter studies by category"
            className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[44px] px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                    : 'bg-[#F8F7F4] border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-[#141413]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Top Reserved Editorial Ad Placement Zone */}
        <div>
          <AdSenseAd
            slot="research-studies-index-top"
            className="my-0 bg-white border-stone-200"
            label="Advertisement"
          />
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="bg-white rounded-md p-12 text-center border border-stone-200 max-w-xl mx-auto my-12 space-y-4">
            <BookOpen className="w-10 h-10 text-stone-400 mx-auto" />
            <h3 className="font-serif text-xl font-semibold text-[#141413]">
              No Research Studies Found
            </h3>
            <p className="text-sm text-stone-600">
              No studies match your filter criteria. Clear your search query or choose another category.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="min-h-[44px] px-5 py-2.5 bg-[#1E3A8A] text-white font-semibold text-sm rounded-md hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div
              id="articles-grid-top"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {paginatedArticles.map((article) => {
                const formattedDate = article.published_at
                  ? new Date(article.published_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Recent';

                const wordCount = article.body.split(/\s+/).filter(Boolean).length;
                const readTimeMinutes = Math.max(2, Math.ceil(wordCount / 200));

                return (
                  <article
                    key={article.id}
                    id={`card-study-${article.slug}`}
                    onClick={() => navigateToResearchArticle(article.slug)}
                    className="bg-white rounded-md overflow-hidden border border-stone-200 hover:border-stone-400 transition-colors flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <ResearchCardCover article={article} readTimeMinutes={readTimeMinutes} />

                      <div className="p-5 sm:p-6 space-y-2.5">
                        <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500 truncate">
                          {article.brand_name} · {article.category} · {readTimeMinutes}m read
                        </div>

                        <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#141413] group-hover:text-[#1E3A8A] transition-colors leading-snug line-clamp-2">
                          <a
                            href={`/brand-research-studies/${article.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              navigateToResearchArticle(article.slug);
                            }}
                          >
                            {article.title}
                          </a>
                        </h2>

                        <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 pt-0">
                      <div className="pt-3.5 border-t border-stone-200 flex items-center justify-between text-xs font-mono">
                        <time
                          dateTime={article.published_at || undefined}
                          className="text-stone-500 tabular-nums"
                        >
                          {formattedDate}
                        </time>
                        <a
                          href={`/brand-research-studies/${article.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            navigateToResearchArticle(article.slug);
                          }}
                          className="font-sans font-semibold text-[#1E3A8A] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                        >
                          <span>Read Analysis</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredArticles.length > 0 && totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredArticles.length}
                pageSize={pageSize}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  const el = document.getElementById('articles-grid-top');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                itemName="Articles"
                className="mt-6"
              />
            )}
          </>
        )}

        {/* Bottom Reserved Editorial Ad Placement Zone */}
        <div>
          <AdSenseAd
            slot="research-studies-index-bottom"
            className="my-0 bg-white border-stone-200"
            label="Advertisement"
          />
        </div>

        {/* Section Integrity Note */}
        <div className="p-5 bg-white rounded-md border border-stone-200 text-center max-w-3xl mx-auto">
          <p className="text-xs text-stone-600 leading-relaxed">
            <strong className="text-[#141413]">Editorial &amp; Research Independence:</strong> All published reports within this section are prepared independently by Voice Flow 360 analysts. Analyses do not represent an endorsement, sponsorship, or partnership with depicted companies.
          </p>
        </div>
      </div>
    </div>
  );
};
