import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Content Security Policy for the built app. The browser refuses to send data
// to any server not on this list, so photos cannot leave the phone even by a
// bug or a compromised library. Only model downloads and weather are allowed.
const CONNECT = [
  "'self'", 'blob:', 'data:',
  'https://api.open-meteo.com', 'https://geocoding-api.open-meteo.com', 'https://archive-api.open-meteo.com',
  'https://cdn.jsdelivr.net',                                   // transformers.js runtime (tagging)
  'https://huggingface.co', 'https://*.huggingface.co', 'https://*.hf.co', // CLIP model files
  'https://staticimgly.com'                                     // background-removal model
  // body models (pose, segmentation) are served by the app itself from public/models
];
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net",
  "worker-src 'self' blob:",
  `connect-src ${CONNECT.join(' ')}`,
  "img-src 'self' blob: data:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'"
].join('; ');

const csp = () => ({
  name: 'vicloset-csp',
  apply: 'build' as const,
  transformIndexHtml: (html: string) => html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n  <meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
});

export default defineConfig({
  base: './',
  plugins: [
    react(),
    csp(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'ViCloset',
        short_name: 'ViCloset',
        description: 'רואים את הלוק לפני שלובשים אותו',
        lang: 'he',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FBF8F4',
        theme_color: '#FBF8F4',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        globIgnores: ['**/mediapipe/**', '**/models/**'],
        runtimeCaching: [
          { urlPattern: /\/mediapipe\//, handler: 'CacheFirst', options: { cacheName: 'mediapipe' } },
          { urlPattern: /\/models\//, handler: 'CacheFirst', options: { cacheName: 'body-models' } }
        ]
      }
    })
  ],
  optimizeDeps: {
    exclude: ['@imgly/background-removal', '@mediapipe/tasks-vision']
  },
  worker: { format: 'es' }
});
