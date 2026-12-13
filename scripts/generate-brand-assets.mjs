import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC_LOGO_PATH = path.resolve('public/logo.png');
const APP_ICON_PATH = path.resolve('app/icon.png');
const APP_APPLE_ICON_PATH = path.resolve('app/apple-icon.png');

/**
 * Generates a crisp, scalable SVG emblem for Trend Intel using Cobalt Blue (#2563EB)
 * and Slate accents, rendered cleanly at any target pixel size.
 */
function buildBrandSvg(size) {
  const radius = Math.round(size * 0.22);
  const fontSize = Math.round(size * 0.44);
  const textY = Math.round(size * 0.65);
  const barHeight = Math.max(4, Math.round(size * 0.045));
  const barY = Math.round(size * 0.78);
  const barWidth = Math.round(size * 0.46);
  const barX = Math.round((size - barWidth) / 2);

  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="tiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB" />
      <stop offset="100%" stop-color="#1D4ED8" />
    </linearGradient>
    <linearGradient id="shineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.0" />
    </linearGradient>
  </defs>

  <!-- Rounded Brand Tile -->
  <rect width="${size}" height="${size}" rx="${radius}" fill="url(#tiGrad)" />
  <rect width="${size}" height="${Math.round(size * 0.5)}" rx="${radius}" fill="url(#shineGrad)" />

  <!-- Monogram "TI" -->
  <text
    x="${size / 2}"
    y="${textY}"
    font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    font-size="${fontSize}"
    font-weight="800"
    fill="#FFFFFF"
    text-anchor="middle"
    letter-spacing="-${Math.max(1, Math.round(size * 0.02))}"
  >
    TI
  </text>

  <!-- Subtle Data Signal Accent Bar -->
  <rect
    x="${barX}"
    y="${barY}"
    width="${barWidth}"
    height="${barHeight}"
    rx="${Math.round(barHeight / 2)}"
    fill="#93C5FD"
  />
</svg>
`;
}

async function generatePng(targetPath, size) {
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  const svgBuffer = Buffer.from(buildBrandSvg(size));

  await sharp(svgBuffer)
    .resize(size, size)
    .png({ compressionLevel: 9, palette: false })
    .toFile(targetPath);

  const stats = await fs.stat(targetPath);
  console.log(
    `[generate-brand-assets] Created ${path.relative(process.cwd(), targetPath)} (${size}x${size}, ${(stats.size / 1024).toFixed(1)} KB)`
  );
}

async function main() {
  // 1. 512x512 Publisher Logo for JSON-LD NewsArticle schema & RSS feed
  await generatePng(PUBLIC_LOGO_PATH, 512);

  // 2. 64x64 App Router Favicon (automatically served as /icon.png by Next.js 15)
  await generatePng(APP_ICON_PATH, 64);

  // 3. 180x180 Apple Touch Icon (automatically linked by Next.js 15)
  await generatePng(APP_APPLE_ICON_PATH, 180);
}

main().catch((err) => {
  console.error('[generate-brand-assets] Failed:', err);
  process.exit(1);
});
