import { useRef, useState } from 'react';
import { saveProfile, type Profile } from '../db';
import { shrink } from '../ai/process';
import { Icon, useBlobUrl } from '../ui';
import { Avatar, HAIR_TONES, SKIN_TONES } from './Avatar';
import { scanBody } from './body';

type S = (m: string, f: string, p: string) => string;

export function TryOnSetup({ p, s }: { p: Profile; s: S }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState('');
  const [problems, setProblems] = useState<string[]>([]);
  const [confirmDel, setConfirmDel] = useState(false);
  const url = useBlobUrl(p.bodyPhoto);
  const skin = p.avatar?.skin ?? p.samples.skin;
  const hair = p.avatar?.hair ?? p.samples.hair;
  const setAv = (patch: NonNullable<Profile['avatar']>) => saveProfile({ avatar: { ...p.avatar, ...patch } });

  const scan = async (photo: Blob) => {
    setBusy('בונה את הדמות שלך מהתמונה, בטלפון…'); setProblems([]);
    try {
      const r = await scanBody(photo);
      if (!r.pose) { setProblems(r.problems); return; }
      await saveProfile({
        bodyPhoto: photo, bodyPose: r.pose, bodyMask: r.mask, avatarHead: r.head,
        avatar: { ...p.avatar, ownFace: true, ...(r.skin ? { skin: r.skin } : {}), ...(r.hair ? { hair: r.hair } : {}) }
      });
      setProblems(r.problems);
    } catch {
      setProblems(['לא הצלחתי לטעון את זיהוי הגוף. אפשר לנסות שוב.']);
    } finally { setBusy(''); }
  };
  const onPhoto = async (f?: File) => { if (f) await scan(await shrink(f, 1280)); };
  const hasHead = !!p.avatarHead;
  const ownFace = hasHead && p.avatar?.ownFace !== false;

  return (
    <section className="panel">
      <h2 className="h2">ההדמיה שלי</h2>
      <p className="sub">איך הלוקים יוצגו עליך: דמות שנבנית מהפרופיל ומהתמונה שלך, או התמונה עצמה.</p>

      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div className="figure-stage sm"><Avatar profile={p} items={[]} size={70} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <span className="label">גוון עור</span>
          <div className="swpick" role="radiogroup" aria-label="גוון עור">
            {SKIN_TONES.map(c => <button key={c} role="radio" aria-checked={skin === c} aria-label={`גוון ${SKIN_TONES.indexOf(c) + 1}`} className={skin === c ? 'on' : ''} style={{ background: c }} onClick={() => setAv({ skin: c })} />)}
          </div>
          <span className="label">שיער</span>
          <div className="swpick" role="radiogroup" aria-label="צבע שיער">
            {HAIR_TONES.map(c => <button key={c} role="radio" aria-checked={hair === c} aria-label={`צבע ${HAIR_TONES.indexOf(c) + 1}`} className={hair === c ? 'on' : ''} style={{ background: c }} onClick={() => setAv({ hair: c })} />)}
          </div>
          {hasHead && (
            <div className="chips">
              <button className={`chip ${ownFace ? 'on' : ''}`} aria-pressed={ownFace} onClick={() => setAv({ ownFace: !ownFace })}>הפנים שלי על הדמות</button>
            </div>
          )}
          {!ownFace && <div className="chips">
            {(['short', 'long'] as const).map(h => {
              const on = (p.avatar?.hairStyle ?? ((p.cuts[0] ?? 'fem') === 'fem' ? 'long' : 'short')) === h;
              return <button key={h} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setAv({ hairStyle: h })}>{h === 'short' ? 'שיער קצר' : 'שיער ארוך'}</button>;
            })}
          </div>}
        </div>
      </div>

      <div className="tip">
        <b>דמות בדמותך <span className="tag-ai">לא חובה</span></b>
        <span className="small" style={{ color: 'var(--vc-ink)' }}>
          {s('תמונה של כל הגוף, מקדימה, בבגדים צמודים יחסית, על רקע פשוט. הפנים, השיער וגוון העור שלך יעברו לדמות, והבגדים מהארון יונחו גם על התמונה עצמה.', 'תמונה של כל הגוף, מקדימה, בבגדים צמודים יחסית, על רקע פשוט. הפנים, השיער וגוון העור שלך יעברו לדמות, והבגדים מהארון יונחו גם על התמונה עצמה.', 'תמונה של כל הגוף, מקדימה, בבגדים צמודים יחסית, על רקע פשוט. הפנים, השיער וגוון העור שלכם יעברו לדמות, והבגדים מהארון יונחו גם על התמונה עצמה.')}
        </span>
        <ul className="list small privacy">
          <li>התמונה נשמרת רק בטלפון, ולא נשלחת לשום שרת.</li>
          <li>זיהוי הגוף והפנים רץ בטלפון, והמודלים מגיעים עם האפליקציה עצמה.</li>
          <li>ההדמיה לא נשמרת ולא אפשר לשתף אותה. היא קיימת רק על המסך.</li>
          <li>היא לא נכללת בגיבוי, אלא אם {s('תבחר', 'תבחרי', 'בוחרים')} אחרת בהגדרות.</li>
        </ul>
      </div>

      <input ref={fileRef} className="sr" type="file" accept="image/*" tabIndex={-1} aria-hidden="true" onChange={e => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
      {url && <div className="bodythumb"><img src={url} alt="תמונת הגוף שלך" /></div>}
      {busy && <span className="small" role="status">{busy}</span>}
      {problems.length > 0 && <ul className="list small" role="alert">{problems.map(x => <li key={x}>{x}</li>)}</ul>}

      <div className="row">
        <button className="btn secondary" disabled={!!busy} onClick={() => fileRef.current?.click()}>{Icon.camera()}{p.bodyPhoto ? 'להחליף תמונה' : 'להוסיף תמונה'}</button>
        {p.bodyPhoto && !hasHead && !busy && <button className="btn ghost" onClick={() => scan(p.bodyPhoto!)}>לבנות דמות מהתמונה</button>}
        {p.bodyPhoto && !confirmDel && <button className="btn ghost" style={{ color: 'var(--vc-coral-tx)' }} onClick={() => setConfirmDel(true)}>למחוק</button>}
      </div>
      {confirmDel && (
        <div className="row">
          <button className="btn secondary" onClick={() => setConfirmDel(false)}>ביטול</button>
          <button className="btn danger" onClick={async () => { await saveProfile({ bodyPhoto: undefined, bodyPose: undefined, bodyMask: undefined, avatarHead: undefined, avatar: { ...p.avatar, ownFace: undefined } }); setConfirmDel(false); setProblems([]); }}>למחוק את התמונה</button>
        </div>
      )}
    </section>
  );
}
