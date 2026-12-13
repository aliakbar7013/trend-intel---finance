import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for Trend Intel (trendintel.blog), detailing data collection, Google AdSense advertising cookies, analytics, and user privacy rights.',
  alternates: {
    canonical: 'https://trendintel.blog/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  const lastUpdated = 'December 13, 2026';

  return (
    <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#E5E3DC] p-6 sm:p-10 shadow-2xs animate-fade-up">
      <header className="pb-6 mb-6 border-b border-stone-100">
        <p className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-2">
          Legal &amp; Compliance
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500">Last Updated: {lastUpdated}</p>
      </header>

      <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-a:text-[#047857] hover:prose-a:text-[#065F46]">
        <p>
          Trend Intel (accessible at <strong>https://trendintel.blog</strong>) respects your
          privacy and is committed to protecting personal information collected when you browse our
          financial intelligence briefings and interactive calculators.
        </p>

        <h2>1. Information We Collect</h2>
        <p>
          Trend Intel does not require user registration to read articles or use our calculators.
          All interactive financial calculators (SIP Compounding, FX Remittance, and Tax
          Estimators) execute locally in your browser; financial figures you enter into calculator
          inputs are not transmitted to or stored on our servers.
        </p>
        <p>
          When you visit the website, standard technical log data—such as anonymized IP address,
          browser type, referring URL, device viewport, and page timestamps—may be processed by our
          hosting provider (Vercel) and analytics tools to maintain security and performance.
        </p>

        <h2>2. Google AdSense &amp; Advertising Cookies</h2>
        <p>
          We use Google AdSense to display advertisements across Trend Intel. Third-party vendors,
          including Google, use cookies to serve ads based on a visitor&apos;s prior visits to this
          website or other websites on the internet.
        </p>
        <ul>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to
            readers based on their visit to <strong>trendintel.blog</strong> and/or other sites on
            the internet.
          </li>
          <li>
            You may opt out of personalized advertising by visiting{' '}
            <a
              href="https://myadcenter.google.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Ad Settings
            </a>{' '}
            or by visiting{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.aboutads.info
            </a>
            .
          </li>
        </ul>

        <h2>3. Affiliate Links &amp; External Citations</h2>
        <p>
          Some pages include clearly labeled partner spotlights or affiliate links to regulated
          financial institutions, brokerages, or multi-currency platforms. Clicking an affiliate
          link may set a referral cookie on the partner&apos;s domain so Trend Intel can receive a
          commission at no additional cost to you. External primary citations link directly to
          official regulators, exchanges, and news organizations whose own privacy policies apply.
        </p>

        <h2>4. International Data Rights</h2>
        <p>
          Depending on your jurisdiction (including the European Economic Area under GDPR, India
          under the Digital Personal Data Protection Act, or California under CCPA/CPRA), you may
          have the right to request access to, correction of, or deletion of personal data
          associated with your visit, as well as the right to withdraw cookie consent via your
          browser settings.
        </p>

        <h2>5. Contact Us</h2>
        <p>
          For privacy inquiries or data requests, contact our compliance desk at{' '}
          <a href="mailto:editorial@trendintel.blog">editorial@trendintel.blog</a>.
        </p>
      </div>
    </article>
  );
}
