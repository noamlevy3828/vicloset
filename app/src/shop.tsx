// Links from a wardrobe recommendation to a store's own search results.
// Plain search links only: no tracking, affiliate or referral parameters, and
// nothing about the user is sent. The store sees the search words only when
// the user taps a link (rel="noreferrer" also hides which page it came from).
// URL patterns were checked on 2026-12-11 (see reports/); SHEIN and ASOS
// expect English queries, Israeli stores accept Hebrew.

export interface ShopQuery { he: string; en: string }
type Cut = 'fem' | 'masc' | undefined;

interface Store { key: string; name: string; lang: 'he' | 'en'; url: (q: string) => string }
const enc = encodeURIComponent;

export const STORES: Store[] = [
  { key: 'terminalx', name: 'Terminal X', lang: 'he', url: q => `https://www.terminalx.com/catalogsearch/result?q=${enc(q)}` },
  { key: 'castro', name: 'Castro', lang: 'he', url: q => `https://www.castro.com/catalogsearch/result/?q=${enc(q)}` },
  { key: 'fox', name: 'FOX', lang: 'he', url: q => `https://fox.co.il/search?q=${enc(q)}` },
  { key: 'zara', name: 'ZARA', lang: 'he', url: q => `https://www.zara.com/il/he/search?searchTerm=${enc(q)}` },
  { key: 'shein', name: 'SHEIN', lang: 'en', url: q => `https://il.shein.com/pdsearch/${enc(q)}/` },
  { key: 'asos', name: 'ASOS', lang: 'en', url: q => `https://www.asos.com/search/?q=${enc(q)}` }
];

/** Adds the department when the user wears one set of cuts. */
function withCut(q: ShopQuery, cut: Cut): ShopQuery {
  if (!cut) return q;
  return { he: `${q.he} ${cut === 'fem' ? 'נשים' : 'גברים'}`, en: `${cut === 'fem' ? 'women' : 'men'} ${q.en}` };
}

export function cutOf(cuts: string[]): Cut {
  return cuts.length === 1 ? (cuts[0] as Cut) : undefined;
}

export function ShopLinks({ q, cut, label = 'לחפש בחנויות' }: { q: ShopQuery; cut?: Cut; label?: string }) {
  const full = withCut(q, cut);
  return (
    <div className="shoplinks">
      <span className="small">{label}:</span>
      {STORES.map(s => (
        <a key={s.key} className="shoplink" href={s.url(s.lang === 'he' ? full.he : full.en)} target="_blank" rel="noopener noreferrer"
          aria-label={`לחפש ${q.he} ב־${s.name} (נפתח בחלון חדש)`}>{s.name}</a>
      ))}
    </div>
  );
}
