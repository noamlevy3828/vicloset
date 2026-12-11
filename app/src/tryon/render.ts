// Paper-doll try-on: lays the closet's cut-out garments over the user's own
// full-body photo, sized and rotated to the body landmarks. Runs on the phone
// and the result is only shown on screen, never saved or shared.
import type { Item } from '../db';
import { CAT } from '../taxonomy';
import type { Pt } from './pose';

type Box = { x: number; y: number; w: number; h: number };
const bboxCache = new Map<string, Box>();

/** The garment's visible area inside its square cut-out. */
async function trimmed(it: Item): Promise<{ bmp: ImageBitmap; box: Box }> {
  const bmp = await createImageBitmap(it.image);
  let box = bboxCache.get(it.id);
  if (!box) {
    const S = 200, cv = new OffscreenCanvas(S, S), c = cv.getContext('2d')!;
    c.drawImage(bmp, 0, 0, S, S);
    const d = c.getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k = bmp.width / S;
    box = x1 > x0 ? { x: x0 * k, y: y0 * k, w: (x1 - x0 + 1) * k, h: (y1 - y0 + 1) * k } : { x: 0, y: 0, w: bmp.width, h: bmp.height };
    bboxCache.set(it.id, box);
  }
  return { bmp, box };
}

const LONG_BOTTOM = ['jeans', 'pants', 'leggings', 'sweatpants'];
const ORDER = ['bottom', 'onepiece', 'top', 'outer', 'shoes'];

export interface TryOnResult { url: string; skipped: string[] }

export async function renderTryOn(photo: Blob, pose: Pt[], items: Item[], mask?: Blob, maxW = 900): Promise<TryOnResult> {
  const base = await createImageBitmap(photo);
  const sc = Math.min(1, maxW / base.width);
  const W = Math.round(base.width * sc), H = Math.round(base.height * sc);
  const cv = new OffscreenCanvas(W, H), c = cv.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(base, 0, 0, W, H);
  base.close();
  const photoData = c.getImageData(0, 0, W, H);

  // per-pixel body map (hair / face / skin / clothes), if the photo was scanned
  let cats: Uint8Array | null = null;
  if (mask) {
    const mb = await createImageBitmap(mask);
    const mc = new OffscreenCanvas(W, H), m = mc.getContext('2d', { willReadFrequently: true })!;
    m.imageSmoothingEnabled = false;
    m.drawImage(mb, 0, 0, W, H); mb.close();
    const d = m.getImageData(0, 0, W, H).data;
    cats = new Uint8Array(W * H);
    for (let i = 0; i < cats.length; i++) cats[i] = Math.round(d[i * 4] / 40);
  }
  // garments go on their own layer, so they can be fitted and lit before compositing
  const layer = new OffscreenCanvas(W, H), gc = cats ? layer.getContext('2d', { willReadFrequently: true })! : c;

  const P = (i: number) => ({ x: pose[i].x * W, y: pose[i].y * H, ok: pose[i].v > 0.5 });
  const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const ls = P(11), rs = P(12), lh = P(23), rh = P(24), lk = P(25), rk = P(26), la = P(27), ra = P(28);
  const S = mid(ls, rs), Hp = mid(lh, rh), K = mid(lk, rk), A = mid(la, ra);
  const shoulderW = Math.hypot(ls.x - rs.x, ls.y - rs.y);
  const hipW = Math.hypot(lh.x - rh.x, lh.y - rh.y);
  const torso = Hp.y - S.y;
  const tilt = Math.atan2(ls.y - rs.y, ls.x - rs.x) - (ls.x > rs.x ? 0 : Math.PI);
  const anklesOk = la.ok && ra.ok, kneesOk = lk.ok && rk.ok;

  const skipped: string[] = [];
  const sorted = [...items].sort((a, b) => ORDER.indexOf(CAT[a.category]?.group ?? '') - ORDER.indexOf(CAT[b.category]?.group ?? ''));

  // place a garment: width-driven (tops) or height-driven (bottoms), anchored at a top-centre point
  const put = async (it: Item, anchor: { x: number; y: number }, size: { w?: number; h?: number }, angle = 0) => {
    const { bmp, box } = await trimmed(it);
    const k = size.w ? size.w / box.w : size.h! / box.h;
    const dw = box.w * k, dh = box.h * k;
    gc.save();
    gc.translate(anchor.x, anchor.y); gc.rotate(angle);
    if (!cats) { gc.shadowColor = 'rgba(0,0,0,.25)'; gc.shadowBlur = 10; gc.shadowOffsetY = 4; }
    else if (CAT[it.category]?.group !== 'bottom') { gc.shadowColor = 'rgba(0,0,0,.35)'; gc.shadowBlur = 6; gc.shadowOffsetY = 3; } // layer shadow on what's under it
    gc.drawImage(bmp, box.x, box.y, box.w, box.h, -dw / 2, 0, dw, dh);
    gc.restore();
    bmp.close();
  };

  for (const it of sorted) {
    const g = CAT[it.category]?.group;
    if (g === 'acc') continue;
    if (!it.cutout) { skipped.push(`${it.name} (בלי הסרת רקע)`); continue; }
    const neck = { x: S.x, y: S.y - torso * 0.12 };
    if (g === 'top') await put(it, neck, { w: shoulderW * (['tank'].includes(it.category) ? 1.1 : 1.55) }, tilt);
    else if (g === 'outer') await put(it, { x: S.x, y: S.y - torso * 0.14 }, { w: shoulderW * 1.7 }, tilt);
    else if (g === 'onepiece') {
      const toAnkles = it.category !== 'dress';
      if (toAnkles && !anklesOk) { skipped.push(`${it.name} (הרגליים לא בתמונה)`); continue; }
      const end = toAnkles ? A.y : kneesOk ? K.y + (A.y - K.y) * 0.15 : Hp.y + torso * 0.9;
      await put(it, neck, { h: end - neck.y }, tilt);
    } else if (g === 'bottom') {
      const top = { x: Hp.x, y: Hp.y - torso * 0.1 };
      if (LONG_BOTTOM.includes(it.category)) {
        if (!anklesOk) { skipped.push(`${it.name} (הרגליים לא בתמונה)`); continue; }
        await put(it, top, { h: (A.y - top.y) * 1.03 });
      } else if (it.category === 'shorts') await put(it, top, { h: ((kneesOk ? K.y : Hp.y + torso * 0.8) - top.y) * 0.7 });
      else await put(it, top, { h: (kneesOk ? K.y : Hp.y + torso * 0.8) - top.y }); // skirt to the knee
    } else if (g === 'shoes') {
      if (!anklesOk) { skipped.push(`${it.name} (הרגליים לא בתמונה)`); continue; }
      await put(it, { x: A.x, y: A.y - torso * 0.04 }, { w: Math.max(Math.abs(la.x - ra.x) * 1.7, hipW * 1.3) });
    }
  }
  if (cats) {
    const hands = [15, 16].filter(i => pose[i].v > 0.5).map(i => ({ x: pose[i].x * W, y: pose[i].y * H }));
    fitAndLight(c, layer, gc, photoData, cats, W, H, hands, torso * 0.22);
  }
  const blob = await cv.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
  return { url: URL.createObjectURL(blob), skipped };
}

const C_BG = 0, C_HAIR = 1, C_SKIN = 2, C_FACE = 3;

/**
 * Makes the paper-doll look worn rather than pasted:
 * 1. trims the garments to the body outline (a little wider, with a soft edge),
 * 2. relights them with the photo's own light and folds,
 * 3. puts hair, face and hands (near the wrists only, so bare legs never cover trousers) back in front.
 */
function fitAndLight(c: OffscreenCanvasRenderingContext2D, layer: OffscreenCanvas, gc: OffscreenCanvasRenderingContext2D,
  photo: ImageData, cats: Uint8Array, W: number, H: number, hands: { x: number; y: number }[], handR: number) {
  const N = W * H, P = photo.data;

  // 1. body outline, widened by a soft blur
  const body = new OffscreenCanvas(W, H), bc = body.getContext('2d', { willReadFrequently: true })!;
  const bd = bc.createImageData(W, H);
  for (let i = 0; i < N; i++) bd.data[i * 4 + 3] = cats[i] === C_BG ? 0 : 255;
  bc.putImageData(bd, 0, 0);
  const grow = new OffscreenCanvas(W, H), gr = grow.getContext('2d', { willReadFrequently: true })!;
  gr.filter = `blur(${Math.max(3, Math.round(W * 0.012))}px)`;
  gr.drawImage(body, 0, 0);
  const gd = gr.getImageData(0, 0, W, H).data;

  // 2. light: the photo's brightness, smoothed, relative to the body's average
  const lum = new Float32Array(N);
  let sum = 0, cnt = 0;
  for (let i = 0; i < N; i++) {
    const l = P[i * 4] * 0.3 + P[i * 4 + 1] * 0.59 + P[i * 4 + 2] * 0.11;
    lum[i] = l;
    if (cats[i] !== C_BG) { sum += l; cnt++; }
  }
  const mean = cnt ? sum / cnt : 128;
  const L = gc.getImageData(0, 0, W, H), D = L.data;
  for (let i = 0; i < N; i++) {
    const a = D[i * 4 + 3];
    if (!a) continue;
    const fit = Math.min(1, gd[i * 4 + 3] / 140);          // soft cut at the widened outline
    const k = Math.max(0.72, Math.min(1.18, 1 + (lum[i] / mean - 1) * 0.45)); // keep 45% of the photo's light
    D[i * 4] = Math.min(255, D[i * 4] * k);
    D[i * 4 + 1] = Math.min(255, D[i * 4 + 1] * k);
    D[i * 4 + 2] = Math.min(255, D[i * 4 + 2] * k);
    D[i * 4 + 3] = a * fit;
  }
  gc.putImageData(L, 0, 0);
  c.drawImage(layer, 0, 0);

  // 3. hair (below the shoulders), face and hands go back on top
  const front = new OffscreenCanvas(W, H), fc = front.getContext('2d')!;
  const fd = fc.createImageData(W, H);
  for (let i = 0; i < N; i++) {
    const k = cats[i], y = Math.floor(i / W), x = i - y * W;
    const on = k === C_FACE || k === C_HAIR || (k === C_SKIN && hands.some(h => Math.hypot(x - h.x, y - h.y) < handR));
    if (!on || !D[i * 4 + 3]) continue; // only where a garment now covers the body
    fd.data[i * 4] = P[i * 4]; fd.data[i * 4 + 1] = P[i * 4 + 1]; fd.data[i * 4 + 2] = P[i * 4 + 2]; fd.data[i * 4 + 3] = 255;
  }
  fc.putImageData(fd, 0, 0);
  const soft = new OffscreenCanvas(W, H), sc2 = soft.getContext('2d')!;
  sc2.filter = 'blur(0.8px)';
  sc2.drawImage(front, 0, 0);
  c.drawImage(soft, 0, 0);
}
