import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';

// Crea sw.js con la lista de archivos del juego, para que abra sin conexión.
function sinConexion() {
  return {
    name: 'trazaluz-sin-conexion',
    apply: 'build',
    generateBundle(_, bundle) {
      const archivos = ['./', ...Object.keys(bundle).filter((f) => f !== 'index.html').map((f) => `./${f}`),
        './manifest.webmanifest', './favicon.svg', './icono-192.png', './icono-512.png', './apple-touch-icon.png'];
      const version = createHash('sha1').update(archivos.join()).digest('hex').slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `// Generado por vite.config.js: no se edita a mano.
const CAJA = 'trazaluz-${version}';
const ARCHIVOS = ${JSON.stringify(archivos)};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CAJA).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('trazaluz-') && k !== CAJA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // La página se pide primero a internet, para tener siempre la última versión.
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
`,
      });
    },
  };
}

export default defineConfig({
  base: './', // rutas relativas: funciona en GitHub Pages y dentro de una app
  plugins: [sinConexion()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
