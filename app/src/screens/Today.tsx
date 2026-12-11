import { SPECIALS } from '../knowledge/israel';
import { useEffect, useMemo, useState } from 'react';
import { db, getProfile, newId, saveSettings, today, type Item, type Look, type Profile, type Settings } from '../db';
import { say } from '../i18n';
import { OCCASIONS, type Occasion } from '../taxonomy';
import { BOX, ORDER, groupOf, shareLook } from '../share';
import { Avatar } from '../tryon/Avatar';
import { TryOnView } from '../tryon/TryOnView';
import { suggest, type Suggestion } from '../knowledge/engine';
import { CITIES, estimateWeather, getWeather, myPlace, type Weather } from '../knowledge/weather';
import { Icon, useBlobUrl, useLive } from '../ui';
import type { Route } from '../App';

const DAY_OCCASIONS: Occasion[] = ['casual', 'work', 'evening', 'event', 'sport', 'home'];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב';
}

export function Today({ settings, go, notify }: { settings: Settings; go: (r: Route) => void; notify: (m: string) => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const items = useLive(() => db.items.toArray(), [], null as Item[] | null);
  const profile = useLive<Profile | null>(() => getProfile(), [], null);
  const history = useLive(() => db.looks.toArray(), [], [] as Look[]);
  const [occasion, setOccasion] = useState<Occasion>('casual');
  const [special, setSpecial] = useState('');
  const [weather, setWeather] = useState<Weather>(() => estimateWeather());
  const [askPlace, setAskPlace] = useState(false);
  const [seed, setSeed] = useState(0);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    let live = true;
    if (settings.place) getWeather(settings.place).then(w => live && setWeather(w));
    return () => { live = false; };
  }, [settings.place]);

  // computed when the occasion, weather or seed changes; liking or wearing a look
  // updates the database but does not reshuffle the cards on screen
  const ready = !!items && !!profile;
  const result = useMemo(() => (ready ? suggest({ items: items!, occasion, weather, profile: profile!, history, seed, special: special || undefined }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, items?.length, occasion, special, weather, seed]);

  if (!items || !profile) return null;

  const useMine = async () => {
    setLocating(true);
    try { await saveSettings({ place: await myPlace() }); setAskPlace(false); }
    catch { notify('לא הצלחתי לקבל מיקום. אפשר לבחור עיר.'); }
    setLocating(false);
  };

  return (
    <main className="page">
      <div className="topbar">
        <div>
          <h1 className="title">{greeting()}</h1>
          <p className="sub">{s('מה לובשים היום?', 'מה לובשים היום?', 'מה לובשים היום?')}</p>
        </div>
        <button className="wx" onClick={() => setAskPlace(v => !v)} aria-expanded={askPlace} aria-label={`מזג האוויר: ${weather.feels} מעלות, ${weather.he}. לשינוי מיקום`}>
          <b>{weather.feels}°</b>
          <span>{weather.estimated ? (settings.place ? 'אין חיבור' : 'לבחור מקום') : `${weather.he} · ${weather.place}`}</span>
        </button>
      </div>

      {askPlace && (
        <section className="panel">
          <b>{s('איפה אתה היום?', 'איפה את היום?', 'איפה אתם היום?')}</b>
          <p className="small">התחזית מגיעה מ־Open-Meteo, שירות חינמי. נשלח רק מיקום מעוגל, בלי שום פרט אחר.</p>
          <button className="btn secondary" onClick={useMine} disabled={locating}>{locating ? 'מאתר…' : 'לפי המיקום שלי'}</button>
          <div className="chips">
            {CITIES.map(c => (
              <button key={c.label} className={`chip ${settings.place?.label === c.label ? 'on' : ''}`} aria-pressed={settings.place?.label === c.label}
                onClick={async () => { await saveSettings({ place: c }); setAskPlace(false); }}>{c.label}</button>
            ))}
          </div>
        </section>
      )}

      <div className="chips" role="radiogroup" aria-label="לאן יוצאים">
        {DAY_OCCASIONS.map(o => (
          <button key={o} role="radio" aria-checked={occasion === o} className={`chip ${occasion === o ? 'on' : ''}`} onClick={() => { setOccasion(o); setSpecial(''); setSeed(0); }}>
            {OCCASIONS.find(x => x.key === o)!.he}
          </button>
        ))}
      </div>
      <div className="chips scroll" role="radiogroup" aria-label="אירוע מיוחד" style={{ marginTop: 8 }}>
        <span className="small" style={{ alignSelf: 'center', whiteSpace: 'nowrap' }}>או בדיוק:</span>
        {SPECIALS.map(x => (
          <button key={x.key} role="radio" aria-checked={special === x.key} className={`chip sm ${special === x.key ? 'on' : ''}`}
            onClick={() => { const on = special !== x.key; setSpecial(on ? x.key : ''); setOccasion(on ? x.base : 'casual'); setSeed(0); }}>
            {x.he}
          </button>
        ))}
      </div>

      {result && <p className="small wxtip">{weather.estimated && !settings.place ? 'עוד לא בחרת מקום, אז זו הערכה לפי העונה. ' : ''}{result.tip}</p>}
      {result && result.notes.length > 0 && (
        <ul className="list small notes" aria-label="טיפים להיום">{result.notes.map(n => <li key={n}>{n}</li>)}</ul>
      )}

      {items.length === 0 ? (
        <div className="empty">
          <b>עוד אין בגדים בארון</b>
          <p className="sub">{s('צלם', 'צלמי', 'מצלמים')} כמה פריטים: חולצה, מכנס ונעליים מספיקים ללוק ראשון.</p>
          <button className="btn primary" onClick={() => go({ name: 'add' })}>{Icon.camera()}להוסיף פריטים</button>
        </div>
      ) : result && result.looks.length === 0 ? (
        <div className="empty">
          <b>חסרים פריטים ללוק {special ? SPECIALS.find(x => x.key === special)!.he : OCCASIONS.find(x => x.key === occasion)!.he}</b>
          <p className="sub">{result.missing.length ? `כדי להרכיב לוק ${s('תוסיף', 'תוסיפי', 'כדאי להוסיף')}: ${result.missing.join(', ')}.` : 'נסו אירוע אחר, או הוציאו פריטים מהכביסה.'}</p>
          <button className="btn primary" onClick={() => go({ name: 'add' })}>{Icon.camera()}להוסיף פריט</button>
        </div>
      ) : result && (
        <>
          {result.looks.map(l => <LookCard key={l.key + seed} look={l} occasion={occasion} s={s} notify={notify} profile={profile} />)}
          {result.missing.length > 0 && <p className="small">כדי לקבל עוד אפשרויות כדאי להוסיף לארון: {result.missing.join(', ')}.</p>}
          <button className="btn secondary block" onClick={() => { setSeed(x => x + 1); scrollTo({ top: 0, behavior: 'smooth' }); }}>עוד רעיונות</button>
        </>
      )}
      {items.length > 0 && (
        <button className="panel entry" onClick={() => go({ name: 'pack' })}>
          <b>נוסעים?</b><span className="small">רשימת אריזה לפי היעד, התאריכים ומזג האוויר שם.</span>
        </button>
      )}
    </main>
  );
}

function LookCard({ look, occasion, s, notify, profile }: { look: Suggestion; occasion: Occasion; s: (m: string, f: string, p: string) => string; notify: (m: string) => void; profile: Profile }) {
  const [view, setView] = useState<'collage' | 'figure' | 'me'>('collage');
  const [state, setState] = useState<'none' | 'liked' | 'hidden' | 'worn'>('none');
  const save = async (patch: Partial<Look>) => {
    const ids = look.items.map(i => i.id);
    const existing = (await db.looks.where('date').equals(today()).toArray()).find(l => l.itemIds.join() === ids.join());
    if (existing) await db.looks.update(existing.id, patch);
    else await db.looks.add({ id: newId(), createdAt: Date.now(), date: today(), occasion, itemIds: ids, liked: 0, worn: false, ...patch });
  };
  if (state === 'hidden') return null;
  return (
    <article className="look">
      {view === 'collage' && <Collage items={look.items} />}
      {view === 'figure' && <div className="figure-stage"><Avatar profile={profile} items={look.items} size={170} /></div>}
      {view === 'me' && profile.bodyPhoto && profile.bodyPose && <TryOnView photo={profile.bodyPhoto} pose={profile.bodyPose} mask={profile.bodyMask} items={look.items} />}
      <div className="viewtabs" role="radiogroup" aria-label="תצוגה">
        {([['collage', 'קולאז׳'], ['figure', 'על דמות'], ...(profile.bodyPhoto && profile.bodyPose ? [['me', 'עליי']] : [])] as [typeof view, string][]).map(([k, he]) => (
          <button key={k} role="radio" aria-checked={view === k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{he}</button>
        ))}
      </div>
      <div className="look-body">
        <div className="sec-row"><h2 className="h2">{look.title}</h2>{state === 'worn' && <span className="tag-ai">לבשת היום</span>}</div>
        <p className="small" style={{ color: 'var(--vc-ink)' }}>{look.items.map(i => i.name).join(' · ')}</p>
        {look.reasons.length > 0 && <ul className="list why">{look.reasons.map(r => <li key={r}>{r}</li>)}</ul>}
        <div className="row look-actions">
          <button className="btn primary" disabled={state === 'worn'} onClick={async () => {
            await save({ worn: true, liked: 1 });
            const d = today();
            await db.transaction('rw', db.items, async () => {
              for (const it of look.items) {
                const cur = await db.items.get(it.id);
                if (cur && !cur.wornDates.includes(d)) await db.items.update(it.id, { wornDates: [...cur.wornDates, d] });
              }
            });
            setState('worn'); notify(s('נרשם. תהנה!', 'נרשם. תהני!', 'נרשם. תהנו!'));
          }}>{Icon.check(16)}{s('לבשתי היום', 'לבשתי היום', 'לבשנו היום')}</button>
          <button className="icon-btn" aria-label="לשמור את הלוק" aria-pressed={state === 'liked' || state === 'worn'} onClick={async () => { await save({ liked: 1 }); setState('liked'); notify('הלוק נשמר'); }}>{Icon.heart(22, state === 'liked' || state === 'worn')}</button>
          <button className="icon-btn" aria-label="לשתף את הלוק" onClick={async () => { const r = await shareLook(look.items, 'הלוק שלי להיום'); if (r === 'downloaded') notify('התמונה נשמרה בהורדות'); }}>{Icon.share(21)}</button>
          <button className="btn ghost" onClick={async () => { await save({ liked: -1 }); setState('hidden'); notify('הבנתי, לא אציע אותו שוב'); }}>לא בשבילי</button>
        </div>
      </div>
    </article>
  );
}

// Flat-lay collage: pieces placed where they sit on the body (same layout as the shared image).
export function Collage({ items, small = false }: { items: Item[]; small?: boolean }) {
  const sorted = [...items].sort((a, b) => ORDER.indexOf(groupOf(a)) - ORDER.indexOf(groupOf(b)));
  return (
    <div className={`collage ${small ? 'sm' : ''}`} role="img" aria-label={`קולאז׳: ${items.map(i => i.name).join(', ')}`}>
      {sorted.map(it => <Piece key={it.id} item={it} />)}
    </div>
  );
}

function Piece({ item }: { item: Item }) {
  const url = useBlobUrl(item.image);
  const b = BOX[groupOf(item)];
  if (!url) return null;
  return <img className={`piece ${item.cutout ? '' : 'boxed'}`} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }} src={url} alt="" />;
}
