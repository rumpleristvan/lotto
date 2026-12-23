// Offline support: the whole app (page, icons and hashed build assets) is cached on first visit.
// All apps under rumpleristvan.github.io share one cache storage, so only touch caches with our own prefix.
const PREFIX = 'lotto-';
const CACHE = PREFIX + 'v4';
const SHELL = ['./manifest.webmanifest', './icons/icon-192.png', './icons/apple-touch-icon.png'];

const fresh = url => new Request(url, { cache: 'reload' }); // bypass the HTTP cache

// The names of the built JS/CSS files contain a hash, so read them from the page itself.
async function precache() {
  const cache = await caches.open(CACHE);
  const page = await fetch(fresh('./index.html'));
  if (!page.ok) throw new Error('index.html: ' + page.status);
  const html = await page.clone().text();
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(m => m[1]);
  await cache.addAll([...SHELL, ...assets].map(fresh));
  await cache.put('./index.html', page);
}

self.addEventListener('install', e => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// network first, so a new version arrives as soon as you're online; the cached page if the network or the server fails
async function page(req) {
  const cache = await caches.open(CACHE);
  let res;
  try { res = await fetch(req); } catch { return (await cache.match('./index.html', { ignoreVary: true })) ?? Response.error(); }
  if (res.status >= 500) return (await cache.match('./index.html', { ignoreVary: true })) ?? res;
  const path = new URL(req.url).pathname, root = new URL('./', self.location.href).pathname;
  if (res.ok && (path === root || path === root + 'index.html')) await cache.put('./index.html', res.clone());
  return res;
}

// hashed build assets: cache first
async function asset(req) {
  const cache = await caches.open(CACHE);
  // The page requests assets with an Origin header, precache() without one: "Vary: Origin" must not cause a miss.
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(req.mode === 'navigate' ? page(req) : asset(req));
});
