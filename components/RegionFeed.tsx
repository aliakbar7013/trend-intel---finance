'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { PostMeta } from '@/lib/posts';

const REGIONS = ['All', 'India', 'UAE', 'US', 'Global'] as const;
const PAGE_SIZE = 12;

const REGION_BADGE_STYLES: Record<string, string> = {
  India: 'bg-indigo-50 text-[#4F46E5] border-indigo-200',
  UAE: 'bg-sky-50 text-sky-700 border-sky-200',
  US: 'bg-slate-100 text-slate-700 border-slate-200',
  Global: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function RegionFeed({ posts }: { posts: PostMeta[] }) {
  const [activeRegion, setActiveRegion] = useState<string>('All');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const post of posts) {
      if (post.category) unique.add(post.category);
    }
    return ['All', ...Array.from(unique)];
  }, [posts]);

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = { All: posts.length };
    for (const post of posts) {
      const key = REGIONS.find((r) => r.toLowerCase() === post.region.toLowerCase()) || 'Global';
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesRegion =
        activeRegion === 'All' || post.region.toLowerCase() === activeRegion.toLowerCase();

      const matchesCategory =
        activeCategory === 'All' ||
        post.category.toLowerCase() === activeCategory.toLowerCase();

      if (!matchesRegion || !matchesCategory) return false;
      if (!q) return true;

      const haystack = [
        post.title,
        post.description,
        post.region,
        post.category,
        ...(post.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [posts, activeRegion, activeCategory, searchQuery]);

  const visiblePosts = useMemo(
    () => filteredPosts.slice(0, visibleCount),
    [filteredPosts, visibleCount]
  );

  const hasMore = visibleCount < filteredPosts.length;
  const remainingCount = Math.max(0, filteredPosts.length - visibleCount);

  const handleRegionChange = (region: string) => {
    setActiveRegion(region);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const hasActiveFilters =
    activeRegion !== 'All' || activeCategory !== 'All' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setActiveRegion('All');
    setActiveCategory('All');
    setSearchQuery('');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section>
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0"
            role="tablist"
            aria-label="Filter by region"
          >
            {REGIONS.map((region) => {
              const isActive = activeRegion === region;
              const count = regionCounts[region] ?? 0;

              return (
                <button
                  key={region}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleRegionChange(region)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-[#EEF2FF] hover:text-[#4F46E5]'
                  }`}
                >
                  <span>{region}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                clipRule="evenodd"
              />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search NIFTY, CBUAE, Fed, tickers..."
              aria-label="Search financial briefings"
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold px-1"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <span className="shrink-0 text-xs font-semibold text-slate-400 mr-1">Topic:</span>
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`shrink-0 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#EEF2FF] text-[#4F46E5] border border-indigo-200 font-semibold'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{visiblePosts.length}</strong> of{' '}
              <strong className="text-slate-800">{filteredPosts.length}</strong> briefings
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-[#4F46E5] hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-slate-800 font-semibold mb-1">No matching briefings found</p>
          <p className="text-sm text-slate-500 mb-4">
            Try clearing your search query or switching back to all regions and topics.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] transition-colors"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePosts.map((post, idx) => {
              const badgeStyle =
                REGION_BADGE_STYLES[post.region] || REGION_BADGE_STYLES.Global;
              const formattedDate = new Date(post.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <article
                  key={post.slug}
                  style={{ animationDelay: `${(idx % 6) * 55}ms` }}
                  className="animate-fade-up group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-indigo-300/80 transition-all duration-300 flex flex-col"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block relative aspect-video bg-slate-100 overflow-hidden"
                  >
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-0.5 text-xs font-semibold rounded-full border backdrop-blur-sm ${badgeStyle}`}
                    >
                      {post.region}
                    </span>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#4F46E5]">{post.category}</span>
                      <span>•</span>
                      <time dateTime={post.date}>{formattedDate}</time>
                      <span>•</span>
                      <span>{post.readingTime}</span>
                    </div>

                    <Link href={`/blog/${post.slug}`}>
                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#4F46E5] transition-colors line-clamp-2 mb-2">
                        {post.title}
                      </h2>
                    </Link>

                    <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1">
                      {post.description}
                    </p>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{post.sources.length} verified sources</span>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-semibold text-[#4F46E5] group-hover:translate-x-0.5 transition-transform"
                      >
                        Read Analysis →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-10 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#EEF2FF] text-slate-900 hover:text-[#4F46E5] border border-slate-200 hover:border-indigo-300 text-sm font-semibold shadow-xs active:scale-95 transition-all"
              >
                <span>Load More Briefings</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                  +{Math.min(PAGE_SIZE, remainingCount)} of {remainingCount} remaining
                </span>
              </button>
              <p className="text-xs text-slate-400">
                Displaying {visiblePosts.length} of {filteredPosts.length} matching reports
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
