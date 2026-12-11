// Finds 33 body landmarks (shoulders, hips, knees, ankles...) in a full-body
// photo, on the phone. Runtime and model are both served by the app itself.
import type { PoseLandmarker } from '@mediapipe/tasks-vision';

export type Pt = { x: number; y: number; v: number };
const MODEL = new URL('models/pose_landmarker_lite.task', document.baseURI).href;

let ready: Promise<PoseLandmarker> | null = null;
function landmarker() {
  ready ??= (async () => {
    const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
    const files = await FilesetResolver.forVisionTasks(new URL('mediapipe', document.baseURI).href);
    return PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' }, runningMode: 'IMAGE', numPoses: 1
    });
  })().catch(e => { ready = null; throw e; });
  return ready;
}

export interface PoseCheck { pose: Pt[] | null; problems: string[] }

export async function detectPose(photo: Blob): Promise<PoseCheck> {
  const lm = await landmarker();
  const bmp = await createImageBitmap(photo);
  const r = lm.detect(bmp);
  bmp.close();
  const raw = r.landmarks?.[0];
  if (!raw) return { pose: null, problems: ['לא מצאתי אדם בתמונה. צריך תמונה של כל הגוף, מקדימה.'] };
  const pose = raw.map(p => ({ x: p.x, y: p.y, v: p.visibility ?? 1 }));
  const seen = (i: number) => pose[i].v > 0.5 && pose[i].x > 0 && pose[i].x < 1 && pose[i].y > 0 && pose[i].y < 1;
  const problems: string[] = [];
  if (!seen(11) || !seen(12)) problems.push('הכתפיים לא רואים טוב.');
  if (!seen(23) || !seen(24)) problems.push('הירכיים לא רואים טוב.');
  if (!seen(27) || !seen(28)) problems.push('הקרסוליים לא בתמונה, אז מכנסיים ונעליים לא יוצגו. כדאי לצלם עד הרגליים.');
  if (Math.abs(pose[11].x - pose[12].x) < 0.08) problems.push('נראה שהתמונה מהצד. עדיף לעמוד מול המצלמה.');
  return { pose, problems };
}
