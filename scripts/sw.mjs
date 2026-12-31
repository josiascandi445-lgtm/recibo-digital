// Corre depois do build: gera o service worker com a lista exacta dos ficheiros a guardar.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

const { paused } = JSON.parse(readFileSync('src/pause.json', 'utf8'));
const html = join(dist, 'index.html');

if (paused) {
  // Título e descrições deixam de anunciar o gerador; <base> garante a página em qualquer endereço.
  const about = 'Serviço temporariamente pausado.';
  writeFileSync(html, readFileSync(html, 'utf8')
    .replace(/<meta charset="UTF-8"\s*\/?>/i, (m) => `${m}\n  <base href="/" />`)
    .replace(/<title>[^<]*<\/title>/, '<title>Recibo Digital — Serviço pausado</title>')
    .replace(/(<meta name="description" content=")[^"]*/, `$1${about}`)
    .replace('para usar a Recibo Digital', 'para ver esta página'));
  const manifest = join(dist, 'manifest.webmanifest');
  writeFileSync(manifest, JSON.stringify({ ...JSON.parse(readFileSync(manifest, 'utf8')), description: about }));
}
let page = readFileSync(html, 'utf8');
if (!page.includes('rd-production')) writeFileSync(html, page.replace('</head>', '  <meta name="rd-production" content="1" />\n</head>'));

const files = walk(dist).filter((f) => !f.endsWith('sw.js') && !f.endsWith('.map'));
const hash = createHash('sha256');
files.forEach((f) => hash.update(f).update(readFileSync(f)));
const list = files.map((f) => './' + relative(dist, f).split('\\').join('/'));

writeFileSync(join(dist, 'sw.js'), `const CACHE = 'recibo-digital-${hash.digest('hex').slice(0, 10)}';
const FILES = ${JSON.stringify(['./', ...list])};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith('recibo-digital-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())${paused ? `
  // Em pausa: recarrega as janelas que ainda mostram a versão antiga guardada em cache.
  .then(() => self.clients.matchAll({ type: 'window' }))
  .then((open) => { open.forEach((w) => w.navigate(w.url).catch(() => {})); })` : ''}));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request, { ignoreSearch: true }))
    || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? c.match('./index.html') : Response.error()))));
});
`);
console.log(`sw.js: ${list.length} ficheiros em cache`);
