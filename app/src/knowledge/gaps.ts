// What the closet is missing, which pieces have nothing to go with, and what
// is never worn. Everything is derived from the closet itself plus the rules.
import type { Item, Profile } from '../db';
import { CAT, OCCASIONS, type GroupKey, type Occasion } from '../taxonomy';
import { HARMONY_HE, deltaE, inPalette, isNeutral, lch, pairHarmony, SEASON } from './colors';
import { suggest } from './engine';
import type { Weather } from './weather';
import { nameColor } from '../ai/colors';

export interface Gap { key: string; title: string; detail: string; priority: 1 | 2 | 3 }
export interface Orphan { item: Item; need: string }
export interface Insights {
  gaps: Gap[];
  basics: { he: string; have: boolean }[];
  orphans: Orphan[];
  unworn: Item[];
  neutralShare: number;
  paletteShare: number | null;   // share of near-face pieces in the personal palette
  paletteIdeas: { hex: string; name: string }[];
  byGroup: Record<GroupKey, number>;
}

const grp = (it: Item): GroupKey => CAT[it.category]?.group ?? 'acc';
const hex = (it: Item) => it.colors[0]?.hex ?? '#808080';
const light = (it: Item) => lch(hex(it)).L > 75;
const dark = (it: Item) => lch(hex(it)).L < 35;
const neutral = (it: Item) => isNeutral(hex(it));
const is = (...cats: string[]) => (it: Item) => cats.includes(it.category);

// A capsule every closet benefits from. Tests are deliberately loose.
const BASICS: { he: string; cuts?: 'fem' | 'masc'; test: (items: Item[]) => boolean }[] = [
  { he: 'חולצה בהירה ובסיסית (לבן, שמנת או אפור בהיר)', test: xs => xs.some(i => grp(i) === 'top' && light(i) && neutral(i)) },
  { he: 'חולצה כהה ובסיסית (שחור, נייבי או אפור כהה)', test: xs => xs.some(i => grp(i) === 'top' && dark(i) && neutral(i)) },
  { he: 'ג׳ינס כהה', test: xs => xs.some(i => i.category === 'jeans' && lch(hex(i)).L < 45) },
  { he: 'מכנס או חצאית בצבע ניטרלי שאינם ג׳ינס', test: xs => xs.some(i => is('pants', 'skirt')(i) && neutral(i)) },
  { he: 'חולצה מכופתרת או בלוזה למצבים מסודרים', test: xs => xs.some(is('shirt', 'blouse')) },
  { he: 'שכבה קלה למעבר (ג׳קט, קרדיגן או בלייזר)', test: xs => xs.some(is('jacket', 'denimjacket', 'cardigan', 'blazer')) },
  { he: 'מעיל לחורף', test: xs => xs.some(is('coat')) },
  { he: 'סניקרס נקיות בצבע ניטרלי', test: xs => xs.some(i => i.category === 'sneakers' && neutral(i)) },
  { he: 'נעליים מסודרות (שטוחות, אלגנטיות או מגפיים)', test: xs => xs.some(is('flats', 'dressshoes', 'boots', 'heels')) },
  { he: 'שמלה שמתאימה גם ליום וגם לערב', cuts: 'fem', test: xs => xs.some(is('dress', 'jumpsuit')) },
  { he: 'מכנסי צ׳ינו או מכנס מחויט', cuts: 'masc', test: xs => xs.some(is('pants')) }
];

const SEASON_WX: { he: string; w: Weather }[] = [
  { he: 'בקיץ', w: { feels: 31, min: 25, max: 33, rain: 0, he: '', estimated: true, place: '' } },
  { he: 'במעבר', w: { feels: 21, min: 15, max: 24, rain: 10, he: '', estimated: true, place: '' } },
  { he: 'בחורף', w: { feels: 12, min: 7, max: 15, rain: 50, he: '', estimated: true, place: '' } }
];

const occHe = (o: Occasion) => OCCASIONS.find(x => x.key === o)!.he;

export function analyseCloset(all: Item[], p: Profile): Insights {
  const items = all;
  const byGroup = { top: 0, bottom: 0, onepiece: 0, outer: 0, shoes: 0, acc: 0 } as Record<GroupKey, number>;
  for (const i of items) byGroup[grp(i)]++;
  const gaps: Gap[] = [];

  // 1. can the closet dress the user for each common occasion in each season?
  const occs: Occasion[] = ['casual', 'work', 'evening'];
  if (items.some(i => i.occasions.includes('event'))) occs.push('event');
  for (const o of occs) {
    const failing: string[] = [];
    const missing = new Set<string>();
    for (const s of SEASON_WX) {
      const r = suggest({ items, occasion: o, weather: s.w, profile: p, history: [], count: 1 });
      if (!r.looks.length) { failing.push(s.he); r.missing.forEach(m => missing.add(m)); }
    }
    if (failing.length) gaps.push({
      key: 'occ-' + o, priority: o === 'casual' ? 1 : 2,
      title: `אין עדיין לוק ל${occHe(o)} ${failing.join(', ')}`,
      detail: missing.size ? `חסר: ${[...missing].join(', ')}.` : 'הפריטים שיש לא מתאימים זה לזה לאירוע הזה.'
    });
  }
  if (!items.some(i => grp(i) === 'outer' && (i.seasons.includes('winter')))) gaps.push({
    key: 'winter-layer', priority: 2, title: 'אין שכבה חמה לחורף', detail: 'מעיל או ז׳קט חם יאפשרו להשתמש בבגדי המעבר גם בימים קרים.'
  });

  // 2. balance: neutrals are what make everything combine
  const neutralShare = items.length ? items.filter(neutral).length / items.length : 0;
  if (items.length >= 6 && neutralShare < 0.35) gaps.push({
    key: 'neutrals', priority: 2, title: 'מעט פריטים ניטרליים',
    detail: `רק ${Math.round(neutralShare * 100)}% מהארון בצבעים ניטרליים. פריטי בסיס בשחור, לבן, בז׳, נייבי או ג׳ינס יחברו בין הפריטים הצבעוניים.`
  });
  const tops = byGroup.top + byGroup.onepiece, bottoms = byGroup.bottom;
  if (bottoms && tops / bottoms > 4) gaps.push({ key: 'ratio', priority: 3, title: 'הרבה חולצות ומעט חלקים תחתונים', detail: 'עוד מכנס או חצאית ניטרליים יכפילו את מספר הלוקים.' });
  if (tops && bottoms / tops > 1.5) gaps.push({ key: 'ratio2', priority: 3, title: 'הרבה חלקים תחתונים ומעט חולצות', detail: 'עוד כמה חולצות בסיס יוסיפו הרבה צירופים.' });

  // 3. personal palette
  let paletteShare: number | null = null;
  const paletteIdeas: { hex: string; name: string }[] = [];
  if (p.season) {
    const face = items.filter(i => grp(i) === 'top' || grp(i) === 'onepiece');
    if (face.length) paletteShare = face.filter(i => ['best', 'neutral'].includes(inPalette(hex(i), p.season!))).length / face.length;
    for (const c of SEASON[p.season].best) {
      if (paletteIdeas.length >= 4) break;
      const name = nameColor(c);
      if (!items.some(i => deltaE(hex(i), c) < 20) && !paletteIdeas.some(x => x.name === name)) paletteIdeas.push({ hex: c, name });
    }
    if (paletteShare !== null && paletteShare < 0.4 && face.length >= 3) gaps.push({
      key: 'palette', priority: 3, title: 'מעט חולצות בצבעים שלך',
      detail: 'כשקונים את החולצה הבאה, כדאי לבחור מהצבעים שמאירים את הפנים שלך.'
    });
  }

  // 4. basics
  const cuts = p.cuts.length ? p.cuts : ['fem', 'masc'];
  const basics = BASICS.filter(b => !b.cuts || cuts.includes(b.cuts)).map(b => ({ he: b.he, have: b.test(items) }));

  // 5. orphans: pieces with nothing that goes with them
  const goes = (a: Item, b: Item) => HARMONY_HE[pairHarmony(hex(a), hex(b))].score >= 0.7 && a.occasions.some(o => b.occasions.includes(o));
  const orphans: Orphan[] = [];
  for (const it of items) {
    const g = grp(it);
    if (g === 'top' && !items.some(b => grp(b) === 'bottom' && goes(it, b))) orphans.push({ item: it, need: 'חלק תחתון בגוון ניטרלי שמתאים לאותו אירוע' });
    if (g === 'bottom' && !items.some(t => grp(t) === 'top' && goes(it, t))) orphans.push({ item: it, need: 'חולצה בגוון ניטרלי או בצבע שכן' });
    if ((g === 'top' || g === 'bottom' || g === 'onepiece') && !items.some(s => grp(s) === 'shoes' && s.occasions.some(o => it.occasions.includes(o))))
      orphans.push({ item: it, need: 'נעליים לאותו אירוע' });
  }

  // 6. never or long not worn (only once the user has been marking what they wear)
  const marking = items.some(i => i.wornDates.length);
  const now = Date.now();
  const unworn = !marking ? [] : items.filter(i => {
    const last = i.wornDates.length ? new Date(i.wornDates[i.wornDates.length - 1] + 'T12:00').getTime() : i.createdAt;
    return now - last > 30 * 864e5;
  });

  gaps.sort((a, b) => a.priority - b.priority);
  return { gaps, basics, orphans, unworn, neutralShare, paletteShare, paletteIdeas, byGroup };
}
