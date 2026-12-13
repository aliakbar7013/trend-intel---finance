export interface TocItem {
  id: string;
  text: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/**
 * Extracts level-2 Markdown headings (`## Heading`) while ignoring fenced code blocks.
 */
export function extractH2Headings(markdown: string): TocItem[] {
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, '');
  const matches = withoutFences.matchAll(/^##\s+(.+)$/gm);
  const seen = new Map<string, number>();
  const items: TocItem[] = [];

  for (const match of matches) {
    const rawText = match[1].replace(/\s+#+\s*$/, '').trim();
    if (!rawText) continue;

    const baseId = slugifyHeading(rawText);
    const count = seen.get(baseId) ?? 0;
    seen.set(baseId, count + 1);

    items.push({
      id: count === 0 ? baseId : `${baseId}-${count}`,
      text: rawText,
    });
  }

  return items;
}
