import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllPosts } from '@/lib/posts';

const REGION_CONFIG: Record<
  string,
  {
    name: string;
    title: string;
    subtitle: string;
    benchmarks: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  india: {
    name: 'India',
    title: 'India Markets, RBI Policy & Economy',
    subtitle:
      'Institutional briefings covering NIFTY 50, BSE Sensex, Reserve Bank of India (RBI) monetary policy, SEBI regulations, and INR capital flows.',
    benchmarks: 'NIFTY 50 • BSE Sensex • RBI • SEBI • INR (₹)',
    badgeClass: 'bg-amber-50 text-[#B45309] border-amber-200',
    dotClass: 'bg-amber-500',
  },
  uae: {
    name: 'UAE',
    title: 'UAE Banking, DIFC/ADGM & Economy',
    subtitle:
      'Coverage of Central Bank of the UAE (CBUAE) directives, Dubai and Abu Dhabi financial centers, UAE corporate tax, and AED liquidity trends.',
    benchmarks: 'CBUAE • DIFC • ADGM • DFM • AED',
    badgeClass: 'bg-emerald-50 text-[#047857] border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  us: {
    name: 'US',
    title: 'US Wall Street, Federal Reserve & Macro',
    subtitle:
      'Analysis of Federal Reserve FOMC interest rate cycles, S&P 500 and Nasdaq earnings, U.S. Treasury yields, and SEC market structure.',
    benchmarks: 'S&P 500 • Nasdaq • Fed FOMC • 10Y Treasury • USD ($)',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-600',
  },
  global: {
    name: 'Global',
    title: 'Global Macroeconomics, Fintech & Digital Assets',
    subtitle:
      'Cross-border payment rails, IMF/BIS policy reports, sovereign debt trends, and institutional digital asset regulation.',
    benchmarks: 'MSCI World • DXY • IMF / BIS • Cross-Border FX',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200',
    dotClass: 'bg-stone-500',
  },
};

interface PageProps {
  params: Promise<{ region: string }>;
}

export async function generateStaticParams() {
  return Object.keys(REGION_CONFIG).map((region) => ({ region }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { region } = await params;
  const config = REGION_CONFIG[region.toLowerCase()];

  if (!config) {
    return { title: 'Region Not Found' };
  }

  return {
    title: config.title,
    description: config.subtitle,
    alternates: {
      canonical: `https://trendintel.blog/region/${region.toLowerCase()}`,
    },
  };
}

export default async function RegionHubPage({ params }: PageProps) {
  const { region } = await params;
  const normalizedKey = region.toLowerCase();
  const config = REGION_CONFIG[normalizedKey];

  if (!config) {
    notFound();
  }

  const regionPosts = getAllPosts().filter(
    (post) => post.region.toLowerCase() === normalizedKey
  );

  return (
    <div className="animate-fade-up">
      {/* Midnight Forest Regional Header */}
      <header className="rounded-3xl bg-gradient-to-br from-[#07221A] via-[#0B2E24] to-[#062019] text-white p-6 sm:p-10 mb-8 border border-emerald-900/70 shadow-xs">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-semibold text-emerald-300 hover:text-white mb-4 transition-colors"
        >
          ← All Regional Desks
        </Link>

        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-xs font-bold text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-beacon" />
            {config.name} Desk
          </span>
          <span className="text-xs text-emerald-200/80 font-medium">{config.benchmarks}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-3">
          {config.title}
        </h1>
        <p className="text-emerald-100/85 text-sm sm:text-base max-w-2xl leading-relaxed">
          {config.subtitle}
        </p>
      </header>

      {/* Regional Articles Grid */}
      {regionPosts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E3DC] p-12 text-center">
          <p className="text-slate-800 font-semibold mb-1">
            No {config.name} briefings published yet
          </p>
          <p className="text-sm text-slate-500 mb-5">
            New sourced reports are generated daily by our automated desk pipeline.
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold transition-colors"
          >
            Browse All Global Briefings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regionPosts.map((post, idx) => {
            const formattedDate = new Date(post.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <article
                key={post.slug}
                style={{ animationDelay: `${(idx % 6) * 55}ms` }}
                className="animate-fade-up group bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden shadow-2xs hover:shadow-lg hover:-translate-y-1 hover:border-emerald-300/80 transition-all duration-300 flex flex-col"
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
                    className={`absolute top-3 left-3 px-2.5 py-0.5 text-xs font-semibold rounded-full border backdrop-blur-sm ${config.badgeClass}`}
                  >
                    {post.region}
                  </span>
                </Link>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-[#047857]">{post.category}</span>
                    <span>•</span>
                    <time dateTime={post.date}>{formattedDate}</time>
                    <span>•</span>
                    <span>{post.readingTime}</span>
                  </div>

                  <Link href={`/blog/${post.slug}`}>
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#047857] transition-colors line-clamp-2 mb-2">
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
                      className="font-semibold text-[#047857] group-hover:translate-x-0.5 transition-transform"
                    >
                      Read Analysis →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
