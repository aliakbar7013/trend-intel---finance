import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { GoogleGenAI, Type } from '@google/genai';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://trendintel.blog').replace(/\/$/, '');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Telegram Secrets
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID; // e.g., "@trendintelblog" or numeric channel ID

// X (Twitter) API v2 Secrets (OAuth 1.0a User Context)
const X_API_KEY = process.env.X_API_KEY;
const X_API_SECRET = process.env.X_API_SECRET;
const X_ACCESS_TOKEN = process.env.X_ACCESS_TOKEN;
const X_ACCESS_SECRET = process.env.X_ACCESS_SECRET;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Finds newly added .mdx files from the latest Git commit.
 */
async function getNewlyCommittedArticles() {
  const articles = [];

  try {
    const diffOutput = execSync('git diff --name-status HEAD~1 HEAD -- content/finance/', {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore'],
    });

    for (const line of diffOutput.split('\n')) {
      const [status, filePath] = line.trim().split(/\s+/);
      if (status === 'A' && filePath?.endsWith('.mdx')) {
        const raw = await fs.readFile(path.resolve(filePath), 'utf-8');
        const { data, content } = matter(raw);
        const slug = data.slug || path.basename(filePath, '.mdx');

        articles.push({
          slug,
          url: `${SITE_URL}/blog/${slug}`,
          title: data.title || 'Market Briefing',
          description: data.description || '',
          region: data.region || 'Global',
          category: data.category || 'Finance',
          tags: Array.isArray(data.tags) ? data.tags : [],
          imageUrl: data.image ? `${SITE_URL}${data.image}` : null,
          content,
        });
      }
    }
  } catch (err) {
    console.warn('[share-social] Unable to read git diff:', err.message);
  }

  return articles;
}

/**
 * Uses Gemini to generate a punchy 3-bullet summary tailored for Telegram and X character limits.
 */
async function generateSocialCopy(article) {
  const prompt = `
You are the Social Media Editor for Trend Intel (trendintel.blog).
Summarize the financial article below into 3 crisp, high-signal bullet points for busy investors and founders.

Article Metadata:
- Title: ${article.title}
- Region: ${article.region}
- Category: ${article.category}
- URL: ${article.url}

Article Excerpt:
${article.content.slice(0, 3500)}

Rules:
1. "bullets": Exactly 3 concise bullet strings (max 14 words each, include hard numbers/tickers/policy names where present, no leading bullet symbols).
2. "xPost": Complete X (Twitter) post text under 275 characters total INCLUDING the headline, 3 compact bullets (using "• "), 2 relevant hashtags, and the exact URL at the end.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          xPost: { type: Type.STRING },
        },
        required: ['bullets', 'xPost'],
      },
    },
  });

  return JSON.parse(response.text);
}

/**
 * Escapes HTML special characters for Telegram HTML parse_mode.
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Posts the 3-bullet HTML caption to a Telegram Channel.
 */
async function postToTelegram(article, bullets) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log('[share-social] Skipping Telegram: credentials not configured.');
    return;
  }

  const flagMap = { India: '🇮🇳', UAE: '🇦🇪', US: '🇺🇸', Global: '🌐' };
  const flag = flagMap[article.region] || '📊';
  const bulletLines = bullets.slice(0, 3).map((b) => `• ${escapeHtml(b)}`).join('\n');
  const hashtags = article.tags
    .slice(0, 3)
    .map((t) => `#${t.replace(/[^a-zA-Z0-9]/g, '')}`)
    .filter((t) => t.length > 1)
    .join(' ');

  const caption = `${flag} <b>${escapeHtml(article.title)}</b>\n\n${bulletLines}\n\n🔗 <a href="${article.url}">Read full analysis on Trend Intel</a>\n${escapeHtml(hashtags)}`;

  const endpoint = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: caption,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    }),
  });

  if (res.ok) {
    console.log(`[share-social] Telegram posted: ${article.slug}`);
  } else {
    console.warn(`[share-social] Telegram failed (${res.status}): ${await res.text()}`);
  }
}

/**
 * Generates an OAuth 1.0a Authorization header for X API v2 POST /2/tweets.
 */
function buildXOAuthHeader(method, url) {
  const oauthParams = {
    oauth_consumer_key: X_API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: X_ACCESS_TOKEN,
    oauth_version: '1.0',
  };

  const paramString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(oauthParams[k])}`)
    .join('&');

  const signatureBase = `${method.toUpperCase()}&${encodeURIComponent(url)}&${encodeURIComponent(paramString)}`;
  const signingKey = `${encodeURIComponent(X_API_SECRET)}&${encodeURIComponent(X_ACCESS_SECRET)}`;
  const signature = crypto.createHmac('sha1', signingKey).update(signatureBase).digest('base64');

  oauthParams.oauth_signature = signature;

  return (
    'OAuth ' +
    Object.keys(oauthParams)
      .sort()
      .map((k) => `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`)
      .join(', ')
  );
}

/**
 * Posts the 3-bullet summary + link to X (Twitter) using API v2.
 */
async function postToX(article, xPostText) {
  if (!X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_SECRET) {
    console.log('[share-social] Skipping X: OAuth 1.0a credentials not configured.');
    return;
  }

  // Enforce 280-character safety ceiling while preserving URL
  let tweetText = xPostText.trim();
  if (!tweetText.includes(article.url)) {
    tweetText = `${tweetText.slice(0, 245)}\n\n${article.url}`;
  }

  const endpoint = 'https://api.x.com/2/tweets';
  const authHeader = buildXOAuthHeader('POST', endpoint);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: tweetText }),
  });

  if (res.ok) {
    console.log(`[share-social] X posted: ${article.slug}`);
  } else {
    console.warn(`[share-social] X failed (${res.status}): ${await res.text()}`);
  }
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.log('[share-social] Missing GEMINI_API_KEY; skipping social syndication.');
    return;
  }

  const articles = await getNewlyCommittedArticles();
  if (articles.length === 0) {
    console.log('[share-social] No new MDX articles in latest commit.');
    return;
  }

  console.log(`[share-social] Syndicating ${articles.length} new briefing(s)...`);

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    try {
      const { bullets, xPost } = await generateSocialCopy(article);
      await Promise.all([
        postToTelegram(article, bullets),
        postToX(article, xPost),
      ]);
    } catch (err) {
      console.error(`[share-social] Error syndicating "${article.slug}":`, err.message);
    }

    if (i < articles.length - 1) {
      await sleep(3000);
    }
  }
}

main().catch((err) => {
  // Never fail the GitHub Action if a social API rate-limits
  console.error('[share-social] Non-fatal error:', err);
});
