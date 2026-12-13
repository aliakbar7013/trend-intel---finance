import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { triggerAutoblogWorkflow } from '@/lib/github-content';

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { action, postsPerRun = '4' } = await request.json();

    if (action === 'trigger-autoblog') {
      await triggerAutoblogWorkflow(postsPerRun);
      return NextResponse.json({
        ok: true,
        message: `Dispatched GitHub Actions autoblog workflow (${postsPerRun} posts).`,
      });
    }

    if (action === 'warm-feeds') {
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://trendintel.blog').replace(
        /\/$/,
        ''
      );
      const endpoints = ['/sitemap.xml', '/news-sitemap.xml', '/rss.xml', '/ads.txt'];
      const results = await Promise.all(
        endpoints.map(async (ep) => {
          const res = await fetch(`${siteUrl}${ep}`, { cache: 'no-store' });
          return `${ep}: HTTP ${res.status}`;
        })
      );
      return NextResponse.json({
        ok: true,
        message: `Warmed endpoints — ${results.join(' | ')}`,
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Action failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
