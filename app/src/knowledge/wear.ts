// Fabrics, fit, patterns, shoes and accessories. Distilled from the research
// report (reports/מחקר סטיילינג למאגר הידע.md). Every rule carries an evidence
// flag: S = a cited source states it, I = our synthesis or a threshold to tune,
// C = sources disagree. The engine weights S rules more than I and C rules.

export type Ev = 'S' | 'I' | 'C';

// ---------- fabrics ----------
// Scores 1-5. wrinkle 5 = creases a lot; formality 1 = lounge, 5 = black tie.
// hot: how it does in a coastal Israeli summer (≥27°C, humid).
export type HotFit = 'best' | 'good' | 'ok' | 'poor' | 'no';
export interface Fabric { key: string; he: string; breath: number; warmth: number; wrinkle: number; formality: [number, number]; temp: [number, number]; hot: HotFit; care?: string }

export const FABRICS: Fabric[] = [
  { key: 'linen', he: 'פשתן', breath: 5, warmth: 1, wrinkle: 5, formality: [2, 4], temp: [24, 40], hot: 'best', care: 'מתקמט, וזה חלק מהקסם. גיהוץ כשהוא עוד לח.' },
  { key: 'seersucker', he: 'סירסאקר', breath: 5, warmth: 1, wrinkle: 1, formality: [2, 2], temp: [25, 38], hot: 'best' },
  { key: 'cotton-light', he: 'כותנה דקה (פופלין, וואל)', breath: 4, warmth: 1, wrinkle: 3, formality: [2, 4], temp: [20, 35], hot: 'good' },
  { key: 'chambray', he: 'שמבריי', breath: 4, warmth: 2, wrinkle: 3, formality: [2, 2], temp: [18, 32], hot: 'good' },
  { key: 'oxford', he: 'כותנה אוקספורד', breath: 3, warmth: 2, wrinkle: 3, formality: [2, 3], temp: [15, 30], hot: 'ok' },
  { key: 'jersey', he: 'ג׳רסי (טריקו)', breath: 3, warmth: 2, wrinkle: 2, formality: [1, 2], temp: [18, 35], hot: 'ok' },
  { key: 'lyocell', he: 'ליוסל / טנסל', breath: 5, warmth: 1, wrinkle: 2, formality: [2, 4], temp: [20, 36], hot: 'best' },
  { key: 'viscose', he: 'ויסקוזה', breath: 4, warmth: 1, wrinkle: 4, formality: [2, 4], temp: [22, 36], hot: 'good', care: 'מאבדת חוזק כשהיא רטובה: כביסה עדינה.' },
  { key: 'modal', he: 'מודאל', breath: 4, warmth: 1, wrinkle: 3, formality: [1, 3], temp: [20, 34], hot: 'good' },
  { key: 'chiffon', he: 'שיפון / ג׳ורג׳ט', breath: 4, warmth: 1, wrinkle: 2, formality: [3, 5], temp: [20, 34], hot: 'good' },
  { key: 'openknit', he: 'סריגה פתוחה / קרושה', breath: 5, warmth: 1, wrinkle: 2, formality: [1, 2], temp: [22, 35], hot: 'good' },
  { key: 'silk', he: 'משי', breath: 3, warmth: 2, wrinkle: 3, formality: [4, 5], temp: [18, 30], hot: 'ok', care: 'מראה כתמי זיעה.' },
  { key: 'merino', he: 'צמר מרינו דק', breath: 4, warmth: 2, wrinkle: 1, formality: [2, 3], temp: [12, 30], hot: 'ok' },
  { key: 'denim-light', he: 'ג׳ינס קל', breath: 3, warmth: 2, wrinkle: 2, formality: [1, 2], temp: [16, 30], hot: 'ok' },
  { key: 'denim', he: 'ג׳ינס עבה', breath: 2, warmth: 3, wrinkle: 2, formality: [1, 2], temp: [10, 26], hot: 'poor' },
  { key: 'performance', he: 'בד ספורט נושם', breath: 4, warmth: 1, wrinkle: 1, formality: [1, 1], temp: [20, 38], hot: 'ok' },
  { key: 'polyester', he: 'פוליאסטר', breath: 1, warmth: 2, wrinkle: 1, formality: [1, 4], temp: [12, 24], hot: 'poor' },
  { key: 'satin', he: 'סאטן', breath: 1, warmth: 2, wrinkle: 2, formality: [4, 5], temp: [18, 28], hot: 'poor' },
  { key: 'nylon', he: 'ניילון', breath: 1, warmth: 2, wrinkle: 1, formality: [1, 2], temp: [10, 24], hot: 'poor' },
  { key: 'acrylic', he: 'אקריליק', breath: 2, warmth: 4, wrinkle: 1, formality: [1, 2], temp: [5, 18], hot: 'poor' },
  { key: 'wool', he: 'צמר (חליפות)', breath: 3, warmth: 3, wrinkle: 1, formality: [4, 5], temp: [10, 24], hot: 'poor' },
  { key: 'fineknit', he: 'סריג דק', breath: 3, warmth: 2, wrinkle: 1, formality: [2, 4], temp: [12, 26], hot: 'ok' },
  { key: 'cashmere', he: 'קשמיר', breath: 3, warmth: 5, wrinkle: 1, formality: [3, 4], temp: [0, 16], hot: 'no' },
  { key: 'fleece', he: 'פליז', breath: 2, warmth: 5, wrinkle: 1, formality: [1, 1], temp: [0, 15], hot: 'no' },
  { key: 'corduroy', he: 'קורדרוי', breath: 2, warmth: 4, wrinkle: 2, formality: [2, 3], temp: [5, 18], hot: 'no' },
  { key: 'velvet', he: 'קטיפה', breath: 1, warmth: 4, wrinkle: 3, formality: [4, 5], temp: [5, 18], hot: 'no' },
  { key: 'leather', he: 'עור', breath: 1, warmth: 4, wrinkle: 1, formality: [2, 4], temp: [5, 20], hot: 'no' },
  { key: 'suede', he: 'זמש', breath: 1, warmth: 4, wrinkle: 1, formality: [2, 3], temp: [8, 22], hot: 'no', care: 'לא בגשם.' },
  { key: 'chunkyknit', he: 'סריג עבה', breath: 2, warmth: 5, wrinkle: 1, formality: [1, 2], temp: [0, 15], hot: 'no' }
];
export const FABRIC = Object.fromEntries(FABRICS.map(f => [f.key, f])) as Record<string, Fabric>;

/** Hot and humid by the research threshold (I): feels ≥ 27°C and humidity > 65%. Coast in summer if humidity is unknown. */
export const isHotHumid = (feels: number, humidity?: number) => feels >= 27 && (humidity === undefined ? true : humidity > 65);

/** -1..+1 how well a fabric suits today's temperature. Moisture regain data: ASTM D1909 (S); scores are I. */
export function fabricFit(key: string | undefined, feels: number, humidity?: number): number {
  const f = key ? FABRIC[key] : undefined;
  if (!f) return 0;
  if (isHotHumid(feels, humidity)) return { best: 1, good: 0.5, ok: 0, poor: -0.7, no: -1 }[f.hot];
  if (feels < f.temp[0] - 3) return -0.6;
  if (feels > f.temp[1] + 3) return -0.6;
  return 0.2;
}

export const FABRIC_RULES: { he: string; ev: Ev }[] = [
  { he: 'בקיץ הלח של החוף פשתן הוא הבד הכי טוב: מעביר לחות הרבה יותר מכותנה ופוליאסטר, והקשיחות שלו מרחיקה אותו מהגוף.', ev: 'S' },
  { he: 'פוליאסטר רגיל כמעט לא סופג לחות (0.4% לעומת 8.75% בפשתן). בקיץ עדיף כותנה, פשתן, ליוסל או ויסקוזה.', ev: 'S' },
  { he: 'בחום, גזרה רפויה מבד קשיח נותנת לאוויר לזרום. בגדים צמודים מבד דק נדבקים לגוף.', ev: 'S' },
  { he: 'טישירט לקיץ: 120 עד 160 גרם למ״ר. ג׳ינס לקיץ: 8 עד 10 אונקיות. בחורף: 12 עד 14.', ev: 'S' },
  { he: 'בחורף הישראלי עדיף מעיל שעומד בגשם על פני מעיל עבה מאוד. זמש לא בימי גשם.', ev: 'I' },
  { he: 'שילוב מרקמים: גס עם חלק, מט עם מבריק. למשל סריג עבה עם חצאית משי, או ז׳קט עור עם טישירט.', ev: 'S' },
  { he: 'בד מבריק אחד ביום, עד שניים בערב. מרקם בולט אחד בכל לוק.', ev: 'I' }
];

// ---------- patterns ----------
// Formality 1 (casual) to 5 (formal). Anchors S (Art of Manliness, RMRS, Permanent Style); numbers I.
export const PATTERN_FORMALITY: Record<string, number> = { solid: 5, stripes: 4, checks: 3, dots: 3, floral: 2.5, animal: 2, graphic: 1 };
/** Patterns that read almost as a neutral (C: one low-authority source). */
export const QUIET_PATTERNS = ['stripes'];

export const PATTERN_RULES: { he: string; ev: Ev }[] = [
  { he: 'דוגמה אחת בלוק תמיד עובדת. שתיים עובדות כשהן ממשפחות שונות, בגדלים שונים, ויש להן צבע משותף.', ev: 'S' },
  { he: 'רק דוגמה נועזת אחת בכל לוק. השאר חלק, כדי לעגן אותה.', ev: 'S' },
  { he: 'אף פעם לא פסים על פסים באותו רוחב.', ev: 'S' },
  { he: 'פסים אופקיים לא מרחיבים את כולם: במחקר הם דווקא הצרו והאריכו גוף רזה, ורק בגוף מלא ההשפעה התהפכה. אין סיבה לוותר עליהם מראש.', ev: 'S' },
  { he: 'כדי להאריך את הגזרה: שכבה ארוכה ופתוחה, צבע אחד מכף רגל ועד ראש, או צווארון וי.', ev: 'I' },
  { he: 'עניבה עם דוגמה גדולה מהחולצה. חולצה עם דוגמה זעירה נחשבת כמעט חלקה.', ev: 'S' },
  { he: 'הדפס חיות בחום או שחור, ופסי מלחים בכחול נייבי, מתנהגים כמעט כמו צבע ניטרלי.', ev: 'C' }
];

// ---------- fit ----------
export const FIT_CHECKS: { area: string; he: string; ev: Ev }[] = [
  { area: 'כתפיים', he: 'התפר יושב על עצם הכתף. נמוך יותר רק בגזרה אוברסייז מכוונת.', ev: 'S' },
  { area: 'שרוול חולצה', he: 'מגיע עד מפרק כף היד ומכסה את עצם שורש כף היד.', ev: 'C' },
  { area: 'שרוול קצר', he: 'נגמר באמצע הזרוע העליונה, אלא אם זו גזרה רחבה.', ev: 'S' },
  { area: 'ז׳קט', he: 'מכסה את הישבן, ומשרוול הז׳קט מציץ חצי עד סנטימטר וחצי של חולצה.', ev: 'S' },
  { area: 'ז׳קט מכופתר', he: 'נסגר עם מקום לשתי אצבעות. בלי קפלים בצורת X סביב הכפתור.', ev: 'S' },
  { area: 'מכנסיים', he: 'קפלים אופקיים בישבן = צר מדי. בד שצונח = רחב מדי.', ev: 'S' },
  { area: 'אורך מכנס', he: 'צר: בלי קפל בתחתית או קפל קטן. ישר: קפל קטן עד בינוני. רחב: קפל בינוני עד מלא.', ev: 'S' },
  { area: 'חליפה', he: 'שני כפתורים: סוגרים רק את העליון. שלושה: האמצעי תמיד, העליון לפעמים, התחתון אף פעם. פותחים כשמתיישבים.', ev: 'S' },
  { area: 'עניבה', he: 'הקצה נוגע באבזם החגורה, והרוחב דומה לרוחב הדש של הז׳קט.', ev: 'S' },
  { area: 'הכנסה למכנס', he: 'חולצה שנגמרת באמצע הרוכסן אפשר להשאיר בחוץ. ארוכה מזה: להכניס. האירוע קובע מעל הכול.', ev: 'S' },
  { area: 'נפח', he: 'פריט רחב אחד בלוק, והשאר מוגדר. כשהכול אוברסייז, צריך נקודת הגדרה: הכנסה, חגורה, שורש כף יד או קרסול גלויים.', ev: 'I' },
  { area: 'חצאית ונעל', he: 'מיני: כל נעל פתוחה. מידי: ככל שהחצאית ארוכה, העקב גבוה יותר, או נעליים שטוחות עם מידי רחבה. מקסי: נעל עם נוכחות (פלטפורמה, סנדל עבה, מגף).', ev: 'S' }
];

export const JEANS_CUTS: { key: string; he: string; top: string; shoes: string; less: string }[] = [
  { key: 'skinny', he: 'סקיני', top: 'חולצה ארוכה או רפויה יותר', shoes: 'מגפוני קרסול, בלרינות, סניקרס דקות, עקב', less: '' },
  { key: 'slim', he: 'סלים / מצטמצם', top: 'מוגדרת עד רפויה', shoes: 'סניקרס, מוקסינים, צ׳לסי', less: '' },
  { key: 'straight', he: 'ישר', top: 'הכול הולך', shoes: 'סניקרס, מוקסינים, שטוחות, מגפונים, עקב', less: '' },
  { key: 'bootcut', he: 'מתרחב קל (בוטקאט)', top: 'מוגדרת או מוכנסת', shoes: 'מגפי עקב, פלטפורמות, שטוחות מחודדות', less: 'סניקרס שטוחות ומגושמות' },
  { key: 'flare', he: 'מתרחב', top: 'מוגדרת, מוכנסת או קצרה', shoes: 'פלטפורמות, מגפי עקב, קבקבים', less: 'בלרינות עם מכפלת ארוכה' },
  { key: 'wide', he: 'רגל רחבה', top: 'מוגדרת, קצרה או מוכנסת', shoes: 'עקב, פלטפורמה, סניקרס עבות אם האורך מותאם', less: 'נעליים שטוחות ודקות עם מכפלת שנגררת' },
  { key: 'barrel', he: 'חבית', top: 'מוגדרת או קצרה', shoes: 'בלרינות, מוקסינים, סניקרס דקות, עקב נמוך', less: 'חולצה מגושמת עם נעל מגושמת' },
  { key: 'baggy', he: 'רחב / באגי', top: 'טישירט קופסתית, אוברשירט', shoes: 'סניקרס עבות, נעלי סקייט, מוקסינים', less: 'נעליים אלגנטיות מחודדות' }
];

// ---------- shoes ----------
// Shoe colour vs trouser colour: 2 best, 1 fine, 0 avoid (Bespoke Unit, Sartoro; * cells I).
export type ShoeTone = 'black' | 'darkbrown' | 'tan' | 'burgundy' | 'white';
export type TrouserTone = 'navy' | 'charcoal' | 'grey' | 'black' | 'tan' | 'olive' | 'brown' | 'denim' | 'white';
export const SHOE_TROUSER: Record<TrouserTone, Record<ShoeTone, number>> = {
  navy: { black: 1, darkbrown: 2, tan: 1, burgundy: 2, white: 2 },
  charcoal: { black: 2, darkbrown: 2, tan: 1, burgundy: 2, white: 1 },
  grey: { black: 1, darkbrown: 2, tan: 2, burgundy: 2, white: 2 },
  black: { black: 2, darkbrown: 0, tan: 0, burgundy: 1, white: 2 },
  tan: { black: 0, darkbrown: 2, tan: 2, burgundy: 2, white: 2 },
  olive: { black: 0, darkbrown: 2, tan: 2, burgundy: 1, white: 2 },
  brown: { black: 0, darkbrown: 2, tan: 1, burgundy: 1, white: 1 },
  denim: { black: 1, darkbrown: 2, tan: 2, burgundy: 2, white: 2 },
  white: { black: 1, darkbrown: 2, tan: 2, burgundy: 1, white: 2 }
};

export const SHOE_RULES: { he: string; ev: Ev }[] = [
  { he: 'מכנס נייבי או אפור: נעל חומה כהה או בורדו. מכנס שחור: נעל שחורה.', ev: 'S' },
  { he: 'מכנס בגוון חם (בז׳, זית, חום) לא מסתדר עם נעל שחורה.', ev: 'S' },
  { he: 'נעל בורדו היא הגמישה ביותר. כלל אצבע: הנעל כהה בערך כמו המכנס.', ev: 'S' },
  { he: 'סניקרס עם חליפה: רק נקיות, דקות ומעור, עם מכנס בלי קפל בתחתית. אף פעם לא באירוע עם קוד לבוש רשמי מאוד.', ev: 'S' },
  { he: 'מכנס רחב וקצר חושף את הנעל: סניקרס דקות, מגפון, סנדל עקב, שטוחות מחודדות. מכנס רחב באורך מלא: עקב או פלטפורמה.', ev: 'S' },
  { he: 'נעליים שטוחות מחודדות מאריכות את הרגל.', ev: 'S' }
];

// ---------- accessories ----------
export const ACCESSORY_RULES: { he: string; ev: Ev }[] = [
  { he: 'חגורה ונעליים באותה משפחת צבע של עור. אף פעם לא חגורה חומה עם נעל שחורה. ככל שהאירוע רשמי יותר, ההתאמה חשובה יותר.', ev: 'S' },
  { he: 'חגורת בד או קלועה הולכת חופשי עם סניקרס.', ev: 'I' },
  { he: 'באירוע רשמי: מתכת אחת לכל הלוק (שעון, אבזם, תכשיטים). ביום יום אפשר שתי מתכות, לא באותו מקום.', ev: 'S' },
  { he: 'תכשיט בולט אחד ועוד אחד או שניים פשוטים. שרשרת בולטת הולכת עם עגילים פשוטים.', ev: 'S' },
  { he: 'שעון: עם חליפה שעון דק ואלגנטי; עם ג׳ינס שעון ספורט או שטח. רצועת מתכת מתאימה כמעט לכל דבר.', ev: 'S' },
  { he: 'גרביים: קלאסית בצבע המכנס. היום גם בצבע הנעל. עם מוקסינים או סניקרס בקיץ, גרביים בלתי נראות.', ev: 'S' },
  { he: 'גרבונים שחורים עם נעל סגורה כהה. גרבונים עם סנדלים פתוחים הם בחירה אופנתית נועזת, לא ברירת מחדל.', ev: 'C' },
  { he: 'תיק: בגובה עד 163 ס״מ תיק קטן עד בינוני מובנה. תיק מובנה עם ידיות קצרות נראה רשמי. קלאץ׳ סאטן לערב, לא לעבודה.', ev: 'S' },
  { he: 'משקפי שמש בניגוד לקווי הפנים: לפנים עגולות מסגרת מרובעת, לפנים מרובעות מסגרת עגולה.', ev: 'S' }
];

// ---------- dress codes ----------
export const DRESS_CODES: { key: string; he: string; tailoring: string; dress: string; israel: string }[] = [
  { key: 'blackTie', he: 'ערב רשמי (בלאק טאי)', tailoring: 'טוקסידו, חולצה לבנה, פפיון שחור, נעלי לכה', dress: 'שמלת ערב ארוכה או שמלת קוקטייל חגיגית, סנדלי עקב, קלאץ׳', israel: 'נדיר מאוד' },
  { key: 'cocktail', he: 'קוקטייל / חצי רשמי', tailoring: 'חליפה כהה, אפשר עם מרקם או צבע', dress: 'שמלה עד הברך או מידי, אוברול או חליפת מכנסיים חגיגית', israel: 'חתונת ערב, לנשים' },
  { key: 'businessFormal', he: 'עסקי רשמי', tailoring: 'חליפה כהה, חולצה לבנה או תכלת, עניבה שקטה, נעל שחורה', dress: 'חליפת חצאית או מכנסיים, או שמלה מחויטת עם ז׳קט, נעל סגורה', israel: 'משפטים, פיננסים, ממשלה' },
  { key: 'businessCasual', he: 'עסקי־יומיומי', tailoring: 'בלייזר וצ׳ינו, צווארון פתוח, מוקסינים או נעלי עור', dress: 'מכנס או חצאית עם בלוזה או סריג, שמלה בלי כתפיות דקות', israel: 'רוב המשרדים בארץ' },
  { key: 'smartCasual', he: 'סמארט קז׳ואל', tailoring: 'צ׳ינו או ג׳ינס כהה, חולצה מכופתרת או פולו, אפשר בלייזר, מוקסינים או סניקרס לבנות מעור', dress: 'מכנס מחויט או ג׳ינס כהה עם בלוזה או סריג, סניקרס נקיות או מיולז', israel: 'חתונת ערב לגברים, יציאה בתל אביב' },
  { key: 'casual', he: 'יומיומי', tailoring: 'ג׳ינס או צ׳ינו, טישירט או פולו, סניקרס או סנדלים', dress: 'ג׳ינס, מכנס קצר או חצאית עם טישירט', israel: 'משרדי הייטק' }
];
export const ISRAEL_DRESS_NOTE = 'בישראל מתלבשים בדרך כלל דרגה או שתיים פחות רשמי מהמקובל בעולם. במשרדים הלבוש עסקי־יומיומי, ובהייטק כמעט אין הבדל בין בגדי עבודה לבגדי פנאי.';
