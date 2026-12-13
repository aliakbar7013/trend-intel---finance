import Link from 'next/link';

const RECOVERY_DESTINATIONS = [
  {
    title: 'India Markets & RBI',
    subtitle: 'NIFTY 50, Sensex, SEBI & INR policy',
    href: '/region/india',
    badge: 'India Desk',
    badgeStyle: 'bg-amber-50 text-[#B45309] border-amber-200',
  },
  {
    title: 'UAE Banking & Economy',
    subtitle: 'CBUAE, DIFC, ADGM & AED corporate tax',
    href: '/region/uae',
    badge: 'UAE Desk',
    badgeStyle: 'bg-emerald-50 text-[#047857] border-emerald-200',
  },
  {
    title: 'US Wall Street & Macro',
    subtitle: 'S&P 500, Federal Reserve & Treasury yields',
    href: '/region/us',
    badge: 'US Desk',
    badgeStyle: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  {
    title: 'Financial Calculators',
    subtitle: 'SIP compounding, FX remittance & tax tools',
    href: '/tools',
    badge: 'Utilities',
    badgeStyle: 'bg-stone-100 text-stone-700 border-stone-200',
  },
];

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto py-8 sm:py-14 animate-fade-up">
      <div className="bg-white rounded-3xl border border-[#E5E3DC] p-6 sm:p-10 shadow-2xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-xs font-bold text-[#047857] mb-4">
          <span>404</span>
          <span className="text-emerald-300">•</span>
          <span>Briefing Not Found</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
          This Market Briefing Could Not Be Located
        </h1>

        <p className="text-slate-600 text-base leading-relaxed max-w-2xl mb-7">
          The link may have been moved, consolidated into a newer regional report, or typed
          incorrectly. Jump directly into one of our regional desks or return to the live feed
          below.
        </p>

        <div className="flex flex-wrap items-center gap-3 pb-8 mb-8 border-b border-stone-100">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold shadow-2xs active:scale-95 transition-all"
          >
            ← Return to All Market Briefings
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#F7F6F2] hover:bg-[#ECFDF5] text-slate-700 hover:text-[#047857] border border-[#E5E3DC] text-sm font-semibold transition-colors"
          >
            About Trend Intel
          </Link>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5">
            Explore Regional Desks &amp; Tools
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {RECOVERY_DESTINATIONS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-[#E5E3DC] bg-[#F7F6F2]/60 hover:bg-white p-4 hover:shadow-sm hover:border-emerald-300/80 transition-all flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border mb-2 ${item.badgeStyle}`}
                  >
                    {item.badge}
                  </span>
                  <h2 className="text-sm font-bold text-slate-900 group-hover:text-[#047857] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                </div>

                <span className="mt-3 text-xs font-semibold text-[#047857] group-hover:translate-x-0.5 transition-transform inline-block">
                  Open Section →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
