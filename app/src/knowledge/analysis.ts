// Personal colour analysis from colours the user taps on their own selfie
// (skin, hair, eyes) plus a short quiz. Runs on the phone. The result is a
// suggestion: lighting and camera filters shift colours, so the user confirms.
import { lch, SEASON, type Season } from './colors';

export const QUIZ: { key: string; q: string; options: { v: string; he: string }[] }[] = [
  { key: 'veins', q: 'באור יום, איזה צבע הוורידים בפנים של פרק כף היד?', options: [
    { v: 'warm', he: 'ירקרקים' }, { v: 'cool', he: 'כחולים או סגולים' }, { v: 'neutral', he: 'קשה להחליט' }] },
  { key: 'metal', q: 'איזה תכשיט מחמיא לך יותר?', options: [
    { v: 'warm', he: 'זהב' }, { v: 'cool', he: 'כסף' }, { v: 'neutral', he: 'שניהם' }] },
  { key: 'sun', q: 'מה קורה לעור שלך בשמש?', options: [
    { v: 'warm', he: 'משתזף בקלות' }, { v: 'cool', he: 'נשרף ומאדים' }, { v: 'neutral', he: 'קצת מזה וקצת מזה' }] },
  { key: 'clarity', q: 'צבע עז וזוהר (כמו כחול רויאל או פוקסיה) ליד הפנים…', options: [
    { v: 'bright', he: 'מאיר את הפנים' }, { v: 'soft', he: 'משתלט על הפנים' }, { v: 'neutral', he: 'קשה לדעת' }] },
  { key: 'white', q: 'איזה לבן מחמיא לך יותר ליד הפנים?', options: [
    { v: 'cool', he: 'לבן צחור' }, { v: 'warm', he: 'שמנת או אוף־וויט' }, { v: 'neutral', he: 'שניהם' }] }
];

/** Average colour of a small square around a tapped point of an image. */
export async function sampleColor(img: Blob, xRatio: number, yRatio: number): Promise<string> {
  const bmp = await createImageBitmap(img);
  const W = 400, H = Math.round(bmp.height * (400 / bmp.width));
  const cv = new OffscreenCanvas(W, H);
  const cx = cv.getContext('2d')!;
  cx.drawImage(bmp, 0, 0, W, H);
  const R = 5, x0 = Math.max(0, Math.round(xRatio * W) - R), y0 = Math.max(0, Math.round(yRatio * H) - R);
  const d = cx.getImageData(x0, y0, R * 2 + 1, R * 2 + 1).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  const hx = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
  return ('#' + hx(r) + hx(g) + hx(b)).toUpperCase();
}

export interface SeasonResult {
  season: Season;
  runnerUp: Season;
  reasons: string[];
  undertone: 'חם' | 'קריר' | 'ניטרלי';
  depth: 'בהיר' | 'בינוני' | 'כהה';
  contrast: 'נמוכה' | 'בינונית' | 'גבוהה';
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function analyseSeason(samples: { skin?: string; hair?: string; eyes?: string }, quiz: Record<string, string>): SeasonResult | null {
  if (!samples.skin) return null;
  const skin = lch(samples.skin);
  const hair = samples.hair ? lch(samples.hair) : null;
  const eyes = samples.eyes ? lch(samples.eyes) : null;
  const reasons: string[] = [];

  // undertone: yellower skin (higher hue angle) reads warm, pinker reads cool
  let under = clamp((skin.h - 55) / 8, -1.5, 1.5);
  for (const k of ['veins', 'metal', 'sun', 'white']) under += quiz[k] === 'warm' ? 0.6 : quiz[k] === 'cool' ? -0.6 : 0;
  const undertone = under > 0.5 ? 'חם' : under < -0.5 ? 'קריר' : 'ניטרלי';
  reasons.push(`תת־הגוון של העור נראה ${undertone}${quiz.metal ? ', וגם התשובות שלך תומכות בזה' : ''}.`);

  // depth and contrast from lightness of skin and hair
  const depthL = hair ? (skin.L + hair.L) / 2 : skin.L - 15;
  const depth = depthL > 58 ? 'בהיר' : depthL < 38 ? 'כהה' : 'בינוני';
  const contrastV = hair ? Math.abs(skin.L - hair.L) : 30;
  const contrast = contrastV > 45 ? 'גבוהה' : contrastV < 25 ? 'נמוכה' : 'בינונית';
  reasons.push(`המראה הכללי ${depth}, והניגודיות בין העור לשיער ${contrast}.`);

  const clarity = quiz.clarity === 'bright' ? 1 : quiz.clarity === 'soft' ? -1 : 0;
  const eyeBright = eyes && eyes.C > 22 ? 0.5 : 0;
  const scores: Record<string, number> = {
    light: (depthL - 55) / 8,
    deep: (40 - depthL) / 8,
    bright: (contrastV - 40) / 12 + clarity + eyeBright,
    soft: (28 - contrastV) / 12 - clarity,
    temp: Math.abs(under)
  };
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const warm = under >= 0;

  const pick = (k: string): Season => {
    switch (k) {
      case 'light': return warm ? 'light-spring' : 'light-summer';
      case 'deep': return warm ? 'deep-autumn' : 'deep-winter';
      case 'bright': return warm ? 'bright-spring' : 'bright-winter';
      case 'soft': return warm ? 'soft-autumn' : 'soft-summer';
      default: return warm ? (depthL > 48 ? 'warm-spring' : 'warm-autumn') : (depthL > 48 ? 'cool-summer' : 'cool-winter');
    }
  };
  const season = pick(ranked[0][0]);
  let runnerUp = pick(ranked[1][0]);
  if (runnerUp === season) runnerUp = pick(ranked[2][0]);
  reasons.push(`התכונה הבולטת ביותר: ${({ light: 'בהירות', deep: 'עומק', bright: 'צלילות וניגודיות', soft: 'רכות', temp: 'חום או קרירות' } as Record<string, string>)[ranked[0][0]]}. לכן ${SEASON[season].he}.`);
  return { season, runnerUp, reasons, undertone, depth, contrast };
}
