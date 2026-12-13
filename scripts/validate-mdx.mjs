import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import sharp from 'sharp';

const CONTENT_DIR = path.resolve('content/finance');
const PUBLIC_DIR = path.resolve('public');

const MIN_WORD_COUNT = 450;
const MIN_IMAGE_BYTES = 10 * 1024; // 10 KB minimum to catch corrupt/empty WebP files
const REQUIRED_FIELDS = ['title', 'slug', 'description', 'date', 'region', 'category', 'image'];
const ALLOWED_REGIONS = new Set(['India', 'UAE', 'US', 'Global']);

function countWords(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`\-\[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

async function validateSinglePost(filePath) {
  const filename = path.basename(filePath);
  const errors = [];

  let raw;
  try {
    raw = await fs.readFile(filePath, 'utf-8');
  } catch (err) {
    return { valid: false, filename, errors: [`Unreadable file: ${err.message}`], imagePath: null };
  }

  let parsed;
  try {
    parsed = matter(raw);
  } catch (err) {
    return { valid: false, filename, errors: [`Invalid YAML frontmatter: ${err.message}`], imagePath: null };
  }

  const { data, content } = parsed;

  // 1. Check required frontmatter fields
  for (const field of REQUIRED_FIELDS) {
    if (!data[field] || String(data[field]).trim() === '') {
      errors.push(`Missing required frontmatter field: "${field}"`);
    }
  }

  // 2. Validate date format and region enum
  if (data.date && Number.isNaN(Date.parse(String(data.date)))) {
    errors.push(`Invalid ISO date: "${data.date}"`);
  }

  if (data.region && !ALLOWED_REGIONS.has(String(data.region))) {
    errors.push(`Unexpected region value: "${data.region}"`);
  }

  // 3. Validate sources array
  if (!Array.isArray(data.sources) || data.sources.length === 0) {
    errors.push('Frontmatter "sources" must be a non-empty array');
  }

  // 4. Check minimum body word count
  const words = countWords(content);
  if (words < MIN_WORD_COUNT) {
    errors.push(`Word count too low: ${words} words (minimum ${MIN_WORD_COUNT})`);
  }

  // 5. Verify hero image exists on disk and decodes cleanly as WebP
  let diskImagePath = null;
  if (data.image && typeof data.image === 'string') {
    const cleanRelPath = data.image.replace(/^\/+/, '');
    diskImagePath = path.join(PUBLIC_DIR, cleanRelPath);

    try {
      const stats = await fs.stat(diskImagePath);
      if (stats.size < MIN_IMAGE_BYTES) {
        errors.push(`Image file too small (${stats.size} bytes): ${data.image}`);
      } else {
        const meta = await sharp(diskImagePath).metadata();
        if (meta.format !== 'webp' || !meta.width || !meta.height) {
          errors.push(`Corrupt or non-WebP image metadata: ${data.image}`);
        }
      }
    } catch {
      errors.push(`Referenced image missing on disk: ${data.image}`);
    }
  }

  return {
    valid: errors.length === 0,
    filename,
    words,
    errors,
    imagePath: diskImagePath,
  };
}

async function main() {
  const autoClean = process.argv.includes('--clean');
  await fs.mkdir(CONTENT_DIR, { recursive: true });

  const files = (await fs.readdir(CONTENT_DIR)).filter((f) => f.endsWith('.mdx'));
  if (files.length === 0) {
    console.log('[validate-mdx] No MDX files found to validate.');
    return;
  }

  let passed = 0;
  let failed = 0;

  for (const file of files) {
    const filePath = path.join(CONTENT_DIR, file);
    const result = await validateSinglePost(filePath);

    if (result.valid) {
      passed++;
    } else {
      failed++;
      console.error(`\n[validate-mdx] FAILED: ${result.filename}`);
      for (const err of result.errors) {
        console.error(`  - ${err}`);
      }

      if (autoClean) {
        await fs.unlink(filePath).catch(() => {});
        console.warn(`  -> Deleted invalid MDX: ${result.filename}`);

        // Remove paired image if it is not the shared fallback cover
        if (result.imagePath && !result.imagePath.endsWith('default-finance-cover.webp')) {
          await fs.unlink(result.imagePath).catch(() => {});
          console.warn(`  -> Deleted orphaned image: ${path.basename(result.imagePath)}`);
        }
      }
    }
  }

  console.log(`\n[validate-mdx] Validation summary: ${passed} passed, ${failed} failed.`);

  // Exit with error code only if not running in --clean mode (so CI removes bad drafts and still commits good ones)
  if (failed > 0 && !autoClean) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[validate-mdx] Fatal error:', err);
  process.exit(1);
});
