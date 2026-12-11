import { useState } from 'react';
import { db, type Item, type Look, type Settings } from '../db';
import { say } from '../i18n';
import { OCCASIONS } from '../taxonomy';
import { Icon, useLive } from '../ui';
import { shareLook } from '../share';
import { Collage } from './Today';
import type { Route } from '../App';

const fmt = (d: string) => d.split('-').reverse().slice(0, 2).join('/');

export function Looks({ settings, go, notify }: { settings: Settings; go: (r: Route) => void; notify: (m: string) => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const looks = useLive(() => db.looks.orderBy('createdAt').reverse().toArray(), [], null as Look[] | null);
  const items = useLive(() => db.items.toArray(), [], [] as Item[]);
  const [tab, setTab] = useState<'saved' | 'worn'>('saved');
  if (!looks) return null;
  const byId = new Map(items.map(i => [i.id, i]));
  const list = looks.filter(l => (tab === 'saved' ? l.liked === 1 : l.worn));
  const unworn = items.filter(i => !i.wornDates.length).length;

  return (
    <main className="page">
      <div className="topbar"><h1 className="title">הלוקים שלי</h1><button className="btn secondary" onClick={() => go({ name: 'pack' })}>רשימת אריזה</button></div>
      <div className="chips" role="radiogroup" aria-label="תצוגה">
        <button role="radio" aria-checked={tab === 'saved'} className={`chip ${tab === 'saved' ? 'on' : ''}`} onClick={() => setTab('saved')}>שמורים</button>
        <button role="radio" aria-checked={tab === 'worn'} className={`chip ${tab === 'worn' ? 'on' : ''}`} onClick={() => setTab('worn')}>מה לבשתי</button>
      </div>

      {tab === 'worn' && items.length > 0 && (
        <p className="small">{unworn === 0 ? 'כל הפריטים בארון כבר נלבשו לפחות פעם אחת.' : `${unworn} מתוך ${items.length} פריטים עוד לא נלבשו דרך האפליקציה.`}</p>
      )}

      {list.length === 0 ? (
        <div className="empty">
          <b>{tab === 'saved' ? 'עוד אין לוקים שמורים' : 'עוד לא סימנת מה לבשת'}</b>
          <p className="sub">{tab === 'saved'
            ? s('במסך "היום" לחץ על הלב כדי לשמור לוק שאהבת.', 'במסך "היום" לחצי על הלב כדי לשמור לוק שאהבת.', 'במסך "היום" לוחצים על הלב כדי לשמור לוק.')
            : s('כשתלחץ "לבשתי היום", הלוק יופיע כאן והמערכת תדע לגוון.', 'כשתלחצי "לבשתי היום", הלוק יופיע כאן והמערכת תדע לגוון.', 'אחרי "לבשנו היום", הלוק יופיע כאן והמערכת תדע לגוון.')}</p>
          <button className="btn primary" onClick={() => go({ name: 'today' })}>למסך היום</button>
        </div>
      ) : (
        <div className="grid">
          {list.map(l => {
            const its = l.itemIds.map(id => byId.get(id)).filter(Boolean) as Item[];
            return (
              <div key={l.id} className="card look-mini">
                <Collage items={its} small />
                <div className="nm">{OCCASIONS.find(o => o.key === l.occasion)?.he} · {fmt(l.date)}</div>
                {its.length < l.itemIds.length && <div className="small">חלק מהפריטים נמחקו</div>}
                <div className="row" style={{ gap: 4 }}>
                  <button className="btn ghost" onClick={() => db.looks.update(l.id, tab === 'saved' ? { liked: 0 } : { worn: false })}>
                    {tab === 'saved' ? 'להסיר' : 'לבטל'}
                  </button>
                  <button className="icon-btn" style={{ flex: 'none' }} aria-label="לשתף" disabled={!its.length} onClick={async () => { if ((await shareLook(its, 'הלוק שלי')) === 'downloaded') notify('התמונה נשמרה בהורדות'); }}>{Icon.share(20)}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
