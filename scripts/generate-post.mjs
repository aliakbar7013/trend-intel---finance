import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OUTPUT_DIR = path.resolve('content/finance');
const IMAGES_DIR = path.resolve('public/images/finance');
const FALLBACK_COVER = '/images/finance/default-finance-cover.webp';

/**
 * 5 distinct editorial formats so consecutive briefings vary in length,
 * heading style, and layout rather than repeating a uniform template.
 */
const EDITORIAL_FORMATS = [
  {
    id: 'regulatory-brief',
    name: 'Concise Regulatory & Policy Dispatch',
    wordRange: '550–750 words',
    structureRule: [
      'Open with a crisp 2-sentence lead stating the exact policy decision, circular, or rate change.',
      'Use 2 or 3 specific, topic-driven H2 headings (e.g., "## What Changed in the RBI Circular", "## Direct Impact on Commercial Banks").',
      'Do NOT include a Markdown table or a "Key Takeaways" section—keep it tight, factual, and scannable with short paragraphs and one bulleted list.',
    ].join('\n- '),
  },
  {
    id: 'comparative-deep-dive',
    name: 'Cross-Border Comparative Analysis',
    wordRange: '1,150–1,450 words',
    structureRule: [
      'Open with a macroeconomic thesis connecting India, UAE, or US market mechanics.',
      'Include exactly ONE structured Markdown comparison table contrasting rates, fees, timelines, or regulatory rules across jurisdictions.',
      'Use 4 descriptive H2 headings tailored to the exact instruments or corridors discussed.',
    ].join('\n- '),
  },
  {
    id: 'investor-qa-explainer',
    name: 'Practitioner Q&A Briefing',
    wordRange: '800–1,050 words',
    structureRule: [
      'Start with a 3-sentence context paragraph.',
      'Format the main body as 4 to 5 sharp question-style H2 headings (e.g., "## How Does This Affect NRI NRE Deposit Yields?", "## What Timeline Did the Central Bank Set?") followed by direct, data-backed answers.',
      'Avoid generic summary sections at the end; conclude with the final Q&A item.',
    ].join('\n- '),
  },
  {
    id: 'market-data-note',
    name: 'Institutional Market & Liquidity Note',
    wordRange: '700–950 words',
    structureRule: [
      'Lead immediately with concrete index levels, yield spreads, FX quotes, or capital flow figures from the retrieved sources.',
      'Organize into 3 focused H2 sections: market catalyst, institutional positioning, and near-term risk triggers.',
      'Use bold inline metrics rather than lengthy bullet lists.',
    ].join('\n- '),
  },
  {
    id: 'strategic-playbook',
    name: 'Treasury & Portfolio Action Playbook',
    wordRange: '1,000–1,300 words',
    structureRule: [
      'Begin with a real-world scenario faced by cross-border investors, founders, or corporate treasuries.',
      'Include 3 analytical H2 headings explaining the mechanics, followed by a numbered step-by-step evaluation framework.',
      'Do NOT repeat a closing disclaimer inside the Markdown body (the site template renders disclosures automatically).',
    ].join('\n- '),
  },
];

function escapeYaml(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

async function getExistingInternalLinks() {
  try {
    const files = await fs.readdir(OUTPUT_DIR);
    const mdxFiles = files.filter((f) => f.endsWith('.mdx')).slice(-15);
    const links = [];

    for (const file of mdxFiles) {
      const raw = await fs.readFile(path.join(OUTPUT_DIR, file), 'utf-8');
      const titleMatch = raw.match(/^title:\s*"(.+)"/m);
      const slug = file.replace(/\.mdx$/, '');
      if (titleMatch) {
        links.push({ title: titleMatch[1], url: `/blog/${slug}` });
      }
    }
    return links;
  } catch {
    return [];
  }
}

function pickCalculatorTag(region, category, bodyText) {
  const haystack = `${region} ${category} ${bodyText}`.toLowerCase();
  if (/ltcg|stcg|capital gains|equity tax|mutual fund tax/.test(haystack) && region === 'India') {
    return '<IndiaCapitalGainsCalculator />';
  }
  if (
    /remittance|dirham|aed|fx spread|wire transfer|nre|nro|corporate tax|free zone/.test(
      haystack
    )
  ) {
    const mode = /corporate tax|free zone|375,000/.test(haystack) ? 'uae-tax' : 'remittance';
    return `<RemittanceTaxCalculator defaultMode="${mode}" />`;
  }
  if (/sip|mutual fund|compounding|nifty|index fund|wealth|retirement/.test(haystack)) {
    const curr = region === 'UAE' ? 'AED' : region === 'US' ? 'USD' : 'INR';
    return `<SipCompoundCalculator defaultCurrency="${curr}" />`;
  }
  return null;
}

async function generateCoverWebp(promptText, slug) {
  if (!GEMINI_API_KEY) return FALLBACK_COVER;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${GEMINI_API_KEY}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [
          {
            prompt: `Editorial financial magazine illustration, architectural glass and subtle indigo and slate tones, clean modern institutional aesthetic, no text, no watermarks, no numbers: ${promptText}`,
          },
        ],
        parameters: {
          sampleCount: 1,
          aspectRatio: '16:9',
        },
      }),
    });

    if (!res.ok) return FALLBACK_COVER;
    const data = await res.json();
    const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) return FALLBACK_COVER;

    await fs.mkdir(IMAGES_DIR, { recursive: true });
    const filename = `${slug}.webp`;
    const diskPath = path.join(IMAGES_DIR, filename);

    await sharp(Buffer.from(b64, 'base64'))
      .resize(1200, 675, { fit: 'cover' })
      .webp({ quality: 82 })
      .toFile(diskPath);

    return `/images/finance/${filename}`;
  } catch {
    return FALLBACK_COVER;
  }
}

export async function generatePostFromTopic(topic) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing.');
  }

  const format =
    EDITORIAL_FORMATS[Math.floor(Math.random() * EDITORIAL_FORMATS.length)];
  const existingLinks = await getExistingInternalLinks();

  const sourcesContext = (topic.sources || [])
    .map(
      (s, i) =>
        `[${i + 1}] Title: ${s.title}\nURL: ${s.url}\nSnippet: ${s.content || s.snippet || ''}`
    )
    .join('\n\n');

  const internalLinksContext =
    existingLinks.length > 0
      ? existingLinks.map((l) => `- [${l.title}](${l.url})`).join('\n')
      : 'None yet';

  const systemPrompt = `You are a senior institutional financial analyst writing for Trend Intel (trendintel.blog).
Write a factual, publication-grade article grounded strictly in the provided primary sources.

SELECTED EDITORIAL FORMAT: ${format.name} (${format.id})
TARGET LENGTH: ${format.wordRange}
STRUCTURAL RULES FOR THIS ARTICLE:
- ${format.structureRule}
- Never repeat generic boilerplate headings like "Key Takeaways", "Executive Summary", or "Sources & References" at the bottom.
- Do NOT include any closing disclaimer paragraph; the site renders legal disclosures separately.
- Include natural inline Markdown links to 1-2 relevant internal articles if topically related:
${internalLinksContext}
- Return ONLY valid JSON matching this exact schema:
{
  "title": "Specific, non-clickbait institutional headline (55-75 chars)",
  "description": "Concise meta description (135-158 chars)",
  "region": "India | UAE | US | Global",
  "category": "Specific finance category",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "imagePrompt": "Visual concept for editorial cover without text",
  "body": "Full Markdown/MDX body without H1 title or YAML frontmatter"
}`;

  const userPrompt = `TOPIC SEED: ${topic.workingTitle || topic.query || topic.title}
TARGET REGION: ${topic.region || 'Global'}

RETRIEVED PRIMARY SOURCES:
${sourcesContext}`;

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  const response = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        temperature: 0.55,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API failed (${response.status}): ${await response.text()}`);
  }

  const rawJson = await response.json();
  const textPayload = rawJson?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textPayload) {
    throw new Error('Empty response from Gemini.');
  }

  const article = JSON.parse(textPayload);
  const dateIso = new Date().toISOString();
  const datePrefix = dateIso.split('T')[0];
  const cleanSlug = `${datePrefix}-${slugify(article.title)}`;
  const region = ['India', 'UAE', 'US', 'Global'].includes(article.region)
    ? article.region
    : topic.region || 'Global';

  let bodyMdx = String(article.body || '').trim();

  // Optionally embed a matching interactive calculator in ~55% of eligible posts
  const calcTag = pickCalculatorTag(region, article.category, bodyMdx);
  if (calcTag && Math.random() < 0.55 && !bodyMdx.includes('Calculator')) {
    const paragraphs = bodyMdx.split('\n\n');
    const insertIdx = Math.min(3, Math.max(1, Math.floor(paragraphs.length / 2)));
    paragraphs.splice(insertIdx, 0, calcTag);
    bodyMdx = paragraphs.join('\n\n');
  }

  const imagePublicPath = await generateCoverWebp(
    article.imagePrompt || article.title,
    cleanSlug
  );

  const yamlTags = (article.tags || [region, 'Finance'])
    .slice(0, 6)
    .map((t) => `"${escapeYaml(t)}"`)
    .join(', ');

  const yamlSources = (topic.sources || [])
    .slice(0, 5)
    .map(
      (s) =>
        `  - title: "${escapeYaml(s.title)}"\n    url: "${escapeYaml(s.url)}"`
    )
    .join('\n');

  const fullMdx = `---
title: "${escapeYaml(article.title)}"
slug: "${cleanSlug}"
description: "${escapeYaml(article.description)}"
date: "${dateIso}"
status: "published"
format: "${format.id}"
region: "${escapeYaml(region)}"
category: "${escapeYaml(article.category || 'Markets & Policy')}"
tags: [${yamlTags}]
image: "${imagePublicPath}"
sources:
${yamlSources || '  - title: "Trend Intel Market Desk"\n    url: "https://trendintel.blog/editorial-policy"'}
---

${bodyMdx}
`;

  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const filePath = path.join(OUTPUT_DIR, `${cleanSlug}.mdx`);
  await fs.writeFile(filePath, fullMdx, 'utf-8');

  console.log(
    `[generate-post] Published ${cleanSlug}.mdx [format=${format.id}, region=${region}]`
  );
  return { slug: cleanSlug, format: format.id, region };
}
