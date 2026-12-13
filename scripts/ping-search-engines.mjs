import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleAuth } from 'google-auth-library';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://trendintel.blog').replace(/\/$/, '');
const INDEXNOW_KEY = process.env.INDEXNOW_KEY;
const GOOGLE_CLIENT_EMAIL = process.env.GOOGLE_CLIENT_EMAIL;
const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

const FEED_ENDPOINTS = [
  `${SITE_URL}/sitemap.xml`,
  `${SITE_URL}/news-sitemap.xml`,
  `${SITE_URL}/rss.xml`,
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Detects newly added .mdx files from the latest Git commit (works on Vercel builds).
 * Falls back to checking files modified in the last 24 hours if git history is shallow.
 */
async function getNewlyPublishedUrls() {
  const newSlugs = new Set();

  try {
    const diffOutput = execSync('git diff --name-status HEAD~1 HEAD -- content/finance/', {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore'],
    });

    for (const line of diffOutput.split('\n')) {
      const [status, filePath] = line.trim().split(/\s+/);
      if (status === 'A' && filePath?.endsWith('.mdx')) {
        const slug = path.basename(filePath, '.mdx');
        newSlugs.add(slug);
      }
    }
  } catch {
    console.warn('[ping-seo] Shallow git clone detected; scanning recent files in content/finance/...');
    const contentDir = path.resolve('content/finance');
    const files = await fs.readdir(contentDir).catch(() => []);
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;

    for (const file of files) {
      if (!file.endsWith('.mdx')) continue;
      const stats = await fs.stat(path.join(contentDir, file));
      if (stats.mtimeMs >= oneDayAgo) {
        newSlugs.add(path.basename(file, '.mdx'));
      }
    }
  }

  return Array.from(newSlugs).map((slug) => `${SITE_URL}/blog/${slug}`);
}

/**
 * Warms Vercel CDN edge caches for sitemap.xml, news-sitemap.xml, and rss.xml
 * so Googlebot and RSS aggregators receive fresh XML immediately after rollout.
 */
async function warmFeedsAndSitemaps() {
  console.log('[ping-seo] Warming sitemaps and RSS feed caches...');

  const results = await Promise.allSettled(
    FEED_ENDPOINTS.map(async (endpoint) => {
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'User-Agent': 'TrendIntel-CacheWarmer/1.0',
          'Cache-Control': 'no-cache',
        },
      });
      return { endpoint, status: res.status, ok: res.ok };
    })
  );

  for (const result of results) {
    if (result.status === 'fulfilled') {
      const { endpoint, status, ok } = result.value;
      if (ok) {
        console.log(`[ping-seo] Warmed ${endpoint} (HTTP ${status})`);
      } else {
        console.warn(`[ping-seo] Warning warming ${endpoint} (HTTP ${status})`);
      }
    } else {
      console.warn(`[ping-seo] Failed warming feed:`, result.reason?.message || result.reason);
    }
  }
}

/**
 * Submits new article URLs (plus updated feed endpoints) in a single batch POST to IndexNow.
 */
async function submitToIndexNow(articleUrls) {
  if (!INDEXNOW_KEY) {
    console.log('[ping-seo] Skipping IndexNow: INDEXNOW_KEY not configured.');
    return;
  }

  const host = new URL(SITE_URL).hostname;
  const urlList = Array.from(new Set([...articleUrls, ...FEED_ENDPOINTS]));

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (res.ok || res.status === 202) {
      console.log(`[ping-seo] IndexNow accepted ${urlList.length} URL(s) (HTTP ${res.status}).`);
    } else {
      console.warn(`[ping-seo] IndexNow warning (HTTP ${res.status}): ${await res.text()}`);
    }
  } catch (err) {
    console.error('[ping-seo] IndexNow request failed:', err.message);
  }
}

/**
 * Submits newly published article URLs individually to the Google Web Search Indexing API.
 */
async function submitToGoogleIndexing(articleUrls) {
  if (!GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) {
    console.log('[ping-seo] Skipping Google Indexing API: credentials not configured.');
    return;
  }

  try {
    const auth = new GoogleAuth({
      credentials: {
        client_email: GOOGLE_CLIENT_EMAIL,
        private_key: GOOGLE_PRIVATE_KEY,
      },
      scopes: ['https://www.googleapis.com/auth/indexing'],
    });

    const client = await auth.getClient();
    const { token } = await client.getAccessToken();

    let successCount = 0;

    for (const url of articleUrls) {
      const res = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          url,
          type: 'URL_UPDATED',
        }),
      });

      if (res.ok) {
        successCount++;
      } else {
        const errText = await res.text();
        console.warn(`[ping-seo] Google Indexing API skipped ${url} (HTTP ${res.status}): ${errText}`);
      }
    }

    console.log(
      `[ping-seo] Google Indexing API notified for ${successCount}/${articleUrls.length} URL(s).`
    );
  } catch (err) {
    console.error('[ping-seo] Google Indexing API auth/request error:', err.message);
  }
}

async function main() {
  // Only run on production Vercel deployments
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    console.log(`[ping-seo] Skipping indexing ping on "${process.env.VERCEL_ENV}" environment.`);
    return;
  }

  // Always warm sitemaps and RSS feed caches on production deploys
  await warmFeedsAndSitemaps();

  const newUrls = await getNewlyPublishedUrls();
  if (newUrls.length === 0) {
    console.log('[ping-seo] No newly added MDX articles in this deployment. Skipping URL push.');
    return;
  }

  // Brief pause to let Vercel edge propagation settle before crawlers inspect submitted URLs
  await sleep(3000);

  console.log('[ping-seo] Submitting new URLs:\n' + newUrls.map((u) => `  - ${u}`).join('\n'));

  await Promise.all([
    submitToIndexNow(newUrls),
    submitToGoogleIndexing(newUrls),
  ]);
}

main().catch((err) => {
  // Never fail the Vercel build if an external ping endpoint times out
  console.error('[ping-seo] Non-fatal post-build error:', err);
});
