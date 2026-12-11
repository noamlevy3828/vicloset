// Everything the app knows about kinds of clothes, in Hebrew, with the
// English prompts the on-device CLIP model is asked about.

export type GroupKey = 'top' | 'bottom' | 'onepiece' | 'outer' | 'shoes' | 'acc';
export type Season = 'summer' | 'mid' | 'winter';
export type Occasion = 'casual' | 'work' | 'evening' | 'sport' | 'event' | 'home';

export const GROUPS: { key: GroupKey; he: string }[] = [
  { key: 'top', he: 'חלק עליון' },
  { key: 'bottom', he: 'חלק תחתון' },
  { key: 'onepiece', he: 'שמלות ואוברולים' },
  { key: 'outer', he: 'שכבה עליונה' },
  { key: 'shoes', he: 'נעליים' },
  { key: 'acc', he: 'אקססוריז' }
];

export interface Category {
  key: string;
  he: string;
  group: GroupKey;
  prompt: string;
  seasons: Season[];
  occasions: Occasion[];
}

export const CATEGORIES: Category[] = [
  { key: 'tshirt', he: 'טישירט', group: 'top', prompt: 'a t-shirt', seasons: ['summer', 'mid'], occasions: ['casual'] },
  { key: 'shirt', he: 'חולצה מכופתרת', group: 'top', prompt: 'a button-up collared shirt', seasons: ['summer', 'mid', 'winter'], occasions: ['work', 'evening'] },
  { key: 'polo', he: 'חולצת פולו', group: 'top', prompt: 'a polo shirt', seasons: ['summer', 'mid'], occasions: ['casual', 'work'] },
  { key: 'tank', he: 'גופייה', group: 'top', prompt: 'a tank top', seasons: ['summer'], occasions: ['casual', 'sport'] },
  { key: 'blouse', he: 'בלוזה', group: 'top', prompt: 'a blouse', seasons: ['summer', 'mid'], occasions: ['work', 'evening'] },
  { key: 'longsleeve', he: 'חולצה ארוכה', group: 'top', prompt: 'a long sleeve top', seasons: ['mid', 'winter'], occasions: ['casual'] },
  { key: 'sweater', he: 'סוודר', group: 'top', prompt: 'a knit sweater', seasons: ['mid', 'winter'], occasions: ['casual', 'work'] },
  { key: 'hoodie', he: 'קפוצ׳ון', group: 'top', prompt: 'a hoodie sweatshirt', seasons: ['mid', 'winter'], occasions: ['casual', 'home'] },
  { key: 'jeans', he: 'ג׳ינס', group: 'bottom', prompt: 'a pair of jeans', seasons: ['summer', 'mid', 'winter'], occasions: ['casual', 'evening'] },
  { key: 'pants', he: 'מכנסיים', group: 'bottom', prompt: 'a pair of trousers', seasons: ['mid', 'winter'], occasions: ['work', 'casual'] },
  { key: 'shorts', he: 'מכנסיים קצרים', group: 'bottom', prompt: 'a pair of shorts', seasons: ['summer'], occasions: ['casual'] },
  { key: 'skirt', he: 'חצאית', group: 'bottom', prompt: 'a skirt', seasons: ['summer', 'mid'], occasions: ['casual', 'work', 'evening'] },
  { key: 'leggings', he: 'טייץ', group: 'bottom', prompt: 'a pair of leggings', seasons: ['mid', 'winter'], occasions: ['sport', 'casual'] },
  { key: 'sweatpants', he: 'מכנסי טרנינג', group: 'bottom', prompt: 'a pair of sweatpants', seasons: ['mid', 'winter'], occasions: ['home', 'sport'] },
  { key: 'dress', he: 'שמלה', group: 'onepiece', prompt: 'a dress', seasons: ['summer', 'mid'], occasions: ['evening', 'event', 'casual'] },
  { key: 'jumpsuit', he: 'אוברול', group: 'onepiece', prompt: 'a jumpsuit', seasons: ['summer', 'mid'], occasions: ['casual', 'evening'] },
  { key: 'suit', he: 'חליפה', group: 'onepiece', prompt: 'a formal suit', seasons: ['mid', 'winter'], occasions: ['event', 'work'] },
  { key: 'jacket', he: 'ג׳קט', group: 'outer', prompt: 'a casual jacket', seasons: ['mid'], occasions: ['casual', 'evening'] },
  { key: 'denimjacket', he: 'ג׳קט ג׳ינס', group: 'outer', prompt: 'a denim jacket', seasons: ['mid'], occasions: ['casual'] },
  { key: 'blazer', he: 'בלייזר', group: 'outer', prompt: 'a blazer', seasons: ['mid', 'winter'], occasions: ['work', 'evening', 'event'] },
  { key: 'coat', he: 'מעיל', group: 'outer', prompt: 'a long winter coat', seasons: ['winter'], occasions: ['casual', 'work'] },
  { key: 'cardigan', he: 'קרדיגן', group: 'outer', prompt: 'a cardigan', seasons: ['mid'], occasions: ['casual', 'work'] },
  { key: 'sneakers', he: 'סניקרס', group: 'shoes', prompt: 'a pair of sneakers', seasons: ['summer', 'mid', 'winter'], occasions: ['casual', 'sport'] },
  { key: 'dressshoes', he: 'נעליים אלגנטיות', group: 'shoes', prompt: 'a pair of leather dress shoes', seasons: ['mid', 'winter'], occasions: ['work', 'event'] },
  { key: 'boots', he: 'מגפיים', group: 'shoes', prompt: 'a pair of boots', seasons: ['winter'], occasions: ['casual', 'evening'] },
  { key: 'sandals', he: 'סנדלים', group: 'shoes', prompt: 'a pair of sandals', seasons: ['summer'], occasions: ['casual'] },
  { key: 'heels', he: 'עקבים', group: 'shoes', prompt: 'a pair of high heels', seasons: ['summer', 'mid', 'winter'], occasions: ['evening', 'event'] },
  { key: 'flats', he: 'נעליים שטוחות', group: 'shoes', prompt: 'a pair of ballet flats or loafers', seasons: ['summer', 'mid'], occasions: ['work', 'casual'] },
  { key: 'bag', he: 'תיק', group: 'acc', prompt: 'a bag', seasons: ['summer', 'mid', 'winter'], occasions: ['casual', 'work', 'evening'] },
  { key: 'hat', he: 'כובע', group: 'acc', prompt: 'a hat or cap', seasons: ['summer', 'winter'], occasions: ['casual'] },
  { key: 'belt', he: 'חגורה', group: 'acc', prompt: 'a belt', seasons: ['summer', 'mid', 'winter'], occasions: ['work', 'casual'] },
  { key: 'scarf', he: 'צעיף', group: 'acc', prompt: 'a scarf', seasons: ['winter'], occasions: ['casual'] },
  { key: 'jewelry', he: 'תכשיט', group: 'acc', prompt: 'a piece of jewelry', seasons: ['summer', 'mid', 'winter'], occasions: ['evening', 'event'] },
  { key: 'watch', he: 'שעון', group: 'acc', prompt: 'a wristwatch', seasons: ['summer', 'mid', 'winter'], occasions: ['work', 'casual'] }
];

export const CAT = Object.fromEntries(CATEGORIES.map(c => [c.key, c])) as Record<string, Category>;

export const PATTERNS: { key: string; he: string; prompt: string }[] = [
  { key: 'solid', he: 'חלק', prompt: 'a plain solid color garment' },
  { key: 'stripes', he: 'פסים', prompt: 'a striped garment' },
  { key: 'checks', he: 'משבצות', prompt: 'a plaid checkered garment' },
  { key: 'floral', he: 'פרחוני', prompt: 'a floral print garment' },
  { key: 'dots', he: 'נקודות', prompt: 'a polka dot garment' },
  { key: 'graphic', he: 'הדפס', prompt: 'a garment with a graphic print or logo' },
  { key: 'animal', he: 'הדפס חיות', prompt: 'a leopard or animal print garment' }
];

export const OCCASIONS: { key: Occasion; he: string; prompt: string }[] = [
  { key: 'casual', he: 'יום יום', prompt: 'casual everyday clothing' },
  { key: 'work', he: 'עבודה', prompt: 'smart business office clothing' },
  { key: 'evening', he: 'יציאה בערב', prompt: 'stylish going out evening clothing' },
  { key: 'event', he: 'אירוע חגיגי', prompt: 'formal elegant clothing for a wedding' },
  { key: 'sport', he: 'ספורט', prompt: 'athletic sportswear' },
  { key: 'home', he: 'בבית', prompt: 'comfortable loungewear' }
];

export const SEASONS: { key: Season; he: string }[] = [
  { key: 'summer', he: 'קיץ' },
  { key: 'mid', he: 'מעבר' },
  { key: 'winter', he: 'חורף' }
];

export const heOf = <T extends { key: string; he: string }>(list: T[], key: string) =>
  list.find(x => x.key === key)?.he ?? key;
