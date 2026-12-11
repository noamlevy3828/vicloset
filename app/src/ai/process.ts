// The add-item pipeline: shrink photo -> remove background -> crop -> tag with CLIP -> colours.
import { CATEGORIES, CAT, OCCASIONS, PATTERNS, type Occasion, type Season } from '../taxonomy';
import { dominantColors } from './colors';
import type { ItemColor } from '../db';

export type StepKey = 'prepare' | 'cutout' | 'tag' | 'colors';
export type Progress = (step: StepKey, state: 'run' | 'done' | 'skip', detail?: string) => void;

export interface Draft {
  image: Blob;
  original: Blob;
  cutoutImage?: Blob;
  cutout: boolean;
  category: string;
  categoryGuesses: string[];
  pattern: string;
  occasions: Occasion[];
  seasons: Season[];
  colors: ItemColor[];
  name: string;
}

// ---------- image helpers ----------
async function toCanvas(src: Blob, max: number) {
  const bmp = await createImageBitmap(src, { imageOrientation: 'from-image' } as any);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s);
  const cv = new OffscreenCanvas(w, h);
  cv.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  return cv;
}

export async function shrink(src: Blob, max = 1024, type = 'image/jpeg', quality = 0.88) {
  const cv = await toCanvas(src, max);
  return cv.convertToBlob({ type, quality });
}

// crop transparent margins and leave 6% padding
export async function cropAlpha(png: Blob) {
  const cv = await toCanvas(png, 900);
  const cx = cv.getContext('2d')!;
  const { width: w, height: h } = cv;
  const d = cx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0, any = false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 20) { any = true; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (!any) return { blob: png, coverage: 0 };
  let covered = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 20) covered++;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, pad = Math.round(Math.max(bw, bh) * 0.06);
  const side = Math.max(bw, bh) + pad * 2;
  const out = new OffscreenCanvas(side, side);
  out.getContext('2d')!.drawImage(cv, x0, y0, bw, bh, Math.round((side - bw) / 2), Math.round((side - bh) / 2), bw, bh);
  return { blob: await out.convertToBlob({ type: 'image/png' }), coverage: covered / (w * h) };
}

async function onWhite(img: Blob) {
  const cv = await toCanvas(img, 448);
  const out = new OffscreenCanvas(cv.width, cv.height);
  const cx = out.getContext('2d')!;
  cx.fillStyle = '#fff';
  cx.fillRect(0, 0, out.width, out.height);
  cx.drawImage(cv, 0, 0);
  return out.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
}

// ---------- background removal (lazy-loaded, model downloads once) ----------
let bgLib: Promise<typeof import('@imgly/background-removal')> | null = null;
export async function removeBg(img: Blob, onDownload?: (pct: number) => void) {
  bgLib ??= import('@imgly/background-removal');
  const { removeBackground } = await bgLib;
  const files = new Map<string, [number, number]>(); // the model arrives in several files: report them together
  return removeBackground(img, {
    model: 'isnet_quint8',
    output: { format: 'image/png' },
    progress: (key: string, cur: number, total: number) => {
      if (!key.startsWith('fetch') || !total) return;
      files.set(key, [cur, total]);
      let c = 0, t = 0; files.forEach(([a, b]) => { c += a; t += b; });
      if (c < t) onDownload?.(Math.round((c / t) * 100));
    }
  });
}

// ---------- CLIP tagger in a worker ----------
let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, (v: any) => void>();
let downloadListener: ((pct: number) => void) | null = null;
const dl = new Map<string, { loaded: number; total: number }>();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./tagger.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'download') {
      dl.set(m.file, { loaded: m.loaded, total: m.total });
      let l = 0, t = 0; dl.forEach(v => { l += v.loaded; t += v.total; });
      downloadListener?.(Math.round((l / t) * 100));
    } else if (m.type === 'result') {
      pending.get(m.id)?.(m);
      pending.delete(m.id);
    }
  };
  return worker;
}

async function ask(image: Blob, questions: { key: string; labels: string[] }[], onDownload?: (pct: number) => void) {
  downloadListener = onDownload ?? null;
  const id = ++seq;
  const w = getWorker();
  const res: any = await new Promise(r => { pending.set(id, r); w.postMessage({ id, image, questions }); });
  if (res.error) throw new Error(res.error);
  return res.answers as Record<string, { label: string; score: number }[]>;
}

// ---------- the whole pipeline ----------
export async function processPhoto(file: Blob, progress: Progress): Promise<Draft> {
  progress('prepare', 'run');
  const original = await shrink(file, 1024);
  progress('prepare', 'done');

  progress('cutout', 'run');
  let image = original, cutout = false, cutoutImage: Blob | undefined;
  try {
    const png = await removeBg(original, pct => progress('cutout', 'run', `מוריד את מודל הסרת הרקע (פעם אחת בלבד): ${pct}%`));
    const { blob, coverage } = await cropAlpha(png);
    // if almost nothing is left, the cut-out failed: keep the original photo
    if (coverage > 0.03) { image = blob; cutout = true; cutoutImage = blob; }
    progress('cutout', cutout ? 'done' : 'skip', cutout ? undefined : 'לא הצלחתי להפריד את הפריט מהרקע, נשאיר את התמונה המקורית');
  } catch (err) {
    console.warn('background removal failed', err);
    progress('cutout', 'skip', 'הסרת הרקע לא זמינה כרגע, נשאיר את התמונה המקורית');
  }

  progress('tag', 'run');
  let category = 'tshirt', guesses: string[] = [], pattern = 'solid';
  let occasions: Occasion[] = [];
  try {
    const white = await onWhite(image);
    const a = await ask(white, [
      { key: 'cat', labels: CATEGORIES.map(c => c.prompt) },
      { key: 'pat', labels: PATTERNS.map(p => p.prompt) },
      { key: 'occ', labels: OCCASIONS.map(o => o.prompt) }
    ], pct => progress('tag', 'run', `מוריד את מודל הזיהוי (פעם אחת בלבד): ${pct}%`));
    const byPrompt = (list: { key: string; prompt: string }[], label: string) => list.find(x => x.prompt === label)!.key;
    guesses = a.cat.slice(0, 4).map(x => byPrompt(CATEGORIES, x.label));
    category = guesses[0];
    // CLIP over-reads texture as print: only trust a pattern when it is clearly ahead
    pattern = a.pat[0].score > 0.45 ? byPrompt(PATTERNS, a.pat[0].label) : 'solid';
    const topOcc = a.occ.filter(x => x.score > 0.3).map(x => byPrompt(OCCASIONS, x.label) as Occasion);
    occasions = [...new Set([...CAT[category].occasions, ...topOcc])];
    progress('tag', 'done');
  } catch (err) {
    console.warn('tagging failed', err);
    occasions = [...CAT[category].occasions];
    progress('tag', 'skip', 'הזיהוי האוטומטי לא זמין כרגע. אפשר לבחור את הסוג ידנית');
  }

  progress('colors', 'run');
  const colors = await dominantColors(image, cutout);
  progress('colors', 'done');

  const c = CAT[category];
  return {
    image, original, cutoutImage, cutout, category, categoryGuesses: guesses, pattern, occasions,
    seasons: [...c.seasons], colors,
    name: colors[0] ? `${c.he} בצבע ${colors[0].name}` : c.he
  };
}

export function warmTagger() { try { getWorker().postMessage({ type: 'warm' }); } catch { /* ignore */ } }
