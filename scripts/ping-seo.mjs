import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleAuth } from 'google-auth-library';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://trendintel.blog').replace(/\/$/, '');
const INDEXNOW_KEY = process.env.INDEXNOW_KEY;
const GOOGLE_CLIENT_EMAIL = process.env.GOOGLE_CLIENT_EMAIL;
const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

/**
 * Detects newly added .mdx files from the latest Git commit (works on Vercel builds).
 * Falls back to checking files modified in the last 24 hours if git history is shallow.
 */
async function getNewlyPublishedUrls() {
  const newSlugs = new Set();

  try {
    // Compare HEAD with previous commit to find Added (A) files in content/finance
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
 * Submits URLs in a single batch POST to IndexNow (Bing, Yandex, Seznam, Naver).
 */
async function submitToIndexNow(urls) {
  if (!INDEXNOW_KEY) {
    console.log('[ping-seo] Skipping IndexNow: INDEXNOW_KEY not configured.');
    return;
  }

  const host = new URL(SITE_URL).hostname;
  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (res.ok || res.status === 202) {
      console.log(`[ping-seo] IndexNow accepted ${urls.length} URL(s) (HTTP ${res.status}).`);
    } else {
      console.warn(`[ping-seo] IndexNow warning (HTTP ${res.status}): ${await res.text()}`);
    }
  } catch (err) {
    console.error('[ping-seo] IndexNow request failed:', err.message);
  }
}

/**
 * Submits URLs individually to the Google Web Search Indexing API.
 */
async function submitToGoogleIndexing(urls) {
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

    for (const url of urls) {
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

    console.log(`[ping-seo] Google Indexing API notified for ${successCount}/${urls.length} URL(s).`);
  } catch (err) {
    console.error('[ping-seo] Google Indexing API auth/request error:', err.message);
  }
}

async function main() {
  // Only run on production Vercel deployments (skip preview branches and local builds)
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    console.log(`[ping-seo] Skipping indexing ping on "${process.env.VERCEL_ENV}" environment.`);
    return;
  }

  const newUrls = await getNewlyPublishedUrls();

  if (newUrls.length === 0) {
    console.log('[ping-seo] No newly added MDX articles in this deployment. Nothing to ping.');
    return;
  }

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
