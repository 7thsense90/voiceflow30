import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SEOHead } from './SEOHead';
import { Pagination } from './Pagination';
import {
  FEATURED_BRAND_ARTICLES,
  getPublishedBrandArticles,
  getBrandArticle,
  getBrandStudyPath,
  findBrandArticleBySlugOrPath,
} from '../data/brandArticles';
import { RAW_100_BRANDS } from '../data/brandsData';
import { calculateBrandResearchMetrics } from '../utils/brandMetrics';
import { EDITORIAL_ASSETS, getEditorialCoverSpec } from '../utils/editorialMedia';
import {
  BookOpen,
  Search,
  Layers,
  ShieldCheck,
  Building2,
  ArrowRight,
  X,
  CheckCircle2,
} from 'lucide-react';

interface UnifiedCaseStudy {
  id: string;
  brandId: string;
  brandName: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  sectorName: string;
  rating: number;
  totalResponses: number;
  readTimeMinutes: number;
  publishedDate: string;
  isDeepDive: boolean;
  studyType: 'Editorial Analysis' | 'Empirical Study';
  articlePath: string;
  highlights?: string[];
}

const StudyCoverVisual: React.FC<{
  study: UnifiedCaseStudy;
  className?: string;
  priority?: boolean;
}> = ({ study, className = 'aspect-[16/10]', priority = false }) => {
  const [imgError, setImgError] = useState(false);
  const spec = getEditorialCoverSpec(study.slug, study.brandId, study.brandName, study.category);

  // Prefer dedicated editorial photography for marquee articles, or verified article cover images
  const candidateSrc =
    spec.imageSrc ||
    (study.coverImage && !study.coverImage.includes('images.unsplash.com/photo-1551836022')
      ? study.coverImage
      : undefined);

  if (candidateSrc && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-stone-200 ${className}`}>
        <img
          src={candidateSrc}
          alt={`${study.brandName} — ${study.title}`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${spec.surfaceClass} border-b border-stone-200 flex flex-col justify-between p-5 ${className}`}
    >
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-stone-600">
        <span className="truncate pr-2">{spec.kicker}</span>
        <span className="tabular-nums shrink-0">{study.readTimeMinutes}M READ</span>
      </div>

      <div className="my-auto flex items-baseline justify-between gap-3">
        <span
          className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-none"
          style={{ color: spec.accentColor }}
        >
          {spec.monogram}
        </span>
        <span className="text-xs font-medium text-stone-700 truncate max-w-[60%] text-right">
          {study.brandName}
        </span>
      </div>

      <div className="pt-2 border-t border-stone-300/70 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.12em] text-stone-500">
        <span>Voice Flow 360 Archive</span>
        <span>{study.publishedDate}</span>
      </div>
    </div>
  );
};

export const BrandCaseStudiesView: React.FC = () => {
  const {
    researchArticles,
    navigateToResearchArticle,
    setCurrentView,
    currentUser,
    campaigns,
    responses,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStudyType, setSelectedStudyType] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'rating' | 'newest'>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [heroImgError, setHeroImgError] = useState(false);
  const pageSize = 9;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedStudyType, sortBy]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get('category');
      if (catParam) setSelectedCategory(catParam);
      const searchParam = params.get('q');
      if (searchParam) setSearchQuery(searchParam);
    }
  }, []);

  const allCaseStudies = useMemo<UnifiedCaseStudy[]>(() => {
    const list: UnifiedCaseStudy[] = [];
    const seenIds = new Set<string>();

    // Anchor with timely product & market research monographs (including Dec 2026 GTA 6 studies)
    researchArticles
      .filter((ra) => ra.status === 'published')
      .forEach((ra) => {
        if (!seenIds.has(ra.id) && !seenIds.has(ra.slug)) {
          seenIds.add(ra.id);
          seenIds.add(ra.slug);
          const wordCount = ra.body.split(/\s+/).filter(Boolean).length;
          const readTime = Math.max(2, Math.ceil(wordCount / 200));

          list.push({
            id: ra.id,
            brandId: ra.brand_id,
            brandName: ra.brand_name,
            slug: ra.slug,
            title: ra.title,
            excerpt: ra.excerpt,
            coverImage: ra.cover_image_url,
            category: ra.category,
            sectorName: ra.category,
            rating: 0,
            totalResponses: ra.valid_responses_count || 0,
            readTimeMinutes: readTime,
            publishedDate: ra.published_at
              ? new Date(ra.published_at).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })
              : 'Recent',
            isDeepDive: true,
            studyType: ra.valid_responses_count ? 'Empirical Study' : 'Editorial Analysis',
            articlePath: `/brand-research-studies/${ra.slug}`,
          });
        }
      });

    const baseArticles = [...FEATURED_BRAND_ARTICLES];
    getPublishedBrandArticles().forEach((art) => {
      if (!baseArticles.some((b) => b.brandId === art.brandId)) {
        baseArticles.push(art);
      }
    });

    baseArticles.forEach((art) => {
      seenIds.add(art.brandId);
      const brandMeta = RAW_100_BRANDS.find((b) => b.id === art.brandId);
      const metrics = calculateBrandResearchMetrics(art.brandId, responses, campaigns);
      const readTime = art.wordCount
        ? Math.max(3, Math.ceil(art.wordCount / 200))
        : art.readingTimeMinutes || 6;

      list.push({
        id: art.brandId,
        brandId: art.brandId,
        brandName: art.brandName,
        slug: art.slug,
        title: art.metaTitle || `${art.brandName} Consumer Sentiment & Brand Analysis`,
        excerpt: art.executiveSummary || art.metaDescription,
        coverImage: brandMeta?.logo || '',
        category: brandMeta?.category || 'Brands',
        sectorName: brandMeta?.sector || 'Market Research',
        rating: metrics.numericRating,
        totalResponses: metrics.responseCount,
        readTimeMinutes: readTime,
        publishedDate: art.lastUpdated || art.publishDate || 'September 2026',
        isDeepDive: true,
        studyType: 'Editorial Analysis',
        articlePath: getBrandStudyPath(art),
        highlights: art.suggestedImprovements?.immediatePriorities?.slice(0, 2),
      });
    });

    return list;
  }, [researchArticles, campaigns, responses]);

  const sectorCategories = useMemo(() => {
    const categoryMetaList = [
      { id: 'All', label: 'All Studies' },
      {
        id: 'Tech & SaaS',
        label: 'AI & SaaS',
        match: ['Tech & SaaS', 'saas', 'tech', 'Artificial Intelligence'],
      },
      {
        id: 'Gaming',
        label: 'Gaming',
        match: ['Gaming', 'gaming', 'Interactive Entertainment'],
      },
      {
        id: 'Hardware',
        label: 'Mobile & Hardware',
        match: ['Hardware', 'Mobile Tech', 'hardware', 'Consumer Hardware', 'Consumer Electronics'],
      },
      {
        id: 'Audio & Peripherals',
        label: 'Audio & Electronics',
        match: ['Audio & Peripherals', 'peripherals', 'audio'],
      },
      {
        id: 'Food & Beverage',
        label: 'Food & Beverage',
        match: ['Food & Beverage', 'fnb', 'beverage'],
      },
      {
        id: 'Retail & Commerce',
        label: 'Retail & E-Commerce',
        match: ['Retail & Commerce', 'retail', 'fashion'],
      },
      {
        id: 'Automotive & EV',
        label: 'Automotive & EV',
        match: ['Automotive & EV', 'auto', 'mobility'],
      },
      {
        id: 'Streaming & Media',
        label: 'Media & Streaming',
        match: ['Streaming & Media', 'streaming', 'media'],
      },
      {
        id: 'FinTech & Banking',
        label: 'FinTech',
        match: ['FinTech & Banking', 'finance', 'fintech'],
      },
    ];

    return categoryMetaList.map((cat) => {
      const count =
        cat.id === 'All'
          ? allCaseStudies.length
          : allCaseStudies.filter((s) =>
              cat.match?.some((m) => s.category.toLowerCase().includes(m.toLowerCase()))
            ).length;
      return { ...cat, count };
    });
  }, [allCaseStudies]);

  const filteredStudies = useMemo(() => {
    return allCaseStudies
      .filter((study) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          study.title.toLowerCase().includes(q) ||
          study.brandName.toLowerCase().includes(q) ||
          study.excerpt.toLowerCase().includes(q) ||
          study.category.toLowerCase().includes(q);

        let matchesCategory = true;
        if (selectedCategory !== 'All') {
          const selectedMeta = sectorCategories.find((c) => c.id === selectedCategory);
          if (selectedMeta?.match) {
            matchesCategory = selectedMeta.match.some((m) =>
              study.category.toLowerCase().includes(m.toLowerCase())
            );
          } else {
            matchesCategory = study.category === selectedCategory;
          }
        }

        let matchesType = true;
        if (selectedStudyType !== 'All') {
          matchesType = study.studyType === selectedStudyType;
        }

        return matchesSearch && matchesCategory && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return b.id.localeCompare(a.id);
        return (b.isDeepDive ? 1 : 0) - (a.isDeepDive ? 1 : 0);
      });
  }, [allCaseStudies, searchQuery, selectedCategory, selectedStudyType, sortBy, sectorCategories]);

  const totalPages = Math.max(1, Math.ceil(filteredStudies.length / pageSize));
  const paginatedStudies = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStudies.slice(start, start + pageSize);
  }, [filteredStudies, currentPage, pageSize]);

  // Spotlight prioritizes Sony WF-1000XM6 / Apple Watch Series 12 / PlayStation empirical & research features
  const spotlightStudy = useMemo(() => {
    return (
      allCaseStudies.find((s) => s.slug === 'sony-wf-1000xm6-2026') ||
      allCaseStudies.find((s) => s.slug === 'apple-watch-series-12-2026') ||
      allCaseStudies.find((s) => s.brandId === 'br_playstation') ||
      allCaseStudies[0]
    );
  }, [allCaseStudies]);

  const handleStudyClick = (study: UnifiedCaseStudy) => {
    if (study.articlePath?.startsWith('/brand-research-studies/')) {
      navigateToResearchArticle(study.slug);
      return;
    }
    const brandArt = getBrandArticle(study.brandId) || findBrandArticleBySlugOrPath(study.slug);
    if (brandArt) {
      setCurrentView('brand-study', true, study.brandId, getBrandStudyPath(brandArt));
      return;
    }
    if (study.slug) {
      navigateToResearchArticle(study.slug);
    } else {
      setCurrentView('brand-study', true, study.brandId, study.articlePath);
    }
  };

  const handleParticipateClick = () => {
    if (currentUser) {
      setCurrentView('surveys');
    } else {
      setCurrentView('register');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141413] pb-16">
      <SEOHead
        title="Brand Case Studies & Market Intelligence | Voice Flow 360"
        description="Comprehensive consumer sentiment analyses, benchmark evaluations, and empirical case studies across leading global brands. Participate in studies and earn rewards."
        canonicalPath={
          typeof window !== 'undefined' && window.location.pathname === '/brand-case-studies'
            ? '/brand-case-studies'
            : '/'
        }
      />

      {/* Editorial Broadsheet Split Hero */}
      <header className="bg-[#F8F7F4] border-b border-stone-200 pt-8 sm:pt-12 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Masthead Copy & Primary Action */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 py-1">
            <div className="space-y-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
                Independent Consumer Intelligence · Editorial &amp; Panel Research
              </p>

              <h1 className="font-serif text-[clamp(2rem,4.2vw,3.5rem)] font-semibold tracking-tight text-[#141413] leading-[1.08]">
                Share your opinions. Help businesses understand consumers.
              </h1>

              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl">
                Participate in structured brand research studies and earn verified participant rewards, or explore independent consumer sentiment monographs across leading hardware, technology, and retail brands.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={handleParticipateClick}
                className="min-h-[44px] px-6 py-3 rounded-md bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Participate in Studies</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setCurrentView('for-brands')}
                className="min-h-[44px] px-5 py-3 rounded-md bg-white hover:bg-stone-100 text-[#141413] font-medium text-sm border border-stone-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-stone-600" />
                <span>For Brands</span>
              </button>

              <button
                onClick={() => setCurrentView('brand-research-studies')}
                className="min-h-[44px] px-4 py-3 text-sm font-medium text-[#1E3A8A] hover:text-[#1E40AF] underline underline-offset-4 transition-colors flex items-center justify-center cursor-pointer sm:ml-auto"
              >
                Browse Research Index →
              </button>
            </div>
          </div>

          {/* Right Column: Editorial Desk Photography */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[220px] sm:min-h-[280px] rounded-md overflow-hidden border border-stone-200 bg-stone-200">
              {!heroImgError ? (
                <img
                  src={EDITORIAL_ASSETS.heroDesk}
                  alt="Independent editorial research desk with acoustic hardware and benchmark field notes"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#EBE6DF] flex items-center justify-center p-8 text-center">
                  <span className="font-serif text-2xl text-[#1E3A8A] font-semibold">
                    Voice Flow 360 Research Archive
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-[#141413]/80 text-stone-200 px-4 py-2.5 flex items-center justify-between text-[11px] font-mono">
                <span>ARCHIVE EDITION · VERIFIED SOURCING</span>
                <span>2026</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Width 4-Column Architectural Standards & Benchmark Strip */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
            <div className="py-4 pr-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500">
                Published Reports
              </div>
              <div className="font-mono text-2xl font-semibold text-[#141413] tabular-nums mt-1">
                {allCaseStudies.length}
              </div>
              <div className="text-xs text-stone-600 mt-0.5">Sector &amp; product studies</div>
            </div>

            <div className="py-4 px-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500">
                Independence
              </div>
              <div className="font-serif text-xl font-semibold text-[#141413] mt-1">
                100% Unsponsored
              </div>
              <div className="text-xs text-stone-600 mt-0.5">No brand affiliation or paid placement</div>
            </div>

            <div className="py-4 pr-4 lg:px-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500">
                Classification
              </div>
              <div className="font-serif text-xl font-semibold text-[#141413] mt-1">
                Verified &amp; Labeled
              </div>
              <div className="text-xs text-stone-600 mt-0.5">Empirical panels vs. editorial audits</div>
            </div>

            <div className="py-4 pl-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500">
                Panel Compensation
              </div>
              <div className="font-serif text-xl font-semibold text-[#1E3A8A] mt-1">
                Honorarium Credits
              </div>
              <div className="text-xs text-stone-600 mt-0.5">Earned per accepted study submission</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Horizontal Swipeable Category Ribbon + Search & Sort Controls */}
        <section
          id="case-studies-list-top"
          className="bg-white border border-stone-200 rounded-md p-4 sm:p-5 space-y-4"
        >
          {/* Category Filter Ribbon (Touch-Friendly Horizontal Scroll on Mobile) */}
          <div
            role="tablist"
            aria-label="Filter studies by industry sector"
            className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1"
          >
            {sectorCategories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-2 border ${
                    isSelected
                      ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                      : 'bg-[#F8F7F4] border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-[#141413]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-blue-200' : 'text-stone-500'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search, Methodology Filter, Sort, and Count */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-stone-200">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                id="sidebar-search-case-studies-input"
                placeholder="Search by brand, product, or sector..."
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

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <select
                aria-label="Filter by study classification"
                value={selectedStudyType}
                onChange={(e) => setSelectedStudyType(e.target.value)}
                className="min-h-[44px] flex-1 sm:flex-none bg-[#F8F7F4] border border-stone-200 rounded-md px-3 py-2 text-xs sm:text-sm font-medium text-[#141413] focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
              >
                <option value="All">All Classifications</option>
                <option value="Editorial Analysis">Editorial Analysis</option>
                <option value="Empirical Study">Empirical Study</option>
              </select>

              <select
                aria-label="Sort case studies"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'rating' | 'newest')}
                className="min-h-[44px] flex-1 sm:flex-none bg-[#F8F7F4] border border-stone-200 rounded-md px-3 py-2 text-xs sm:text-sm font-medium text-[#141413] focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
              >
                <option value="featured">Featured Reports</option>
                <option value="rating">Highest Rating</option>
                <option value="newest">Recent Releases</option>
              </select>
            </div>
          </div>

          {/* Active Results Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
            <span className="font-mono tabular-nums">
              {filteredStudies.length === 0
                ? '0 matching studies'
                : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                    currentPage * pageSize,
                    filteredStudies.length
                  )} of ${filteredStudies.length} studies`}
            </span>
            {(selectedCategory !== 'All' || selectedStudyType !== 'All' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedStudyType('All');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </section>

        {/* Tier 1 — Featured Lead Story Spotlight */}
        {selectedCategory === 'All' &&
          selectedStudyType === 'All' &&
          !searchQuery &&
          currentPage === 1 &&
          spotlightStudy && (
            <section
              id="featured-case-study-spotlight"
              onClick={() => handleStudyClick(spotlightStudy)}
              className="bg-white border border-stone-200 rounded-md overflow-hidden cursor-pointer group grid grid-cols-1 lg:grid-cols-12 transition-colors hover:border-stone-400"
            >
              <div className="lg:col-span-6">
                <StudyCoverVisual
                  study={spotlightStudy}
                  className="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px]"
                  priority
                />
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
                    Lead Feature · {spotlightStudy.studyType} · {spotlightStudy.sectorName}
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] group-hover:text-[#1E3A8A] transition-colors leading-tight">
                    {spotlightStudy.title}
                  </h2>

                  <p className="text-sm sm:text-base text-stone-600 leading-relaxed line-clamp-3">
                    {spotlightStudy.excerpt}
                  </p>

                  {spotlightStudy.highlights && spotlightStudy.highlights.length > 0 && (
                    <div className="pt-3 border-t border-stone-200">
                      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500 mb-1">
                        Key Focus
                      </p>
                      <p className="text-sm text-stone-700 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />
                        <span>{spotlightStudy.highlights[0]}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-stone-200 flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-mono text-stone-600 tabular-nums">
                    {spotlightStudy.brandName} · {spotlightStudy.readTimeMinutes} min read
                  </span>
                  <span className="font-semibold text-[#1E3A8A] inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                    <span>Read Study</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </section>
          )}

        {/* Tier 2 & 3 — Editorial Case Studies Grid */}
        {filteredStudies.length === 0 ? (
          <div className="bg-white rounded-md p-12 text-center border border-stone-200 max-w-xl mx-auto my-12 space-y-4">
            <BookOpen className="w-10 h-10 text-stone-400 mx-auto" />
            <h3 className="font-serif text-xl font-semibold text-[#141413]">
              No Case Studies Found
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              No studies match &ldquo;{searchQuery}&rdquo; with the current filter selection.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedStudyType('All');
              }}
              className="min-h-[44px] px-5 py-2.5 bg-[#1E3A8A] text-white font-semibold text-sm rounded-md hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedStudies.map((study) => (
              <article
                key={study.id}
                id={`study-card-${study.slug}`}
                onClick={() => handleStudyClick(study)}
                className="bg-white rounded-md overflow-hidden border border-stone-200 hover:border-stone-400 transition-colors flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <StudyCoverVisual study={study} className="aspect-[16/10]" />

                  <div className="p-5 sm:p-6 space-y-2.5">
                    <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-stone-500 truncate">
                      {study.brandName} · {study.category} · {study.readTimeMinutes}m read
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#141413] group-hover:text-[#1E3A8A] transition-colors leading-snug line-clamp-2">
                      {study.title}
                    </h3>

                    <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">
                      {study.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 pt-0">
                  <div className="pt-3.5 border-t border-stone-200 flex items-center justify-between text-xs font-mono">
                    <span className="text-stone-500 tabular-nums">
                      {study.studyType}
                      {study.totalResponses > 0
                        ? ` · ${study.totalResponses.toLocaleString()} resp.`
                        : ''}
                    </span>
                    <span className="font-sans font-semibold text-[#1E3A8A] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {filteredStudies.length > 0 && totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredStudies.length}
            pageSize={pageSize}
            onPageChange={(page) => {
              setCurrentPage(page);
              const el = document.getElementById('case-studies-list-top');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            itemName="Articles"
          />
        )}

        {/* Bottom Panel Participation Banner */}
        <section className="bg-[#141413] text-[#F8F7F4] p-7 sm:p-10 rounded-md border border-stone-800">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-amber-400">
              Participate in Studies &amp; Earn Rewards
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-white">
              Your Consumer Perspective Directly Informs Product Design
            </h2>
            <p className="text-sm text-stone-300 max-w-xl mx-auto leading-relaxed">
              Join our independent participant panel to share structured feedback on global consumer brands and earn member honorarium credits for accepted responses.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                onClick={handleParticipateClick}
                className="min-h-[44px] px-6 py-3 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-semibold text-sm rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Join Consumer Panel</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentView('for-brands')}
                className="min-h-[44px] px-6 py-3 bg-stone-900 hover:bg-stone-800 text-stone-200 font-medium text-sm rounded-md border border-stone-700 transition-colors cursor-pointer"
              >
                Enterprise Research Solutions
              </button>
            </div>
          </div>
        </section>

        {/* Research Independence Note */}
        <div className="py-4 px-5 bg-white border border-stone-200 rounded-md flex items-start sm:items-center gap-3 text-xs text-stone-600">
          <ShieldCheck className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-relaxed">
            <strong className="text-[#141413]">Editorial Transparency:</strong> Voice Flow 360 clearly distinguishes source-based editorial analyses from primary participant survey panels. Published studies are independent and unaffiliated with depicted manufacturers.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BrandCaseStudiesView;
