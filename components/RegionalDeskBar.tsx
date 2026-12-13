import Link from 'next/link';
import type { PostMeta } from '@/lib/posts';

interface DeskCardConfig {
  key: 'India' | 'UAE' | 'US';
  href: string;
  label: string;
  benchmarks: string;
  currency: string;
  badgeClass: string;
  dotClass: string;
}

const DESK_CARDS: DeskCardConfig[] = [
  {
    key: 'India',
    href: '/region/india',
    label: 'India Markets & RBI',
    benchmarks: 'NIFTY 50 • Sensex • SEBI',
    currency: 'INR (₹)',
    badgeClass: 'bg-indigo-50 text-[#4F46E5] border-indigo-200/80',
    dotClass: 'bg-[#4F46E5]',
  },
  {
    key: 'UAE',
    href: '/region/uae',
    label: 'UAE Banking & Economy',
    benchmarks: 'CBUAE • DIFC • ADGM',
    currency: 'AED',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dotClass: 'bg-sky-500',
  },
  {
    key: 'US',
    href: '/region/us',
    label: 'US Wall Street & Macro',
    benchmarks: 'S&P 500 • Fed FOMC • SEC',
    currency: 'USD ($)',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-600',
  },
];

export default function RegionalDeskBar({ posts }: { posts: PostMeta[] }) {
  const countsByRegion = posts.reduce<Record<string, number>>((acc, post) => {
    const normalized = post.region.trim().toLowerCase();
    acc[normalized] = (acc[normalized] || 0) + 1;
    return acc;
  }, {});

  return (
    <section aria-label="Regional desks and financial tools" className="mb-8">
      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0">
        {DESK_CARDS.map((desk, idx) => {
          const count = countsByRegion[desk.key.toLowerCase()] || 0;

          return (
            <Link
              key={desk.key}
              href={desk.href}
              style={{ animationDelay: `${idx * 65}ms` }}
              className="animate-fade-up snap-start shrink-0 w-[260px] sm:w-auto group bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-indigo-300/80 active:scale-[0.99] transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${desk.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full animate-beacon ${desk.dotClass}`} />
                    {desk.key} Desk
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {desk.currency}
                  </span>
                </div>

                <h2 className="text-sm font-bold text-slate-900 group-hover:text-[#4F46E5] transition-colors mb-1">
                  {desk.label}
                </h2>
                <p className="text-xs text-slate-500">{desk.benchmarks}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  {count} {count === 1 ? 'briefing' : 'briefings'}
                </span>
                <span className="font-semibold text-[#4F46E5] group-hover:translate-x-1 transition-transform duration-200">
                  Open Hub →
                </span>
              </div>
            </Link>
          );
        })}

        <Link
          href="/tools"
          style={{ animationDelay: '195ms' }}
          className="animate-fade-up snap-start shrink-0 w-[260px] sm:w-auto group bg-gradient-to-br from-[#4F46E5] to-[#3730A3] rounded-2xl border border-indigo-600 p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 flex flex-col justify-between text-white"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 text-indigo-100 border border-white/20">
                Interactive Utilities
              </span>
              <span className="text-[11px] font-semibold text-indigo-200">Free</span>
            </div>

            <h2 className="text-sm font-bold text-white mb-1">
              SIP, FX Remittance &amp; Tax Tools
            </h2>
            <p className="text-xs text-indigo-100/85">
              INR/AED/USD Compounding • FX Spreads • UAE 9% Tax
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs">
            <span className="font-medium text-indigo-100">2 Calculators Live</span>
            <span className="font-semibold text-white group-hover:translate-x-1 transition-transform duration-200">
              Launch Tools →
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
