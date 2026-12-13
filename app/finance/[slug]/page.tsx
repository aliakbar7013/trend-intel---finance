import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAllFinanceSlugs, getFinancePostBySlug } from "@/lib/finance";
import SipCompoundCalculator from "@/components/tools/SipCompoundCalculator";
import IndiaCapitalGainsCalculator from "@/components/tools/IndiaCapitalGainsCalculator";
import RemittanceTaxCalculator from "@/components/tools/RemittanceTaxCalculator";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const mdxComponents = {
  SipCompoundCalculator,
  IndiaCapitalGainsCalculator,
  RemittanceTaxCalculator,
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mt-10 mb-4 font-serif text-2xl font-bold tracking-tight text-stone-950"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="mt-8 mb-3 font-serif text-xl font-semibold text-stone-900"
      {...props}
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-5 text-[17px] leading-8 text-stone-700" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-6 list-disc space-y-2 pl-6 text-stone-700" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-6 list-decimal space-y-2 pl-6 text-stone-700" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="text-[17px] leading-7" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-stone-950" {...props} />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="my-6 border-l-2 border-amber-700 pl-4 font-serif text-lg italic text-stone-700"
      {...props}
    />
  ),
};

export async function generateStaticParams() {
  return getAllFinanceSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getFinancePostBySlug(slug);

  if (!post) {
    return { title: "Not Found" };
  }

  const url = `https://trendintel.blog/finance/${post.slug}`;

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      section: post.category,
      tags: post.tags,
      images: [
        {
          url: post.image,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.image],
    },
  };
}

export default async function FinancePostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getFinancePostBySlug(slug);

  if (!post) {
    notFound();
  }

  const articleUrl = `https://trendintel.blog/finance/${post.slug}`;
  const imageUrl = post.image.startsWith("http")
    ? post.image
    : `https://trendintel.blog${post.image}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    image: [imageUrl],
    articleSection: post.category,
    keywords: post.tags.join(", "),
    author: {
      "@type": "Organization",
      name: "Trend Intel",
      url: "https://trendintel.blog",
    },
    publisher: {
      "@type": "Organization",
      name: "Trend Intel",
      url: "https://trendintel.blog",
      logo: {
        "@type": "ImageObject",
        url: "https://trendintel.blog/og-default.svg",
      },
    },
  };

  return (
    <article className="mx-auto max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mb-8">
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-wider text-stone-500 transition hover:text-stone-950"
        >
          ← All Finance Briefings
        </Link>
      </div>

      <header className="border-b border-stone-200 pb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800 ring-1 ring-amber-200/80">
            {post.category}
          </span>
          <time dateTime={post.date}>{post.date}</time>
          <span>•</span>
          <span>{post.readingTime}</span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight text-stone-950 sm:text-4xl">
          {post.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          {post.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-stone-100 px-2 py-0.5 font-mono text-xs text-stone-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      </header>

      <div className="mt-8">
        <MDXRemote source={post.content} components={mdxComponents} />
      </div>

      {post.sources.length > 0 && (
        <aside className="mt-12 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-mono text-xs uppercase tracking-widest text-stone-500">
            Primary Sources &amp; Data
          </h2>
          <ul className="mt-4 space-y-2.5">
            {post.sources.map((source) => (
              <li key={source.url} className="text-sm">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-amber-800 underline decoration-amber-300 underline-offset-4 transition hover:text-amber-950"
                >
                  {source.title} ↗
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
