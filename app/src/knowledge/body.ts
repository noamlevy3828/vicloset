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

/** Classifies by circumference ratios (cm). Approximate: the user can always pick another shape. */
export function classifyShape(m: Measurements, set: CutSet): BodyShape | null {
  const top = Math.max(m.chest ?? 0, m.shoulders ?? 0);
  const { waist, hips } = m;
  if (!top || !waist || !hips) return null;
  if (set === 'fem') {
    if (waist >= top * 0.9 && waist >= hips * 0.9) return 'apple';
    if (Math.abs(top - hips) / hips <= 0.05 && waist <= Math.min(top, hips) * 0.75) return 'hourglass';
    if (hips > top * 1.05) return 'pear';
    if (top > hips * 1.05) return 'inverted';
    return 'rectangle';
  }
  if (waist > top) return 'oval';
  if (hips > top * 1.03) return 'triangle';
  const r = top / waist;
  if (r >= 1.25) return 'm-inverted';
  if (r >= 1.08) return 'trapezoid';
  return 'm-rectangle';
}

export const MEASURE_HELP: { key: keyof Measurements; he: string; how: string }[] = [
  { key: 'shoulders', he: 'כתפיים', how: 'היקף סביב החלק הרחב ביותר של הכתפיים' },
  { key: 'chest', he: 'חזה', how: 'היקף סביב החלק המלא ביותר של החזה, מתחת לבתי השחי' },
  { key: 'waist', he: 'מותן', how: 'היקף בחלק הצר ביותר של הגוף, בדרך כלל מעל הטבור' },
  { key: 'hips', he: 'ירכיים', how: 'היקף סביב החלק הרחב ביותר של הישבן' }
];
