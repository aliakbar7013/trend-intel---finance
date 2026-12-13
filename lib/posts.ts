import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import readingTime from 'reading-time';

const CONTENT_DIR = path.join(process.cwd(), 'content/finance');
const DRAFTS_DIR = path.join(process.cwd(), 'content/drafts');

export interface PostSource {
  title: string;
  url: string;
}

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  region: 'India' | 'UAE' | 'US' | 'Global' | string;
  category: string;
  tags: string[];
  image: string;
  sources: PostSource[];
  readingTime: string;
}

export interface Post extends PostMeta {
  content: string;
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) {
    return [];
  }

  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'));

  const posts = files
    .map((filename) => {
      const filePath = path.join(CONTENT_DIR, filename);
      const raw = fs.readFileSync(filePath, 'utf-8');
      const { data, content } = matter(raw);
      if (data.status === 'draft') {
        return null;
      }
      const slug = data.slug || filename.replace(/\.mdx$/, '');

      return {
        slug,
        title: data.title || 'Untitled Market Brief',
        description: data.description || '',
        date: data.date || new Date().toISOString(),
        region: data.region || 'Global',
        category: data.category || 'Finance',
        tags: Array.isArray(data.tags) ? data.tags : [],
        image: data.image || '/images/finance/default-finance-cover.webp',
        sources: Array.isArray(data.sources) ? data.sources : [],
        readingTime: readingTime(content).text,
      };
    })
    .filter((post): post is PostMeta => post !== null);

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string): Post | null {
  if (!fs.existsSync(CONTENT_DIR)) {
    return null;
  }

  const directPath = path.join(CONTENT_DIR, `${slug}.mdx`);
  let targetPath = fs.existsSync(directPath) ? directPath : null;

  if (!targetPath) {
    const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'));
    for (const file of files) {
      const fullPath = path.join(CONTENT_DIR, file);
      const { data } = matter(fs.readFileSync(fullPath, 'utf-8'));
      if (data.slug === slug) {
        targetPath = fullPath;
        break;
      }
    }
  }

  if (!targetPath) return null;

  const raw = fs.readFileSync(targetPath, 'utf-8');
  const { data, content } = matter(raw);

  return {
    slug: data.slug || path.basename(targetPath, '.mdx'),
    title: data.title || 'Untitled Market Brief',
    description: data.description || '',
    date: data.date || new Date().toISOString(),
    region: data.region || 'Global',
    category: data.category || 'Finance',
    tags: Array.isArray(data.tags) ? data.tags : [],
    image: data.image || '/images/finance/default-finance-cover.webp',
    sources: Array.isArray(data.sources) ? data.sources : [],
    readingTime: readingTime(content).text,
    content,
  };
}

export function getRelatedPosts(currentPost: PostMeta, count = 3): PostMeta[] {
  const allPosts = getAllPosts().filter((p) => p.slug !== currentPost.slug);

  const scored = allPosts.map((candidate) => {
    let score = 0;
    if (candidate.region.toLowerCase() === currentPost.region.toLowerCase()) score += 4;
    if (candidate.category.toLowerCase() === currentPost.category.toLowerCase()) score += 2;

    const currentTags = new Set(currentPost.tags.map((t) => t.toLowerCase()));
    for (const tag of candidate.tags) {
      if (currentTags.has(tag.toLowerCase())) score += 1;
    }

    return { post: candidate, score };
  });

  return scored
    .sort((a, b) => b.score - a.score || new Date(b.post.date).getTime() - new Date(a.post.date).getTime())
    .slice(0, count)
    .map((item) => item.post);
}

export function getAllDrafts(): PostMeta[] {
  if (!fs.existsSync(DRAFTS_DIR)) return [];
  const files = fs.readdirSync(DRAFTS_DIR).filter((f) => f.endsWith('.mdx'));

  return files
    .map((file) => {
      const raw = fs.readFileSync(path.join(DRAFTS_DIR, file), 'utf-8');
      const { data, content } = matter(raw);
      const slug = data.slug || file.replace(/\.mdx$/, '');
      const words = content.trim().split(/\s+/).length;

      return {
        slug,
        title: data.title || slug,
        description: data.description || '',
        date: data.date || new Date().toISOString(),
        region: data.region || 'Global',
        category: data.category || 'Finance',
        tags: Array.isArray(data.tags) ? data.tags : [],
        image: data.image || '/images/finance/default-finance-cover.webp',
        sources: Array.isArray(data.sources) ? data.sources : [],
        readingTime: `${Math.max(1, Math.ceil(words / 220))} min read`,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getDraftBySlug(slug: string): (PostMeta & { content: string }) | null {
  const filePath = path.join(DRAFTS_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const words = content.trim().split(/\s+/).length;

  return {
    slug,
    title: data.title || slug,
    description: data.description || '',
    date: data.date || new Date().toISOString(),
    region: data.region || 'Global',
    category: data.category || 'Finance',
    tags: Array.isArray(data.tags) ? data.tags : [],
    image: data.image || '/images/finance/default-finance-cover.webp',
    sources: Array.isArray(data.sources) ? data.sources : [],
    readingTime: `${Math.max(1, Math.ceil(words / 220))} min read`,
    content,
  };
}
