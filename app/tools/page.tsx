import type { Metadata } from 'next';
import SipCompoundCalculator from '@/components/tools/SipCompoundCalculator';
import IndiaCapitalGainsCalculator from '@/components/tools/IndiaCapitalGainsCalculator';
import RemittanceTaxCalculator from '@/components/tools/RemittanceTaxCalculator';

export const metadata: Metadata = {
  title: 'Financial Calculators: India LTCG/STCG Tax, SIP & AED/INR Remittance',
  description:
    'Interactive financial calculators for India equity and mutual fund LTCG/STCG capital gains tax, multi-currency SIP compounding, AED/USD to INR remittance FX spreads, and UAE 9% corporate tax.',
  alternates: {
    canonical: 'https://trendintel.blog/tools',
  },
};

export default function ToolsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Trend Intel Financial Calculators',
    url: 'https://trendintel.blog/tools',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-up">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="rounded-3xl bg-gradient-to-br from-[#07221A] via-[#0B2E24] to-[#062019] text-white p-6 sm:p-10 mb-8 border border-emerald-900/70 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-xs font-semibold text-amber-300 mb-3">
          <span>Browser-Based • Private &amp; Instant</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
          Financial Calculators &amp; Cross-Border Estimators
        </h1>
        <p className="text-emerald-100/85 text-base max-w-2xl leading-relaxed">
          Estimate India equity &amp; mutual fund LTCG/STCG taxes, model multi-currency SIP
          compounding, audit FX spread costs on AED/USD to INR transfers, and calculate UAE 9%
          corporate tax directly in your browser.
        </p>
      </header>

      <div className="space-y-8">
        <IndiaCapitalGainsCalculator />
        <SipCompoundCalculator defaultCurrency="INR" />
        <RemittanceTaxCalculator defaultMode="remittance" />
      </div>
    </div>
  );
}
