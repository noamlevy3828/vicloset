import { useEffect, useState } from 'react';
import { db, getProfile, newId, today, type Item, type Settings, type Trip } from '../db';
import { say } from '../i18n';
import { OCCASIONS } from '../taxonomy';
import { CITIES, searchPlaces, tripWeather, type Destination } from '../knowledge/weather';
import { planTrip, type TripPlan } from '../knowledge/pack';
import { Icon, useBlobUrl, useLive } from '../ui';
import { Collage } from './Today';
import type { Route } from '../App';

const fmt = (d: string) => d.split('-').reverse().slice(0, 2).join('/');
const WEEKDAY = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const dayName = (d: string) => `יום ${WEEKDAY[new Date(d + 'T12:00').getDay()]} ${fmt(d)}`;
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return today(d); };

export function Pack({ settings, go, back }: { settings: Settings; go: (r: Route) => void; back: () => void }) {
  const trips = useLive(() => db.trips.orderBy('createdAt').reverse().toArray(), [], null as Trip[] | null);
  const [creating, setCreating] = useState(false);
  if (!trips) return null;
  const trip = trips[0];
  if (!trip || creating) return <NewTrip settings={settings} back={trip ? () => setCreating(false) : back} done={() => setCreating(false)} />;
  return <TripView trip={trip} settings={settings} go={go} back={back} onNew={() => setCreating(true)} />;
}

function Stepper({ label, value, set, min = 0, max }: { label: string; value: number; set: (n: number) => void; min?: number; max: number }) {
  return (
    <div className="stepper">
      <span>{label}</span>
      <div>
        <button className="icon-btn" aria-label={`פחות ${label}`} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
        <b aria-live="polite">{value}</b>
        <button className="icon-btn" aria-label={`עוד ${label}`} disabled={value >= max} onClick={() => set(value + 1)}>+</button>
      </div>
    </div>
  );
}

function NewTrip({ settings, back, done }: { settings: Settings; back: () => void; done: () => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Destination[]>([]);
  const [place, setPlace] = useState<Destination | null>(null);
  const [start, setStart] = useState(tomorrow());
  const [days, setDays] = useState(4);
  const [plan, setPlan] = useState<TripPlan>({ work: 0, evening: 1, event: 0, sport: 0 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (place && place.label === q) return;
    const t = setTimeout(() => { searchPlaces(q).then(setResults).catch(() => setResults([])); }, 350);
    return () => clearTimeout(t);
  }, [q, place]);

  const make = async () => {
    if (!place) return;
    setBusy(true); setErr('');
    try {
      const [items, profile, wx] = await Promise.all([db.items.toArray(), getProfile(), tripWeather(place, start, days)]);
      const r = planTrip(items as Item[], profile, wx.days, plan, place.abroad);
      await db.trips.add({ id: newId(), createdAt: Date.now(), place, start, days, plan, wx, ...r, checked: [] });
      done();
    } catch { setErr('משהו השתבש. נסו שוב.'); }
    setBusy(false);
  };
  const setP = (k: keyof TripPlan) => (n: number) => setPlan(p => ({ ...p, [k]: n }));

  return (
    <main className="page">
      <div className="topbar"><button className="icon-btn" onClick={back} aria-label="חזרה">{Icon.back()}</button><h1 className="title" style={{ fontSize: 26 }}>רשימת אריזה</h1><span style={{ width: 44 }} /></div>
      <p className="sub">{s('ספר לי לאן ולכמה זמן, ואני אבנה מזוודה קטנה שהכול בה מתחבר.', 'ספרי לי לאן ולכמה זמן, ואני אבנה מזוודה קטנה שהכול בה מתחבר.', 'לאן ולכמה זמן? אבנה מזוודה קטנה שהכול בה מתחבר.')}</p>

      <div className="field">
        <label htmlFor="dest" className="label">לאן?</label>
        <input id="dest" className="input" value={q} placeholder="עיר או מדינה, בעברית או באנגלית" autoComplete="off"
          onChange={e => { setQ(e.target.value); setPlace(null); }} />
        {!place && results.length > 0 && (
          <div className="opts" role="listbox" aria-label="תוצאות">
            {results.map(r => (
              <button key={`${r.lat},${r.lon}`} role="option" aria-selected={false} className="opt" onClick={() => { setPlace(r); setQ(r.label); setResults([]); }}>
                <span>{r.label}</span><small>{r.country}</small>
              </button>
            ))}
          </div>
        )}
        {!q && <div className="chips">{CITIES.map(c => <button key={c.label} className="chip" onClick={() => { setPlace({ ...c, abroad: false }); setQ(c.label); }}>{c.label}</button>)}</div>}
        {place && <span className="small">✓ {place.label}{place.country ? `, ${place.country}` : ''}</span>}
      </div>

      <div className="field">
        <label htmlFor="start" className="label">מתי יוצאים?</label>
        <input id="start" className="input" type="date" min={today()} value={start} onChange={e => e.target.value && setStart(e.target.value)} />
      </div>

      <section className="panel">
        <Stepper label="ימים" value={days} min={1} max={21} set={n => { setDays(n); setPlan(p => ({ ...p, work: Math.min(p.work, n) })); }} />
        <Stepper label="ימי עבודה" value={plan.work} max={days} set={setP('work')} />
        <Stepper label="יציאות בערב" value={plan.evening} max={days} set={setP('evening')} />
        <Stepper label="אירועים חגיגיים" value={plan.event} max={days} set={setP('event')} />
        <Stepper label="אימונים" value={plan.sport} max={days} set={setP('sport')} />
      </section>

      {err && <p className="small" role="alert" style={{ color: 'var(--vc-coral-tx)' }}>{err}</p>}
      <button className="btn primary block" disabled={!place || busy} onClick={make}>{busy ? 'בודק תחזית ומרכיב…' : 'להכין רשימה'}</button>
      <p className="small">התחזית מ־Open-Meteo. לטיול רחוק יותר משבועיים קדימה משתמשים במזג האוויר באותם תאריכים בשנה שעברה.</p>
    </main>
  );
}

function TripView({ trip, settings, go, back, onNew }: { trip: Trip; settings: Settings; go: (r: Route) => void; back: () => void; onNew: () => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const items = useLive(() => db.items.bulkGet(trip.itemIds), [trip.id], [] as (Item | undefined)[]);
  const allItems = useLive(() => db.items.toArray(), [], [] as Item[]);
  const byId = new Map(allItems.map(i => [i.id, i]));
  const packed = items.filter(Boolean) as Item[];
  const toggle = (k: string) => db.trips.update(trip.id, { checked: trip.checked.includes(k) ? trip.checked.filter(x => x !== k) : [...trip.checked, k] });
  const total = packed.length + trip.essentials.length;
  const done = [...packed.map(i => i.id), ...trip.essentials].filter(k => trip.checked.includes(k)).length;
  const min = Math.min(...trip.wx.days.map(d => d.min)), max = Math.max(...trip.wx.days.map(d => d.max));
  const rainDays = trip.wx.days.filter(d => d.rain >= 50).length;
  const src = { forecast: 'לפי התחזית', 'last-year': 'לפי אותם תאריכים בשנה שעברה', estimate: 'הערכה, בלי חיבור לתחזית' }[trip.wx.source];

  return (
    <main className="page">
      <div className="topbar"><button className="icon-btn" onClick={back} aria-label="חזרה">{Icon.back()}</button><h1 className="title" style={{ fontSize: 26 }}>{trip.place.label}</h1><button className="btn ghost" onClick={onNew}>טיול חדש</button></div>
      <p className="sub">{dayName(trip.start)} · {trip.days === 1 ? 'יום אחד' : `${trip.days} ימים`}</p>

      <section className="panel">
        <div className="sec-row"><b>מזג האוויר</b><span className="small">{src}</span></div>
        <div className="kv"><span>מרגיש כמו</span><b>{min}° עד {max}°</b></div>
        {rainDays > 0 && <div className="kv"><span>ימי גשם</span><b>{rainDays}</b></div>}
        <div className="wxdays">{trip.wx.days.map(d => <span key={d.date}><small>{WEEKDAY[new Date(d.date + 'T12:00').getDay()]}</small><b>{d.max}°</b><small>{d.min}°</small>{d.rain >= 50 && <small aria-label="גשם">☂</small>}</span>)}</div>
      </section>

      <section className="panel">
        <div className="sec-row"><h2 className="h2">במזוודה</h2><span className="small">{done} מתוך {total}</span></div>
        <div className="meter"><div style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
        {packed.length === 0 && <p className="sub">לא מצאתי פריטים מתאימים בארון. {trip.missing.length ? `חסר: ${trip.missing.join(', ')}.` : ''}</p>}
        <ul className="checklist big">
          {packed.map(it => <PackRow key={it.id} item={it} on={trip.checked.includes(it.id)} toggle={() => toggle(it.id)} uses={trip.outfits.filter(o => o.itemIds.includes(it.id)).length} />)}
        </ul>
        {trip.missing.length > 0 && packed.length > 0 && <p className="small">כדי להשלים את התוכנית חסר בארון: {trip.missing.join(', ')}.</p>}
        <h3 className="label" style={{ marginTop: 8 }}>חוץ מבגדים</h3>
        <ul className="checklist">
          {trip.essentials.map(e => (
            <li key={e} className={trip.checked.includes(e) ? 'on' : ''}>
              <button className="checkbtn" aria-pressed={trip.checked.includes(e)} onClick={() => toggle(e)}><span className="box" aria-hidden="true">{trip.checked.includes(e) && Icon.check(12)}</span>{e}</button>
            </li>
          ))}
        </ul>
      </section>

      <h2 className="h2">מה לובשים בכל יום</h2>
      {trip.outfits.map((o, i) => {
        const its = o.itemIds.map(id => byId.get(id)).filter(Boolean) as Item[];
        return (
          <article key={i} className="look">
            <Collage items={its} />
            <div className="look-body">
              <div className="sec-row"><b>{dayName(o.date)}</b><span className="tag-ai">{OCCASIONS.find(x => x.key === o.occasion)?.he}</span></div>
              <p className="small" style={{ color: 'var(--vc-ink)' }}>{its.map(x => x.name).join(' · ')}</p>
            </div>
          </article>
        );
      })}
      <button className="btn secondary block" onClick={() => go({ name: 'today' })}>{s('חזרה למסך היום', 'חזרה למסך היום', 'חזרה למסך היום')}</button>
    </main>
  );
}

function PackRow({ item, on, toggle, uses }: { item: Item; on: boolean; toggle: () => void; uses: number }) {
  const url = useBlobUrl(item.image);
  return (
    <li className={on ? 'on' : ''}>
      <button className="checkbtn" aria-pressed={on} onClick={toggle}>
        <span className="box" aria-hidden="true">{on && Icon.check(12)}</span>
        <span className="th">{url && <img src={url} alt="" />}</span>
        <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'start' }}>{item.name}<span className="small">{uses === 1 ? 'בלוק אחד' : `ב־${uses} לוקים`}</span></span>
      </button>
    </li>
  );
}
