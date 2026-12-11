import { useEffect, useRef, useState } from 'react';
import { db, newId, type Settings } from '../db';
import { say } from '../i18n';
import { Icon, useBlobUrl } from '../ui';
import { processPhoto, type Draft, type StepKey } from '../ai/process';
import { ItemForm, type FormValue } from './ItemForm';

const STEPS: { key: StepKey; he: string }[] = [
  { key: 'prepare', he: 'מכין את התמונה' },
  { key: 'cutout', he: 'מסיר את הרקע' },
  { key: 'tag', he: 'מזהה סוג, דוגמה ואירוע' },
  { key: 'colors', he: 'מזהה צבעים' }
];

type Phase = { k: 'pick' } | { k: 'work' } | { k: 'review'; draft: Draft };

export function AddItem({ settings, count, back, done }: { settings: Settings; count: number; back: () => void; done: (msg: string) => void }) {
  const s = (m: string, f: string, p: string) => say(settings.address, m, f, p);
  const [queue, setQueue] = useState<File[]>([]);
  const [phase, setPhase] = useState<Phase>({ k: 'pick' });
  const [steps, setSteps] = useState<Record<string, { state: string; detail?: string }>>({});
  const [form, setForm] = useState<FormValue | null>(null);
  const [useCutout, setUseCutout] = useState(true);
  const [saved, setSaved] = useState(0);
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);

  // process the next photo in the queue
  useEffect(() => {
    if (phase.k !== 'pick' || !queue.length) return;
    const [file, ...rest] = queue;
    setQueue(rest);
    setSteps({});
    setPhase({ k: 'work' });
    processPhoto(file, (step, state, detail) => setSteps(p => ({ ...p, [step]: { state, detail } })))
      .then(draft => {
        setForm({ name: draft.name, category: draft.category, pattern: draft.pattern, colors: draft.colors, occasions: draft.occasions, seasons: draft.seasons });
        setUseCutout(draft.cutout);
        setPhase({ k: 'review', draft });
      })
      .catch(err => { console.error(err); alertFail(); setPhase({ k: 'pick' }); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, phase.k]);

  const [failed, setFailed] = useState(false);
  const alertFail = () => setFailed(true);

  const onFiles = (list: FileList | null) => {
    if (!list?.length) return;
    setFailed(false);
    setQueue(q => [...q, ...Array.from(list)]);
  };

  const save = async () => {
    if (phase.k !== 'review' || !form) return;
    const d = phase.draft, now = Date.now();
    const cut = useCutout && d.cutoutImage;
    await db.items.add({
      id: newId(), createdAt: now, updatedAt: now,
      image: cut ? d.cutoutImage! : d.original, original: d.original, cutout: !!cut,
      ...form, inLaundry: false, favorite: false, wornDates: []
    });
    setSaved(n => n + 1);
    setPhase({ k: 'pick' });
    setForm(null);
  };

  const savedMsg = () => (saved === 1 ? 'הפריט נשמר בארון' : `${saved} פריטים נשמרו בארון`);
  const total = count; // live count from the database
  const goal = settings.goal;
  const inputs = (
    <>
      <input ref={camRef} className="sr" type="file" accept="image/*" capture="environment" onChange={e => { onFiles(e.target.files); e.target.value = ''; }} tabIndex={-1} aria-hidden="true" />
      <input ref={galRef} className="sr" type="file" accept="image/*" multiple onChange={e => { onFiles(e.target.files); e.target.value = ''; }} tabIndex={-1} aria-hidden="true" />
    </>
  );

  if (phase.k === 'review' && form) {
    return <Review draft={phase.draft} form={form} setForm={setForm} useCutout={useCutout} setUseCutout={setUseCutout}
      left={queue.length} onSave={save} onSkip={() => { setPhase({ k: 'pick' }); setForm(null); }} s={s} />;
  }

  return (
    <main className="page bare">
      {inputs}
      <div className="topbar">
        <button className="icon-btn" onClick={() => (saved ? done(savedMsg()) : back())} aria-label="חזרה">{Icon.back()}</button>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>הוספת פריט</h1>
        <span style={{ width: 44 }} />
      </div>

      {goal > 0 && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{Math.min(total, goal)} מתוך {goal}</b><span className="small">{total >= goal ? 'היעד הושג!' : `עוד ${goal - total}`}</span></div>
          <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(total, goal)}><div style={{ width: `${Math.min(100, (total / goal) * 100)}%` }} /></div>
        </div>
      )}

      {phase.k === 'work' ? (
        <div className="panel" aria-live="polite">
          <b>{s('רק רגע, אני עובד על התמונה', 'רק רגע, אני עובד על התמונה', 'רק רגע, עובדים על התמונה')}</b>
          <div className="checks">
            {STEPS.map(st => {
              const v = steps[st.key];
              const cls = v?.state === 'done' || v?.state === 'skip' ? 'done' : v?.state === 'run' ? 'run' : '';
              return (
                <div key={st.key} className={cls}>
                  <i>{cls === 'done' ? (v?.state === 'skip' ? '–' : Icon.check()) : ''}</i>
                  <span>{st.he}{v?.detail && <span className="small" style={{ display: 'block' }}>{v.detail}</span>}</span>
                </div>
              );
            })}
          </div>
          {queue.length > 0 && <p className="small">ממתינים בתור: {queue.length}</p>}
        </div>
      ) : (
        <div className="drop">
          <svg width="72" height="72" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 36 Q60 22 70 22 Q80 22 79 31 Q78 38 60 44 L22 86 H98 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /></svg>
          <b style={{ fontSize: 18 }}>{saved ? 'עוד פריט?' : s('צלם פריט אחד', 'צלמי פריט אחד', 'מצלמים פריט אחד')}</b>
          <p className="sub">על משטח חלק או על קולב, באור יום. מהגלריה אפשר לבחור כמה תמונות בבת אחת.</p>
          <div className="row" style={{ width: '100%' }}>
            <button className="btn primary" onClick={() => camRef.current?.click()}>{Icon.camera()}מצלמה</button>
            <button className="btn secondary" onClick={() => galRef.current?.click()}>{Icon.gallery()}גלריה</button>
          </div>
          {failed && <p style={{ color: 'var(--vc-coral-tx)' }}>משהו השתבש עם התמונה הזו. אפשר לנסות שוב או לבחור תמונה אחרת.</p>}
        </div>
      )}

      {saved > 0 && phase.k === 'pick' && (
        <button className="btn secondary block" onClick={() => done(savedMsg())}>סיימתי, לארון</button>
      )}
    </main>
  );
}

function Review({ draft, form, setForm, useCutout, setUseCutout, left, onSave, onSkip, s }: {
  draft: Draft; form: FormValue; setForm: (f: FormValue) => void; useCutout: boolean; setUseCutout: (v: boolean) => void;
  left: number; onSave: () => void; onSkip: () => void; s: (m: string, f: string, p: string) => string;
}) {
  const cutUrl = useBlobUrl(draft.cutoutImage);
  const origUrl = useBlobUrl(draft.original);
  const [busy, setBusy] = useState(false);
  return (
    <main className="page bare">
      <h1 style={{ fontSize: 22, fontWeight: 800 }}>{s('זה נכון?', 'זה נכון?', 'זה נכון?')}</h1>
      <p className="sub">{s('בדוק', 'בדקי', 'בודקים')} את מה שזיהיתי, {s('ותקן', 'ותקני', 'ומתקנים')} בלחיצה אם צריך.</p>
      <div className="photo">
        {(cutUrl || origUrl) && <img src={useCutout && cutUrl ? cutUrl : origUrl} alt={form.name} />}
        <span className="tag-ai">זוהה אוטומטית</span>
      </div>
      {draft.cutoutImage && (
        <div className="chips" role="radiogroup" aria-label="איזו תמונה לשמור">
          <button type="button" role="radio" aria-checked={useCutout} className={`chip ${useCutout ? 'on' : ''}`} onClick={() => setUseCutout(true)}>בלי רקע</button>
          <button type="button" role="radio" aria-checked={!useCutout} className={`chip ${!useCutout ? 'on' : ''}`} onClick={() => setUseCutout(false)}>התמונה המקורית</button>
        </div>
      )}
      <ItemForm value={form} onChange={setForm} guesses={draft.categoryGuesses} />
      <div className="row">
        <button className="btn secondary" onClick={onSkip}>לדלג</button>
        <button className="btn primary" disabled={busy} onClick={async () => { setBusy(true); await onSave(); }}>{left ? `לשמור ולהמשיך (${left})` : 'לשמור'}</button>
      </div>
    </main>
  );
}
