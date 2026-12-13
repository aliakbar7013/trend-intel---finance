import fs from 'node:fs/promises';
import path from 'node:path';

const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
const CONTENT_DIR = path.resolve('content/finance');

const SIMILARITY_THRESHOLD = 0.42;
const RECENT_ARTICLES_LIMIT = 30;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'amid', 'after', 'before',
  'how', 'what', 'why', 'when', 'new', 'latest', 'update', 'report', 'news',
  'market', 'markets', 'finance', 'financial', 'economy', 'economic', 'policy',
  'rate', 'rates', 'bank', 'banks', 'banking', 'sector', 'growth', 'global',
  'india', 'indian', 'uae', 'emirates', 'dubai', 'abu', 'dhabi', 'usa', 'united',
  'states', 'says', 'will', 'could', 'may', 'its', 'their', 'this', 'that',
]);

const REGIONAL_DESKS = [
  {
    region: 'India',
    pillar: 'India Markets & RBI Policy',
    queries: [
      'RBI monetary policy repo rate liquidity India banking circular',
      'NIFTY 50 Sensex institutional FII DII flows SEBI regulation India',
      'India fintech UPI cross border payments rupee FX reserves',
    ],
  },
  {
    region: 'UAE',
    pillar: 'UAE Banking & Economy',
    queries: [
      'Central Bank of UAE CBUAE banking regulation dirham liquidity',
      'DIFC ADGM financial center UAE corporate tax investment news',
      'UAE India remittance corridor Aani digital banking Dubai economy',
    ],
  },
  {
    region: 'US',
    pillar: 'US Macro & Federal Reserve',
    queries: [
      'Federal Reserve FOMC interest rates US Treasury yields inflation',
      'S&P 500 institutional earnings SEC market structure Wall Street',
    ],
  },
  {
    region: 'Global',
    pillar: 'Global Macro & Cross-Border FX',
    queries: [
      'IMF BIS sovereign debt cross border payment rails digital currency',
      'emerging markets currency flows oil prices global trade finance',
    ],
  },
];

function tokenize(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !STOPWORDS.has(word))
  );
}

/**
 * Computes normalized token overlap using Jaccard similarity and containment ratio.
 */
function calculateSimilarity(tokensA, tokensB) {
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) intersection++;
  }

  const union = tokensA.size + tokensB.size - intersection;
  const jaccard = union > 0 ? intersection / union : 0;
  const containment = intersection / Math.min(tokensA.size, tokensB.size);

  // Blend Jaccard and containment so short headlines overlapping long titles are also caught
  return Math.max(jaccard, containment * 0.78);
}

/**
 * Reads the last 30 published articles from content/finance/ to build deduplication fingerprints.
 */
async function loadRecentArticleFingerprints(limit = RECENT_ARTICLES_LIMIT) {
  try {
    const files = await fs.readdir(CONTENT_DIR);
    const mdxFiles = files
      .filter((f) => f.endsWith('.mdx'))
      .sort()
      .reverse()
      .slice(0, limit);

    const fingerprints = [];

    for (const file of mdxFiles) {
      const raw = await fs.readFile(path.join(CONTENT_DIR, file), 'utf-8');
      const titleMatch = raw.match(/^title:\s*"(.+)"/m);
      const descMatch = raw.match(/^description:\s*"(.+)"/m);
      const slug = file.replace(/\.mdx$/, '');
      const title = titleMatch ? titleMatch[1] : slug.replace(/^\d{4}-\d{2}-\d{2}-/, '');
      const description = descMatch ? descMatch[1] : '';

      fingerprints.push({
        slug,
        title,
        tokens: tokenize(`${title} ${description}`),
      });
    }

    return fingerprints;
  } catch {
    return [];
  }
}

function findOverlappingArticle(candidateTokens, fingerprints) {
  let highestScore = 0;
  let matchedTitle = '';

  for (const fp of fingerprints) {
    const score = calculateSimilarity(candidateTokens, fp.tokens);
    if (score > highestScore) {
      highestScore = score;
      matchedTitle = fp.title;
    }
  }

  return {
    isDuplicate: highestScore >= SIMILARITY_THRESHOLD,
    score: highestScore,
    matchedTitle,
  };
}

async function queryTavily(query) {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: TAVILY_API_KEY,
      query,
      topic: 'news',
      days: 3,
      max_results: 6,
      search_depth: 'advanced',
      include_answer: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Tavily search failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  return Array.isArray(data.results) ? data.results : [];
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function fetchFinancialTopics(targetCount = 2) {
  if (!TAVILY_API_KEY) {
    throw new Error('TAVILY_API_KEY is missing.');
  }

  const existingFingerprints = await loadRecentArticleFingerprints(RECENT_ARTICLES_LIMIT);
  console.log(
    `[fetch-topics] Loaded ${existingFingerprints.length} recent articles for deduplication.`
  );

  // Rotate desk order on each run so regional coverage stays balanced even on 1-2 post days
  const desks = shuffleArray(REGIONAL_DESKS);
  const selectedTopics = [];
  const activeFingerprints = [...existingFingerprints];

  for (const desk of desks) {
    if (selectedTopics.length >= targetCount) break;

    const query = desk.queries[Math.floor(Math.random() * desk.queries.length)];
    console.log(`[fetch-topics] Searching ${desk.region} desk: "${query}"`);

    let results = [];
    try {
      results = await queryTavily(query);
    } catch (err) {
      console.warn(`[fetch-topics] Query failed for ${desk.region}:`, err.message);
      continue;
    }

    // Filter out thin snippets and find a distinct lead story not covered in the last 30 posts
    const validResults = results.filter(
      (r) => r.title && r.url && (r.content || '').length >= 120
    );

    for (const candidate of validResults) {
      const candidateTokens = tokenize(`${candidate.title} ${candidate.content || ''}`);
      const check = findOverlappingArticle(candidateTokens, activeFingerprints);

      if (check.isDuplicate) {
        console.log(
          `[fetch-topics] Rejected overlapping story (${(check.score * 100).toFixed(0)}% match with "${check.matchedTitle.slice(0, 55)}..."): "${candidate.title.slice(0, 60)}..."`
        );
        continue;
      }

      // Pair the lead story with up to 3 supporting sources from the same search batch
      const supportingSources = validResults
        .filter((s) => s.url !== candidate.url)
        .slice(0, 3);

      const topicPackage = {
        region: desk.region,
        pillar: desk.pillar,
        query,
        title: candidate.title,
        sources: [candidate, ...supportingSources].map((s) => ({
          title: s.title,
          url: s.url,
          content: s.content,
        })),
      };

      selectedTopics.push(topicPackage);
      // Register this topic immediately so another desk in the same batch cannot pick the same story
      activeFingerprints.push({
        slug: 'pending-batch',
        title: candidate.title,
        tokens: candidateTokens,
      });

      console.log(
        `[fetch-topics] Selected [${desk.region}]: "${candidate.title}" (${topicPackage.sources.length} sources)`
      );
      break;
    }
  }

  return selectedTopics;
}
