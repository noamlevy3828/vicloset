// Runs CLIP on the device (free, private). The model (~90MB) downloads once
// from Hugging Face and is then cached by the browser.
// transformers.js is loaded from the CDN: its npm package drags in a ~200MB
// server-only runtime (onnxruntime-node) that the browser never uses.
const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
let lib: any = null;
async function tf() {
  if (!lib) {
    lib = await import(/* @vite-ignore */ TRANSFORMERS_URL);
    lib.env.allowLocalModels = false;
  }
  return lib;
}

type Msg = { id: number; image: Blob; questions: { key: string; labels: string[] }[] };

let clf: any = null;
async function load() {
  if (clf) return clf;
  const { pipeline } = await tf();
  clf = await pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32', {
    dtype: 'q8',
    progress_callback: (p: any) => {
      if (p.status === 'progress' && p.total) {
        self.postMessage({ type: 'download', file: p.file, loaded: p.loaded, total: p.total });
      }
    }
  });
  return clf;
}

self.onmessage = async (e: MessageEvent<Msg | { type: 'warm' }>) => {
  const msg = e.data as any;
  if (msg.type === 'warm') { try { await load(); self.postMessage({ type: 'ready' }); } catch (err) { self.postMessage({ type: 'error', error: String(err) }); } return; }
  const { id, image, questions } = msg as Msg;
  try {
    const model = await load();
    const { RawImage } = await tf();
    const raw = await RawImage.fromBlob(image);
    const answers: Record<string, { label: string; score: number }[]> = {};
    for (const q of questions) {
      answers[q.key] = await model(raw, q.labels, { hypothesis_template: 'a photo of {}' });
    }
    self.postMessage({ type: 'result', id, answers });
  } catch (err) {
    self.postMessage({ type: 'result', id, error: String(err) });
  }
};
