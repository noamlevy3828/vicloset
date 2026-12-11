import { useRef, useState } from 'react';
import { db, exportBackup, importBackup, saveSettings, type Settings } from '../db';
import { Icon, Mark } from '../ui';

export function SettingsScreen({ settings, notify, back }: { settings: Settings; notify: (m: string) => void; back: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [wipe, setWipe] = useState(false);
  const [busy, setBusy] = useState('');
  const [withPhotos, setWithPhotos] = useState(false);

  const doExport = async () => {
    setBusy('מכין גיבוי…');
    try {
      const blob = await exportBackup(withPhotos);
      const a = document.createElement('a');
      const d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = `vicloset-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } finally { setBusy(''); }
  };

  const doImport = async (f?: File) => {
    if (!f) return;
    setBusy('משחזר…');
    try { const n = await importBackup(f); notify(`שוחזרו ${n} פריטים`); }
    catch (e) { notify((e as Error).message || 'השחזור נכשל'); }
    finally { setBusy(''); }
  };

  const Opt = <K extends keyof Settings>({ k, v, label }: { k: K; v: Settings[K]; label: string }) => (
    <button className={`chip ${settings[k] === v ? 'on' : ''}`} aria-pressed={settings[k] === v} onClick={() => saveSettings({ [k]: v } as Partial<Settings>)}>{label}</button>
  );

  return (
    <main className="page">
      <div className="topbar"><button className="icon-btn" onClick={back} aria-label="חזרה">{Icon.back()}</button><h1 className="title">הגדרות</h1><span style={{ width: 44 }} /></div>

      <section className="panel">
        <span className="label">לשון פנייה</span>
        <div className="chips"><Opt k="address" v="f" label="נקבה" /><Opt k="address" v="m" label="זכר" /><Opt k="address" v="p" label="רבים" /></div>
      </section>

      <section className="panel">
        <span className="label">מראה</span>
        <div className="chips"><Opt k="theme" v="auto" label="לפי הטלפון" /><Opt k="theme" v="light" label="בהיר" /><Opt k="theme" v="dark" label="כהה" /></div>
      </section>

      <section className="panel">
        <span className="label">יעד צילום</span>
        <div className="chips">{[5, 10, 15, 25, 50].map(n => <Opt key={n} k="goal" v={n} label={`${n} פריטים`} />)}<Opt k="goal" v={0} label="בלי יעד" /></div>
      </section>

      <section className="panel">
        <span className="label">גיבוי</span>
        <p className="small">כל הפריטים נשמרים רק בטלפון הזה. קובץ גיבוי שומר את כל הארון, ואפשר לשחזר ממנו בטלפון חדש.</p>
        <div className="row">
          <button className="btn secondary" disabled={!!busy} onClick={doExport}>שמירת גיבוי</button>
          <button className="btn secondary" disabled={!!busy} onClick={() => fileRef.current?.click()}>שחזור מגיבוי</button>
        </div>
        <label className="check-row"><input type="checkbox" checked={withPhotos} onChange={e => setWithPhotos(e.target.checked)} />לכלול בגיבוי גם את התמונות שלך (סלפי ותמונת גוף)</label>
        {!withPhotos && <span className="small">בלי הסימון, הגיבוי כולל את הבגדים והפרופיל אבל לא תמונות שלך. כך אם הקובץ יגיע לידיים אחרות, אין בו תמונות שלך.</span>}
        {busy && <span className="small" role="status">{busy}</span>}
        <input ref={fileRef} className="sr" type="file" accept="application/json,.json" onChange={e => { doImport(e.target.files?.[0]); e.target.value = ''; }} tabIndex={-1} aria-hidden="true" />
      </section>

      <section className="panel">
        <span className="label">פרטיות</span>
        <p className="small">התמונות לא יוצאות מהטלפון. הסרת הרקע, הזיהוי, ניתוח הצבעים וההדמיה רצים על המכשיר עצמו. האינטרנט משמש רק להורדה חד־פעמית של המודלים ולתחזית מזג האוויר.</p>
        <p className="small">האפליקציה נעולה ברמת הדפדפן: היא יכולה לפנות רק לרשימה קבועה של שרתים (מודלים ומזג אוויר), ושום שרת אחר לא יכול לקבל ממנה מידע.</p>
      </section>

      <section className="panel">
        {wipe ? (
          <>
            <b>למחוק את כל הארון והפרופיל?</b>
            <span className="small">כל הפריטים, התמונות והפרופיל יימחקו מהטלפון ואי אפשר יהיה לשחזר אותם, אלא מקובץ גיבוי.</span>
            <div className="row">
              <button className="btn secondary" onClick={() => setWipe(false)}>ביטול</button>
              <button className="btn danger" onClick={async () => { await db.items.clear(); await db.profile.clear(); await db.looks.clear(); await db.trips.clear(); setWipe(false); notify('הארון והפרופיל נמחקו'); }}>למחוק הכול</button>
            </div>
          </>
        ) : <button className="btn ghost" style={{ color: 'var(--vc-coral-tx)', alignSelf: 'flex-start' }} onClick={() => setWipe(true)}>מחיקת כל הארון</button>}
      </section>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', color: 'var(--vc-muted)' }}>
        <Mark size={28} /><span className="lat" style={{ fontWeight: 700 }}>ViCloset</span><span className="small">גרסה 0.1</span>
      </div>
    </main>
  );
}
