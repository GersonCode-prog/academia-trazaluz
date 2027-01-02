import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

// Crea sw.js para que el juego abra sin conexión: lo principal se guarda al instalar
// y los modelos y dibujos la primera vez que se usan.
function sinConexion() {
  return {
    name: 'trazaluz-sin-conexion',
    apply: 'build',
    generateBundle(_, bundle) {
      const archivos = ['./', ...Object.keys(bundle).filter((f) => f !== 'index.html').map((f) => `./${f}`), './manifest.webmanifest', './favicon.svg', './icono-192.png'];
      const huella = createHash('sha1').update(archivos.join());
      for (const d of ['modelos', 'imagenes']) for (const f of readdirSync(`public/${d}`).sort()) huella.update(f).update(readFileSync(`public/${d}/${f}`));
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `// Generado por vite.config.js: no se edita a mano.
const CAJA = 'trazaluz-${huella.digest('hex').slice(0, 10)}';
const ARCHIVOS = ${JSON.stringify(archivos)};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CAJA).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('trazaluz-') && k !== CAJA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // La página se pide primero a internet, para tener siempre la última versión.
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) { const c = n.clone(); caches.open(CAJA).then((k) => k.put(e.request, c)); } return n; })));
});
`,
      });
    },
  };
}
// Con VITE_MODELOS=json los modelos van como texto, para sitios que no aceptan archivos comprimidos.
function modelosComoTexto() {
  return { name: 'trazaluz-modelos-texto', apply: 'build', generateBundle() { for (const f of readdirSync('public/modelos').filter((x) => x.endsWith('.bin.gz'))) this.emitFile({ type: 'asset', fileName: `mallas/${f.replace('.bin.gz', '.json')}`, source: JSON.stringify(gunzipSync(readFileSync(`public/modelos/${f}`)).toString('base64')) }); } };
}

export default defineConfig({
  base: './', // rutas relativas: funciona en GitHub Pages y dentro de una app
  plugins: [sinConexion(), ...(process.env.VITE_MODELOS === 'json' ? [modelosComoTexto()] : [])],
  build: { target: 'es2022', assetsInlineLimit: (f) => f.endsWith('.woff2'), chunkSizeWarningLimit: 2000 },
});
