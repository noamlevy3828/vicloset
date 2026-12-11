// Extra profile details (face, proportions, modesty) and the style guide that
// shows the knowledge base itself, each rule with how well it is backed.
import { saveProfile, type Profile } from '../db';
import { FACE, FACES, modifiersFor, KIBBE_NOTE, type FaceShape, type Neck, type Shoulders, type Torso } from '../knowledge/body';
import { COLOR_RULES, COLOR_SCIENCE, OLIVE_NOTE, SEASON, SEASON_CONTRAST } from '../knowledge/colors';
import { ACCESSORY_RULES, DRESS_CODES, FABRIC_RULES, FIT_CHECKS, ISRAEL_DRESS_NOTE, JEANS_CUTS, PATTERN_RULES, SHOE_RULES, type Ev } from '../knowledge/wear';
import { CAPSULE, CAPSULE_RULES, MODESTY, type ModestyLevel } from '../knowledge/israel';
import type { ReactNode } from 'react';

type S = (m: string, f: string, p: string) => string;

function Pick<T extends string>({ label, value, options, onPick }: { label: string; value?: T; options: [T, string][]; onPick: (v: T | undefined) => void }) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="chips" role="radiogroup" aria-label={label}>
        {options.map(([k, he]) => (
          <button key={k} type="button" role="radio" aria-checked={value === k} className={`chip sm ${value === k ? 'on' : ''}`} onClick={() => onPick(value === k ? undefined : k)}>{he}</button>
        ))}
      </div>
    </div>
  );
}

export function MoreAboutMe({ p, s }: { p: Profile; s: S }) {
  const fem = (p.cuts[0] ?? 'fem') === 'fem';
  const mods = modifiersFor(p);
  const face = p.faceShape ? FACE[p.faceShape] : null;
  return (
    <section className="panel">
      <h2 className="h2">עוד פרטים עליי</h2>
      <p className="sub">{s('הכול לא חובה. כל פרט שתוסיף', 'הכול לא חובה. כל פרט שתוסיפי', 'הכול לא חובה. כל פרט שתוסיפו')} מדייק את ההמלצות.</p>

      <Pick<FaceShape> label="צורת הפנים" value={p.faceShape} options={FACES.map(f => [f.key, f.he])} onPick={v => saveProfile({ faceShape: v })} />
      {!p.faceShape && <p className="small">איך יודעים: מסתכלים במראה, ומשווים את רוחב המצח, עצמות הלחיים והלסת לאורך הפנים. {FACES.map(f => `${f.he}: ${f.looks}`).join('. ')}.</p>}
      <Pick<Torso> label="פלג הגוף העליון" value={p.torso} options={[['short', 'קצר'], ['balanced', 'מאוזן'], ['long', 'ארוך']]} onPick={v => saveProfile({ torso: v })} />
      <Pick<Shoulders> label="כתפיים" value={p.shoulders} options={[['narrow', 'צרות'], ['balanced', 'מאוזנות'], ['broad', 'רחבות']]} onPick={v => saveProfile({ shoulders: v })} />
      <Pick<Neck> label="צוואר" value={p.neck} options={[['short', 'קצר'], ['balanced', 'רגיל'], ['long', 'ארוך']]} onPick={v => saveProfile({ neck: v })} />
      <div className="chips">
        <button type="button" className={`chip sm ${p.plus ? 'on' : ''}`} aria-pressed={!!p.plus} onClick={() => saveProfile({ plus: !p.plus })}>מידות גדולות</button>
        {fem && <button type="button" className={`chip sm ${p.fullBust ? 'on' : ''}`} aria-pressed={!!p.fullBust} onClick={() => saveProfile({ fullBust: !p.fullBust })}>חזה מלא</button>}
      </div>
      <Pick<ModestyLevel> label="סגנון לבוש צנוע" value={p.modesty ?? 'none'} options={MODESTY.map(m => [m.key, m.he])} onPick={v => saveProfile({ modesty: v ?? 'none' })} />
      {p.modesty && p.modesty !== 'none' && <p className="small">{MODESTY.find(m => m.key === p.modesty)!.desc} הלוקים יסננו פריטים שלא מתאימים (כמו גופיות ומכנסיים קצרים).</p>}

      {(mods.length > 0 || face) && <h3 className="h3">מה זה אומר בשבילך</h3>}
      {mods.map(m => (
        <div key={m.key} className="tip">
          <b>{m.he}</b>
          <span className="small" style={{ color: 'var(--vc-ink)' }}>כדאי: {m.do.join(', ')}.{m.less.length ? ` פחות: ${m.less.join(', ')}.` : ''}</span>
        </div>
      ))}
      {face && (
        <div className="tip">
          <b>פנים {face.he}</b>
          <span className="small" style={{ color: 'var(--vc-ink)' }}>משקפיים: {face.frames}. עגילים: {face.earrings}. צווארון: {face.necklines}. כובעים: {face.hats}.</span>
          <span className="small">צורת הפנים היא שיקול משני: אם משהו מרגיש לך טוב, הוא עדיף על הכלל.</span>
        </div>
      )}
      {p.season && (
        <div className="tip">
          <b>מתכות וניגודיות</b>
          <span className="small" style={{ color: 'var(--vc-ink)' }}>תכשיטים: {SEASON[p.season].metals}. ניגודיות טבעית {({ low: 'עדינה: גוונים קרובים יחמיאו', medium: 'בינונית', high: 'חזקה: שילובי בהיר וכהה יחמיאו' } as const)[SEASON_CONTRAST[p.season]]}.</span>
        </div>
      )}
    </section>
  );
}

const EV_HE: Record<Ev, string> = { S: 'מבוסס מקור', I: 'הערכה שלנו', C: 'יש מחלוקת' };
const Badge = ({ ev }: { ev: Ev }) => <span className={`evb ev-${ev}`} title={EV_HE[ev]}>{EV_HE[ev]}</span>;
const Rules = ({ rules }: { rules: { he: string; ev: Ev }[] }) => <ul className="list small">{rules.map(r => <li key={r.he}>{r.he} <Badge ev={r.ev} /></li>)}</ul>;
const Part = ({ title, children }: { title: string; children: ReactNode }) => <details className="guide"><summary>{title}</summary>{children}</details>;

export function StyleGuide({ p }: { p: Profile }) {
  const fem = (p.cuts[0] ?? 'fem') === 'fem';
  return (
    <section className="panel">
      <h2 className="h2">מדריך הסטייל</h2>
      <p className="sub">כל הכללים שהאפליקציה עובדת לפיהם. ליד כל כלל כתוב כמה הוא מבוסס: יש כללים עם מחקר מאחוריהם, ויש מוסכמות של סטייליסטים.</p>
      <Part title="צבעים"><Rules rules={COLOR_RULES} /><p className="small">{COLOR_SCIENCE}</p><p className="small">{OLIVE_NOTE}</p></Part>
      <Part title="בדים ומזג האוויר בארץ"><Rules rules={FABRIC_RULES} /></Part>
      <Part title="דוגמאות"><Rules rules={PATTERN_RULES} /></Part>
      <Part title="איך בגד צריך לשבת">
        <ul className="list small">{FIT_CHECKS.map(f => <li key={f.area}><b>{f.area}:</b> {f.he} <Badge ev={f.ev} /></li>)}</ul>
      </Part>
      <Part title="גזרות ג׳ינס ומה הולך איתן">
        <ul className="list small">{JEANS_CUTS.map(j => <li key={j.key}><b>{j.he}:</b> למעלה {j.top}. נעליים: {j.shoes}.{j.less ? ` פחות: ${j.less}.` : ''}</li>)}</ul>
      </Part>
      <Part title="נעליים"><Rules rules={SHOE_RULES} /></Part>
      <Part title="אקססוריז"><Rules rules={ACCESSORY_RULES} /></Part>
      <Part title="קודי לבוש">
        <p className="small">{ISRAEL_DRESS_NOTE}</p>
        <ul className="list small">{DRESS_CODES.map(d => <li key={d.key}><b>{d.he}:</b> {fem ? d.dress : d.tailoring}. <span style={{ color: 'var(--vc-muted)' }}>בארץ: {d.israel}.</span></li>)}</ul>
      </Part>
      <Part title="ארון בסיס לאקלים חם">
        <Rules rules={CAPSULE_RULES} />
        <ul className="list small">{(fem ? CAPSULE.fem : CAPSULE.masc).map(c => <li key={c.slot}><b>{c.slot}:</b> {c.items}</li>)}</ul>
      </Part>
      <Part title="שיטת קיבי"><p className="small">{KIBBE_NOTE}</p></Part>
    </section>
  );
}
