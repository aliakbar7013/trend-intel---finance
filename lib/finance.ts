import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface PostSource {
  title: string;
  url: string;
}

export interface PostFrontmatter {
  title: string;
  slug: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  image: string;
  sources: PostSource[];
}

export interface FinancePost extends PostFrontmatter {
  content: string;
  readingTime: string;
}

const FINANCE_CONTENT_DIR = path.join(process.cwd(), "content", "finance");

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

function normalizeFrontmatter(
  data: Record<string, unknown>,
  fallbackSlug: string
): PostFrontmatter {
  const rawSources = Array.isArray(data.sources) ? data.sources : [];
  const sources: PostSource[] = rawSources
    .filter(
      (item): item is { title?: unknown; url?: unknown } =>
        typeof item === "object" && item !== null
    )
    .map((item) => ({
      title: String(item.title ?? "Source"),
      url: String(item.url ?? "#"),
    }))
    .filter((item) => item.url !== "#");

  const rawTags = Array.isArray(data.tags) ? data.tags : [];

  return {
    title: String(data.title ?? "Untitled"),
    slug: String(data.slug ?? fallbackSlug),
    description: String(data.description ?? ""),
    date: String(data.date ?? new Date().toISOString().slice(0, 10)),
    category: String(data.category ?? "Markets"),
    tags: rawTags.map((tag) => String(tag)),
    image: String(data.image ?? "/og-default.svg"),
    sources,
  };
}

export function getAllFinancePosts(): FinancePost[] {
  if (!fs.existsSync(FINANCE_CONTENT_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(FINANCE_CONTENT_DIR)
    .filter((file) => file.endsWith(".mdx"));

  const posts = files.map((fileName) => {
    const filePath = path.join(FINANCE_CONTENT_DIR, fileName);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const fallbackSlug = fileName.replace(/\.mdx$/, "");
    const frontmatter = normalizeFrontmatter(
      data as Record<string, unknown>,
      fallbackSlug
    );

    return {
      ...frontmatter,
      content,
      readingTime: estimateReadingTime(content),
    };
  });

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getFinancePostBySlug(slug: string): FinancePost | null {
  const posts = getAllFinancePosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

export function getAllFinanceSlugs(): string[] {
  return getAllFinancePosts().map((post) => post.slug);
}
