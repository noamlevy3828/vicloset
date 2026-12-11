import { useEffect, useState } from 'react';
import { db, type Item, type Settings } from '../db';
import { Icon, useBlobUrl } from '../ui';
import { ItemForm, type FormValue } from './ItemForm';
import { cropAlpha, removeBg } from '../ai/process';
import { getProfile, type Profile } from '../db';
import { useLive } from '../ui';
import { inPalette, SEASON } from '../knowledge/colors';

// How the item's main colour sits in the user's personal palette (once they have one).
function PaletteNote({ hex }: { hex?: string }) {
  const p = useLive<Profile | null>(() => getProfile(), [], null);
  if (!hex || !p?.season) return null;
  const r = inPalette(hex, p.season);
  const text = {
    best: `הצבע הזה מהפלטה שלך (${SEASON[p.season].he}). מושלם ליד הפנים.`,
    neutral: 'צבע ניטרלי: משתלב עם הפלטה שלך.',
    ok: 'צבע שלא נמצא בפלטה שלך, אבל גם לא מתנגש בה.',
    avoid: 'הצבע הזה פחות מחמיא ליד הפנים. עדיף בחלק התחתון, או עם צעיף או צווארון בצבע מהפלטה שלך.'
  }[r];
  return <div className="panel" style={{ flexDirection: 'row', alignItems: 'center', padding: 12 }}><span className="sw" style={{ width: 22, height: 22, borderRadius: '50%', background: hex, flex: 'none', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15)' }} /><span className="small" style={{ color: 'var(--vc-ink)' }}>{text}</span></div>;
}

export function EditItem({ id, back, notify }: { id: string; settings: Settings; back: () => void; notify: (m: string) => void }) {
  const [item, setItem] = useState<Item | null | undefined>(undefined);
  const [form, setForm] = useState<FormValue | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [working, setWorking] = useState('');
  const url = useBlobUrl(item?.image);

  useEffect(() => {
    db.items.get(id).then(it => {
      setItem(it ?? null);
      if (it) setForm({ name: it.name, category: it.category, pattern: it.pattern, fabric: it.fabric, colors: it.colors, occasions: it.occasions, seasons: it.seasons });
    });
  }, [id]);

  if (item === undefined) return null;
  if (item === null || !form) return <main className="page"><p>הפריט לא נמצא.</p><button className="btn secondary" onClick={back}>חזרה</button></main>;

  const patch = async (p: Partial<Item>) => {
    await db.items.update(id, { ...p, updatedAt: Date.now() });
    setItem({ ...item, ...p });
  };

  const save = async () => { await patch(form); notify('נשמר'); back(); };

  const retryCutout = async () => {
    if (!item.original) return;
    setWorking('מסיר רקע…');
    try {
      const { blob, coverage } = await cropAlpha(await removeBg(item.original));
      if (coverage > 0.03) await patch({ image: blob, cutout: true });
      else notify('לא הצלחתי להפריד את הפריט מהרקע');
    } catch { notify('הסרת הרקע לא הצליחה'); }
    setWorking('');
  };

  return (
    <main className="page bare">
      <div className="topbar">
        <button className="icon-btn" onClick={back} aria-label="חזרה">{Icon.back()}</button>
        <button className="icon-btn" onClick={() => patch({ favorite: !item.favorite })} aria-pressed={item.favorite} aria-label="מועדף">{Icon.heart(20, item.favorite)}</button>
      </div>
      <div className="photo">{url && <img src={url} alt={item.name} />}</div>
      <div className="chips">
        <button className={`chip ${item.inLaundry ? 'on' : ''}`} aria-pressed={item.inLaundry} onClick={() => patch({ inLaundry: !item.inLaundry })}>{item.inLaundry ? 'בכביסה' : 'לסמן שבכביסה'}</button>
        {item.original && item.cutout && <button className="chip" onClick={() => patch({ image: item.original!, cutout: false })}>להחזיר את התמונה המקורית</button>}
        {item.original && !item.cutout && <button className="chip" disabled={!!working} onClick={retryCutout}>{working || 'להסיר רקע'}</button>}
      </div>
      <PaletteNote hex={form.colors[0]?.hex} />
      <ItemForm value={form} onChange={setForm} />
      <button className="btn primary block" onClick={save}>לשמור שינויים</button>
      {confirmDel ? (
        <div className="panel">
          <b>למחוק את "{item.name}"?</b>
          <span className="small">אי אפשר לשחזר את הפריט אחרי המחיקה, אלא מקובץ גיבוי.</span>
          <div className="row">
            <button className="btn secondary" onClick={() => setConfirmDel(false)}>ביטול</button>
            <button className="btn danger" onClick={async () => { await db.items.delete(id); notify('הפריט נמחק'); back(); }}>למחוק</button>
          </div>
        </div>
      ) : (
        <button className="btn ghost" style={{ color: 'var(--vc-coral-tx)' }} onClick={() => setConfirmDel(true)}>מחיקת הפריט</button>
      )}
    </main>
  );
}
