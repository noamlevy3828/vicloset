// Packing for a trip: plan one outfit per day (plus evenings, events and
// workouts), preferring pieces that are already packed, so the suitcase ends
// up as a small capsule where everything combines.
import type { Item, Profile } from '../db';
import { CAT, type Occasion } from '../taxonomy';
import { suggest } from './engine';
import type { DayWx, Weather } from './weather';

export interface TripPlan { work: number; evening: number; event: number; sport: number }
export interface Outfit { day: number; date: string; occasion: Occasion; itemIds: string[] }
export interface PackResult { outfits: Outfit[]; itemIds: string[]; essentials: string[]; missing: string[] }

const toWx = (d: DayWx, evening = false): Weather => ({
  feels: evening ? d.min + 2 : Math.round((d.min + d.max * 2) / 3), min: d.min, max: d.max, rain: d.rain, he: '', estimated: false, place: ''
});

export function planTrip(items: Item[], profile: Profile, days: DayWx[], plan: TripPlan, abroad: boolean): PackResult {
  const n = days.length;
  const slots: { day: number; occasion: Occasion; evening: boolean }[] = [];
  for (let d = 0; d < n; d++) slots.push({ day: d, occasion: d < plan.work ? 'work' : 'casual', evening: false });
  const extra: [Occasion, number][] = [['event', plan.event], ['evening', plan.evening], ['sport', plan.sport]];
  let k = 0;
  for (const [occ, count] of extra) for (let i = 0; i < count; i++) slots.push({ day: Math.min(n - 1, (k++ * 2 + 1) % Math.max(n, 1)), occasion: occ, evening: occ !== 'sport' });
  slots.sort((a, b) => a.day - b.day || Number(a.evening) - Number(b.evening));

  const packed = new Map<string, number>();       // id -> times used
  const lastUse = new Map<string, number>();      // id -> last day used
  const outfits: Outfit[] = [];
  const missing = new Set<string>();
  const usable = items.filter(i => !i.inLaundry);

  slots.forEach((slot, idx) => {
    const r = suggest({ items: usable, occasion: slot.occasion, weather: toWx(days[slot.day], slot.evening), profile, history: [], count: 8, seed: idx + 1 });
    if (!r.looks.length) { r.missing.forEach(m => missing.add(`${m} (${heOcc(slot.occasion)})`)); return; }
    let best = r.looks[0], bestScore = -Infinity;
    for (const l of r.looks) {
      let s = l.score;
      const key = l.items.map(i => i.id).sort().join('|');
      if (outfits.some(o => [...o.itemIds].sort().join('|') === key)) s -= 3; // never the exact same outfit twice
      for (const it of l.items) {
        const g = CAT[it.category]?.group;
        const used = packed.get(it.id) ?? 0;
        if (used) s += g === 'top' || g === 'onepiece' ? 0 : 1;   // reuse bottoms, shoes and layers
        else s -= g === 'shoes' ? 1.2 : 0.6;                      // every new piece, especially shoes, costs space
        if (g === 'top' || g === 'onepiece') {
          const last = lastUse.get(it.id);
          if (last !== undefined && slot.day - last < 2) s -= 2.5; // not the same shirt two days running
          s -= used * 0.9;
        }
      }
      if (s > bestScore) { bestScore = s; best = l; }
    }
    for (const it of best.items) { packed.set(it.id, (packed.get(it.id) ?? 0) + 1); lastUse.set(it.id, slot.day); }
    outfits.push({ day: slot.day, date: days[slot.day].date, occasion: slot.occasion, itemIds: best.items.map(i => i.id) });
  });

  const max = Math.max(...days.map(d => d.max)), min = Math.min(...days.map(d => d.min));
  const rainy = days.some(d => d.rain >= 50);
  const packedItems = usable.filter(i => packed.has(i.id));
  const faces = packedItems.filter(i => ['top', 'onepiece'].includes(CAT[i.category]?.group ?? '')).length;
  if (outfits.length > 2 * Math.max(faces, 1)) missing.add(`עוד חולצות שמתאימות למזג האוויר שם (מצאתי רק ${faces === 1 ? 'אחת' : faces}, אז הן חוזרות)`);
  if (min <= 7 && !packedItems.some(i => ['coat', 'jacket'].includes(i.category))) missing.add('מעיל חם (קר שם)');
  if (rainy && !packedItems.some(i => ['boots', 'sneakers', 'dressshoes'].includes(i.category))) missing.add('נעליים סגורות לגשם');
  const essentials = [
    `תחתונים × ${n + 1}`,
    max < 26 || plan.work || plan.event ? `גרביים × ${n + 1}` : 'גרביים × 2',
    'פיג׳מה',
    'כלי רחצה וטיפוח',
    'מטען לטלפון',
    ...(abroad ? ['דרכון', 'מתאם לשקע חשמל', 'ביטוח נסיעות'] : []),
    ...(max >= 26 ? ['קרם הגנה', 'משקפי שמש', 'בגד ים', 'כובע'] : []),
    ...(rainy ? ['מטרייה קטנה'] : []),
    ...(min <= 4 ? ['צעיף, כובע גרב וכפפות'] : []),
    ...(plan.sport ? ['בקבוק מים'] : []),
    'תרופות קבועות'
  ];
  return { outfits, itemIds: [...packed.keys()], essentials, missing: [...missing] };
}

const heOcc = (o: Occasion) => ({ casual: 'יום יום', work: 'עבודה', evening: 'ערב', event: 'אירוע', sport: 'ספורט', home: 'בית' })[o];
