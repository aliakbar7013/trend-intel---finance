import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Trend Intel',
  description:
    'Learn about Trend Intel (trendintel.blog), our regional financial desks covering India, the UAE, and US markets, and how to contact our editorial team.',
  alternates: {
    canonical: 'https://trendintel.blog/about',
  },
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto animate-fade-up">
      <section className="bg-white rounded-3xl border border-[#E5E3DC] p-6 sm:p-10 shadow-2xs">
        <p className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-2">
          About the Publication
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-4">
          Cross-Border Financial Intelligence for Modern Markets
        </h1>

        <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-a:text-[#047857] hover:prose-a:text-[#065F46]">
          <p>
            <strong>Trend Intel (trendintel.blog)</strong> is a digital financial publication built
            for investors, founders, and globally mobile professionals tracking capital flows across
            South Asia, the Gulf, and North America.
          </p>
          <p>
            Rather than covering financial markets in isolation, our editorial structure connects
            monetary policy, banking regulation, and equity market shifts across three core
            economic corridors:
          </p>
          <ul>
            <li>
              <strong>India Desk:</strong> Reserve Bank of India (RBI) policy, SEBI regulatory
              updates, NIFTY 50 &amp; Sensex institutional flows, and INR fintech infrastructure.
            </li>
            <li>
              <strong>UAE Desk:</strong> Central Bank of the UAE (CBUAE) directives, DIFC &amp;
              ADGM financial center developments, UAE corporate tax, and DFM/ADX market trends.
            </li>
            <li>
              <strong>US &amp; Global Macro Desk:</strong> Federal Reserve FOMC rate cycles,
              U.S. Treasury yields, S&amp;P 500 earnings, cross-border payments, and digital asset
              regulation.
            </li>
          </ul>

          <h2>Interactive Decision Utilities</h2>
          <p>
            Alongside daily sourced briefings, Trend Intel maintains browser-based financial
            calculators—including multi-currency SIP compounding and AED/USD-to-INR remittance &amp;
            tax estimators—accessible via our <Link href="/tools">Financial Tools Hub</Link>.
          </p>

          <h2>Editorial &amp; Business Inquiries</h2>
          <p>
            For editorial feedback, press releases, corrections, or partnership inquiries, reach
            our team at{' '}
            <a href="mailto:editorial@trendintel.blog">editorial@trendintel.blog</a>.
          </p>
        </div>
      </section>
    </div>
  );
}
