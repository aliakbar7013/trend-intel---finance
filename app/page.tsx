import Link from 'next/link';
import { getAllPosts } from '@/lib/posts';
import RegionalDeskBar from '@/components/RegionalDeskBar';
import RegionFeed from '@/components/RegionFeed';

export default function HomePage() {
  const posts = getAllPosts();
  const leadPost = posts[0] || null;
  const archivePosts = leadPost ? posts.slice(1) : [];

  return (
    <div>
      {/* Minimalist Swiss Hero Header */}
      <section className="animate-fade-up bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 mb-8 shadow-xs">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF2FF] border border-indigo-200/80 text-xs font-semibold text-[#4F46E5] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-beacon" />
            <span>Daily Sourced Financial Intelligence</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] mb-4">
            Clarity Across{' '}
            <span className="text-[#4F46E5]">India, UAE &amp; Global</span> Capital Markets
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mb-6">
            Primary-source market briefings, central bank policy breakdowns, and interactive
            cross-border financial calculators built for investors and founders.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-xs transition-all active:scale-95"
            >
              Launch Financial Calculators →
            </Link>
            <Link
              href="/editorial-policy"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium border border-slate-200 transition-all"
            >
              Our Verification Standards
            </Link>
          </div>
        </div>
      </section>

      <RegionalDeskBar posts={posts} />

      {leadPost && (
        <section aria-label="Featured briefing" className="animate-fade-up mb-10">
          <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all grid grid-cols-1 lg:grid-cols-12">
            <Link
              href={`/blog/${leadPost.slug}`}
              className="lg:col-span-7 relative aspect-video lg:aspect-auto bg-slate-100 overflow-hidden group"
            >
              <img
                src={leadPost.image}
                alt={leadPost.title}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-[#4F46E5] border border-indigo-200/80 backdrop-blur-sm shadow-xs">
                Latest Lead Briefing • {leadPost.region}
              </span>
            </Link>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <span className="font-bold text-[#4F46E5] uppercase tracking-wide">
                    {leadPost.category}
                  </span>
                  <span>•</span>
                  <time dateTime={leadPost.date}>
                    {new Date(leadPost.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </time>
                  <span>•</span>
                  <span>{leadPost.readingTime}</span>
                </div>

                <Link href={`/blog/${leadPost.slug}`}>
                  <h2 className="text-2xl font-extrabold text-slate-900 hover:text-[#4F46E5] transition-colors leading-snug mb-3">
                    {leadPost.title}
                  </h2>
                </Link>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed line-clamp-3 mb-5">
                  {leadPost.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {leadPost.sources.length} verified primary sources
                </span>
                <Link
                  href={`/blog/${leadPost.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#4F46E5] text-[#4F46E5] hover:text-white text-xs font-bold transition-colors"
                >
                  Read Full Report →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <RegionFeed posts={archivePosts.length > 0 ? archivePosts : posts} />
    </div>
  );
}
