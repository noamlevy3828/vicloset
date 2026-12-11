import { useState } from 'react';
import { saveSettings, type Address } from '../db';
import { say } from '../i18n';
import { Mark } from '../ui';
import { warmTagger } from '../ai/process';

const GOALS = [
  { n: 5, he: '5 פריטים', note: 'טעימה מהירה, כ־5 דקות' },
  { n: 10, he: '10 פריטים', note: 'כ־10 דקות' },
  { n: 15, he: '15 פריטים', note: 'מומלץ: מספיק כדי לקבל לוקים אמיתיים' },
  { n: 25, he: '25 פריטים', note: 'כמעט כל מה שלובשים בשבוע' },
  { n: 0, he: 'אצלם בהמשך', note: 'אפשר להוסיף פריטים בכל רגע' }
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>('p');
  const [goal, setGoal] = useState(15);
  const s = (m: string, f: string, p: string) => say(address, m, f, p);

  const finish = async () => {
    await saveSettings({ onboarded: true, address, goal });
    onDone();
  };

  return (
    <main className="onb">
      <div className="steps-dots" aria-label={`שלב ${step + 1} מתוך 4`}>{[0, 1, 2, 3].map(i => <i key={i} className={i === step ? 'on' : ''} />)}</div>

      {step === 0 && (
        <>
          <div className="grow">
            <Mark size={96} />
            <h1 className="word lat"><b>Vi</b>Closet</h1>
            <p style={{ fontSize: 22, fontWeight: 700 }}>רואים את הלוק לפני שלובשים אותו.</p>
            <p className="sub">מצלמים את הבגדים פעם אחת, ומקבלים כל בוקר הצעות ללוק שמתאים לאירוע, למזג האוויר ולסגנון. הכול נשמר רק בטלפון.</p>
          </div>
          <button className="btn primary block" onClick={() => { setStep(1); warmTagger(); }}>בואו נתחיל</button>
        </>
      )}

      {step === 1 && (
        <>
          <div className="grow">
            <h1 className="title">איך לפנות אליך?</h1>
            <p className="sub">כדי שההצעות יישמעו טבעיות. אפשר לשנות את זה בהגדרות.</p>
            <div className="opts" role="radiogroup">
              {([['f', 'בלשון נקבה', 'מה תלבשי היום?'], ['m', 'בלשון זכר', 'מה תלבש היום?'], ['p', 'בלשון רבים', 'מה לובשים היום?']] as const).map(([k, he, ex]) => (
                <button key={k} className={`opt ${address === k ? 'on' : ''}`} role="radio" aria-checked={address === k} onClick={() => setAddress(k)}>
                  <span>{he}</span><small>{ex}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="row"><button className="btn secondary" onClick={() => setStep(0)}>חזרה</button><button className="btn primary" onClick={() => setStep(2)}>המשך</button></div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="grow">
            <h1 className="title">{s('כמה פריטים תרצה לצלם עכשיו?', 'כמה פריטים תרצי לצלם עכשיו?', 'כמה פריטים לצלם עכשיו?')}</h1>
            <p className="sub">לא צריך את כל הארון ביום הראשון. מתחילים מהפריטים שהכי נלבשים, ומוסיפים עוד בהמשך, למשל לפני כל יציאה.</p>
            <div className="opts" role="radiogroup">
              {GOALS.map(g => (
                <button key={g.n} className={`opt ${goal === g.n ? 'on' : ''}`} role="radio" aria-checked={goal === g.n} onClick={() => setGoal(g.n)}>
                  <span>{g.he}</span><small>{g.note}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="row"><button className="btn secondary" onClick={() => setStep(1)}>חזרה</button><button className="btn primary" onClick={() => setStep(3)}>המשך</button></div>
        </>
      )}

      {step === 3 && (
        <>
          <div className="grow">
            <h1 className="title">איך מצלמים פריט טוב</h1>
            <ul className="tips">
              <li><b>1</b><span>{s('פרוש', 'פרשי', 'פורשים')} את הפריט על משטח חלק, או {s('תלה', 'תלי', 'תולים')} אותו על קולב מול קיר.</span></li>
              <li><b>2</b><span>אור יום, בלי פלאש. הצבעים יוצאים מדויקים יותר.</span></li>
              <li><b>3</b><span>פריט אחד בכל תמונה, מצולם כולו.</span></li>
              <li><b>4</b><span>את הרקע האפליקציה מורידה לבד, ואת הסוג והצבע היא מזהה לבד. {s('אתה רק מאשר', 'את רק מאשרת', 'רק מאשרים')} או {s('מתקן', 'מתקנת', 'מתקנים')}.</span></li>
            </ul>
            <p className="small">בפעם הראשונה האפליקציה מורידה שני מודלים קטנים (כ־130MB ביחד). כדאי להיות מחוברים ל־Wi-Fi.</p>
          </div>
          <div className="row"><button className="btn secondary" onClick={() => setStep(2)}>חזרה</button><button className="btn primary" onClick={finish}>{goal ? 'לצלם את הפריט הראשון' : 'לארון'}</button></div>
        </>
      )}
    </main>
  );
}
