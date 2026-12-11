// One on-device pass over the full-body photo: body landmarks (pose) plus a
// per-pixel map of hair / face / skin / clothes. From these we cut out the
// head for the look-alike avatar, sample skin and hair tones, and keep a mask
// for the photo try-on. Models and runtime are served by the app itself.
import type { ImageSegmenter } from '@mediapipe/tasks-vision';
import { detectPose, type Pt } from './pose';

// selfie_multiclass categories
export const SEG = { background: 0, hair: 1, body: 2, face: 3, clothes: 4, other: 5 } as const;

let ready: Promise<ImageSegmenter> | null = null;
function segmenter() {
  ready ??= (async () => {
    const { FilesetResolver, ImageSegmenter } = await import('@mediapipe/tasks-vision');
    const files = await FilesetResolver.forVisionTasks(new URL('mediapipe', document.baseURI).href);
    return ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetPath: new URL('models/selfie_multiclass_256x256.tflite', document.baseURI).href, delegate: 'CPU' },
      runningMode: 'IMAGE', outputCategoryMask: true, outputConfidenceMasks: false
    });
  })().catch(e => { ready = null; throw e; });
  return ready;
}

export interface BodyScan {
  pose: Pt[] | null;
  problems: string[];
  mask?: Blob;          // PNG, red channel = category * 40, same size as the photo
  head?: Blob;          // PNG cut-out of hair + face + neck
  headBox?: { x: number; y: number; w: number; h: number }; // in photo fractions
  skin?: string;
  hair?: string;
}

const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

/** Average of the middle 60% (by brightness) of the given pixels, to ignore glare and deep shadow. */
function robustMean(px: number[][]) {
  if (px.length < 30) return null;
  const s = px.map(p => [p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11, ...p]).sort((a, b) => a[0] - b[0]);
  const mid = s.slice(Math.floor(s.length * 0.2), Math.ceil(s.length * 0.8));
  const m = [0, 0, 0];
  for (const p of mid) { m[0] += p[1]; m[1] += p[2]; m[2] += p[3]; }
  return hex(m[0] / mid.length, m[1] / mid.length, m[2] / mid.length);
}

export async function scanBody(photo: Blob): Promise<BodyScan> {
  const poseCheck = await detectPose(photo);
  if (!poseCheck.pose) return { pose: null, problems: poseCheck.problems };
  const pose = poseCheck.pose;

  const bmp = await createImageBitmap(photo);
  const W = bmp.width, H = bmp.height;
  const cv = new OffscreenCanvas(W, H), c = cv.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(bmp, 0, 0);
  let seg: ReturnType<ImageSegmenter['segment']>;
  try { seg = (await segmenter()).segment(bmp); }
  catch { bmp.close(); return { pose, problems: poseCheck.problems }; } // no WebGL on this device: pose-only try-on
  bmp.close();
  const m = seg.categoryMask;
  if (!m) { seg.close(); return { pose, problems: poseCheck.problems }; }
  const mw = m.width, mh = m.height, cat = m.getAsUint8Array().slice();
  seg.close();

  const photoPx = c.getImageData(0, 0, W, H).data;
  const catAt = (x: number, y: number) => cat[Math.min(mh - 1, Math.floor((y / H) * mh)) * mw + Math.min(mw - 1, Math.floor((x / W) * mw))];

  // mask image (photo size) and colour samples
  const maskImg = new ImageData(W, H);
  const skinPx: number[][] = [], hairPx: number[][] = [];
  const shoulderY = Math.min(pose[11].y, pose[12].y) * H;
  let hx0 = W, hy0 = H, hx1 = 0, hy1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = catAt(x, y), i = (y * W + x) * 4;
    maskImg.data[i] = k * 40; maskImg.data[i + 3] = 255;
    if ((x + y) % 3) continue; // sample a third of the pixels for colours
    if (k === SEG.face) skinPx.push([photoPx[i], photoPx[i + 1], photoPx[i + 2]]);
    if (k === SEG.hair) hairPx.push([photoPx[i], photoPx[i + 1], photoPx[i + 2]]);
  }
  for (let y = 0; y < Math.min(H, shoulderY); y++) for (let x = 0; x < W; x++) {
    const k = catAt(x, y);
    if (k === SEG.hair || k === SEG.face || (k === SEG.body && y > shoulderY - (shoulderY * 0.25))) {
      hx0 = Math.min(hx0, x); hx1 = Math.max(hx1, x); hy0 = Math.min(hy0, y); hy1 = Math.max(hy1, y);
    }
  }
  const mcv = new OffscreenCanvas(W, H);
  mcv.getContext('2d')!.putImageData(maskImg, 0, 0);
  const mask = await mcv.convertToBlob({ type: 'image/png' });

  // head cut-out with softened edges
  let head: Blob | undefined, headBox: BodyScan['headBox'];
  if (hx1 > hx0 && hy1 > hy0) {
    const pad = Math.round((hx1 - hx0) * 0.06);
    const x0 = Math.max(0, hx0 - pad), y0 = Math.max(0, hy0 - pad), x1 = Math.min(W, hx1 + pad), y1 = Math.min(H, Math.round(shoulderY));
    const w = x1 - x0, h = y1 - y0;
    const alpha = new OffscreenCanvas(w, h), a = alpha.getContext('2d')!;
    const ad = a.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = catAt(x + x0, y + y0);
      const keep = k === SEG.hair || k === SEG.face || k === SEG.body;
      ad.data[(y * w + x) * 4 + 3] = keep ? 255 : 0;
    }
    a.putImageData(ad, 0, 0);
    const out = new OffscreenCanvas(w, h), o = out.getContext('2d')!;
    o.filter = 'blur(1.2px)';
    o.drawImage(alpha, 0, 0);
    o.filter = 'none';
    o.globalCompositeOperation = 'source-in';
    o.drawImage(cv, x0, y0, w, h, 0, 0, w, h);
    head = await out.convertToBlob({ type: 'image/png' });
    headBox = { x: x0 / W, y: y0 / H, w: w / W, h: h / H };
  }

  return { pose, problems: poseCheck.problems, mask, head, headBox, skin: robustMean(skinPx) ?? undefined, hair: robustMean(hairPx) ?? undefined };
}
