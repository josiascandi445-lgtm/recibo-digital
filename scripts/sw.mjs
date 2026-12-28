// Corre depois do build: gera o service worker com a lista exacta dos ficheiros a guardar.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

const html = join(dist, 'index.html');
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
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request, { ignoreSearch: true }))
    || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? c.match('./index.html') : Response.error()))));
});
`);
console.log(`sw.js: ${list.length} ficheiros em cache`);
