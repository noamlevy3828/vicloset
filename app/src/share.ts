// Turns a look into a branded image and hands it to the phone's share sheet
// (WhatsApp, Instagram, ...). Falls back to a download where sharing files is
// not supported. The image is made on the phone; nothing is uploaded.
import type { Item } from './db';
import { CAT } from './taxonomy';

// Where each kind of piece sits in the collage: % of width/height from the left/top.
export const BOX: Record<string, { x: number; y: number; w: number; h: number }> = {
  top: { x: 44, y: 4, w: 50, h: 42 },
  outer: { x: 4, y: 6, w: 46, h: 46 },
  bottom: { x: 32, y: 40, w: 46, h: 52 },
  onepiece: { x: 38, y: 4, w: 54, h: 86 },
  shoes: { x: 6, y: 72, w: 32, h: 24 },
  acc: { x: 74, y: 72, w: 22, h: 22 }
};
export const ORDER = ['bottom', 'onepiece', 'top', 'outer', 'shoes', 'acc'];
export const groupOf = (it: Item) => CAT[it.category]?.group ?? 'acc';

const css = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

export async function lookImage(items: Item[], caption: string): Promise<Blob> {
  const W = 1080, CH = 972, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  // always the light brand look, so shared images are consistent
  c.fillStyle = '#FBF8F4'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#EEE8FB'; c.fillRect(0, 0, W, CH);

  const sorted = [...items].sort((a, b) => ORDER.indexOf(groupOf(a)) - ORDER.indexOf(groupOf(b)));
  for (const it of sorted) {
    const b = BOX[groupOf(it)];
    const bmp = await createImageBitmap(it.image);
    const bx = (b.x / 100) * W, by = (b.y / 100) * CH, bw = (b.w / 100) * W, bh = (b.h / 100) * CH;
    if (it.cutout) {
      const sc = Math.min(bw / bmp.width, bh / bmp.height);
      const dw = bmp.width * sc, dh = bmp.height * sc;
      c.save();
      c.shadowColor = 'rgba(43,40,51,.2)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
      c.drawImage(bmp, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
      c.restore();
    } else {
      const sc = Math.max(bw / bmp.width, bh / bmp.height);
      c.save();
      c.beginPath(); c.roundRect(bx, by, bw, bh, 24); c.clip();
      c.drawImage(bmp, bx + (bw - bmp.width * sc) / 2, by + (bh - bmp.height * sc) / 2, bmp.width * sc, bmp.height * sc);
      c.restore();
      c.lineWidth = 8; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.roundRect(bx, by, bw, bh, 24); c.stroke();
    }
    bmp.close();
  }

  // footer: caption on the right (Hebrew), wordmark on the left
  await document.fonts.ready;
  c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#2B2833';
  c.font = '700 44px Heebo, sans-serif';
  c.fillText(caption, W - 64, CH + 120);
  c.font = '400 32px Heebo, sans-serif'; c.fillStyle = '#6B6573';
  const names = items.map(i => i.name).join(' · ');
  c.fillText(names.length > 52 ? names.slice(0, 50) + '…' : names, W - 64, CH + 180);
  c.direction = 'ltr'; c.textAlign = 'left';
  c.font = '700 44px Outfit, sans-serif'; c.fillStyle = '#E85D45';
  c.fillText('Vi', 64, CH + 300);
  const vi = c.measureText('Vi').width;
  c.fillStyle = '#2B2833'; c.fillText('Closet', 64 + vi, CH + 300);
  c.fillStyle = css('--vc-coral', '#FF6F59'); c.beginPath(); c.arc(W - 72, CH + 290, 12, 0, Math.PI * 2); c.fill();

  return new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'));
}

/** Returns 'shared', 'downloaded' or 'cancelled'. */
export async function shareLook(items: Item[], caption: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await lookImage(items, caption);
  const file = new File([blob], 'vicloset-look.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'הלוק שלי' }); return 'shared'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'vicloset-look.png';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}
