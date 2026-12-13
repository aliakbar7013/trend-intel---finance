export interface AffiliateOffer {
  id: string;
  region: 'India' | 'UAE' | 'US' | 'Global';
  badge: string;
  title: string;
  subtitle: string;
  highlights: string[];
  ctaText: string;
  href: string;
  regulatoryNote: string;
}

export const REGIONAL_AFFILIATE_OFFERS: Record<string, AffiliateOffer[]> = {
  India: [
    {
      id: 'in-equity-sip',
      region: 'India',
      badge: 'India Desk • Direct Mutual Funds & Equity',
      title: 'Zero-Commission Direct Mutual Funds & NSE/BSE Trading',
      subtitle:
        'Automate monthly NIFTY 50 index SIPs and track direct-plan expense ratios without distributor commissions.',
      highlights: [
        '₹0 brokerage on equity delivery & direct mutual fund SIPs',
        'Instant UPI AutoPay mandate setup & CDSL/NSDL demat integration',
      ],
      ctaText: 'Compare Top India Demat Accounts',
      href: process.env.NEXT_PUBLIC_AFFILIATE_INDIA_URL || '/tools',
      regulatoryNote: 'Investments in securities market are subject to market risks.',
    },
    {
      id: 'in-nri-remittance',
      region: 'India',
      badge: 'NRI & Cross-Border Desk',
      title: 'Low-Spread AED / USD to INR Remittance & NRE Accounts',
      subtitle:
        'Lock interbank-linked exchange rates on inward remittances to Indian NRE/NRO accounts with zero hidden wire markups.',
      highlights: [
        'Transparent FX spread comparison against retail bank rates',
        'Same-day IMPS/NEFT settlement to Indian bank accounts',
      ],
      ctaText: 'Calculate Net INR Payout',
      href: '/tools',
      regulatoryNote: 'Rates and transfer fees vary by corridor and KYC tier.',
    },
  ],
  UAE: [
    {
      id: 'uae-cards-banking',
      region: 'UAE',
      badge: 'UAE Desk • Banking & Cashback Cards',
      title: 'Compare UAE Zero-Annual-Fee Cashback & Miles Credit Cards',
      subtitle:
        'Maximize AED rewards across dining, fuel, Salik, and international multi-currency spending with regulated UAE banks.',
      highlights: [
        'Up to 5%–10% category cashback & airport lounge access',
        'Instant digital approval via UAE PASS & Emirates ID',
      ],
      ctaText: 'Explore UAE Card Offers',
      href: process.env.NEXT_PUBLIC_AFFILIATE_UAE_URL || '/region/uae',
      regulatoryNote: 'Subject to CBUAE credit eligibility and minimum salary criteria.',
    },
    {
      id: 'uae-global-brokerage',
      region: 'UAE',
      badge: 'DIFC / ADGM Regulated Investing',
      title: 'Multi-Currency US & Global ETF Investing from the UAE',
      subtitle:
        'Fund USD brokerage accounts directly from UAE banks with low AED-to-USD conversion spreads and fractional ETF access.',
      highlights: [
        'Regulated under DFSA / FSRA investor protection frameworks',
        'Direct access to S&P 500, Nasdaq, and global fixed-income ETFs',
      ],
      ctaText: 'Compare UAE Brokerage Platforms',
      href: process.env.NEXT_PUBLIC_AFFILIATE_UAE_BROKER_URL || '/tools',
      regulatoryNote: 'Capital at risk; verify regulatory license tier before funding.',
    },
  ],
  US: [
    {
      id: 'us-hysa-treasury',
      region: 'US',
      badge: 'US Desk • Cash & Treasury Yields',
      title: 'High-Yield Savings & Automated U.S. Treasury Bill Accounts',
      subtitle:
        'Earn competitive APY on idle USD cash reserves with FDIC pass-through coverage and automated 4-week to 52-week T-Bill ladders.',
      highlights: [
        'No monthly maintenance fees or minimum balance lockups',
        'State and local income tax exemption on direct Treasury interest',
      ],
      ctaText: 'Compare Top US Cash Yields',
      href: process.env.NEXT_PUBLIC_AFFILIATE_US_URL || '/region/us',
      regulatoryNote: 'APYs are variable and subject to Federal Reserve rate changes.',
    },
  ],
  Global: [
    {
      id: 'global-fx-multi',
      region: 'Global',
      badge: 'Global Desk • Multi-Currency Accounts',
      title: 'Hold & Convert 40+ Currencies at Real Mid-Market FX Rates',
      subtitle:
        'Receive USD, AED, EUR, and GBP payments with local bank details and convert across borders without 3% retail bank fees.',
      highlights: [
        'Dedicated IBAN, ACH, and multi-currency routing numbers',
        'Automated rate alerts and batch international transfers',
      ],
      ctaText: 'Compare Multi-Currency Accounts',
      href: process.env.NEXT_PUBLIC_AFFILIATE_GLOBAL_URL || '/tools',
      regulatoryNote: 'Availability and licensing vary by country of residence.',
    },
  ],
};

export function getOfferForPost(region: string, category: string): AffiliateOffer {
  const normalizedRegion =
    Object.keys(REGIONAL_AFFILIATE_OFFERS).find(
      (key) => key.toLowerCase() === region.toLowerCase()
    ) || 'Global';

  const pool = REGIONAL_AFFILIATE_OFFERS[normalizedRegion];

  if (
    normalizedRegion === 'India' &&
    pool.length > 1 &&
    /remit|fx|currency|nri|cross-border/i.test(category)
  ) {
    return pool[1];
  }

  return pool[0];
}
