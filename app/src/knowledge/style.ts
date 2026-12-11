// Occasions, weather, style personalities, outfit formulas and trends.
// This is the rule base the look engine (phase 3) will read.
import type { Occasion } from '../taxonomy';

// ---------- formality ----------
// 1 = loungewear ... 5 = formal. Each category sits in a formality range.
export const FORMALITY: Record<string, [number, number]> = {
  tshirt: [1, 3], tank: [1, 2], polo: [2, 3], longsleeve: [1, 3], hoodie: [1, 2], sweater: [2, 4],
  shirt: [3, 5], blouse: [3, 5],
  jeans: [2, 3], pants: [3, 5], shorts: [1, 2], skirt: [2, 5], leggings: [1, 2], sweatpants: [1, 1],
  dress: [2, 5], jumpsuit: [2, 4], suit: [4, 5],
  jacket: [2, 3], denimjacket: [2, 3], blazer: [3, 5], coat: [2, 5], cardigan: [2, 4],
  sneakers: [1, 3], dressshoes: [4, 5], boots: [2, 4], sandals: [1, 3], heels: [4, 5], flats: [3, 4],
  bag: [1, 5], hat: [1, 2], belt: [2, 5], scarf: [2, 4], jewelry: [2, 5], watch: [2, 5]
};

export const OCCASION_RULES: Record<Occasion, { level: [number, number]; note: string; avoid: string[] }> = {
  home: { level: [1, 2], note: 'נוחות קודמת לכול, בדים רכים', avoid: ['heels', 'dressshoes', 'blazer'] },
  sport: { level: [1, 2], note: 'בדים נושמים וגמישים, נעלי ספורט', avoid: ['jeans', 'heels', 'dressshoes', 'shirt', 'blazer'] },
  casual: { level: [1, 3], note: 'נוח ומסודר; ג׳ינס, טישירט וסניקרס הם הבסיס', avoid: ['suit'] },
  work: { level: [3, 4], note: 'מסודר ומקצועי; בישראל רוב המשרדים סמארט־קז׳ואל', avoid: ['shorts', 'tank', 'sweatpants', 'leggings', 'hoodie'] },
  evening: { level: [3, 4], note: 'פריט אחד שבולט: בד, צבע או נעל; השאר פשוט', avoid: ['sweatpants', 'hoodie'] },
  event: { level: [4, 5], note: 'חגיגי ומחויט; בחתונות לא לובשים לבן', avoid: ['sneakers', 'shorts', 'hoodie', 'tshirt', 'sweatpants', 'jeans'] }
};

// ---------- weather (feels-like °C) ----------
export const WEATHER_BANDS: { max: number; he: string; layers: number; fabrics: string; tips: string }[] = [
  { max: 12, he: 'קר', layers: 3, fabrics: 'צמר, פליז, דנים עבה', tips: 'שכבה בסיסית, סוודר ומעיל; נעליים סגורות' },
  { max: 18, he: 'קריר', layers: 2, fabrics: 'כותנה עבה, סריג, דנים', tips: 'ז׳קט או סוודר מעל חולצה' },
  { max: 24, he: 'נעים', layers: 2, fabrics: 'כותנה, ג׳רסי', tips: 'שכבה דקה להורדה; בבוקר ובערב מתקרר' },
  { max: 29, he: 'חם', layers: 1, fabrics: 'כותנה דקה, פשתן', tips: 'פריטים קלילים; צבעים בהירים' },
  { max: 99, he: 'חם מאוד', layers: 1, fabrics: 'פשתן, כותנה דקה, ויסקוזה', tips: 'גזרות רפויות ונושמות; להימנע מסינתטי וצמוד' }
];

export const ISRAEL_NOTES = [
  'בקיץ הלחות גבוהה במישור החוף: עדיף פשתן וכותנה על פני פוליאסטר.',
  'משרדים ממוזגים חזק: כדאי שכבה דקה גם ביום חם.',
  'בירושלים ובצפון מתקרר בערב, גם כשבחוף עוד חם.',
  'בשרב: בגדים בהירים ורפויים, כובע, ונעליים פתוחות כשמתאים.',
  'בחורף הגשמים קצרים וחזקים: מעיל עם ברדס ונעליים שלא נרטבות.'
];

// ---------- style personalities ----------
export const STYLES: { key: string; he: string; desc: string }[] = [
  { key: 'minimal', he: 'מינימליסטי', desc: 'קווים נקיים, צבעים ניטרליים, מעט אקססוריז' },
  { key: 'classic', he: 'קלאסי', desc: 'פריטים נצחיים: חולצה מכופתרת, בלייזר, ג׳ינס כהה' },
  { key: 'smart-casual', he: 'סמארט קז׳ואל', desc: 'מסודר אבל נינוח, מתאים גם למשרד וגם לבר' },
  { key: 'street', he: 'סטריט', desc: 'סניקרס, אוברסייז, קפוצ׳ונים והדפסים' },
  { key: 'sporty', he: 'ספורטיבי', desc: 'אתלז׳ר, בדים נושמים, נוחות מעל הכול' },
  { key: 'boho', he: 'בוהו', desc: 'בדים זורמים, הדפסים, גווני אדמה ופרינג׳' },
  { key: 'romantic', he: 'רומנטי', desc: 'פרחוני, תחרה, צבעים רכים וקפלים' },
  { key: 'edgy', he: 'אדג׳י', desc: 'עור, שחור, מגפיים ופרטים מתכתיים' },
  { key: 'preppy', he: 'פרפי', desc: 'פולו, משבצות, סוודרים על הכתפיים, מוקסינים' }
];

// ---------- outfit formulas ----------
// Slots the engine fills. "group" refers to taxonomy groups; extra rules say what to balance.
export const FORMULAS: { key: string; he: string; slots: string[][]; rule: string }[] = [
  { key: 'basic', he: 'עליון + תחתון + נעליים', slots: [['top'], ['bottom'], ['shoes']], rule: 'אם העליון רפוי, התחתון צמוד יותר, ולהפך' },
  { key: 'layered', he: 'עליון + שכבה + תחתון + נעליים', slots: [['top'], ['outer'], ['bottom'], ['shoes']], rule: 'השכבה העליונה פתוחה יוצרת קו אנכי ומאריכה' },
  { key: 'onepiece', he: 'שמלה או אוברול + נעליים', slots: [['onepiece'], ['shoes']], rule: 'שכבה עליונה כשקר; אקססורי אחד מבליט' },
  { key: 'onepiece-layer', he: 'שמלה או אוברול + שכבה + נעליים', slots: [['onepiece'], ['outer'], ['shoes']], rule: 'ז׳קט קצר מעל שמלה ארוכה שומר על פרופורציות' }
];

export const STYLING_RULES = [
  'שלושה צבעים לכל היותר בלוק אחד, לא כולל ניטרליים.',
  'פריט אחד בולט בכל לוק: צבע, דוגמה או בד מיוחד. השאר תומך בו.',
  'נפח למעלה מתאזן בגזרה צמודה למטה, ולהפך.',
  'דוגמה אחת בכל לוק; שתי דוגמאות עובדות רק כשאחת קטנה והשנייה גדולה ויש להן צבע משותף.',
  'חגורה ונעליים באותו גוון חום או שחור נראות מכוונות.',
  'מונוכרום (אותו צבע בגוונים שונים) מאריך את הגזרה.',
  'ג׳ינס כהה מתפקד כמעט כמו מכנס מחויט; ג׳ינס בהיר הוא יומיומי.',
  'כשהלוק פשוט, אקססורי אחד (שעון, תכשיט, תיק) משדרג אותו.'
];

// ---------- trends ----------
// From the research report (Pantone, Who What Wear, Vogue, Net-a-Porter, MR PORTER; 2026).
// Hex values are approximations (I). No Israeli trend source was found. Update each season.
export const TRENDS = {
  updated: '2026-12',
  note: 'מגמות מהעולם לשנת 2026. אין מקור ישראלי, וטרנדים מתחלפים מהר: כדאי לבנות על בסיס קבוע ולהוסיף טרנד אחד.',
  colors: [
    { he: 'כחול קובלט', hex: '#0047AB' }, { he: 'טורקיז', hex: '#30D5C8' }, { he: 'אדום עגבנייה', hex: '#D2382B' },
    { he: 'ירוק בקבוק', hex: '#0B4F3C' }, { he: 'אוקר', hex: '#C68E17' }, { he: 'חציל', hex: '#4B2840' },
    { he: 'שוקולד', hex: '#4E342E' }, { he: 'חול', hex: '#D8C3A5' }, { he: 'לבן ״קלאוד דנסר״ (צבע השנה)', hex: '#F0EEE9' }
  ],
  pieces: [
    'ג׳ינס נקי: ישר, בוטקאט ומותן בינונית־גבוהה', 'מכנסיים ברגל רחבה ובגזרת חבית', 'חייטות רכה וסטים תואמים',
    'שמלות עם כיווצים ודרייפ', 'שכבות שקופות (טרנד חולף)', 'סריגים עבים בחום, טאופ ושמנת', 'חולצת רוכסן רבע (קוורטר־זיפ)',
    'סניקרס רטרו דקות', 'משבצות וטרטן לחורף', 'חליפת חצאית', 'צעיפי סאטן וצעיפים עם גדילים'
  ],
  lasting: ['ג׳ינס ישר או רחב', 'חייטות רכה', 'ניטרליים חמים', 'סריגים', 'סניקרס רטרו דקות', 'צעיף משי'],
  fleeting: ['ירוק ליים', 'שכבות אורגנזה שקופות', 'פרווה בולטת', 'מראה גותי רומנטי'],
  warning: 'צבע השנה הוא לבן: בחתונה הוא עדיין נחשב לבן, אז לא כאורחים.'
};
