import { useEffect, useState } from 'react';
import { liveQuery } from 'dexie';

// Re-renders when the IndexedDB data behind the query changes.
export function useLive<T>(query: () => Promise<T>, deps: unknown[], initial: T): T {
  const [v, setV] = useState<T>(initial);
  useEffect(() => {
    const sub = liveQuery(query).subscribe({ next: setV, error: e => console.error(e) });
    return () => sub.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return v;
}

// Object URL for a Blob, revoked when the component goes away.
export function useBlobUrl(b?: Blob) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!b) { setUrl(''); return; }
    const u = URL.createObjectURL(b);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [b]);
  return url;
}

export const Mark = ({ size = 40, fg = 'currentColor' }: { size?: number; fg?: string }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
    <path d="M24 50 Q45 70 60 98 Q75 70 96 50" fill="none" stroke={fg} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="60" cy="28" r="14" fill="#FF6F59" />
  </svg>
);

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
export const Icon = {
  plus: (s = 26) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} strokeWidth={2.4} d="M12 5v14M5 12h14" /></svg>,
  closet: (s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M12 6.5a2 2 0 1 1 2-2M12 6.5V8l8.5 6.2a1.3 1.3 0 0 1-.8 2.3H4.3a1.3 1.3 0 0 1-.8-2.3L12 8" /></svg>,
  settings: (s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="12" cy="12" r="3" /><path {...P} d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></svg>,
  camera: (s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle {...P} cx="12" cy="13" r="3.5" /></svg>,
  gallery: (s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><rect {...P} x="3" y="4" width="18" height="16" rx="2" /><circle {...P} cx="9" cy="9.5" r="1.8" /><path {...P} d="M21 16l-5-5-9 9" /></svg>,
  back: (s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M9 5l7 7-7 7" /></svg>,
  check: (s = 14) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} strokeWidth={3} d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  heart: (s = 20, on = false) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} fill={on ? '#FF6F59' : 'none'} stroke={on ? '#FF6F59' : 'currentColor'} d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>,
  person: (s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="12" cy="7" r="3.5" /><path {...P} d="M5 21v-1.5A5.5 5.5 0 0 1 10.5 14h3a5.5 5.5 0 0 1 5.5 5.5V21" /></svg>,
  sun: (s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="12" cy="12" r="4" /><path {...P} d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></svg>,
  looks: (s = 24) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><rect {...P} x="3.5" y="3.5" width="7" height="9" rx="1.5" /><rect {...P} x="13.5" y="3.5" width="7" height="5" rx="1.5" /><rect {...P} x="13.5" y="11.5" width="7" height="9" rx="1.5" /><rect {...P} x="3.5" y="15.5" width="7" height="5" rx="1.5" /></svg>,
  share: (s = 22) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>,
  search: (s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="11" cy="11" r="6.5" /><path {...P} d="M16 16l4.5 4.5" /></svg>
};

export function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [text, onDone]);
  return <div className="toast" role="status">{text}</div>;
}
