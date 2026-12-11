// Renders the app icons (PNG) from the brand mark. Run: npm run icons
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const mark = (fg) => `<path d="M24 50 Q45 70 60 98 Q75 70 96 50" fill="none" stroke="${fg}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="28" r="14" fill="#FF6F59"/>`;

// rounded = for browsers; square = iOS and maskable (the OS applies its own mask)
const svg = ({ rounded, scale }) => {
  const off = (120 - 120 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="${rounded ? 27 : 0}" fill="#2B2833"/>
    <g transform="translate(${off} ${off}) scale(${scale})">${mark('#FBF8F4')}</g></svg>`;
};

await mkdir('public/icons', { recursive: true });
const jobs = [
  ['icon-192.png', 192, { rounded: true, scale: 0.7 }],
  ['icon-512.png', 512, { rounded: true, scale: 0.7 }],
  ['icon-maskable-512.png', 512, { rounded: false, scale: 0.56 }],
  ['apple-touch-icon.png', 180, { rounded: false, scale: 0.7 }]
];
for (const [name, size, opts] of jobs) {
  await sharp(Buffer.from(svg(opts))).resize(size, size).png().toFile(`public/icons/${name}`);
  console.log('wrote', name);
}
