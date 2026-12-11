// The Israeli layer: specific occasions, opt-in modesty levels, local climate
// triggers and a hot-climate capsule. From the research report; evidence flags
// as in wear.ts (S sourced, I our estimate, C contested). The Israel-specific
// rows rest mostly on travel, religious and lifestyle sources, so they are
// worded as suggestions.
import type { Occasion } from '../taxonomy';
import type { Ev } from './wear';

export type ModestyLevel = 'none' | 'light' | 'dati' | 'haredi' | 'muslim';

export const MODESTY: { key: ModestyLevel; he: string; desc: string }[] = [
  { key: 'none', he: 'ללא העדפה', desc: 'בלי הגבלות. באירועים שדורשים כיסוי (כותל, כנסייה) האפליקציה תתאים את עצמה.' },
  { key: 'light', he: 'צנוע־קל', desc: 'כתפיים מכוסות, בלי מחשוף עמוק, חצאית או שמלה עד הברך ומטה.' },
  { key: 'dati', he: 'דתי־לאומי', desc: 'שרוול שמכסה מרפק, צווארון סביב עצם הבריח, חצאית שמכסה את הברך גם בישיבה, בדרך כלל מידי.' },
  { key: 'haredi', he: 'חרדי', desc: 'שרוול מעבר למרפק, צווארון גבוה, חצאית ארוכה (כעשרה ס״מ מתחת לברך ויותר), בלי מכנסיים.' },
  { key: 'muslim', he: 'מסורתי מוסלמי', desc: 'שרוול עד שורש כף היד, צווארון גבוה, אורך עד הקרסול, מכנס רחב מתחת לחולצה ארוכה.' }
];
const RANK: Record<ModestyLevel, number> = { none: 0, light: 1, dati: 2, haredi: 3, muslim: 3 };
export const stricter = (a: ModestyLevel, b: ModestyLevel) => (RANK[a] >= RANK[b] ? a : b);

/**
 * Categories that do not meet a modesty level. Item length and sleeves are not
 * recorded, so this filters by category only (I); the note tells the user what to check.
 */
export function modestyBlocks(level: ModestyLevel, fem: boolean): string[] {
  const out: string[] = [];
  if (RANK[level] >= 1) out.push('tank', 'shorts');
  if (RANK[level] >= 2 && fem) out.push('leggings');
  if (level === 'haredi' && fem) out.push('jeans', 'pants', 'sweatpants', 'jumpsuit');
  return out;
}
export const MODESTY_NOTE: Record<ModestyLevel, string> = {
  none: '',
  light: 'כדאי לוודא שהכתפיים מכוסות ושהחצאית מגיעה לברך.',
  dati: 'כדאי לוודא שהשרוולים מכסים את המרפק ושהחצאית מכסה את הברך גם בישיבה.',
  haredi: 'כדאי לוודא שרוול מעבר למרפק, צווארון גבוה וחצאית ארוכה.',
  muslim: 'כדאי לוודא שרוול ארוך, צווארון גבוה ואורך עד הקרסול.'
};

// ---------- specific occasions ----------
export interface Special {
  key: string; he: string; base: Occasion; formality: [number, number]; modesty: ModestyLevel;
  avoidWhite?: boolean; preferWhite?: boolean; subdued?: boolean; interview?: boolean;
  avoidCats?: string[]; tips: string[]; ev: Ev;
}

export const SPECIALS: Special[] = [
  { key: 'wedding', he: 'חתונה', base: 'event', formality: [3, 4], modesty: 'none', avoidWhite: true, ev: 'S',
    tips: ['לא ללבוש לבן, שמנת או שמפניה. גם לבן שבור נראה בתמונות לבן.', 'בארץ חתונות פחות רשמיות מבעולם: לגברים מכנס מחויט וחולצה מספיקים, ז׳קט לא חובה. סניקרס נקיות עם שמלה מקובלות לגמרי.', 'בגן אירועים: עקבים עבים או שטוחות (סטילטו שוקע בדשא), בדים קלים, ושכבה דקה ללילה.'] },
  { key: 'wedding-religious', he: 'חתונה דתית', base: 'event', formality: [3, 4], modesty: 'dati', avoidWhite: true, ev: 'S',
    tips: ['בלי גופיות, שסעים וגזרות צמודות מאוד.', 'לרוב יש הפרדה בישיבה.'] },
  { key: 'bar-mitzvah', he: 'בר/בת מצווה', base: 'event', formality: [3, 3], modesty: 'light', ev: 'I',
    tips: ['בבית הכנסת: כתפיים וברכיים מכוסות. במסיבה: לפי האולם.'] },
  { key: 'brit', he: 'ברית', base: 'work', formality: [2, 3], modesty: 'light', ev: 'I',
    tips: ['אירוע בוקר: סמארט קז׳ואל מסודר.'] },
  { key: 'shabbat', he: 'ארוחת שישי', base: 'casual', formality: [2, 2], modesty: 'none', ev: 'I',
    tips: ['קצת יותר מסודר מיום יום. כדאי להתאים לבית המארח.'] },
  { key: 'synagogue', he: 'בית כנסת', base: 'work', formality: [3, 3], modesty: 'dati', avoidCats: ['shorts', 'tank'], ev: 'I',
    tips: ['לגברים: מכנס ארוך וכיפה. לנשים בבית כנסת אורתודוקסי: שרוול וחצאית מתחת לברך.'] },
  { key: 'rosh-hashana', he: 'ראש השנה', base: 'event', formality: [3, 3], modesty: 'none', preferWhite: true, ev: 'S',
    tips: ['לבן ושמנת הם המסורת בערב החג. השנים האחרונות הביאו גם נצנצים וברק.'] },
  { key: 'yom-kippur', he: 'יום כיפור', base: 'casual', formality: [2, 3], modesty: 'light', preferWhite: true, ev: 'S',
    tips: ['בגדים לבנים.', 'בלי נעלי עור: סניקרס מבד, סנדלים או קרוקס.'] },
  { key: 'shiva', he: 'ביקור שבעה', base: 'work', formality: [2, 2], modesty: 'light', subdued: true, ev: 'S',
    tips: ['יומיומי־צנוע בצבעים שקטים. שחור לא חובה.'] },
  { key: 'funeral', he: 'הלוויה', base: 'work', formality: [2, 3], modesty: 'light', subdued: true, avoidCats: ['shorts', 'tank', 'sandals'], ev: 'I',
    tips: ['צבעים כהים ושקטים, נעליים סגורות, כובע ומים בקיץ.'] },
  { key: 'army', he: 'טקס צבאי', base: 'casual', formality: [2, 2], modesty: 'light', ev: 'I',
    tips: ['נעליים נוחות (חצץ וחול, בלי עקבים דקים), כובע, ושכבה לערב: בצהריים חם ובלילה קר.', 'טקס ליד הכותל: כיסוי מלא, כמו בכותל.'] },
  { key: 'interview', he: 'ראיון עבודה', base: 'work', formality: [3, 3], modesty: 'none', interview: true, avoidCats: ['shorts', 'tank', 'sweatpants', 'hoodie'], ev: 'S',
    tips: ['דרגה אחת מעל מה שלובשים בחברה ביום רגיל.', 'בהייטק: חולצה מכופתרת ומכנס מסודר, בלי עניבה. בעריכת דין ופיננסים: ז׳קט.', 'כחול ואפור נתפסים הכי טוב בראיונות. כתום נתפס הכי פחות מקצועי.'] },
  { key: 'kotel', he: 'כותל', base: 'work', formality: [3, 3], modesty: 'dati', avoidCats: ['shorts', 'tank'], ev: 'S',
    tips: ['כיסוי מהכתפיים ועד מתחת לברך. לגברים כיסוי ראש (יש בכניסה).'] },
  { key: 'church', he: 'כנסייה', base: 'casual', formality: [2, 3], modesty: 'light', avoidCats: ['shorts', 'tank'], ev: 'S',
    tips: ['כתפיים וברכיים מכוסות. כדאי צעיף בתיק.'] },
  { key: 'jerusalem', he: 'טיול בירושלים', base: 'casual', formality: [2, 2], modesty: 'light', ev: 'S',
    tips: ['בשכונות דתיות לבוש צנוע יותר.', 'בערב מתקרר גם בקיץ: שכבה דקה.'] },
  { key: 'beach', he: 'חוף ובריכה', base: 'casual', formality: [1, 1], modesty: 'none', ev: 'S',
    tips: ['בגד ים רק על החוף. בדרך: כיסוי קליל, סנדלים, כובע ומשקפי שמש.'] },
  { key: 'date', he: 'דייט', base: 'evening', formality: [2, 3], modesty: 'none', ev: 'S',
    tips: ['צבע מהפלטה שלך ליד הפנים. אדום לא חובה: הממצא ש״אדום מושך״ לא שוחזר במחקרים גדולים.'] },
  { key: 'tlv-night', he: 'בילוי בתל אביב', base: 'evening', formality: [2, 3], modesty: 'none', ev: 'S',
    tips: ['סמארט קז׳ואל: ג׳ינס כהה או מכנס מחויט, חולצה טובה, סניקרס נקיות או מיולז.'] }
];
export const SPECIAL = Object.fromEntries(SPECIALS.map(x => [x.key, x])) as Record<string, Special>;

// ---------- climate ----------
export interface ClimateTip { he: string; ev: Ev }
/** Local climate triggers (thresholds I). */
export function climateTips(w: { feels: number; min: number; max: number; rain: number; humidity?: number; place?: string }): ClimateTip[] {
  const out: ClimateTip[] = [];
  const m = new Date().getMonth() + 1;
  if (w.feels >= 30 && (w.humidity ?? 70) >= 65) out.push({ he: 'חם ולח: פשתן או כותנה, גזרה רפויה, צבעים בהירים, בלי שכבות.', ev: 'S' });
  else if (w.feels >= 30 && (w.humidity ?? 70) < 35) out.push({ he: 'חם ויבש (אולי שרב): שרוול ארוך ורפוי מבד נושם מגן מהשמש, וכובע ומשקפי שמש.', ev: 'I' });
  if (w.rain >= 50) out.push({ he: 'צפוי גשם: נעליים סגורות ומעיל שעומד במים. לא זמש, ולא מכנס ארוך שנגרר.', ev: 'I' });
  if (/ירושלים|jerusalem/i.test(w.place ?? '') && m >= 4 && m <= 10) out.push({ he: 'בירושלים מתקרר אחרי השקיעה, גם בקיץ: שכבה דקה בתיק.', ev: 'S' });
  if (w.max >= 26 && m >= 5 && m <= 10) out.push({ he: 'במשרד, בקולנוע ובאוניברסיטה המזגן חזק: כדאי שכבה דקה (אוברשירט, קרדיגן או צעיף).', ev: 'I' });
  return out;
}

// ---------- capsule ----------
// Hot-climate capsules of about 33 pieces (Project 333 S; the Israeli split is I).
export const CAPSULE: { fem: { slot: string; items: string }[]; masc: { slot: string; items: string }[] } = {
  fem: [
    { slot: 'חולצות (14)', items: '5 טישירטים (לבן, שחור, אפור, בז׳, צבע אחד), 2 גופיות, 2 חולצות פשתן או כותנה (לבנה, תכלת), 2 בלוזות (אחת חגיגית), בגד גוף או חולצה ארוכה צמודה, סריג דק, סווטשירט' },
    { slot: 'תחתונים (7)', items: '2 ג׳ינסים ישרים (בהיר וכהה), מכנס מחויט, מכנס פשתן, מכנס קצר, חצאית מידי, חצאית מקסי או פליסה' },
    { slot: 'שמלות (3)', items: 'מידי יומיומית, מקסי, ושמלה לא לבנה לערב ולחתונות' },
    { slot: 'שכבות (3)', items: 'ג׳קט ג׳ינס או אוברשירט, בלייזר, ז׳קט קל לגשם ולחורף' },
    { slot: 'נעליים (5)', items: 'סניקרס לבנות, סנדלים שטוחים, סנדלי עקב עבה, מוקסינים או בלרינות, נעל סגורה לגשם' },
    { slot: 'אקססוריז', items: 'צעיף גדול (לכיסוי במקומות קדושים ולמזגן), תיק' }
  ],
  masc: [
    { slot: 'חולצות (14)', items: '6 טישירטים (2 לבנות, שחורה, אפורה, נייבי, זית), 2 פולו, 2 חולצות פשתן, 2 אוקספורד (לבנה, תכלת), סריג דק, קפוצ׳ון' },
    { slot: 'תחתונים (7)', items: '2 ג׳ינסים, 2 צ׳ינו (בז׳, נייבי), מכנס פשתן, 2 מכנסיים קצרים' },
    { slot: 'שכבות (3)', items: 'אוברשירט פשתן, בלייזר לא מובנה, ז׳קט קל' },
    { slot: 'נעליים (5)', items: 'סניקרס לבנות, סנדלים, מוקסינים או נעלי עור, נעלי ריצה או הליכה, נעל בד בלי עור (ליום כיפור)' },
    { slot: 'אקססוריז', items: 'חגורה, כובע, משקפי שמש, כיפה (לפי הצורך)' }
  ]
};

export const CAPSULE_RULES: { he: string; ev: Ev }[] = [
  { he: 'ארון קפסולה: כ־33 פריטים לעונה, כולל נעליים ואקססוריז, בלי הלבשה תחתונה, בגדי שינה ובגדי ספורט.', ev: 'S' },
  { he: 'בערך שתי חולצות לכל חלק תחתון.', ev: 'I' },
  { he: 'עלות ללבישה = המחיר חלקי מספר הפעמים שלובשים. מבחן טוב לפני קנייה: האם אלבש את זה 30 פעם?', ev: 'S' },
  { he: 'פריט שלא נלבש 90 יום הוא מועמד לצאת מהארון.', ev: 'S' },
  { he: 'בחוף הישראלי הקיץ נמשך כחצי שנה (מאי עד אוקטובר), אז רוב הארון צריך להיות קיצי.', ev: 'I' }
];
