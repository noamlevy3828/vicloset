import { useState } from 'react';
import { db, type Item, type Settings } from '../db';
import { CAT, GROUPS, OCCASIONS, type GroupKey, type Occasion } from '../taxonomy';
import { say } from '../i18n';
import { Icon, useBlobUrl, useLive } from '../ui';
import type { Route } from '../App';

export function Closet({ settings, count, go }: { settings: Settings; count: number; go: (r: Route) => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const items = useLive(() => db.items.orderBy('createdAt').reverse().toArray(), [], [] as Item[]);
  const [group, setGroup] = useState<GroupKey | 'all' | 'laundry'>('all');
  const [occ, setOcc] = useState<Occasion | 'all'>('all');
  const [q, setQ] = useState('');

  const shown = items.filter(it =>
    (group === 'all' || (group === 'laundry' ? it.inLaundry : CAT[it.category]?.group === group)) &&
    (occ === 'all' || it.occasions.includes(occ)) &&
    (!q || it.name.includes(q) || CAT[it.category]?.he.includes(q) || it.colors.some(c => c.name.includes(q)))
  );
  const groupCount = (g: GroupKey) => items.filter(i => CAT[i.category]?.group === g).length;
  const laundry = items.filter(i => i.inLaundry).length;
  const goal = settings.goal;

  return (
    <main className="page">
      <div className="topbar">
        <div>
          <h1 className="title">הארון שלי</h1>
          <p className="sub">{count === 0 ? 'עדיין ריק' : count === 1 ? 'פריט אחד' : `${count} פריטים`}</p>
        </div>
        {count >= 5 && <button className="btn secondary" onClick={() => go({ name: 'insights' })}>מה חסר?</button>}
      </div>

      {goal > 0 && count < goal && (
        <button className="panel" style={{ textAlign: 'start', cursor: 'pointer' }} onClick={() => go({ name: 'add' })}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <b>{count} מתוך {goal} פריטים</b>
            <span style={{ color: 'var(--vc-coral-tx)', fontWeight: 700 }}>{s('להמשיך לצלם', 'להמשיך לצלם', 'להמשיך לצלם')}</span>
          </div>
          <div className="meter"><div style={{ width: `${(count / goal) * 100}%` }} /></div>
          <span className="small">בעוד {goal - count} פריטים יהיה מספיק כדי להתחיל להרכיב לוקים.</span>
        </button>
      )}

      {count === 0 ? (
        <div className="empty">
          <svg width="96" height="96" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 36 Q60 22 70 22 Q80 22 79 31 Q78 38 60 44 L22 86 H98 Z" fill="none" stroke="var(--vc-muted)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" /></svg>
          <b style={{ fontSize: 18 }}>הארון מחכה לפריט הראשון</b>
          <p className="sub">{s('צלם', 'צלמי', 'מצלמים')} חולצה, מכנס או נעליים, והם יופיעו כאן.</p>
          <button className="btn primary" onClick={() => go({ name: 'add' })}>{Icon.camera()}להוסיף פריט</button>
        </div>
      ) : (
        <>
          <label className="input" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {Icon.search()}
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="חיפוש לפי שם, סוג או צבע" style={{ border: 0, background: 'none', outline: 'none', flex: 1, minHeight: 44 }} aria-label="חיפוש" />
          </label>
          <div className="chips scroll" aria-label="סינון לפי סוג">
            <button className={`chip ${group === 'all' ? 'on' : ''}`} onClick={() => setGroup('all')}>הכול</button>
            {GROUPS.filter(g => groupCount(g.key)).map(g => (
              <button key={g.key} className={`chip ${group === g.key ? 'on' : ''}`} onClick={() => setGroup(g.key)}>{g.he} · {groupCount(g.key)}</button>
            ))}
            {laundry > 0 && <button className={`chip ${group === 'laundry' ? 'on' : ''}`} onClick={() => setGroup('laundry')}>בכביסה · {laundry}</button>}
          </div>
          <div className="chips scroll" aria-label="סינון לפי אירוע">
            <button className={`chip ${occ === 'all' ? 'on' : ''}`} onClick={() => setOcc('all')}>כל האירועים</button>
            {OCCASIONS.map(o => <button key={o.key} className={`chip ${occ === o.key ? 'on' : ''}`} onClick={() => setOcc(o.key)}>{o.he}</button>)}
          </div>
          {shown.length ? (
            <div className="grid">{shown.map(it => <Card key={it.id} item={it} onOpen={() => go({ name: 'item', id: it.id })} />)}</div>
          ) : (
            <p className="sub" style={{ textAlign: 'center', padding: 24 }}>אין פריטים שמתאימים לסינון הזה.</p>
          )}
        </>
      )}
    </main>
  );
}

function Card({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const url = useBlobUrl(item.image);
  return (
    <button className="card" onClick={onOpen}>
      <div className="ph">{url && <img src={url} alt="" loading="lazy" />}</div>
      {item.inLaundry && <span className="badge">בכביסה</span>}
      <span className="nm">{item.name}</span>
      <span className="dots">{item.colors.map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}</span>
    </button>
  );
}
