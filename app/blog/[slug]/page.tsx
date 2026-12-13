import { isValidElement, type ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { getAllPosts, getPostBySlug, getRelatedPosts } from '@/lib/posts';
import { extractH2Headings, slugifyHeading } from '@/lib/headings';
import SipCompoundCalculator from '@/components/tools/SipCompoundCalculator';
import IndiaCapitalGainsCalculator from '@/components/tools/IndiaCapitalGainsCalculator';
import RemittanceTaxCalculator from '@/components/tools/RemittanceTaxCalculator';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';
import RegionalAffiliateCard from '@/components/monetization/RegionalAffiliateCard';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import ArticleShareBar from '@/components/ArticleShareBar';
import TableOfContents from '@/components/TableOfContents';
import { PRIMARY_AUTHOR } from '@/config/author';

function getNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getNodeText(node.props.children);
  }
  return '';
}

const REGION_BADGE_STYLES: Record<string, string> = {
  India: 'bg-amber-50 text-[#B45309] border-amber-200',
  UAE: 'bg-emerald-50 text-[#047857] border-emerald-200',
  US: 'bg-teal-50 text-teal-800 border-teal-200',
  Global: 'bg-stone-100 text-stone-700 border-stone-200',
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: 'Article Not Found' };
  }

  const canonicalUrl = `https://trendintel.blog/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: canonicalUrl,
      type: 'article',
      publishedTime: post.date,
      section: post.category,
      tags: post.tags,
      images: [
        {
          url: post.image,
          width: 1200,
          height: 675,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [post.image],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(post, 3);
  const headings = extractH2Headings(post.content);
  const renderedHeadingCounts = new Map<string, number>();

  const mdxComponents = {
    SipCompoundCalculator,
    IndiaCapitalGainsCalculator,
    RemittanceTaxCalculator,
    h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
      const baseId = slugifyHeading(getNodeText(children));
      const count = renderedHeadingCounts.get(baseId) ?? 0;
      renderedHeadingCounts.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count}`;

      return (
        <h2 id={id} className="scroll-mt-24" {...props}>
          {children}
        </h2>
      );
    },
  };
  const badgeStyle = REGION_BADGE_STYLES[post.region] || REGION_BADGE_STYLES.Global;
  const articleUrl = `https://trendintel.blog/blog/${post.slug}`;
  const fullImageUrl = post.image.startsWith('http')
    ? post.image
    : `https://trendintel.blog${post.image}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    headline: post.title,
    description: post.description,
    image: [fullImageUrl],
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    keywords: post.tags.join(', '),
    spatialCoverage: {
      '@type': 'Place',
      name: post.region,
    },
    author: {
      '@type': 'Person',
      name: PRIMARY_AUTHOR.name,
      jobTitle: PRIMARY_AUTHOR.role,
      url: PRIMARY_AUTHOR.url,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Trend Intel',
      url: 'https://trendintel.blog',
      logo: {
        '@type': 'ImageObject',
        url: 'https://trendintel.blog/logo.png',
      },
    },
    citation: post.sources.map((src) => ({
      '@type': 'CreativeWork',
      name: src.title,
      url: src.url,
    })),
  };

  const formattedDate = new Date(post.date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <>
      <ReadingProgressBar targetId="article-content" />
      <div className="max-w-5xl mx-auto animate-fade-up">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 min-w-0">
            <div className="lg:hidden">
              <TableOfContents headings={headings} />
            </div>
      <article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-semibold text-[#047857] hover:text-[#065F46] hover:underline mb-4 transition-colors"
          >
            ← Back to all briefings
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold mb-3">
            <Link
              href={`/region/${post.region.toLowerCase()}`}
              className={`px-2.5 py-1 rounded-full border transition-opacity hover:opacity-85 ${badgeStyle}`}
            >
              {post.region}
            </Link>
            <span className="px-2.5 py-1 rounded-full bg-white text-slate-700 border border-[#E5E3DC]">
              {post.category}
            </span>
            <span className="text-slate-500 font-normal">{formattedDate}</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 font-normal">{post.readingTime}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight mb-4">
            {post.title}
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed">{post.description}</p>
        </div>

        {/* Hero Image */}
        <div className="rounded-2xl overflow-hidden border border-[#E5E3DC] bg-white shadow-xs mb-4 aspect-video">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <ArticleShareBar
          title={post.title}
          url={articleUrl}
          region={post.region}
        />

        {/* Top Leaderboard AdSense Unit */}
        <AdSenseSlot
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || ''}
          format="horizontal"
          minHeightClass="min-h-[100px]"
        />

        {/* MDX Article Surface */}
        <div
          id="article-content"
          className="bg-white rounded-2xl border border-[#E5E3DC] p-6 sm:p-10 shadow-2xs"
        >
          <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-a:text-[#047857] prose-a:font-medium prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-[#047857] prose-blockquote:bg-[#F7F6F2]/70 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-table:text-sm prose-th:bg-[#F7F6F2] prose-th:text-slate-900 prose-th:p-3 prose-td:p-3 prose-tr:border-[#E5E3DC]">
            <MDXRemote
              source={post.content}
              components={mdxComponents}
              options={{
                mdxOptions: {
                  remarkPlugins: [remarkGfm],
                },
              }}
            />
          </div>

          {/* Region-Matched Affiliate Spotlight */}
          <RegionalAffiliateCard region={post.region} category={post.category} />

          {/* Named Author Card */}
          <div className="mt-8 rounded-2xl border border-[#E5E3DC] bg-[#F7F6F2]/70 p-4 sm:p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#047857] text-white font-extrabold flex items-center justify-center text-sm shrink-0">
              AA
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{PRIMARY_AUTHOR.name}</p>
              <p className="text-xs font-semibold text-[#047857] mb-1">{PRIMARY_AUTHOR.role}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{PRIMARY_AUTHOR.bio}</p>
            </div>
          </div>

          {/* Verified Primary Citations */}
          {post.sources.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E5E3DC]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Verified Primary Citations ({post.sources.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {post.sources.map((src, idx) => (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F6F2] hover:bg-[#ECFDF5] border border-[#E5E3DC]/80 hover:border-emerald-200 text-xs font-medium text-slate-700 hover:text-[#047857] transition-colors"
                  >
                    <span className="truncate max-w-[260px]">{src.title}</span>
                    <span>↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-6 pt-4 border-t border-stone-100 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md bg-[#F7F6F2] text-slate-600 border border-[#E5E3DC]/60 text-xs font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* End-of-Article AdSense Unit */}
        <AdSenseSlot
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM || ''}
          format="auto"
          minHeightClass="min-h-[250px]"
        />
      </article>

      {/* Related Regional Briefings */}
      {relatedPosts.length > 0 && (
        <section className="mt-12 pt-8 border-t border-[#E5E3DC]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                Continue Reading
              </p>
              <h2 className="text-xl font-bold text-slate-900">
                Related {post.region} &amp; {post.category} Briefings
              </h2>
            </div>
            <Link
              href={`/region/${post.region.toLowerCase()}`}
              className="text-xs font-semibold text-[#047857] hover:underline"
            >
              More {post.region} Reports →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="group bg-white rounded-xl border border-[#E5E3DC] overflow-hidden shadow-2xs hover:shadow-md hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all duration-200 flex flex-col"
              >
                <div className="aspect-video bg-slate-100 overflow-hidden">
                  <img
                    src={rel.image}
                    alt={rel.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-3.5 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1.5">
                    <span className="font-semibold text-[#047857]">{rel.region}</span>
                    <span>•</span>
                    <span>{rel.readingTime}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#047857] transition-colors line-clamp-2">
                    {rel.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
          </div>
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <TableOfContents headings={headings} />
          </aside>
        </div>
      </div>
    </>
  );
}
