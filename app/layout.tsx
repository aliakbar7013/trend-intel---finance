import type { Metadata } from 'next';
import Link from 'next/link';
import Script from 'next/script';
import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://trendintel.blog'),
  title: {
    default: 'Trend Intel | Global Finance, Markets & Economic Intelligence',
    template: '%s | Trend Intel',
  },
  description:
    'Daily sourced financial analysis covering India markets (NIFTY/RBI), UAE banking & economy, Wall Street macro trends, and global fintech.',
  alternates: {
    canonical: 'https://trendintel.blog',
    types: {
      'application/rss+xml': 'https://trendintel.blog/rss.xml',
    },
  },
  openGraph: {
    siteName: 'Trend Intel',
    type: 'website',
    locale: 'en_US',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased flex flex-col">
        {adsenseClientId && (
          <Script
            id="adsense-init"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
          />
        )}

        <Navbar />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          {children}
        </main>

        <footer className="bg-white border-t border-slate-200 mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
              <p className="font-medium text-slate-700">
                © {new Date().getFullYear()} Trend Intel (trendintel.blog).
              </p>
              <span className="hidden sm:inline text-slate-200">|</span>
              <p>Informational intelligence only — not investment advice.</p>
            </div>

            <nav
              aria-label="Footer legal links"
              className="flex flex-wrap items-center justify-center gap-5 font-medium text-slate-600"
            >
              <Link href="/about" className="hover:text-[#4F46E5] transition-colors">
                About
              </Link>
              <Link href="/editorial-policy" className="hover:text-[#4F46E5] transition-colors">
                Editorial Policy
              </Link>
              <Link href="/privacy-policy" className="hover:text-[#4F46E5] transition-colors">
                Privacy Policy
              </Link>
              <Link href="/tools" className="hover:text-[#4F46E5] transition-colors">
                Tools
              </Link>
              <a
                href="/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#4F46E5] transition-colors"
              >
                RSS
              </a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
