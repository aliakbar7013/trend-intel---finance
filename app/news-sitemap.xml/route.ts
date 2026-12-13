import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/posts';

const SITE_URL = 'https://trendintel.blog';
const PUBLICATION_NAME = 'Trend Intel';
const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const dynamic = 'force-static';
export const revalidate = 3600; // Re-evaluate every hour

export async function GET() {
  const now = Date.now();
  const recentPosts = getAllPosts()
    .filter((post) => {
      const publishedMs = new Date(post.date).getTime();
      return !Number.isNaN(publishedMs) && now - publishedMs <= FORTY_EIGHT_HOURS_MS;
    })
    .slice(0, 1000);

  const urlNodes = recentPosts
    .map((post) => {
      const postUrl = `${SITE_URL}/blog/${post.slug}`;
      const pubDateIso = new Date(post.date).toISOString();
      const keywords = [post.region, post.category, ...(post.tags || [])]
        .filter(Boolean)
        .slice(0, 10)
        .join(', ');

      return `  <url>
    <loc>${escapeXml(postUrl)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(PUBLICATION_NAME)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pubDateIso)}</news:publication_date>
      <news:title>${escapeXml(post.title)}</news:title>${
        keywords ? `\n      <news:keywords>${escapeXml(keywords)}</news:keywords>` : ''
      }
    </news:news>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlNodes}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
    },
  });
}
