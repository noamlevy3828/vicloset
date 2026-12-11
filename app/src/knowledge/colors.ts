// Fashion colour knowledge: colour harmony between garments, and personal
// colour analysis (12 seasons). Sources: standard colour-wheel theory and the
// common 12-season system used by colour analysts. All hex values are approximate.

export type Hex = string;

// ---------- colour maths ----------
export function hexToLab(hex: Hex): [number, number, number] {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
  const f = (c: number) => (c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92);
  const R = f(n(1)), G = f(n(3)), B = f(n(5));
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  let y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = (v: number) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  x = t(x); y = t(y); z = t(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** Lightness 0-100, chroma (colourfulness) and hue angle in degrees. */
export function lch(hex: Hex) {
  const [L, a, b] = hexToLab(hex);
  return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
}

export function deltaE(a: Hex, b: Hex) {
  const A = hexToLab(a), B = hexToLab(b);
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}

const hueGap = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

/** Neutrals go with almost everything: low chroma, plus denim blue, camel and navy. */
export function isNeutral(hex: Hex) {
  const { L, C, h } = lch(hex);
  if (C < 12) return true;                         // white, black, greys, off-white
  if (C < 30 && h > 40 && h < 95) return true;     // beige, camel, khaki
  if (L < 50 && C < 42 && h > 30 && h < 95) return true; // browns: leather, chocolate, cognac
  if (L < 35 && C < 40 && h > 240 && h < 300) return true; // navy
  if (C < 32 && h > 230 && h < 280 && L > 30 && L < 60) return true; // denim
  return false;
}

export type Harmony = 'neutral' | 'monochrome' | 'analogous' | 'complementary' | 'triadic' | 'clash';

export const HARMONY_HE: Record<Harmony, { he: string; why: string; score: number }> = {
  neutral: { he: 'בסיס ניטרלי', why: 'צבע ניטרלי משתלב כמעט עם כל צבע אחר', score: 0.9 },
  monochrome: { he: 'מונוכרום', why: 'גוונים של אותו צבע יוצרים מראה ארוך ומלוטש', score: 0.85 },
  analogous: { he: 'צבעים שכנים', why: 'צבעים קרובים בגלגל הצבעים יושבים יחד בצורה רגועה', score: 0.8 },
  complementary: { he: 'ניגוד משלים', why: 'צבעים מנוגדים בגלגל הצבעים מבליטים זה את זה; עדיף שאחד מהם יהיה דומיננטי', score: 0.7 },
  triadic: { he: 'שלישייה', why: 'שילוב נועז של צבעים במרחק שווה בגלגל; עובד כשאחד מהם מוביל', score: 0.55 },
  clash: { he: 'ניגוד לא מאוזן', why: 'שני צבעים חזקים במרחק "לא מוגדר" בגלגל נוטים להתחרות זה בזה', score: 0.3 }
};

/** How well two garment colours work together, with the reason in Hebrew. */
export function pairHarmony(a: Hex, b: Hex): Harmony {
  if (isNeutral(a) || isNeutral(b)) return 'neutral';
  const A = lch(a), B = lch(b), g = hueGap(A.h, B.h);
  if (g < 15) return 'monochrome';
  if (g < 45) return 'analogous';
  if (g > 150) return 'complementary';
  if (g > 105 && g < 135) return 'triadic';
  // two soft colours rarely clash; two loud ones do
  return Math.min(A.C, B.C) < 25 ? 'analogous' : 'clash';
}

// ---------- personal colour analysis ----------
export type Season =
  | 'light-spring' | 'warm-spring' | 'bright-spring'
  | 'light-summer' | 'cool-summer' | 'soft-summer'
  | 'soft-autumn' | 'warm-autumn' | 'deep-autumn'
  | 'deep-winter' | 'cool-winter' | 'bright-winter';

export interface SeasonInfo {
  key: Season;
  he: string;
  family: 'אביב' | 'קיץ' | 'סתיו' | 'חורף';
  traits: string;          // what the person typically looks like
  feel: string;            // what the palette does for them
  best: Hex[];             // signature colours
  neutrals: Hex[];
  avoid: Hex[];
  metals: string;
}

export const SEASONS: SeasonInfo[] = [
  { key: 'light-spring', he: 'אביב בהיר', family: 'אביב', traits: 'עור בהיר עם תת־גוון חם, שיער בלונד או חום בהיר, עיניים בהירות',
    feel: 'צבעים בהירים, חמים ורעננים', best: ['#F7C9A9', '#FFB59A', '#F9E07F', '#B7E4C7', '#8FD3D1', '#A9C8F0', '#F4A6B7', '#FFD8A8', '#C7E29B', '#E8B4D8'],
    neutrals: ['#FFF8E7', '#E9D8B9', '#C8B08C', '#8C9AAE'], avoid: ['#000000', '#3B0A45', '#2F4F2F', '#7A0E2A'], metals: 'זהב בהיר, זהב ורוד' },
  { key: 'warm-spring', he: 'אביב חם', family: 'אביב', traits: 'עור זהוב או אפרסקי, שיער בגווני דבש, ג׳ינג׳י או חום זהוב',
    feel: 'צבעים חמים, זוהרים וצלולים', best: ['#FF7F50', '#FFA62B', '#FFD23F', '#9ACD32', '#2EC4B6', '#40B5AD', '#F28C8C', '#E9692C', '#7FBF7F', '#3D9BE9'],
    neutrals: ['#FFF1D6', '#D9B382', '#A67B5B', '#5B4636'], avoid: ['#000000', '#6C7A89', '#B0C4DE', '#C71585'], metals: 'זהב' },
  { key: 'bright-spring', he: 'אביב עז', family: 'אביב', traits: 'ניגודיות גבוהה: שיער כהה או בינוני עם עיניים צלולות ובוהקות, תת־גוון חם־ניטרלי',
    feel: 'צבעים עזים, נקיים ומלאי אנרגיה', best: ['#FF3B3F', '#FF6F59', '#FFC300', '#00A86B', '#00B4D8', '#3A86FF', '#FF4F9A', '#8338EC', '#06D6A0', '#F77F00'],
    neutrals: ['#FFFFFF', '#1B1F3B', '#C9B79C', '#5C5C5C'], avoid: ['#C3B091', '#A89F91', '#9C8AA5', '#B7A99A'], metals: 'זהב מבריק, כסף מבריק' },
  { key: 'light-summer', he: 'קיץ בהיר', family: 'קיץ', traits: 'עור בהיר ורדרד, שיער בלונד אפרפר או חום בהיר, עיניים כחולות או אפורות',
    feel: 'פסטלים קרירים ורכים', best: ['#B5D8EB', '#A7C7E7', '#C3B1E1', '#F4C2C2', '#E6A8D7', '#AEDFD3', '#9FC5E8', '#D8BFD8', '#F7CAC9', '#B0E0E6'],
    neutrals: ['#F8F8FF', '#D6D6D6', '#A3A9B5', '#5D6D7E'], avoid: ['#000000', '#FF8C00', '#8B4513', '#FFD700'], metals: 'כסף, זהב לבן' },
  { key: 'cool-summer', he: 'קיץ קריר', family: 'קיץ', traits: 'עור עם תת־גוון ורוד־כחלחל, שיער חום אפרפר או אפור, ניגודיות בינונית',
    feel: 'צבעים קרירים ומאופקים', best: ['#4F86C6', '#6C8EBF', '#9B59B6', '#C2185B', '#E57399', '#4AA3A2', '#7E9CC7', '#B565A7', '#5B7DB1', '#88A0C8'],
    neutrals: ['#F5F5F5', '#B0B7C3', '#6E7B8B', '#2E3A59'], avoid: ['#FF8C00', '#C68E17', '#8B5A2B', '#9ACD32'], metals: 'כסף, פלטינה' },
  { key: 'soft-summer', he: 'קיץ רך', family: 'קיץ', traits: 'מראה עמום ומתון: שיער חום אפרפר, עיניים ירוקות־אפורות או לוז, ניגודיות נמוכה',
    feel: 'גוונים מעושנים, אבקתיים ועדינים', best: ['#8FA9B8', '#A3B5A6', '#B38B9E', '#C7A0A5', '#7D8BA6', '#9C8AA5', '#6F8F8A', '#B9A7C9', '#A7B3C9', '#8E7F9E'],
    neutrals: ['#EDE8E3', '#BEB6AE', '#8A8580', '#4B4E5A'], avoid: ['#000000', '#FF0000', '#FF8C00', '#FFFF00'], metals: 'כסף מוברש, זהב ורוד עמום' },
  { key: 'soft-autumn', he: 'סתיו רך', family: 'סתיו', traits: 'עור בז׳ חם, שיער חום בינוני או בלונד כהה, עיניים חומות־ירקרקות, ניגודיות נמוכה',
    feel: 'גווני אדמה רכים וחמימים', best: ['#C9A66B', '#B5835A', '#8F9779', '#A3B18A', '#C08081', '#D2A679', '#7C9A92', '#B07D62', '#9E8B6E', '#D8A48F'],
    neutrals: ['#F3E9DC', '#CDB79E', '#8B7765', '#5B5248'], avoid: ['#000000', '#FF1493', '#00BFFF', '#FFFFFF'], metals: 'זהב עמום, ברונזה' },
  { key: 'warm-autumn', he: 'סתיו חם', family: 'סתיו', traits: 'עור זהוב או שזוף חם, שיער ערמוני, ג׳ינג׳י כהה או חום זהוב, עיניים חומות או ירוקות',
    feel: 'צבעי אדמה עשירים וחמים', best: ['#C1440E', '#D2691E', '#DAA520', '#808000', '#556B2F', '#B7410E', '#CC7722', '#8B4513', '#2E8B57', '#A0522D'],
    neutrals: ['#F5DEB3', '#C19A6B', '#6F4E37', '#3E2C23'], avoid: ['#FF69B4', '#B0E0E6', '#C0C0C0', '#000080'], metals: 'זהב, נחושת, ברונזה' },
  { key: 'deep-autumn', he: 'סתיו עמוק', family: 'סתיו', traits: 'שיער כהה וחם, עיניים חומות כהות, עור זית או חום חם, ניגודיות בינונית־גבוהה',
    feel: 'צבעים עמוקים, חמים ועשירים', best: ['#800020', '#8B0000', '#B5651D', '#6B8E23', '#004B49', '#7B3F00', '#CC5500', '#4B5320', '#8E4585', '#C88A3D'],
    neutrals: ['#EFE3CF', '#A0785A', '#4E3B31', '#2B2B2B'], avoid: ['#FFB6C1', '#E0FFFF', '#C0C0C0', '#E6E6FA'], metals: 'זהב עתיק, ברונזה' },
  { key: 'deep-winter', he: 'חורף עמוק', family: 'חורף', traits: 'שיער כהה מאוד, עיניים כהות, ניגודיות גבוהה, תת־גוון קריר־ניטרלי',
    feel: 'צבעים עמוקים, קרירים ודרמטיים', best: ['#000000', '#8B0000', '#4B0082', '#006400', '#00008B', '#800080', '#B22222', '#2F4F4F', '#C71585', '#191970'],
    neutrals: ['#FFFFFF', '#2B2B2B', '#4A4A4A', '#1C1C3C'], avoid: ['#F5DEB3', '#FFDAB9', '#D2B48C', '#F0E68C'], metals: 'כסף, פלטינה, זהב לבן' },
  { key: 'cool-winter', he: 'חורף קריר', family: 'חורף', traits: 'עור עם תת־גוון כחלחל, שיער כהה או אפור כסוף, עיניים כחולות או חומות כהות',
    feel: 'צבעים קרירים, טהורים וחדים', best: ['#0047AB', '#4169E1', '#008080', '#DC143C', '#C2185B', '#6A0DAD', '#00A3AD', '#1E3A8A', '#E30B5C', '#36454F'],
    neutrals: ['#FFFFFF', '#000000', '#808080', '#0B1D3A'], avoid: ['#FF8C00', '#DAA520', '#8B4513', '#F5DEB3'], metals: 'כסף, פלטינה' },
  { key: 'bright-winter', he: 'חורף עז', family: 'חורף', traits: 'ניגודיות גבוהה מאוד: שיער כהה, עור בהיר, עיניים צלולות ובוהקות',
    feel: 'צבעים זוהרים, קרים וחדים', best: ['#FF0000', '#FF1493', '#0000FF', '#00CED1', '#7FFF00', '#9400D3', '#FF00FF', '#1E90FF', '#00FF7F', '#FFD700'],
    neutrals: ['#FFFFFF', '#000000', '#2F2F4F', '#A9A9A9'], avoid: ['#C3B091', '#BC8F8F', '#D2B48C', '#A0522D'], metals: 'כסף מבריק' }
];

export const SEASON = Object.fromEntries(SEASONS.map(s => [s.key, s])) as Record<Season, SeasonInfo>;

/** Is a garment colour inside a season's palette? Neutrals of the season count too. */
export function inPalette(hex: Hex, season: Season): 'best' | 'ok' | 'avoid' | 'neutral' {
  const s = SEASON[season];
  const near = (list: Hex[], d: number) => list.some(c => deltaE(hex, c) < d);
  if (near(s.avoid, 14)) return 'avoid';
  if (near(s.best, 22)) return 'best';
  if (near(s.neutrals, 18) || isNeutral(hex)) return 'neutral';
  return 'ok';
}

// ---------- research layer (reports/מחקר סטיילינג למאגר הידע.md) ----------
// Personal contrast target per season (S, Inside Out Style / Wardrobe app).
export const SEASON_CONTRAST: Record<Season, 'low' | 'medium' | 'high'> = {
  'light-spring': 'low', 'warm-spring': 'medium', 'bright-spring': 'high',
  'light-summer': 'low', 'cool-summer': 'low', 'soft-summer': 'low',
  'soft-autumn': 'low', 'warm-autumn': 'medium', 'deep-autumn': 'high',
  'deep-winter': 'high', 'cool-winter': 'high', 'bright-winter': 'high'
};

/** Outfit contrast from the lightness gap between its pieces (bands S, thresholds I). */
export function outfitContrast(hexes: Hex[]): 'low' | 'medium' | 'high' {
  const Ls = hexes.map(h => lch(h).L);
  const gap = Math.max(...Ls) - Math.min(...Ls);
  return gap < 25 ? 'low' : gap <= 50 ? 'medium' : 'high';
}

export const COLOR_RULES: { he: string; ev: 'S' | 'I' | 'C' }[] = [
  { he: 'עד שלושה צבעים בלוק, כולל נעליים. ארבעה זה לא בהכרח טעות.', ev: 'S' },
  { he: '60/30/10: צבע מוביל על הפריט הגדול, צבע תומך, ונגיעה קטנה בתיק, בנעליים או בצעיף.', ev: 'S' },
  { he: 'ג׳ינס, נייבי, בז׳, חום, אפור, שחור ולבן הם ניטרליים. גם זית, בורדו וירוק יער מתנהגים כמו ניטרליים כהים.', ev: 'I' },
  { he: 'לא לשלב צבע עמום מאוד עם צבע עז מאוד, חוץ מנגיעה קטנה.', ev: 'I' },
  { he: 'הפלטה האישית חשובה בעיקר ליד הפנים (חולצה, צעיף, צווארון). מתחת למותן אפשר להשתחרר.', ev: 'I' },
  { he: 'ניגודיות הלוק כדאי שתתאים לניגודיות שלך: שיער, עור ועיניים עם הבדל גדול בבהירות אוהבים לוק עם ניגוד חזק, והבדל קטן אוהב גוונים קרובים.', ev: 'S' },
  { he: 'אקססוריז יכולים להעלות את הניגודיות של לוק שקט.', ev: 'S' },
  { he: 'כהה יותר, פחות רווי ופחות צבעים = רשמי יותר.', ev: 'I' }
];

export const COLOR_SCIENCE = 'שיטת 12 העונות היא מסורת של יועצות סטיילינג, ואין מחקר שמוכיח שהיא מנבאת אילו צבעים יחמיאו. מה שכן נמצא במחקר: לעור בהיר בחרו צופים גווני כחול, לעור שזוף גווני כתום־אדום, וצבע העיניים השפיע אפילו יותר מצבע העור. לכן כדאי להתייחס לעונה כהמלצה, ולתת למה שאוהבים להכריע.';
export const OLIVE_NOTE = 'עור זיתי (נפוץ בארץ) הוא גוון ירקרק על פני השטח, לא תת־גוון. מתחתיו יכול להיות בסיס חם או קר, ולכן עור זיתי יכול להתאים לקיץ רך, לסתיו או לחורף. מבחן הוורידים לבד לא אמין, במיוחד בעור כהה או זיתי.';
