import { getOfferForPost } from '@/config/affiliates';

interface RegionalAffiliateCardProps {
  region: string;
  category: string;
}

export default function RegionalAffiliateCard({
  region,
  category,
}: RegionalAffiliateCardProps) {
  const offer = getOfferForPost(region, category);
  const isExternal = offer.href.startsWith('http');

  return (
    <aside
      aria-label="Recommended financial resource"
      className="my-8 rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-white via-[#F7F6F2]/60 to-[#ECFDF5]/60 p-5 sm:p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#047857] border border-emerald-200/90">
          {offer.badge}
        </span>
        <span className="text-[11px] font-semibold text-[#B45309] bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
          Partner Spotlight • Affiliate Disclosure
        </span>
      </div>

      <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-1.5">
        {offer.title}
      </h3>

      <p className="text-sm text-slate-600 leading-relaxed mb-4">
        {offer.subtitle}
      </p>

      <ul className="space-y-1.5 mb-5">
        {offer.highlights.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
            <span className="text-[#047857] font-bold mt-0.5">✓</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E5E3DC]">
        <p className="text-[11px] text-slate-500 max-w-md">
          {offer.regulatoryNote} Trend Intel may earn a referral fee at no extra cost to you.
        </p>

        <a
          href={offer.href}
          {...(isExternal ? { target: '_blank', rel: 'sponsored noopener noreferrer' } : {})}
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs sm:text-sm font-semibold shadow-2xs active:scale-95 transition-all shrink-0"
        >
          {offer.ctaText} →
        </a>
      </div>
    </aside>
  );
}
