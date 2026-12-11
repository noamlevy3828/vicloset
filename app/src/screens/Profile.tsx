import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { db, getProfile, saveProfile, type Item, type Profile, type Settings } from '../db';
import { say } from '../i18n';
import { Icon, useBlobUrl, useLive } from '../ui';
import { SHAPE, SHAPES, MEASURE_HELP, classifyShape, type BodyShape, type CutSet, type Measurements } from '../knowledge/body';
import { SEASON, SEASONS, inPalette, type Season } from '../knowledge/colors';
import { QUIZ, analyseSeason, sampleColor, type SeasonResult } from '../knowledge/analysis';
import { STYLES, TRENDS } from '../knowledge/style';
import { NAMED_COLORS } from '../ai/colors';
import { shrink } from '../ai/process';
import type { Route } from '../App';
import { TryOnSetup } from '../tryon/TryOnSetup';
import { MoreAboutMe, StyleGuide } from './ProfileMore';

type Section = 'summary' | 'cuts' | 'body' | 'colors' | 'style';
type S = (m: string, f: string, p: string) => string;

export function ProfileScreen({ settings, go }: { settings: Settings; go: (r: Route) => void }) {
  const s: S = (m, f, p) => say(settings.address, m, f, p);
  const profile = useLive<Profile | null>(() => getProfile(), [], null);
  const items = useLive(() => db.items.toArray(), [], [] as Item[]);
  const [section, setSection] = useState<Section>('summary');
  useEffect(() => { scrollTo(0, 0); }, [section]);
  if (!profile) return null;

  const done = { cuts: profile.cuts.length > 0, body: !!profile.bodyShape, colors: !!profile.season, style: profile.styles.length > 0 };
  const steps: { key: Exclude<Section, 'summary'>; he: string }[] = [
    { key: 'cuts', he: 'גזרות' }, { key: 'body', he: 'מבנה גוף' }, { key: 'colors', he: 'הצבעים שלך' }, { key: 'style', he: 'סגנון' }
  ];
  const next = steps.find(x => !done[x.key]);
  const close = () => setSection('summary');

  if (section === 'cuts') return <CutsStep p={profile} s={s} close={close} onNext={() => setSection(done.body ? 'summary' : 'body')} />;
  if (section === 'body') return <BodyStep p={profile} s={s} close={close} onNext={() => setSection(done.colors ? 'summary' : 'colors')} />;
  if (section === 'colors') return <ColorsStep p={profile} s={s} close={close} onNext={() => setSection(done.style ? 'summary' : 'style')} />;
  if (section === 'style') return <StyleStep p={profile} s={s} close={close} />;

  const nDone = Object.values(done).filter(Boolean).length;
  return (
    <main className="page">
      <div className="topbar">
        <h1 className="title">הפרופיל שלי</h1>
        <button className="icon-btn" onClick={() => go({ name: 'settings' })} aria-label="הגדרות">{Icon.settings(22)}</button>
      </div>

      {next && (
        <section className="panel" style={{ background: 'var(--vc-sand)', borderColor: 'transparent' }}>
          <b style={{ fontSize: 18 }}>{nDone === 0 ? s('בוא נכיר אותך', 'בואי נכיר אותך', 'בואו נכיר') : `השלמת ${nDone} מתוך 4`}</b>
          <p className="sub">{s('כמה שאלות קצרות, ואחריהן כל לוק יתאים למבנה הגוף, לצבעים ולסגנון שלך.', 'כמה שאלות קצרות, ואחריהן כל לוק יתאים למבנה הגוף, לצבעים ולסגנון שלך.', 'כמה שאלות קצרות, ואחריהן כל לוק יתאים למבנה הגוף, לצבעים ולסגנון.')}</p>
          <div className="meter"><div style={{ width: `${(nDone / 4) * 100}%` }} /></div>
          <button className="btn primary" onClick={() => setSection(next.key)}>{nDone ? `להמשיך: ${next.he}` : 'להתחיל'}</button>
        </section>
      )}

      <BodyCard p={profile} onEdit={() => setSection(done.cuts ? 'body' : 'cuts')} />
      <ColorsCard p={profile} items={items} onEdit={() => setSection('colors')} />
      <StyleCard p={profile} onEdit={() => setSection('style')} onCuts={() => setSection('cuts')} />
      <MoreAboutMe p={profile} s={s} />
      <TryOnSetup p={profile} s={s} />

      <section className="panel">
        <div className="sec-row"><h2 className="h2">מה חם עכשיו</h2><span className="small">עודכן {TRENDS.updated.split('-').reverse().join('/')}</span></div>
        <div className="chips">{TRENDS.colors.map(c => <span key={c.he} className="chip static"><span className="sw" style={{ background: c.hex }} />{c.he}</span>)}</div>
        <ul className="list">{TRENDS.pieces.map(x => <li key={x}>{x}</li>)}</ul>
        <p className="small"><b>נשאר לאורך זמן:</b> {TRENDS.lasting.join(', ')}. <b>חולף:</b> {TRENDS.fleeting.join(', ')}.</p>
        <p className="small">{TRENDS.warning} {TRENDS.note}</p>
      </section>

      <StyleGuide p={profile} />
    </main>
  );
}

// ---------- summary cards ----------
function Silhouette({ shape, size = 96 }: { shape: BodyShape; size?: number }) {
  const [sh, w, h] = SHAPE[shape].widths;
  const W = 100, cx = 50, X = (v: number) => (v * W) / 2;
  const d = `M${cx - X(sh)} 34 Q${cx} 26 ${cx + X(sh)} 34 L${cx + X(w)} 92 Q${cx + X(h) + 4} 120 ${cx + X(h)} 140 L${cx - X(h)} 140 Q${cx - X(h) - 4} 120 ${cx - X(w)} 92 Z`;
  return (
    <svg width={size} height={size * 1.6} viewBox="0 0 100 160" aria-hidden="true">
      <circle cx="50" cy="15" r="11" fill="var(--vc-coral)" />
      <path d={d} fill="var(--vc-sand)" stroke="var(--vc-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${cx - X(w)} 92 H${cx + X(w)}`} stroke="var(--vc-ink)" strokeWidth="1.5" strokeDasharray="3 4" />
    </svg>
  );
}

function BodyCard({ p, onEdit }: { p: Profile; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  if (!p.bodyShape) return (
    <section className="panel"><div className="sec-row"><h2 className="h2">מבנה גוף</h2><button className="btn ghost" onClick={onEdit}>להגדיר</button></div>
      <p className="sub">לפי מידות או לפי בחירה מתוך איורים. זה עוזר לבחור גזרות שמחמיאות.</p></section>
  );
  const sh = SHAPE[p.bodyShape];
  return (
    <section className="panel">
      <div className="sec-row"><h2 className="h2">מבנה גוף</h2><button className="btn ghost" onClick={onEdit}>לשנות</button></div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Silhouette shape={p.bodyShape} size={64} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <b style={{ fontSize: 20 }}>{sh.he}</b>
          <span className="sub">{sh.goal}</span>
          <span className="small">{p.bodyShapeSource === 'measured' ? 'חושב לפי המידות שלך' : 'נבחר ידנית'}</span>
        </div>
      </div>
      <button className="btn secondary" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? 'להסתיר את ההמלצות' : 'מה מחמיא לי?'}</button>
      {open && sh.tips.map(t => (
        <div key={t.area} className="tip">
          <b>{t.area}</b>
          <div className="small" style={{ color: 'var(--vc-ink)' }}>מחמיא: {t.do.join(' · ')}</div>
          <div className="small">פחות מחמיא: {t.less.join(' · ')}</div>
        </div>
      ))}
    </section>
  );
}

function ColorsCard({ p, items, onEdit }: { p: Profile; items: Item[]; onEdit: () => void }) {
  if (!p.season) return (
    <section className="panel"><div className="sec-row"><h2 className="h2">הצבעים שלך</h2><button className="btn ghost" onClick={onEdit}>לנתח</button></div>
      <p className="sub">סלפי באור יום וכמה שאלות, ותקבלו את פלטת הצבעים שהכי מאירה את הפנים.</p></section>
  );
  const se = SEASON[p.season];
  const scored = items.filter(i => i.colors[0]).map(i => inPalette(i.colors[0].hex, p.season!));
  const good = scored.filter(x => x === 'best' || x === 'neutral').length;
  return (
    <section className="panel">
      <div className="sec-row"><h2 className="h2">הצבעים שלך</h2><button className="btn ghost" onClick={onEdit}>לשנות</button></div>
      <div><b style={{ fontSize: 20 }}>{se.he}</b> <span className="small">· משפחת {se.family}</span></div>
      <p className="sub">{se.feel}</p>
      <div className="swgrid">{se.best.map(c => <i key={c} style={{ background: c }} title={c} />)}</div>
      <div className="kv"><span>ניטרליים</span><span className="swrow">{se.neutrals.map(c => <i key={c} style={{ background: c }} />)}</span></div>
      <div className="kv"><span>פחות מחמיא</span><span className="swrow dim">{se.avoid.map(c => <i key={c} style={{ background: c }} />)}</span></div>
      <div className="kv"><span>מתכות</span><span>{se.metals}</span></div>
      {items.length > 0 && <p className="small" style={{ color: 'var(--vc-ink)' }}>בארון: {good} מתוך {scored.length} פריטים בצבעים שלך או ניטרליים.</p>}
    </section>
  );
}

function StyleCard({ p, onEdit, onCuts }: { p: Profile; onEdit: () => void; onCuts: () => void }) {
  return (
    <section className="panel">
      <div className="sec-row"><h2 className="h2">סגנון</h2><button className="btn ghost" onClick={onEdit}>{p.styles.length ? 'לשנות' : 'לבחור'}</button></div>
      {p.styles.length ? <div className="chips">{p.styles.map(k => <span key={k} className="chip static on">{STYLES.find(x => x.key === k)?.he}</span>)}</div>
        : <p className="sub">איזה סגנונות מדברים אליך, ואילו צבעים אוהבים או לא.</p>}
      {p.loveColors.length > 0 && <div className="kv"><span>אוהבים</span><span>{p.loveColors.join(', ')}</span></div>}
      {p.avoidColors.length > 0 && <div className="kv"><span>פחות</span><span>{p.avoidColors.join(', ')}</span></div>}
      {p.cuts.length > 0 && <div className="kv"><span>גזרות</span><button className="linkish" onClick={onCuts}>{p.cuts.map(c => (c === 'fem' ? 'נשיות' : 'גבריות')).join(' ו')} · {({ fitted: 'צמוד', regular: 'רגיל', loose: 'רפוי' })[p.fit]}</button></div>}
    </section>
  );
}

// ---------- wizard steps ----------
function StepShell({ title, sub, children, onBack, onSave, saveLabel = 'לשמור', canSave = true }: {
  title: string; sub?: string; children: ReactNode; onBack: () => void; onSave: () => void; saveLabel?: string; canSave?: boolean;
}) {
  return (
    <main className="page">
      <div className="topbar"><button className="icon-btn" onClick={onBack} aria-label="חזרה">{Icon.back()}</button><span /></div>
      <h1 className="title" style={{ fontSize: 26 }}>{title}</h1>
      {sub && <p className="sub">{sub}</p>}
      {children}
      <button className="btn primary block" disabled={!canSave} onClick={onSave}>{saveLabel}</button>
    </main>
  );
}

function CutsStep({ p, s, close, onNext }: { p: Profile; s: S; close: () => void; onNext: () => void }) {
  const [cuts, setCuts] = useState<CutSet[]>(p.cuts);
  const [fit, setFit] = useState(p.fit);
  const toggle = (c: CutSet) => setCuts(x => (x.includes(c) ? x.filter(y => y !== c) : [...x, c]));
  return (
    <StepShell title={s('איזה גזרות אתה לובש?', 'איזה גזרות את לובשת?', 'איזה גזרות לובשים?')} sub="זה קובע איזה המלצות גזרה תקבלו. אפשר לבחור את שתיהן."
      onBack={close} canSave={cuts.length > 0} saveLabel="המשך" onSave={async () => { await saveProfile({ cuts, fit }); onNext(); }}>
      <div className="opts">
        <button className={`opt ${cuts.includes('fem') ? 'on' : ''}`} aria-pressed={cuts.includes('fem')} onClick={() => toggle('fem')}><span>גזרות נשיות</span><small>חצאיות, שמלות, בלוזות</small></button>
        <button className={`opt ${cuts.includes('masc') ? 'on' : ''}`} aria-pressed={cuts.includes('masc')} onClick={() => toggle('masc')}><span>גזרות גבריות</span><small>חולצות מכופתרות, צ׳ינו, בלייזר</small></button>
      </div>
      <span className="label">{s('איך אתה אוהב שהבגדים יושבים?', 'איך את אוהבת שהבגדים יושבים?', 'איך אוהבים שהבגדים יושבים?')}</span>
      <div className="chips">{(['fitted', 'regular', 'loose'] as const).map(f => <button key={f} className={`chip ${fit === f ? 'on' : ''}`} aria-pressed={fit === f} onClick={() => setFit(f)}>{({ fitted: 'צמוד', regular: 'רגיל', loose: 'רפוי' })[f]}</button>)}</div>
    </StepShell>
  );
}

function BodyStep({ p, s, close, onNext }: { p: Profile; s: S; close: () => void; onNext: () => void }) {
  const sets: CutSet[] = p.cuts.length ? p.cuts : ['fem', 'masc'];
  const [set, setSet] = useState<CutSet>(sets[0]);
  const [mode, setMode] = useState<'measure' | 'choose'>(p.bodyShapeSource === 'chosen' ? 'choose' : 'measure');
  // raw text while typing; numbers are derived, so "9" on the way to "90" is allowed
  const [raw, setRaw] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(p.measurements).map(([k, v]) => [k, v ? String(v) : ''])));
  const [height, setHeight] = useState(p.heightCm ? String(p.heightCm) : '');
  const [chosen, setChosen] = useState<BodyShape | undefined>(p.bodyShape && SHAPE[p.bodyShape].set === set ? p.bodyShape : undefined);
  const num = (v?: string) => { const n = parseFloat(v ?? ''); return n > 30 && n < 250 ? n : undefined; };
  const m: Measurements = { shoulders: num(raw.shoulders), chest: num(raw.chest), waist: num(raw.waist), hips: num(raw.hips) };
  const calc = classifyShape(m, set);
  const result = mode === 'measure' ? calc : chosen;

  return (
    <StepShell title="מבנה גוף" sub="לא צריך להיות מדויק. המטרה היא לדעת אילו גזרות יחמיאו, לא למדוד את הגוף."
      onBack={close} canSave={!!result} saveLabel={result ? `לשמור: ${SHAPE[result].he}` : 'לשמור'}
      onSave={async () => { await saveProfile({ bodyShape: result!, bodyShapeSource: mode === 'measure' ? 'measured' : 'chosen', measurements: m, heightCm: num(height) }); onNext(); }}>
      {sets.length > 1 && (
        <div className="chips" role="radiogroup" aria-label="סוג גזרות">
          {sets.map(x => <button key={x} role="radio" aria-checked={set === x} className={`chip ${set === x ? 'on' : ''}`} onClick={() => { setSet(x); setChosen(undefined); }}>{x === 'fem' ? 'גזרות נשיות' : 'גזרות גבריות'}</button>)}
        </div>
      )}
      <div className="chips" role="radiogroup" aria-label="דרך">
        <button role="radio" aria-checked={mode === 'measure'} className={`chip ${mode === 'measure' ? 'on' : ''}`} onClick={() => setMode('measure')}>לפי מידות</button>
        <button role="radio" aria-checked={mode === 'choose'} className={`chip ${mode === 'choose' ? 'on' : ''}`} onClick={() => setMode('choose')}>לבחור מאיור</button>
      </div>

      {mode === 'measure' ? (
        <div className="panel">
          <p className="small">{s('מדוד', 'מדדי', 'מודדים')} עם סרט מידה רך, בסנטימטרים, מעל בגד דק.</p>
          {MEASURE_HELP.map(f => (
            <div className="field" key={f.key}>
              <label htmlFor={`m-${f.key}`}>{f.he} <span className="small">· {f.how}</span></label>
              <input id={`m-${f.key}`} className="input" inputMode="decimal" placeholder="ס״מ" value={raw[f.key] ?? ''} onChange={e => setRaw({ ...raw, [f.key]: e.target.value.replace(/[^\d.]/g, '') })} />
            </div>
          ))}
          <div className="field"><label htmlFor="m-h">גובה <span className="small">· לא חובה</span></label><input id="m-h" className="input" inputMode="decimal" placeholder="ס״מ" value={height} onChange={e => setHeight(e.target.value)} /></div>
          {calc ? <div className="result"><Silhouette shape={calc} size={44} /><div><b>{SHAPE[calc].he}</b><div className="small">{SHAPE[calc].looks}</div></div></div>
            : <p className="small">צריך לפחות חזה או כתפיים, מותן וירכיים.</p>}
        </div>
      ) : (
        <div className="shapes">
          {SHAPES.filter(x => x.set === set).map(x => (
            <button key={x.key} className={`shape-opt ${chosen === x.key ? 'on' : ''}`} aria-pressed={chosen === x.key} onClick={() => setChosen(x.key)}>
              <Silhouette shape={x.key} size={52} />
              <b>{x.he}</b><span className="small">{x.looks}</span>
            </button>
          ))}
        </div>
      )}
    </StepShell>
  );
}

function ColorsStep({ p, s, close, onNext }: { p: Profile; s: S; close: () => void; onNext: () => void }) {
  const [photo, setPhoto] = useState<Blob | undefined>(p.photo);
  const [samples, setSamples] = useState(p.samples);
  const [quiz, setQuiz] = useState(p.quiz);
  const [target, setTarget] = useState<'skin' | 'hair' | 'eyes'>('skin');
  const [manual, setManual] = useState<Season | undefined>(p.seasonSource === 'chosen' ? p.season : undefined);
  const [showAll, setShowAll] = useState(false);
  const url = useBlobUrl(photo);
  const fileRef = useRef<HTMLInputElement>(null);
  const result: SeasonResult | null = analyseSeason(samples, quiz);
  const season = manual ?? result?.season;

  const onTap = async (e: MouseEvent<HTMLImageElement>) => {
    if (!photo) return;
    const r = e.currentTarget.getBoundingClientRect();
    const hex = await sampleColor(photo, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    setSamples(x => ({ ...x, [target]: hex }));
    setTarget(t => (t === 'skin' ? 'hair' : t === 'hair' ? 'eyes' : 'eyes'));
  };
  const labels = { skin: 'עור', hair: 'שיער', eyes: 'עיניים' } as const;

  return (
    <StepShell title="הצבעים שלך" sub={s('סלפי באור יום ליד חלון, בלי פילטר ובלי איפור כבד. התמונה נשארת רק בטלפון.', 'סלפי באור יום ליד חלון, בלי פילטר ובלי איפור כבד. התמונה נשארת רק בטלפון.', 'סלפי באור יום ליד חלון, בלי פילטר ובלי איפור כבד. התמונה נשארת רק בטלפון.')}
      onBack={close} canSave={!!season} saveLabel={season ? `לשמור: ${SEASON[season].he}` : 'לשמור'}
      onSave={async () => { await saveProfile({ photo, samples, quiz, season, seasonSource: manual ? 'chosen' : 'analysed' }); onNext(); }}>
      <input ref={fileRef} className="sr" type="file" accept="image/*" capture="user" tabIndex={-1} aria-hidden="true"
        onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { setPhoto(await shrink(f, 1024)); setSamples({}); setTarget('skin'); } }} />
      {!photo ? (
        <div className="drop">
          <b>סלפי אחד</b>
          <p className="sub">אחר כך {s('תלחץ', 'תלחצי', 'לוחצים')} על הלחי, על השיער ועל העין כדי שאדע את הצבעים.</p>
          <button className="btn primary" onClick={() => fileRef.current?.click()}>{Icon.camera()}לצלם סלפי</button>
        </div>
      ) : (
        <>
          <div className="chips" role="radiogroup" aria-label="מה לסמן">
            {(['skin', 'hair', 'eyes'] as const).map(k => (
              <button key={k} role="radio" aria-checked={target === k} className={`chip ${target === k ? 'on' : ''}`} onClick={() => setTarget(k)}>
                {samples[k] && <span className="sw" style={{ background: samples[k] }} />}{labels[k]}{k === 'eyes' ? ' (לא חובה)' : ''}
              </button>
            ))}
          </div>
          <p className="small">{s('לחץ', 'לחצי', 'לוחצים')} על התמונה במקום של: <b>{labels[target]}</b>{target === 'skin' ? ' (לחי או מצח, לא בצל)' : target === 'eyes' ? ' (הקשתית, החלק הצבעוני)' : ''}</p>
          <div className="tapimg">{url && <img src={url} alt="הסלפי שלך" onClick={onTap} />}</div>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>לצלם מחדש</button>
        </>
      )}

      {QUIZ.map(q => (
        <div key={q.key} className="field">
          <span className="label">{q.q}</span>
          <div className="chips">{q.options.map(o => <button key={o.v} className={`chip ${quiz[q.key] === o.v ? 'on' : ''}`} aria-pressed={quiz[q.key] === o.v} onClick={() => setQuiz({ ...quiz, [q.key]: o.v })}>{o.he}</button>)}</div>
        </div>
      ))}

      {result && (
        <section className="panel" aria-live="polite">
          <span className="tag-ai" style={{ alignSelf: 'flex-start' }}>הצעה</span>
          <b style={{ fontSize: 20 }}>{SEASON[result.season].he}</b>
          <div className="swgrid">{SEASON[result.season].best.map(c => <i key={c} style={{ background: c }} />)}</div>
          <ul className="list">{result.reasons.map(r => <li key={r}>{r}</li>)}</ul>
          <p className="small">אפשרות שנייה: {SEASON[result.runnerUp].he}. התאורה והמצלמה משנות צבעים, אז {s('אם משהו לא מרגיש נכון, בחר', 'אם משהו לא מרגיש נכון, בחרי', 'אם משהו לא מרגיש נכון, בוחרים')} עונה אחרת.</p>
        </section>
      )}

      <button className="btn secondary" onClick={() => setShowAll(v => !v)} aria-expanded={showAll}>{showAll ? 'להסתיר' : 'לבחור עונה ידנית'}</button>
      {showAll && (
        <div className="seasons">
          {SEASONS.map(x => (
            <button key={x.key} className={`season-opt ${season === x.key ? 'on' : ''}`} aria-pressed={season === x.key} onClick={() => setManual(manual === x.key ? undefined : x.key)}>
              <span className="swrow">{x.best.slice(0, 6).map(c => <i key={c} style={{ background: c }} />)}</span>
              <b>{x.he}</b><span className="small">{x.traits}</span>
            </button>
          ))}
        </div>
      )}
    </StepShell>
  );
}

function StyleStep({ p, s, close }: { p: Profile; s: S; close: () => void }) {
  const [styles, setStyles] = useState(p.styles);
  const [love, setLove] = useState(p.loveColors);
  const [avoid, setAvoid] = useState(p.avoidColors);
  const tog = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
  return (
    <StepShell title="הסגנון שלך" sub={s('בחר כמה שמתאימים לך. אין תשובה לא נכונה.', 'בחרי כמה שמתאימים לך. אין תשובה לא נכונה.', 'בוחרים כמה שמתאימים. אין תשובה לא נכונה.')}
      onBack={close} canSave={styles.length > 0} onSave={async () => { await saveProfile({ styles, loveColors: love, avoidColors: avoid }); close(); }}>
      <div className="opts">
        {STYLES.map(x => (
          <button key={x.key} className={`opt ${styles.includes(x.key) ? 'on' : ''}`} aria-pressed={styles.includes(x.key)} onClick={() => tog(styles, setStyles, x.key)}>
            <span>{x.he}</span><small>{x.desc}</small>
          </button>
        ))}
      </div>
      <span className="label">צבעים {s('שאתה אוהב', 'שאת אוהבת', 'שאוהבים')} ללבוש</span>
      <div className="chips">{NAMED_COLORS.map(c => <button key={c.name} className={`chip ${love.includes(c.name) ? 'on' : ''}`} aria-pressed={love.includes(c.name)} onClick={() => { tog(love, setLove, c.name); setAvoid(a => a.filter(x => x !== c.name)); }}><span className="sw" style={{ background: c.hex }} />{c.name}</button>)}</div>
      <span className="label">צבעים {s('שאתה לא לובש', 'שאת לא לובשת', 'שלא לובשים')}</span>
      <div className="chips">{NAMED_COLORS.map(c => <button key={c.name} className={`chip ${avoid.includes(c.name) ? 'on' : ''}`} aria-pressed={avoid.includes(c.name)} onClick={() => { tog(avoid, setAvoid, c.name); setLove(a => a.filter(x => x !== c.name)); }}><span className="sw" style={{ background: c.hex }} />{c.name}</button>)}</div>
    </StepShell>
  );
}
