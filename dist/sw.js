const CACHE = 'recibo-digital-894e5a80e4';
const FILES = ["./","./assets/crimson-400-BOXHT45W.woff","./assets/crimson-600-JGLYPSLH.woff","./assets/dmsans-var-LKU4S3ES.woff","./assets/inter-400-TDJLDG3N.woff","./assets/inter-500-OFUKKSEQ.woff","./assets/inter-600-3M3J54NS.woff","./assets/inter-700-MIEK2WVQ.woff","./assets/logo-36O35G63.png","./assets/main-BOXSTHDM.css","./assets/main-NK7TIMB7.js","./assets/main-NK7TIMB7.js.LEGAL.txt","./assets/mono-400-DET63Z52.woff","./assets/mono-700-HHVTNGYS.woff","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-32.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"];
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
