// The look engine. Rule based and fully on the phone: it builds every outfit
// the closet allows for today's occasion and weather, scores each one against
// the fashion rules and the user's profile, and returns a few different ones
// with the reasons in Hebrew.
import type { Item, Look, Profile } from '../db';
import { CAT, type GroupKey, type Occasion, type Season } from '../taxonomy';
import { FORMALITY, OCCASION_RULES } from './style';
import { deltaE, HARMONY_HE, inPalette, isNeutral, lch, outfitContrast, pairHarmony, SEASON_CONTRAST } from './colors';
import { FABRIC, fabricFit, isHotHumid, QUIET_PATTERNS, SHOE_TROUSER, type ShoeTone, type TrouserTone } from './wear';
import { climateTips, MODESTY_NOTE, modestyBlocks, SPECIAL, stricter, type ModestyLevel } from './israel';
import { bandOf, type Weather } from './weather';

export interface Suggestion {
  key: string;            // sorted item ids
  items: Item[];
  score: number;
  reasons: string[];
  title: string;
}

export interface EngineResult {
  looks: Suggestion[];
  missing: string[];      // what the closet lacks for this occasion and weather
  needLayer: boolean;
  tip: string;
  notes: string[];        // occasion, modesty and climate notes for today
}

const g = (it: Item): GroupKey => CAT[it.category]?.group ?? 'acc';
const main = (it: Item) => it.colors[0]?.hex ?? '#808080';
const form = (it: Item) => { const f = FORMALITY[it.category] ?? [2, 4]; return (f[0] + f[1]) / 2; };

// Small, explainable nudges for each style personality (category keys).
const STYLE_LIKES: Record<string, string[]> = {
  minimal: [], classic: ['shirt', 'blazer', 'pants', 'dressshoes', 'flats', 'coat', 'watch'],
  'smart-casual': ['shirt', 'polo', 'jeans', 'pants', 'blazer', 'sneakers', 'flats', 'cardigan'],
  street: ['tshirt', 'hoodie', 'sneakers', 'jeans', 'denimjacket', 'hat'],
  sporty: ['tshirt', 'tank', 'leggings', 'sweatpants', 'sneakers', 'hoodie'],
  boho: ['dress', 'skirt', 'sandals', 'blouse', 'boots', 'jewelry'],
  romantic: ['dress', 'blouse', 'skirt', 'flats', 'heels', 'cardigan', 'jewelry'],
  edgy: ['jacket', 'boots', 'jeans', 'tshirt'],
  preppy: ['polo', 'shirt', 'sweater', 'pants', 'flats', 'blazer', 'belt']
};

// colour families used by the shoe/trouser matrix (I: hue and lightness bands)
function trouserTone(it: Item): TrouserTone | null {
  if (it.category === 'jeans') return 'denim';
  const { L, C, h } = lch(main(it));
  if (L > 85 && C < 12) return 'white';
  if (L < 22 && C < 12) return 'black';
  if (C < 10) return L < 40 ? 'charcoal' : 'grey';
  if (h > 200 && h < 290 && L < 45) return 'navy';
  if (h > 85 && h < 140 && C < 40) return 'olive';
  if (h > 40 && h < 100) return L < 45 ? 'brown' : 'tan';
  return null;
}
function shoeTone(it: Item): ShoeTone | null {
  const { L, C, h } = lch(main(it));
  if (L > 85 && C < 15) return 'white';
  if (L < 22 && C < 15) return 'black';
  if ((h < 30 || h > 340) && L < 45) return 'burgundy';
  if (h >= 30 && h < 100) return L < 40 ? 'darkbrown' : 'tan';
  return null;
}
const whitish = (it: Item) => { const { L, C } = lch(main(it)); return L > 88 && C < 12; };

function weatherSeason(w: Weather): Season {
  return w.max >= 26 ? 'summer' : w.max >= 18 ? 'mid' : 'winter';
}

/** Rough day count since a yyyy-mm-dd date. */
const daysSince = (d: string) => Math.floor((Date.now() - new Date(d + 'T12:00').getTime()) / 864e5);

function fitsOccasion(it: Item, occ: Occasion) {
  const rule = OCCASION_RULES[occ];
  if (rule.avoid.includes(it.category)) return false;
  if (it.occasions.includes(occ)) return true;
  const [lo, hi] = FORMALITY[it.category] ?? [2, 4];
  return hi >= rule.level[0] && lo <= rule.level[1];
}

function fitsWeather(it: Item, season: Season, w: Weather) {
  if (it.seasons.includes(season)) return true;
  // a mid-season piece still works on a mild summer or winter day
  if (it.seasons.includes('mid') && (season === 'summer' ? w.max < 30 : w.min > 8)) return true;
  return false;
}

export function suggest(opts: {
  items: Item[]; occasion: Occasion; weather: Weather; profile: Profile; history: Look[]; count?: number; seed?: number; special?: string;
}): EngineResult {
  const { weather: w, profile: p, history, count = 3, seed = 0 } = opts;
  const sp = opts.special ? SPECIAL[opts.special] : undefined;
  const occasion: Occasion = sp?.base ?? opts.occasion;
  const fem = (p.cuts[0] ?? 'fem') === 'fem';
  const modesty: ModestyLevel = stricter(p.modesty ?? 'none', sp?.modesty ?? 'none');
  const blocked = new Set([...modestyBlocks(modesty, fem), ...(sp?.avoidCats ?? [])]);
  const hotHumid = isHotHumid(w.feels, w.humidity);
  const petite = !!p.heightCm && p.heightCm < (fem ? 160 : 170);
  const season = weatherSeason(w);
  const band = bandOf(w.feels);
  const needLayer = w.min < 19 || w.feels < 20;
  const tooHotForLayer = w.feels >= 27 && w.min >= 22;

  const pool = opts.items.filter(it => !it.inLaundry && !blocked.has(it.category) && fitsOccasion(it, occasion));
  const byWeather = pool.filter(it => fitsWeather(it, season, w));
  const strict = (grp: GroupKey) => byWeather.filter(it => g(it) === grp);
  const loose = (grp: GroupKey) => pool.filter(it => g(it) === grp);
  // only stretch the season rule when the weather-appropriate pieces cannot make any outfit
  const separatesOk = strict('top').length > 0 && strict('bottom').length > 0;
  const tops = separatesOk ? strict('top') : (strict('top').length ? strict('top') : loose('top'));
  const bottoms = separatesOk ? strict('bottom') : (strict('bottom').length ? strict('bottom') : loose('bottom'));
  const ones = separatesOk ? strict('onepiece') : (strict('onepiece').length ? strict('onepiece') : loose('onepiece'));
  const shoes = strict('shoes').length ? strict('shoes') : loose('shoes');
  const outers = tooHotForLayer ? [] : byWeather.filter(it => g(it) === 'outer');
  const accs = pool.filter(it => g(it) === 'acc');

  const missing: string[] = [];
  if (!shoes.length) missing.push('נעליים');
  if (!ones.length && (!tops.length || !bottoms.length)) {
    if (!tops.length) missing.push('חלק עליון');
    if (!bottoms.length) missing.push('חלק תחתון');
  }
  if (needLayer && !outers.length && w.feels < 16) missing.push('שכבה עליונה חמה');

  // feedback: pieces that were liked together get a boost; rejected outfits never return
  const rejected = new Set(history.filter(l => l.liked === -1).map(l => [...l.itemIds].sort().join('|')));
  const likedPairs = new Map<string, number>();
  for (const l of history) {
    if (l.liked !== 1 && !l.worn) continue;
    for (const a of l.itemIds) for (const b of l.itemIds) if (a < b) likedPairs.set(a + b, (likedPairs.get(a + b) ?? 0) + 1);
  }
  const lastWorn = (it: Item) => (it.wornDates.length ? daysSince(it.wornDates[it.wornDates.length - 1]) : 99);

  // deterministic shuffle so "more ideas" gives different looks
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

  const cap = <T,>(list: T[], n: number) => (list.length > n ? [...list].sort(() => rnd() - 0.5).slice(0, n) : list);
  const combos: Item[][] = [];
  const ups: Item[][] = [...cap(tops, 14).flatMap(t => cap(bottoms, 12).map(b => [t, b])), ...cap(ones, 12).map(o => [o])];
  for (const base of ups) {
    for (const sh of cap(shoes, 8)) {
      const look = [...base, sh];
      const wantLayer = needLayer && outers.length > 0;
      if (wantLayer || outers.length === 0) {
        if (wantLayer) for (const o of cap(outers, 6)) combos.push([...look, o]);
        else combos.push(look);
      } else {
        combos.push(look);
        if (!tooHotForLayer && w.feels < 24) for (const o of cap(outers, 4)) combos.push([...look, o]);
      }
    }
  }

  const scored: Suggestion[] = [];
  for (const items of combos) {
    const key = items.map(i => i.id).sort().join('|');
    if (rejected.has(key)) continue;
    const reasons: { w: number; text: string }[] = [];
    let score = 0;

    // colour harmony over every pair
    const hexes = items.map(main);
    let hs = 0, n = 0, worst: string | null = null, best = '';
    for (let i = 0; i < hexes.length; i++) for (let j = i + 1; j < hexes.length; j++) {
      const h = pairHarmony(hexes[i], hexes[j]);
      hs += HARMONY_HE[h].score; n++;
      if (h === 'clash') worst = 'clash';
      if (h !== 'neutral' && (!best || HARMONY_HE[h].score > HARMONY_HE[best as keyof typeof HARMONY_HE].score)) best = h;
    }
    score += (hs / Math.max(n, 1)) * 3;
    const loud = new Set(hexes.filter(h => !isNeutral(h)).map(h => Math.round(lch(h).h / 30)));
    if (loud.size > 3) score -= 1;
    if (worst) score -= 0.8;
    if (best && best !== 'neutral' && HARMONY_HE[best as keyof typeof HARMONY_HE].score >= 0.7) reasons.push({ w: 1, text: `${HARMONY_HE[best as keyof typeof HARMONY_HE].he}: ${HARMONY_HE[best as keyof typeof HARMONY_HE].why}.` });
    else if (loud.size === 0) reasons.push({ w: 0.6, text: 'כולו בגוונים ניטרליים: נקי ובטוח, וקל להוסיף לו אקססורי אחד בולט.' });
    else if (loud.size === 1) reasons.push({ w: 0.9, text: 'צבע אחד בולט על בסיס ניטרלי: הכלל הכי בטוח בסטיילינג.' });

    // patterns: one statement; two only from different families that share a colour (S)
    const patterned = items.filter(i => i.pattern && i.pattern !== 'solid' && g(i) !== 'shoes');
    const pats = patterned.length;
    if (pats === 1) { score += 0.2; reasons.push({ w: 0.5, text: 'פריט אחד עם דוגמה, וכל השאר חלק: הדוגמה מקבלת את הבמה.' }); }
    else if (pats === 2) {
      const [a, b] = patterned;
      const shared = a.colors.some(x => b.colors.some(y => deltaE(x.hex, y.hex) < 20));
      if (a.pattern === b.pattern) score -= 1.2;
      else if (shared && (QUIET_PATTERNS.includes(a.pattern) || QUIET_PATTERNS.includes(b.pattern))) { score += 0.1; reasons.push({ w: 0.7, text: 'שתי דוגמאות שונות עם צבע משותף, ואחת מהן שקטה: שילוב דוגמאות שעובד.' }); }
      else score -= shared ? 0.4 : 0.9;
    } else if (pats > 2) score -= 1.5;

    // formality should be consistent
    const fs = items.filter(i => g(i) !== 'shoes').map(form);
    const spread = Math.max(...fs) - Math.min(...fs);
    if (spread > 1.6) score -= 0.6;
    const lvl = OCCASION_RULES[occasion].level;
    const avg = fs.reduce((a, b) => a + b, 0) / fs.length;
    if (avg < lvl[0] - 0.5 || avg > lvl[1] + 0.5) score -= 0.5;
    // every piece, shoes included, should sit in the occasion's formality range
    // (a piece the user tagged for this occasion counts as fitting; bonuses are
    // proportional so a dress look is not outnumbered by a four-piece look)
    let offLevel = 0;
    score += 1.2 * items.filter(i => i.occasions.includes(occasion)).length / items.length;
    for (const it of items) {
      if (it.occasions.includes(occasion)) continue;
      const f = form(it);
      offLevel += f < lvl[0] ? lvl[0] - f : f > lvl[1] ? f - lvl[1] : 0;
    }
    score -= offLevel * 0.6;
    if (offLevel === 0 && occasion !== 'casual') reasons.push({ w: 0.95, text: `כל הפריטים ברמת הרשמיות שמתאימה ל${({ work: 'עבודה', evening: 'יציאה בערב', event: 'אירוע', sport: 'ספורט', home: 'בית', casual: 'יום יום' } as const)[occasion]}.` });

    // personal palette, for what sits near the face
    if (p.season) {
      const face = items.find(i => g(i) === 'top' || g(i) === 'onepiece');
      if (face) {
        const r = inPalette(main(face), p.season);
        if (r === 'best') { score += 0.45; reasons.push({ w: 1.1, text: `${face.name} בצבע מהפלטה שלך, ליד הפנים.` }); }
        if (r === 'avoid') score -= 0.6;
      }
    }
    for (const it of items) {
      const nm = it.colors[0]?.name;
      if (nm && p.loveColors.includes(nm)) score += 0.3;
      if (nm && p.avoidColors.includes(nm)) score -= 1.2;
    }

    // style personality
    for (const st of p.styles) {
      const likes = STYLE_LIKES[st] ?? [];
      const hits = items.filter(i => likes.includes(i.category)).length;
      score += (hits / items.length) * 0.5;
      if (st === 'minimal' && loud.size <= 1) score += 0.3;
    }

    // body shape: proportion hints that can be read from colour alone
    const top = items.find(i => g(i) === 'top'), bot = items.find(i => g(i) === 'bottom');
    if (top && bot && p.bodyShape) {
      const tl = lch(main(top)).L, bl = lch(main(bot)).L;
      const focusUp = ['pear', 'triangle'].includes(p.bodyShape);
      const focusDown = ['inverted', 'm-inverted'].includes(p.bodyShape);
      if (focusUp && (tl > bl + 15 || top.pattern !== 'solid')) { score += 0.4; reasons.push({ w: 0.8, text: 'החלק העליון בהיר או מודפס יותר מהתחתון: מושך את העין למעלה, כמו שמתאים למבנה הגוף שלך.' }); }
      if (focusDown && bl > tl + 15) { score += 0.4; reasons.push({ w: 0.8, text: 'החלק התחתון בהיר יותר: מאזן את קו הכתפיים.' }); }
      if (['apple', 'oval'].includes(p.bodyShape) && Math.abs(tl - bl) < 15) { score += 0.3; reasons.push({ w: 0.7, text: 'גוונים קרובים למעלה ולמטה יוצרים קו אנכי ארוך.' }); }
    }

    // personal contrast (S): match the outfit's light/dark spread to the person's
    if (p.season) {
      const oc = outfitContrast(items.filter(i => g(i) !== 'shoes').map(main));
      if (oc === SEASON_CONTRAST[p.season]) { score += 0.3; reasons.push({ w: 0.55, text: `ניגודיות ${({ low: 'עדינה', medium: 'בינונית', high: 'חזקה' } as const)[oc]} בין הפריטים, כמו הניגודיות הטבעית שלך.` }); }
    }
    // petite: a long unbroken column of colour (S)
    if (petite && top && bot && Math.abs(lch(main(top)).L - lch(main(bot)).L) < 12) { score += 0.3; reasons.push({ w: 0.75, text: 'גוונים קרובים מלמעלה עד למטה מאריכים את הגזרה.' }); }

    // shoes against trousers (S matrix, Bespoke Unit / Sartoro)
    const shoe = items.find(i => g(i) === 'shoes');
    if (shoe && bot) {
      const tt = trouserTone(bot), st = shoeTone(shoe);
      if (tt && st) {
        const m = SHOE_TROUSER[tt][st];
        score += (m - 1) * 0.4;
        if (m === 2 && ['work', 'evening', 'event'].includes(occasion) && !['white'].includes(st)) reasons.push({ w: 0.6, text: 'צבע הנעליים מתאים לצבע המכנס, כמו בכללי החייטות הקלאסיים.' });
      }
    }

    // fabrics, when the user recorded them (moisture data S; scores I)
    let fab = 0, bestFab: Item | undefined;
    for (const it of items) { const f = fabricFit(it.fabric, w.feels, w.humidity); fab += f; if (f >= 1 && !bestFab) bestFab = it; }
    score += fab * 0.5;
    if (hotHumid && bestFab) reasons.push({ w: 0.85, text: `${bestFab.name} מ${FABRIC[bestFab.fabric!].he}: הבד הכי נעים בחום ובלחות של היום.` });

    // the specific occasion
    if (sp) {
      const big = items.filter(i => ['top', 'bottom', 'onepiece', 'outer'].includes(g(i)));
      if (sp.avoidWhite && big.some(whitish)) score -= 3;
      if (sp.preferWhite && big.some(whitish)) { score += 0.9; reasons.push({ w: 1.2, text: `לבן, כמו שנהוג ב${sp.he}.` }); }
      if (sp.subdued) {
        const loudOnes = big.filter(i => !isNeutral(main(i)) && lch(main(i)).C > 40).length;
        score -= loudOnes * 0.8;
        if (!loudOnes) reasons.push({ w: 0.9, text: 'צבעים שקטים, כמו שמתאים לאירוע.' });
      }
      if (sp.interview) {
        const orange = big.some(i => { const c = lch(main(i)); return c.h > 35 && c.h < 75 && c.C > 40; });
        if (orange) score -= 1;
        const calm = big.filter(i => { const c = lch(main(i)); return (c.h > 200 && c.h < 290) || c.C < 10; }).length;
        if (calm >= 2) { score += 0.4; reasons.push({ w: 0.9, text: 'כחול, נייבי ואפור נתפסים הכי מקצועיים בראיונות.' }); }
      }
    }

    // weather
    if (items.some(i => g(i) === 'outer')) {
      if (needLayer) reasons.push({ w: 0.7, text: `שכבה עליונה, כי ${w.min < w.feels - 3 ? 'בבוקר ובערב מתקרר' : 'קריר היום'} (${w.min}° עד ${w.max}°).` });
      else score -= 0.3;
    }
    if (w.rain >= 50 && items.some(i => i.category === 'sandals')) score -= 0.8;

    // freshness: let recently worn pieces rest, and remember what was liked together
    for (const it of items) {
      const d = lastWorn(it);
      if (d <= 1) score -= 0.8; else if (d <= 4) score -= 0.3;
      if (it.favorite) score += 0.1;
    }
    let liked = 0;
    for (const a of items) for (const b of items) if (a.id < b.id) liked += likedPairs.get(a.id + b.id) ?? 0;
    if (liked) { score += Math.min(liked, 3) * 0.25; reasons.push({ w: 0.6, text: 'משלב פריטים שכבר אהבת יחד.' }); }

    score += rnd() * 0.35; // a little variety between equally good looks
    scored.push({ key, items, score, title: '', reasons: reasons.sort((a, b) => b.w - a.w).slice(0, 3).map(r => r.text) });
  }

  // pick the best looks that are clearly different from each other
  scored.sort((a, b) => b.score - a.score);
  const picked: Suggestion[] = [];
  const used = new Map<string, number>();
  for (const cand of scored) {
    const ids = new Set(cand.items.filter(i => g(i) !== 'shoes').map(i => i.id));
    const tooClose = picked.some(pk => pk.items.filter(i => ids.has(i.id)).length >= Math.max(1, ids.size - 1));
    const overused = [...ids].some(id => (used.get(id) ?? 0) >= 2); // no piece in all three looks
    if (!tooClose && !overused) { picked.push(cand); ids.forEach(id => used.set(id, (used.get(id) ?? 0) + 1)); }
    if (picked.length === count) break;
  }
  // relax if the closet is small
  for (const cand of scored) { if (picked.length >= count) break; if (!picked.includes(cand)) picked.push(cand); }

  // finish with one accessory where it adds something
  for (const l of picked) {
    if (!accs.length || !['work', 'evening', 'event', 'casual'].includes(occasion)) continue;
    const best = accs.map(a => ({ a, s: l.items.reduce((t, i) => t + HARMONY_HE[pairHarmony(main(a), main(i))].score, 0) })).sort((x, y) => y.s - x.s)[0];
    if (best && best.s / l.items.length >= 0.7) l.items = [...l.items, best.a];
  }
  const titles = ['הבחירה הראשונה', 'אפשרות שנייה', 'משהו אחר'];
  picked.forEach((l, i) => { l.title = titles[i] ?? `לוק ${i + 1}`; });

  const notes = [
    ...(sp?.tips ?? []),
    ...(modesty !== 'none' ? [MODESTY_NOTE[modesty]] : []),
    ...climateTips(w).map(c => c.he)
  ];
  return {
    looks: picked,
    missing,
    needLayer,
    notes,
    tip: `${band.he} היום: ${band.tips}.${w.rain >= 50 ? ' צפוי גשם, כדאי מעיל עם ברדס ונעליים סגורות.' : ''}`
  };
}
