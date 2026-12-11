// The editable fields of an item. Used after a photo is processed and when editing.
import { CATEGORIES, CAT, GROUPS, OCCASIONS, PATTERNS, SEASONS, type Occasion, type Season } from '../taxonomy';
import { NAMED_COLORS } from '../ai/colors';
import type { ItemColor } from '../db';
import { useState } from 'react';
import { FABRIC } from '../knowledge/wear';

// the fabrics people most often know from the label
const COMMON_FABRICS = ['linen', 'cotton-light', 'jersey', 'denim', 'viscose', 'lyocell', 'polyester', 'chiffon', 'silk', 'fineknit', 'wool', 'leather'];

export interface FormValue {
  name: string;
  category: string;
  pattern: string;
  fabric?: string;
  colors: ItemColor[];
  occasions: Occasion[];
  seasons: Season[];
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);

export function ItemForm({ value, onChange, guesses = [] }: { value: FormValue; onChange: (v: FormValue) => void; guesses?: string[] }) {
  const set = (p: Partial<FormValue>) => onChange({ ...value, ...p });
  const [addingColor, setAddingColor] = useState(false);

  const changeCategory = (key: string) => {
    const old = CAT[value.category], c = CAT[key];
    // keep the name in step with the type unless the user wrote their own
    const autoName = old && (value.name === old.he || value.name.startsWith(old.he + ' בצבע'));
    set({
      category: key,
      seasons: [...c.seasons],
      occasions: [...new Set([...c.occasions, ...value.occasions.filter(o => !old?.occasions.includes(o))])],
      name: autoName ? (value.colors[0] ? `${c.he} בצבע ${value.colors[0].name}` : c.he) : value.name
    });
  };

  const quick = guesses.filter(g => g !== value.category).slice(0, 3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="field">
        <label htmlFor="f-cat">סוג הפריט</label>
        <select id="f-cat" className="input" value={value.category} onChange={e => changeCategory(e.target.value)}>
          {GROUPS.map(g => (
            <optgroup key={g.key} label={g.he}>
              {CATEGORIES.filter(c => c.group === g.key).map(c => <option key={c.key} value={c.key}>{c.he}</option>)}
            </optgroup>
          ))}
        </select>
        {quick.length > 0 && (
          <div className="chips" aria-label="אולי זה">
            <span className="small" style={{ alignSelf: 'center' }}>אולי:</span>
            {quick.map(g => <button key={g} type="button" className="chip" onClick={() => changeCategory(g)}>{CAT[g].he}</button>)}
          </div>
        )}
      </div>

      <div className="field">
        <span className="label">צבעים</span>
        <div className="chips">
          {value.colors.map(c => (
            <button key={c.name} type="button" className="chip on" onClick={() => set({ colors: value.colors.filter(x => x.name !== c.name) })} aria-label={`הסרת ${c.name}`}>
              <span className="sw" style={{ background: c.hex }} />{c.name} ✕
            </button>
          ))}
          <button type="button" className="chip" onClick={() => setAddingColor(v => !v)} aria-expanded={addingColor}>{addingColor ? 'סגירה' : '+ צבע'}</button>
        </div>
        {addingColor && (
          <div className="chips" style={{ marginTop: 4 }}>
            {NAMED_COLORS.filter(n => !value.colors.some(c => c.name === n.name)).map(n => (
              <button key={n.name} type="button" className="chip" onClick={() => { set({ colors: [...value.colors, { ...n, share: 0.1 }] }); setAddingColor(false); }}>
                <span className="sw" style={{ background: n.hex }} />{n.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="field">
        <span className="label">דוגמה</span>
        <div className="chips" role="radiogroup">
          {PATTERNS.map(p => <button key={p.key} type="button" role="radio" aria-checked={value.pattern === p.key} className={`chip ${value.pattern === p.key ? 'on' : ''}`} onClick={() => set({ pattern: p.key })}>{p.he}</button>)}
        </div>
      </div>

      <div className="field">
        <span className="label">בד <span className="small">(לא חובה, מהתווית)</span></span>
        <div className="chips" role="radiogroup" aria-label="בד">
          {COMMON_FABRICS.map(k => <button key={k} type="button" role="radio" aria-checked={value.fabric === k} className={`chip ${value.fabric === k ? 'on' : ''}`} onClick={() => set({ fabric: value.fabric === k ? undefined : k })}>{FABRIC[k].he}</button>)}
        </div>
        {value.fabric && FABRIC[value.fabric].hot === 'best' && <span className="small">מעולה לקיץ הלח.</span>}
        {value.fabric && ['poor', 'no'].includes(FABRIC[value.fabric].hot) && <span className="small">חם בקיץ הישראלי. אמליץ עליו בימים קרירים.</span>}
      </div>

      <div className="field">
        <span className="label">מתאים ל</span>
        <div className="chips">
          {OCCASIONS.map(o => <button key={o.key} type="button" aria-pressed={value.occasions.includes(o.key)} className={`chip ${value.occasions.includes(o.key) ? 'on' : ''}`} onClick={() => set({ occasions: toggle(value.occasions, o.key) })}>{o.he}</button>)}
        </div>
      </div>

      <div className="field">
        <span className="label">עונות</span>
        <div className="chips">
          {SEASONS.map(s => <button key={s.key} type="button" aria-pressed={value.seasons.includes(s.key)} className={`chip ${value.seasons.includes(s.key) ? 'on' : ''}`} onClick={() => set({ seasons: toggle(value.seasons, s.key) })}>{s.he}</button>)}
        </div>
      </div>

      <div className="field">
        <label htmlFor="f-name">שם</label>
        <input id="f-name" className="input" value={value.name} onChange={e => set({ name: e.target.value })} maxLength={60} />
      </div>
    </div>
  );
}
