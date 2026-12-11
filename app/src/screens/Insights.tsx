import { useMemo } from 'react';
import { db, getProfile, type Item, type Profile, type Settings } from '../db';
import { say } from '../i18n';
import { GROUPS } from '../taxonomy';
import { analyseCloset } from '../knowledge/gaps';
import { Icon, useBlobUrl, useLive } from '../ui';
import type { Route } from '../App';
import { ShopLinks, cutOf } from '../shop';

export function Insights({ settings, go, back }: { settings: Settings; go: (r: Route) => void; back: () => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const items = useLive(() => db.items.toArray(), [], null as Item[] | null);
  const profile = useLive<Profile | null>(() => getProfile(), [], null);
  const ins = useMemo(() => (items && profile ? analyseCloset(items, profile) : null), [items, profile]);
  if (!ins || !items) return null;
  const haveBasics = ins.basics.filter(b => b.have).length;
  const cut = cutOf(profile?.cuts ?? []);

  return (
    <main className="page">
      <div className="topbar"><button className="icon-btn" onClick={back} aria-label="חזרה">{Icon.back()}</button><h1 className="title" style={{ fontSize: 26 }}>מה חסר בארון</h1><span style={{ width: 44 }} /></div>

      {items.length < 5 ? (
        <div className="empty">
          <b>צריך עוד כמה פריטים</b>
          <p className="sub">{s('כשיהיו לך', 'כשיהיו לך', 'כשיהיו')} לפחות 5 פריטים בארון, אוכל לראות מה חסר ומה לא מתחבר.</p>
          <button className="btn primary" onClick={() => go({ name: 'add' })}>{Icon.camera()}להוסיף פריטים</button>
        </div>
      ) : (
        <>
          <section className="panel">
            <h2 className="h2">תמונת מצב</h2>
            <div className="statrow">
              {GROUPS.map(g => <div key={g.key} className="stat"><b>{ins.byGroup[g.key]}</b><span>{g.he}</span></div>)}
            </div>
            <div className="kv"><span>פריטים ניטרליים</span><b>{Math.round(ins.neutralShare * 100)}%</b></div>
            {ins.paletteShare !== null && <div className="kv"><span>חולצות ושמלות בצבעים שלך</span><b>{Math.round(ins.paletteShare * 100)}%</b></div>}
          </section>

          <section className="panel">
            <h2 className="h2">{ins.gaps.length ? 'מה כדאי להשלים' : 'אין חוסרים גדולים'}</h2>
            {ins.gaps.length === 0 && <p className="sub">יש לוק ליום יום, לעבודה ולערב בכל עונה, ויש מספיק בסיס ניטרלי. מה שעוד חסר מופיע ברשימת הבסיס למטה.</p>}
            {ins.gaps.map(g => (
              <div key={g.key} className="tip">
                <b>{g.priority === 1 && <span className="dot-coral" aria-hidden="true" />}{g.title}</b>
                <span className="small" style={{ color: 'var(--vc-ink)' }}>{g.detail}</span>
                {g.q && <ShopLinks q={g.q} cut={cut} />}
              </div>
            ))}
          </section>

          <section className="panel">
            <div className="sec-row"><h2 className="h2">פריטי בסיס</h2><span className="small">{haveBasics} מתוך {ins.basics.length}</span></div>
            <ul className="checklist">
              {ins.basics.map(b => <li key={b.he} className={b.have ? 'on' : ''}><span className="box" aria-hidden="true">{b.have && Icon.check(12)}</span>{b.he}<span className="sr">{b.have ? ' (יש)' : ' (חסר)'}</span></li>)}
            </ul>
            {ins.basics.filter(b => !b.have).slice(0, 3).map(b => (
              <div key={'shop' + b.he} className="tip"><b>{b.he}</b><ShopLinks q={b.q} cut={cut} /></div>
            ))}
          </section>

          <p className="small" style={{ marginTop: -4 }}>קישורי החנויות פותחים חיפוש רגיל באתר החנות. לא נשלח שום מידע עליך, ואין לנו שום עמלה. ב־SHEIN וב־ASOS המשלוח לישראל לפעמים מוגבל.</p>

          {ins.paletteIdeas.length > 0 && (
            <section className="panel">
              <h2 className="h2">צבעים מהפלטה שלך שעוד אין בארון</h2>
              <div className="chips">{ins.paletteIdeas.map(c => <span key={c.hex} className="chip static"><span className="sw" style={{ background: c.hex }} />{c.name}</span>)}</div>
              <p className="small">רעיון לחולצה הבאה, או לצעיף שיושב ליד הפנים.</p>
              {ins.paletteIdeas.slice(0, 2).map(c => <ShopLinks key={'shop' + c.hex} q={c.q} cut={cut} label={`חולצה ב${c.name}`} />)}
            </section>
          )}

          {ins.orphans.length > 0 && (
            <section className="panel">
              <h2 className="h2">פריטים שעוד אין להם זוג</h2>
              <p className="small">אין בארון משהו שמתאים להם בצבע ובאירוע, ולכן הם לא יופיעו בלוקים.</p>
              {ins.orphans.slice(0, 8).map((o, i) => <ItemRow key={o.item.id + i} item={o.item} note={`כדאי: ${o.need}`} onOpen={() => go({ name: 'item', id: o.item.id })} />)}
            </section>
          )}

          {ins.unworn.length > 0 && (
            <section className="panel">
              <h2 className="h2">לא נלבשו חודש ויותר</h2>
              <p className="small">{s('אולי תנסה אותם השבוע, או שהגיע הזמן להעביר הלאה.', 'אולי תנסי אותם השבוע, או שהגיע הזמן להעביר הלאה.', 'אולי לנסות אותם השבוע, או שהגיע הזמן להעביר הלאה.')}</p>
              {ins.unworn.slice(0, 8).map(it => <ItemRow key={it.id} item={it} onOpen={() => go({ name: 'item', id: it.id })} />)}
            </section>
          )}
        </>
      )}
    </main>
  );
}

function ItemRow({ item, note, onOpen }: { item: Item; note?: string; onOpen: () => void }) {
  const url = useBlobUrl(item.image);
  return (
    <button className="item-row" onClick={onOpen}>
      <span className="th">{url && <img src={url} alt="" />}</span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'start' }}><b>{item.name}</b>{note && <span className="small">{note}</span>}</span>
    </button>
  );
}
