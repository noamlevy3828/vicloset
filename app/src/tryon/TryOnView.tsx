import { useEffect, useState } from 'react';
import type { Item } from '../db';
import type { Pt } from './pose';
import { renderTryOn } from './render';

// Shows the look over the user's own photo. The composed picture exists only
// in memory for this screen; it is never saved, shared or uploaded.
export function TryOnView({ photo, pose, mask, items }: { photo: Blob; pose: Pt[]; mask?: Blob; items: Item[] }) {
  const [url, setUrl] = useState('');
  const [skipped, setSkipped] = useState<string[]>([]);
  const [err, setErr] = useState(false);
  const key = items.map(i => i.id).join();

  useEffect(() => {
    let live = true, made = '';
    setUrl(''); setErr(false);
    renderTryOn(photo, pose, items, mask)
      .then(r => { made = r.url; if (live) { setUrl(r.url); setSkipped(r.skipped); } else URL.revokeObjectURL(r.url); })
      .catch(() => live && setErr(true));
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, mask, key]);

  return (
    <div className="tryon">
      {url ? <img src={url} alt="הלוק על התמונה שלך" /> : <div className="tryon-wait" role="status">{err ? 'לא הצלחתי להרכיב את ההדמיה' : 'מלביש…'}</div>}
      <span className="tryon-note">הדמיה משוערת · רק על המסך שלך</span>
      {skipped.length > 0 && <p className="small tryon-skip">לא הוצגו: {skipped.join(', ')}</p>}
    </div>
  );
}
