import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Editorial Policy & Methodology',
  description:
    'How Trend Intel researches, verifies primary financial sources, applies AI-assisted synthesis, and enforces YMYL editorial standards.',
  alternates: {
    canonical: 'https://trendintel.blog/editorial-policy',
  },
};

export default function EditorialPolicyPage() {
  return (
    <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#E5E3DC] p-6 sm:p-10 shadow-2xs animate-fade-up">
      <header className="pb-6 mb-6 border-b border-stone-100">
        <p className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-2">
          Editorial Standards &amp; YMYL Compliance
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">
          Editorial Policy &amp; Fact-Checking Methodology
        </h1>
        <p className="text-sm text-slate-600">
          Transparency standards governing market reporting, source attribution, and automated
          research workflows at Trend Intel.
        </p>
      </header>

      <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-a:text-[#047857] hover:prose-a:text-[#065F46]">
        <h2>1. Primary-Source Grounding</h2>
        <p>
          Financial journalism directly impacts personal wealth and business decisions. Every
          briefing published on <strong>Trend Intel</strong> is grounded in verifiable primary
          reporting, central bank releases, exchange circulars, and established financial news
          outlets across India, the UAE, the United States, and global markets.
        </p>
        <p>
          Each article displays inline citations and a dedicated{' '}
          <strong>Verified Primary Citations</strong> block linking directly to the underlying
          reports used during synthesis.
        </p>

        <h2>2. AI-Assisted Synthesis &amp; Editorial Guardrails</h2>
        <p>
          Trend Intel utilizes automated research pipelines and large language models to aggregate
          multi-region market developments, standardize currency conversions (INR, AED, USD), and
          structure analytical summaries. To prevent unverified claims:
        </p>
        <ul>
          <li>
            Drafts are constrained strictly to facts, figures, and policy statements retrieved from
            indexed source documents.
          </li>
          <li>
            Automated validation checks audit frontmatter integrity, source citations, and
            structural completeness prior to publication.
          </li>
          <li>
            Articles avoid speculative price targets, sensationalist headlines, or personalized
            buy/sell recommendations.
          </li>
        </ul>

        <h2>3. Corrections &amp; Updates</h2>
        <p>
          If a cited regulatory circular, macroeconomic figure, or market statistic is revised by
          its issuing institution, we update the affected briefing accordingly. Readers can flag
          potential factual discrepancies by emailing{' '}
          <a href="mailto:editorial@trendintel.blog">editorial@trendintel.blog</a> with the article
          URL and primary source reference.
        </p>

        <h2>4. Advertising &amp; Affiliate Independence</h2>
        <p>
          Display advertisements (served via Google AdSense) and partner spotlights are visually
          separated from editorial analysis and labeled with explicit disclosures. Commercial
          partnerships do not dictate topic selection, regulatory coverage, or analytical
          conclusions.
        </p>

        <h2>5. Financial &amp; Tax Disclaimer</h2>
        <p>
          All content, data tables, and interactive calculators on Trend Intel are provided solely
          for informational and educational purposes and do not constitute personalized investment,
          legal, accounting, or tax advice. Consult a qualified, licensed financial advisor in your
          jurisdiction before making financial decisions.
        </p>
      </div>
    </article>
  );
}
