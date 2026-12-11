// Copies MediaPipe's WebAssembly runtime from node_modules into public/, so the
// app serves it itself instead of loading code from a third-party CDN.
import { copyFileSync, mkdirSync } from 'node:fs';
const src = 'node_modules/@mediapipe/tasks-vision/wasm/';
const dst = 'public/mediapipe/';
mkdirSync(dst, { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) copyFileSync(src + f, dst + f);
console.log('mediapipe wasm copied to', dst);
