import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUTPUT_DIR = path.resolve('public/images/finance');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'default-finance-cover.webp');

const WIDTH = 1200;
const HEIGHT = 675;

const svgArtwork = `
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="55%" stop-color="#1E293B" />
      <stop offset="100%" stop-color="#0B132B" />
    </linearGradient>

    <linearGradient id="accentGlow" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563EB" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.05" />
    </linearGradient>

    <linearGradient id="chartFill" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2563EB" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#2563EB" stop-opacity="0.0" />
    </linearGradient>

    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#334155" stroke-width="1" stroke-opacity="0.35" />
    </pattern>
  </defs>

  <!-- Base Canvas -->
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgGrad)" />
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grid)" />

  <!-- Subtle Radial Accent Glow -->
  <circle cx="920" cy="220" r="340" fill="url(#accentGlow)" />

  <!-- Editorial Chart Area Curve -->
  <path
    d="M 540 520 L 640 465 L 740 485 L 840 390 L 940 335 L 1040 250 L 1140 190 L 1140 600 L 540 600 Z"
    fill="url(#chartFill)"
  />
  <path
    d="M 540 520 L 640 465 L 740 485 L 840 390 L 940 335 L 1040 250 L 1140 190"
    fill="none"
    stroke="#3B82F6"
    stroke-width="4"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Data Nodes -->
  <circle cx="640" cy="465" r="5" fill="#60A5FA" />
  <circle cx="840" cy="390" r="5" fill="#60A5FA" />
  <circle cx="940" cy="335" r="5" fill="#60A5FA" />
  <circle cx="1040" cy="250" r="6" fill="#93C5FD" />
  <circle cx="1140" cy="190" r="7" fill="#FFFFFF" stroke="#2563EB" stroke-width="3" />

  <!-- Left Brand Emblem & Typography -->
  <rect x="88" y="185" width="56" height="56" rx="14" fill="#2563EB" />
  <text
    x="116"
    y="221"
    font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    font-size="24"
    font-weight="800"
    fill="#FFFFFF"
    text-anchor="middle"
  >
    TI
  </text>

  <text
    x="162"
    y="212"
    font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    font-size="28"
    font-weight="800"
    fill="#FFFFFF"
    letter-spacing="-0.5"
  >
    Trend Intel
  </text>
  <text
    x="162"
    y="236"
    font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    font-size="14"
    font-weight="600"
    fill="#94A3B8"
    letter-spacing="1.5"
  >
    TRENDINTEL.BLOG
  </text>

  <!-- Main Headline -->
  <text
    x="88"
    y="325"
    font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    font-size="44"
    font-weight="800"
    fill="#F8FAFC"
    letter-spacing="-1"
  >
    Global Financial
  </text>
  <text
    x="88"
    y="380"
    font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    font-size="44"
    font-weight="800"
    fill="#60A5FA"
    letter-spacing="-1"
  >
    Market Intelligence
  </text>

  <!-- Regional Corridor Pill -->
  <rect x="88" y="425" width="380" height="38" rx="19" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text
    x="278"
    y="449"
    font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    font-size="13"
    font-weight="600"
    fill="#CBD5E1"
    text-anchor="middle"
    letter-spacing="1"
  >
    INDIA  •  UAE  •  US MACRO  •  FINTECH
  </text>
</svg>
`;

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  await sharp(Buffer.from(svgArtwork))
    .resize(WIDTH, HEIGHT)
    .webp({ quality: 88, effort: 5 })
    .toFile(OUTPUT_FILE);

  const stats = await fs.stat(OUTPUT_FILE);
  console.log(
    `[generate-default-cover] Created ${OUTPUT_FILE} (${WIDTH}x${HEIGHT}, ${(stats.size / 1024).toFixed(1)} KB)`
  );
}

main().catch((err) => {
  console.error('[generate-default-cover] Failed:', err);
  process.exit(1);
});
