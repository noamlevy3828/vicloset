// Dominant-colour extraction: k-means over the garment's pixels, then each
// cluster is named after the nearest colour in a Hebrew fashion palette (in Lab space).
import type { ItemColor } from '../db';

export const NAMED_COLORS: { name: string; hex: string }[] = [
  { name: 'לבן', hex: '#F7F7F5' }, { name: 'שמנת', hex: '#EFE6D2' }, { name: 'בז׳', hex: '#D8C3A0' },
  { name: 'קאמל', hex: '#B4874F' }, { name: 'חום', hex: '#6B4A2E' }, { name: 'חום כהה', hex: '#3E2A1C' },
  { name: 'שחור', hex: '#1C1C1E' }, { name: 'אפור כהה', hex: '#4A4A4F' }, { name: 'אפור', hex: '#8E8E93' },
  { name: 'אפור בהיר', hex: '#C9C9CC' }, { name: 'נייבי', hex: '#1F2A44' }, { name: 'כחול', hex: '#2D58B8' },
  { name: 'כחול ג׳ינס', hex: '#4A6A93' }, { name: 'תכלת', hex: '#9CC5E8' }, { name: 'טורקיז', hex: '#2BA6A4' },
  { name: 'ירוק', hex: '#2F8A4C' }, { name: 'ירוק בקבוק', hex: '#1E4D36' }, { name: 'זית', hex: '#6B6B3A' },
  { name: 'חאקי', hex: '#9A9468' }, { name: 'מנטה', hex: '#B5E3CF' }, { name: 'צהוב', hex: '#F2D13A' },
  { name: 'חרדל', hex: '#C99A2E' }, { name: 'כתום', hex: '#EB7A2E' }, { name: 'קורל', hex: '#F2775F' },
  { name: 'אדום', hex: '#C62F2F' }, { name: 'בורדו', hex: '#6E1F2B' }, { name: 'ורוד', hex: '#E77FA4' },
  { name: 'ורוד בהיר', hex: '#F4C7D3' }, { name: 'פוקסיה', hex: '#C8287A' }, { name: 'סגול', hex: '#6A3D9A' },
  { name: 'לילך', hex: '#BBA6DD' }, { name: 'זהב', hex: '#C8A75A' }, { name: 'כסף', hex: '#B8BBC0' }
];

type RGB = [number, number, number];
const hexToRgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const rgbToHex = ([r, g, b]: RGB) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

function toLab([r, g, b]: RGB): RGB {
  const f = (c: number) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const R = f(r), G = f(g), B = f(b);
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  let y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = (v: number) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  x = t(x); y = t(y); z = t(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dist = (a: RGB, b: RGB) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const NAMED_LAB = NAMED_COLORS.map(c => ({ ...c, lab: toLab(hexToRgb(c.hex)) }));

export function nameColor(hex: string) {
  const lab = toLab(hexToRgb(hex));
  let best = NAMED_LAB[0], bd = Infinity;
  for (const c of NAMED_LAB) { const d = dist(lab, c.lab); if (d < bd) { bd = d; best = c; } }
  return best.name;
}

export async function dominantColors(img: Blob, hasAlpha: boolean): Promise<ItemColor[]> {
  const bmp = await createImageBitmap(img);
  const S = 96;
  const cv = new OffscreenCanvas(S, S);
  const cx = cv.getContext('2d')!;
  cx.drawImage(bmp, 0, 0, S, S);
  const d = cx.getImageData(0, 0, S, S).data;
  const px: RGB[] = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    // without a cut-out, look only at the middle of the photo where the garment usually is
    if (!hasAlpha && (x < S * 0.2 || x > S * 0.8 || y < S * 0.15 || y > S * 0.85)) continue;
    const i = (y * S + x) * 4;
    if (d[i + 3] < 200) continue;
    px.push(toLab([d[i], d[i + 1], d[i + 2]]));
  }
  if (!px.length) return [];

  // k-means in Lab, k=5, deterministic seeds spread across the pixel list
  const k = Math.min(5, px.length);
  let cents = Array.from({ length: k }, (_, j) => px[Math.floor((j + 0.5) * px.length / k)]);
  const assign = new Array(px.length).fill(0);
  for (let it = 0; it < 10; it++) {
    for (let i = 0; i < px.length; i++) {
      let b = 0, bd = Infinity;
      for (let j = 0; j < k; j++) { const dd = dist(px[i], cents[j]); if (dd < bd) { bd = dd; b = j; } }
      assign[i] = b;
    }
    const sum = cents.map(() => [0, 0, 0, 0]);
    px.forEach((p, i) => { const s = sum[assign[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    cents = sum.map((s, j) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cents[j]) as RGB);
  }
  const counts = new Array(k).fill(0);
  assign.forEach(a => counts[a]++);

  // back to RGB for display; merge clusters that get the same name
  const byName = new Map<string, ItemColor>();
  cents.forEach((c, j) => {
    const share = counts[j] / px.length;
    if (share < 0.08) return;
    const hex = rgbToHex(labToRgb(c));
    const name = nameColor(hex);
    const prev = byName.get(name);
    if (prev) prev.share += share; else byName.set(name, { hex, name, share });
  });
  return [...byName.values()].sort((a, b) => b.share - a.share).slice(0, 3);
}

function labToRgb([L, a, b]: RGB): RGB {
  let y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200;
  const f = (t: number) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  x = 0.95047 * f(x); y = f(y); z = 1.08883 * f(z);
  const g = (c: number) => 255 * Math.min(1, Math.max(0, c > 0.0031308 ? 1.055 * c ** (1 / 2.4) - 0.055 : 12.92 * c));
  return [g(x * 3.2406 + y * -1.5372 + z * -0.4986), g(x * -0.9689 + y * 1.8758 + z * 0.0415), g(x * 0.0557 + y * -0.204 + z * 1.057)];
}
