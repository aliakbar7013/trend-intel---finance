import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import {
  getAllPosts,
  getPostBySlug,
  getAllDrafts,
  getDraftBySlug,
} from '@/lib/posts';
import {
  deleteMdxArticle,
  saveMdxArticle,
  promoteDraftToPublished,
  type ContentFolder,
} from '@/lib/github-content';

function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function escapeYaml(str: string): string {
  return String(str).replace(/"/g, '\\"').replace(/\n/g, ' ').trim();
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  const folder = (searchParams.get('folder') === 'drafts' ? 'drafts' : 'finance') as ContentFolder;

  if (slug) {
    const item = folder === 'drafts' ? getDraftBySlug(slug) : getPostBySlug(slug);
    if (!item) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    return NextResponse.json({ post: item, folder });
  }

  return NextResponse.json({
    posts: getAllPosts(),
    drafts: getAllDrafts(),
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      title,
      slug: rawSlug,
      description,
      date,
      region = 'Global',
      category = 'Finance',
      tags = [],
      image = '/images/finance/default-finance-cover.webp',
      sources = [],
      content = '',
      isEdit = false,
      targetFolder = 'finance',
      promoteDraft = false,
    } = body;

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: 'Title and MDX content are required.' },
        { status: 400 }
      );
    }

    const folder: ContentFolder = promoteDraft
      ? 'finance'
      : targetFolder === 'drafts'
      ? 'drafts'
      : 'finance';

    const dateIso = promoteDraft
      ? new Date().toISOString()
      : date
      ? new Date(date).toISOString()
      : new Date().toISOString();

    const datePrefix = dateIso.split('T')[0];
    const cleanSlug = sanitizeSlug(rawSlug || `${datePrefix}-${title}`);

    const cleanTags = Array.isArray(tags)
      ? tags.map((t: string) => t.trim()).filter(Boolean)
      : String(tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const yamlTags = cleanTags.map((t) => `"${escapeYaml(t)}"`).join(', ');
    const validSources = Array.isArray(sources)
      ? sources.filter((s: { title?: string; url?: string }) => s?.title && s?.url)
      : [];

    const yamlSources =
      validSources.length > 0
        ? validSources
            .map(
              (s: { title: string; url: string }) =>
                `  - title: "${escapeYaml(s.title)}"\n    url: "${escapeYaml(s.url)}"`
            )
            .join('\n')
        : `  - title: "Trend Intel Editorial Verification"\n    url: "https://trendintel.blog/editorial-policy"`;

    const statusValue = folder === 'drafts' ? 'draft' : 'published';

    const fullMdx = `---
title: "${escapeYaml(title)}"
slug: "${cleanSlug}"
description: "${escapeYaml(description || title)}"
date: "${dateIso}"
status: "${statusValue}"
author: "Ali Akbar"
region: "${escapeYaml(region)}"
category: "${escapeYaml(category)}"
tags: [${yamlTags}]
image: "${escapeYaml(image)}"
sources:
${yamlSources}
---

${content.trim()}
`;

    if (promoteDraft) {
      const result = await promoteDraftToPublished(cleanSlug, fullMdx);
      return NextResponse.json({
        ok: true,
        slug: cleanSlug,
        promoted: true,
        mode: result.mode,
      });
    }

    const result = await saveMdxArticle(
      cleanSlug,
      fullMdx,
      `${isEdit ? 'chore(admin): update' : 'feat(admin): save'} ${folder}/${cleanSlug}`,
      folder
    );

    return NextResponse.json({
      ok: true,
      slug: cleanSlug,
      folder,
      mode: result.mode,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save briefing';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const folder = (searchParams.get('folder') === 'drafts' ? 'drafts' : 'finance') as ContentFolder;

    if (!slug) {
      return NextResponse.json({ error: 'Missing slug parameter' }, { status: 400 });
    }

    const result = await deleteMdxArticle(slug, folder);
    return NextResponse.json({ ok: true, mode: result.mode });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete briefing';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
