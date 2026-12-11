// Body shapes and what flatters each. Phrased as what to highlight, never as
// something to hide (see the brand voice). Two sets: cuts made for women's
// bodies and cuts made for men's bodies; the user picks which cuts they wear.

export type CutSet = 'fem' | 'masc';
export type BodyShape =
  | 'hourglass' | 'pear' | 'inverted' | 'rectangle' | 'apple'      // fem
  | 'trapezoid' | 'triangle' | 'm-inverted' | 'm-rectangle' | 'oval'; // masc

export interface ShapeInfo {
  key: BodyShape;
  set: CutSet;
  he: string;
  looks: string;                       // how to recognise it
  goal: string;                        // the styling idea in one line
  widths: [number, number, number];    // shoulders, waist, hips for the silhouette drawing (0..1)
  tips: { area: string; do: string[]; less: string[] }[];
}

export const SHAPES: ShapeInfo[] = [
  // ----- cuts for women's bodies -----
  { key: 'hourglass', set: 'fem', he: 'שעון חול', widths: [0.8, 0.5, 0.8],
    looks: 'כתפיים וירכיים ברוחב דומה, ומותניים צרים בבירור',
    goal: 'לעקוב אחרי הקווים הטבעיים ולהדגיש את המותן',
    tips: [
      { area: 'חלק עליון', do: ['צווארון וי או מעטפת', 'חולצות מותאמות שנכנסות למכנס', 'בדים נופלים'], less: ['חולצות ישרות ורחבות מאוד', 'צווארון גבוה עם בד עבה'] },
      { area: 'חלק תחתון', do: ['מכנסיים בגזרה גבוהה', 'חצאית עיפרון או A', 'ג׳ינס סקיני או ישר עם מותן גבוה'], less: ['מותן נמוכה מאוד', 'כיסים בולטים בירכיים'] },
      { area: 'שמלות', do: ['שמלת מעטפת', 'שמלה מותאמת עם חגורה'], less: ['שמלות שק ישרות'] },
      { area: 'שכבה עליונה', do: ['ז׳קט מותאם במותן', 'מעיל עם חגורה'], less: ['מעילים קופסתיים ארוכים'] }
    ] },
  { key: 'pear', set: 'fem', he: 'אגס', widths: [0.6, 0.5, 0.85],
    looks: 'ירכיים רחבות מהכתפיים, מותן מוגדרת',
    goal: 'למשוך את העין למעלה ולאזן את הכתפיים',
    tips: [
      { area: 'חלק עליון', do: ['צבעים ודוגמאות בחלק העליון', 'צווארון סירה או כתפיים חשופות', 'שרוולים עם נפח'], less: ['חולצות שנגמרות בדיוק בקו הירך הרחב'] },
      { area: 'חלק תחתון', do: ['גוונים כהים ואחידים', 'מכנס מתרחב או רגל רחבה', 'חצאית A'], less: ['מכנסיים צמודים בצבע בהיר עם דוגמה'] },
      { area: 'שמלות', do: ['שמלת A', 'פיט אנד פלייר'], less: ['שמלות צמודות לכל האורך'] },
      { area: 'שכבה עליונה', do: ['ז׳קט שנגמר מעל הירך', 'כתפיות מובנות'], less: ['ז׳קטים ארוכים שנגמרים בקו הירכיים'] }
    ] },
  { key: 'inverted', set: 'fem', he: 'משולש הפוך', widths: [0.88, 0.55, 0.6],
    looks: 'כתפיים או חזה רחבים מהירכיים',
    goal: 'לרכך את קו הכתפיים ולהוסיף נפח למטה',
    tips: [
      { area: 'חלק עליון', do: ['צווארון וי עמוק', 'בדים רכים ונופלים', 'צבעים כהים ואחידים למעלה'], less: ['ריפודי כתפיים', 'שרוולים נפוחים', 'צווארון סירה'] },
      { area: 'חלק תחתון', do: ['מכנסיים רחבים או מתרחבים', 'צבעים בהירים ודוגמאות למטה', 'חצאיות עם נפח'], less: ['מכנסיים צרים מאוד בצבע כהה'] },
      { area: 'שמלות', do: ['שמלה שמתרחבת מהמותן'], less: ['שמלת קולר או כתפיות רחבות'] },
      { area: 'שכבה עליונה', do: ['ז׳קטים רכים בלי ריפוד', 'מעיל שמתרחב למטה'], less: ['ז׳קטים קצרים וקופסתיים'] }
    ] },
  { key: 'rectangle', set: 'fem', he: 'מלבן', widths: [0.7, 0.65, 0.7],
    looks: 'כתפיים, מותן וירכיים ברוחב דומה',
    goal: 'ליצור קימורים ולהגדיר מותן',
    tips: [
      { area: 'חלק עליון', do: ['חולצות עם קפלים או קשירה במותן', 'פפלום', 'שכבות'], less: ['חולצות ישרות לגמרי וארוכות'] },
      { area: 'חלק תחתון', do: ['מכנסי פפרבג', 'חצאיות עם נפח או קפלים', 'ג׳ינס מתרחב'], less: ['גזרות ישרות לגמרי מכף ועד רגל'] },
      { area: 'שמלות', do: ['שמלה עם חגורה', 'שמלת מעטפת'], less: ['שמלות שק בלי מותן'] },
      { area: 'שכבה עליונה', do: ['מעיל עם חגורה', 'ז׳קט קצר'], less: ['ז׳קט ישר וארוך בלי צורה'] }
    ] },
  { key: 'apple', set: 'fem', he: 'תפוח', widths: [0.72, 0.8, 0.7],
    looks: 'אמצע הגוף מלא יותר, רגליים וזרועות דקות יחסית',
    goal: 'להאריך את הגזרה ולהבליט רגליים, צוואר ודקולטה',
    tips: [
      { area: 'חלק עליון', do: ['צווארון וי', 'בדים נופלים', 'חולצות אמפייר שמתרחבות מתחת לחזה'], less: ['בדים נצמדים באזור הבטן', 'חגורה בקו המותן'] },
      { area: 'חלק תחתון', do: ['מכנסיים ישרים או מתרחבים מעט', 'חצאית שמבליטה את הרגליים'], less: ['מכנסיים עם מותן נמוכה'] },
      { area: 'שמלות', do: ['שמלת אמפייר', 'שמלת מעטפת רכה'], less: ['שמלות צמודות באמצע'] },
      { area: 'שכבה עליונה', do: ['ז׳קט פתוח ארוך שיוצר קו אנכי', 'קרדיגן ארוך'], less: ['ז׳קט קצר שנסגר על הבטן'] }
    ] },
  // ----- cuts for men's bodies -----
  { key: 'trapezoid', set: 'masc', he: 'טרפז', widths: [0.85, 0.68, 0.66],
    looks: 'כתפיים וחזה מעט רחבים מהמותן; המבנה הנפוץ והמאוזן',
    goal: 'לשמור על הפרופורציות הטבעיות עם גזרה מותאמת',
    tips: [
      { area: 'חלק עליון', do: ['חולצות בגזרת סלים או רגולר', 'טישירט צמוד מעט', 'סוודרים דקים'], less: ['חולצות גדולות במידה וחצי'] },
      { area: 'חלק תחתון', do: ['מכנס ישר או מתחדד', 'צ׳ינו בגזרה נקייה'], less: ['גזרות רחבות מאוד'] },
      { area: 'שכבה עליונה', do: ['בלייזר מותאם', 'ג׳קט קצר'], less: ['מעילים קופסתיים'] }
    ] },
  { key: 'm-inverted', set: 'masc', he: 'משולש הפוך', widths: [0.95, 0.6, 0.58],
    looks: 'כתפיים וחזה רחבים בבירור ממותן צרה, מבנה אתלטי',
    goal: 'לאזן בין הפלג העליון לתחתון',
    tips: [
      { area: 'חלק עליון', do: ['צווארון וי', 'צבעים כהים למעלה', 'בדים רכים'], less: ['פסים אופקיים רחבים', 'ריפודי כתפיים'] },
      { area: 'חלק תחתון', do: ['מכנסיים ישרים או רחבים מעט', 'צבעים בהירים יותר למטה'], less: ['סקיני צמוד מאוד'] },
      { area: 'שכבה עליונה', do: ['ז׳קט לא מרופד', 'מעיל באורך הירך'], less: ['ז׳קטים קצרים עם כתפיים מובנות'] }
    ] },
  { key: 'm-rectangle', set: 'masc', he: 'מלבן', widths: [0.72, 0.68, 0.68],
    looks: 'כתפיים, מותן וירכיים ברוחב דומה',
    goal: 'להוסיף רוחב בכתפיים וליצור צורת V',
    tips: [
      { area: 'חלק עליון', do: ['שכבות: חולצה מעל טישירט', 'פסים אופקיים', 'כיסי חזה וכתפיות'], less: ['חולצות ארוכות וישרות לגמרי'] },
      { area: 'חלק תחתון', do: ['מכנס מתחדד', 'צבעים כהים'], less: ['מכנסיים רחבים מאוד'] },
      { area: 'שכבה עליונה', do: ['בלייזר עם כתפיים מובנות', 'ג׳קט ג׳ינס או בומבר'], less: ['מעילים רכים בלי מבנה'] }
    ] },
  { key: 'triangle', set: 'masc', he: 'משולש', widths: [0.62, 0.72, 0.8],
    looks: 'ירכיים או מותן רחבים מהכתפיים',
    goal: 'להרחיב את הכתפיים ולהאריך את הגזרה',
    tips: [
      { area: 'חלק עליון', do: ['ז׳קטים מובנים', 'צבעים ודוגמאות למעלה', 'צווארון רחב'], less: ['חולצות צמודות מאוד'] },
      { area: 'חלק תחתון', do: ['מכנס ישר בצבע כהה', 'בלי כיסים בולטים'], less: ['מכנסיים צמודים ובהירים'] },
      { area: 'שכבה עליונה', do: ['בלייזר עם כתפיים', 'ג׳קט באורך הירך'], less: ['ז׳קט קצר מאוד'] }
    ] },
  { key: 'oval', set: 'masc', he: 'אובלי', widths: [0.72, 0.82, 0.72],
    looks: 'אמצע הגוף מלא יותר מהכתפיים והירכיים',
    goal: 'ליצור קו אנכי נקי ולהאריך',
    tips: [
      { area: 'חלק עליון', do: ['צבעים כהים ואחידים', 'פסים אנכיים דקים', 'חולצה מחוץ למכנס בגזרה ישרה'], less: ['בדים נצמדים', 'הדפסים גדולים באמצע'] },
      { area: 'חלק תחתון', do: ['מכנס ישר עם מותן בגובה הטבעי', 'אותו צבע למעלה ולמטה'], less: ['מותן נמוכה'] },
      { area: 'שכבה עליונה', do: ['בלייזר בכפתור אחד', 'ז׳קט פתוח שיוצר קו אנכי'], less: ['ז׳קטים קופסתיים קצרים'] }
    ] }
];

export const SHAPE = Object.fromEntries(SHAPES.map(s => [s.key, s])) as Record<BodyShape, ShapeInfo>;

export interface Measurements { shoulders?: number; chest?: number; waist?: number; hips?: number }

/**
 * Women's cuts: FFIT thresholds (Simmons et al., via Calculator.net; S), on
 * differences in inches. Without a high-hip measurement, spoon and bottom
 * hourglass fold into the nearest shape. Men's cuts: research has no validated
 * test, so these ratio thresholds are our proposal (I). Approximate either
 * way: moving the tape changes the result, so the user can always pick.
 */
export function classifyShape(m: Measurements, set: CutSet): BodyShape | null {
  const { waist, hips } = m;
  if (set === 'fem') {
    const bust = m.chest ?? m.shoulders;
    if (!bust || !waist || !hips) return null;
    const B = bust / 2.54, W = waist / 2.54, H = hips / 2.54;
    if (W >= B * 0.9 && W >= H * 0.9) return 'apple';                       // FFIT lists apple/oval without a rule (I)
    if (B - H <= 1 && H - B < 3.6 && (B - W >= 9 || H - W >= 10)) return 'hourglass';
    if (B - H > 1 && B - H < 10 && B - W >= 9) return 'hourglass';          // top hourglass
    if (H - B >= 3.6 && H - B < 10 && H - W >= 9) return 'hourglass';       // bottom hourglass
    if (H - B >= 3.6) return 'pear';
    if (B - H >= 3.6) return 'inverted';
    return 'rectangle';
  }
  const S = m.shoulders ?? m.chest, C = m.chest ?? m.shoulders;
  if (!S || !C || !waist || !hips) return null;
  if (waist >= C) return 'oval';
  if (hips > S) return 'triangle';
  if (S / waist >= 1.4 || C - waist >= 25) return 'm-inverted';
  if (S / waist >= 1.2) return 'trapezoid';
  return 'm-rectangle';
}

// ---------- proportion modifiers: stack on top of the shape ----------
export type Torso = 'long' | 'short' | 'balanced';
export type Shoulders = 'broad' | 'narrow' | 'balanced';
export type Neck = 'short' | 'long' | 'balanced';
export interface Modifier { key: string; he: string; do: string[]; less: string[]; ev: 'S' | 'I' | 'C' }

export function modifiersFor(p: { heightCm?: number; cuts: CutSet[]; torso?: Torso; shoulders?: Shoulders; neck?: Neck; plus?: boolean; fullBust?: boolean }): Modifier[] {
  const fem = (p.cuts[0] ?? 'fem') === 'fem';
  const out: Modifier[] = [];
  const h = p.heightCm;
  if (h && h < (fem ? 160 : 170)) out.push({ key: 'petite', he: 'גובה נמוך', ev: 'S',
    do: ['מותן גבוהה (לא גבוהה במיוחד)', 'צבע אחד או גוונים קרובים מכף רגל ועד ראש', 'ז׳קטים קצרים או עד המותן', 'נעליים בצבע המכנס', ...(fem ? [] : ['מכנס בלי קפל בתחתית או עם קפל קטן'])],
    less: ['מותן נמוכה', 'מותן גבוהה במיוחד', 'פריטים ענקיים שבולעים את הגוף'] });
  if (h && h >= (fem ? 175 : 185)) out.push({ key: 'tall', he: 'גובה גבוה', ev: 'S',
    do: ['מידי ומקסי', 'אוברולים', 'חלוקת צבעים בין חלק עליון לתחתון', 'שכבות באורך הירך', 'חגורה מעט מעל קו המותן'], less: ['שמלות אוברסייז בלי צורה'] });
  if (p.torso === 'long') out.push({ key: 'longTorso', he: 'פלג גוף עליון ארוך', ev: 'S', do: ['מותן גבוהה', 'ז׳קטים קצרים', 'קו מותן אימפריה'], less: ['מותן נמוכה'] });
  if (p.torso === 'short') out.push({ key: 'shortTorso', he: 'פלג גוף עליון קצר', ev: 'S', do: ['מותן בינונית או נמוכה', 'חולצות ארוכות יותר או מחוץ למכנס', 'צווארון וי או עגול', 'קו מותן נמוך'], less: ['מותן גבוהה במיוחד'] });
  if (p.shoulders === 'broad') out.push({ key: 'broad', he: 'כתפיים רחבות', ev: 'S', do: ['ז׳קטים לא מובנים', 'צווארונים פשוטים'], less: ['כריות כתפיים', 'צווארונים רחבים', 'שרוולים נפוחים'] });
  if (p.shoulders === 'narrow') out.push({ key: 'narrow', he: 'כתפיים צרות', ev: 'S', do: ['כתף מובנית', 'דשים וצווארונים רחבים', 'גולף'], less: [] });
  if (p.plus) out.push({ key: 'plus', he: 'מידות גדולות', ev: 'S', do: ['פריטים מחויטים', 'הגדרת מותן רכה, לא לוחצת', 'מעטפת, A ופפלום', 'בלייזר קצר בכפתור אחד', 'קווים אנכיים בגוונים קרובים'], less: ['חגורה שלוחצת את המותן'] });
  if (p.fullBust) out.push({ key: 'fullBust', he: 'חזה מלא', ev: 'I', do: ['צווארון וי, מעטפת או עגול רחב'], less: ['צווארון גבוה וצמוד', 'כיסים על החזה'] });
  if (p.neck === 'short') out.push({ key: 'shortNeck', he: 'צוואר קצר', ev: 'S', do: ['צווארון וי, עגול רחב, מרובע או כתפיים חשופות', 'צווארון פתוח', 'שרשרת ארוכה'], less: ['צווארון גבוה', 'גולף', 'פפיונים גדולים ליד הצוואר'] });
  if (p.neck === 'long') out.push({ key: 'longNeck', he: 'צוואר ארוך', ev: 'S', do: ['צווארון עגול', 'גולף', 'צווארון נשפך', 'צ׳וקר וצעיפים'], less: [] });
  return out;
}

// ---------- face shape (a tiebreaker, not a rule) ----------
export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'diamond' | 'oblong';
export const FACES: { key: FaceShape; he: string; looks: string; frames: string; earrings: string; necklines: string; hats: string; ev: 'S' | 'I' | 'C' }[] = [
  { key: 'oval', he: 'אובלית', looks: 'מעט ארוכה מרחבה, לסת מעוגלת', frames: 'כמעט הכול; מלבן רחב במיוחד יפה', earrings: 'כמעט הכול', necklines: 'כמעט הכול', hats: 'כמעט הכול', ev: 'S' },
  { key: 'round', he: 'עגולה', looks: 'אורך ורוחב דומים, לסת מעוגלת', frames: 'מרובעות או מלבניות', earrings: 'חישוקים מוארכים ועגילים נופלים', necklines: 'וי, עגול רחב, מרובע; פחות צווארון גבוה', hats: 'כובע עם כתר גבוה; פחות כובע עגול', ev: 'C' },
  { key: 'square', he: 'מרובעת', looks: 'מצח, עצמות לחיים ולסת ברוחב דומה, לסת חדה', frames: 'עגולות או אובליות', earrings: 'חישוקים, אליפסות, עגילים נופלים', necklines: 'צווארון לב ומעוגל; פחות זוויות חדות', hats: 'שוליים של 5 ס״מ ויותר, כתר בינוני', ev: 'S' },
  { key: 'heart', he: 'לב', looks: 'מצח רחב, סנטר צר', frames: 'אובליות, מלבן רך, טייסים', earrings: 'טיפות ונברשות; פחות צמודים', necklines: 'כמעט הכול', hats: 'כובע גרב רפוי, פדורה', ev: 'S' },
  { key: 'diamond', he: 'יהלום', looks: 'עצמות לחיים רחבות, מצח וסנטר צרים', frames: 'רוחב בחלק העליון, קימורים רכים', earrings: 'חישוקים ועגילים נופלים מעוגלים', necklines: 'כמעט הכול', hats: '—', ev: 'S' },
  { key: 'oblong', he: 'מוארכת', looks: 'ארוכה בהרבה מרחבה, קווי צד ישרים', frames: 'מסגרות גבוהות או גדולות', earrings: 'עגילים נופלים קצרים, חישוקים קטנים, צמודים', necklines: 'צווארונים', hats: 'כתר נמוך ומעוגל, שוליים רחבים, כובע גרב נמוך', ev: 'I' }
];
export const FACE = Object.fromEntries(FACES.map(f => [f.key, f])) as Record<FaceShape, (typeof FACES)[number]>;

// ---------- Kibbe (optional style identity) ----------
export const KIBBE_NOTE = 'שיטת קיבי מחלקת אנשים לפי קווים חדים מול רכים ולפי אורך הקו האנכי. אין לה בסיס מחקרי, ויש בה הנחות על גובה ומגדר, אז היא כאן רק להשראה.';

export const MEASURE_HELP: { key: keyof Measurements; he: string; how: string }[] = [
  { key: 'shoulders', he: 'כתפיים', how: 'היקף סביב החלק הרחב ביותר של הכתפיים' },
  { key: 'chest', he: 'חזה', how: 'היקף סביב החלק המלא ביותר של החזה, מתחת לבתי השחי' },
  { key: 'waist', he: 'מותן', how: 'היקף בחלק הצר ביותר של הגוף, בדרך כלל מעל הטבור' },
  { key: 'hips', he: 'ירכיים', how: 'היקף סביב החלק הרחב ביותר של הישבן' }
];
