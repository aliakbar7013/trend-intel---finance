import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/posts';

const SITE_URL = 'https://trendintel.blog';
const MAX_FEED_ITEMS = 50;

function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function GET() {
  const posts = getAllPosts().slice(0, MAX_FEED_ITEMS);
  const lastBuildDate = posts[0]
    ? new Date(posts[0].date).toUTCString()
    : new Date().toUTCString();

  const itemNodes = posts
    .map((post) => {
      const postUrl = `${SITE_URL}/blog/${post.slug}`;
      const imageUrl = post.image.startsWith('http')
        ? post.image
        : `${SITE_URL}${post.image}`;
      const pubDateRfc822 = new Date(post.date).toUTCString();

      const categoryTags = Array.from(
        new Set([post.region, post.category, ...(post.tags || [])].filter(Boolean))
      )
        .map((cat) => `      <category>${escapeXml(cat)}</category>`)
        .join('\n');

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <pubDate>${escapeXml(pubDateRfc822)}</pubDate>
      <dc:creator>Trend Intel Editorial Desk</dc:creator>
      <description>${escapeXml(post.description)}</description>
${categoryTags}
      <media:content url="${escapeXml(imageUrl)}" medium="image" type="image/webp" width="1200" height="675" />
    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:dc="http://purl.org/dc/elements/1.1/"
     xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Trend Intel — Global Finance, Markets &amp; Economic Intelligence</title>
    <link>${SITE_URL}</link>
    <description>Daily sourced financial intelligence covering India markets (NIFTY/RBI), UAE banking &amp; economy, Wall Street macro trends, and global fintech.</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/logo.png</url>
      <title>Trend Intel</title>
      <link>${SITE_URL}</link>
    </image>
${itemNodes}
  </channel>
</rss>`;

  return new NextResponse(rssXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
    },
  });
}
