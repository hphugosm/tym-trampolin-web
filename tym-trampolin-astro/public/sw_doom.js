/* Service worker pro DOOM BOUNCE — cache-first pro herní assety, síť pro zbytek webu. */
const CACHE = 'doom-bounce-v11';

const CORE = [
  'tym_trampolin_doom.html',
  'manifest_doom.json',
  'doom_icon_192.png',
  'doom_icon_512.png',
  'doom.mp3',
  'tracking.js',
];

const RUNTIME_PREFIXES = [
  '/media/doom/',
];

const RUNTIME_FILES = [
  'HymnaTT_phonk1.mp3',
  'HymnaTT_phonk2.mp3',
  'HymnaTT_hardstyle1.mp3',
  'HymnaTT-hardstyle2.mp3',
  'HymnaTT-hooligans.mp3',
  'HymnaTT-tribe2.mp3',
  'HymnaTT-tribe.1mp3.mp3',
  'HymnaTT-epic1.mp3',
  'HymnaTT-epic2.mp3',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('doom-bounce-') && k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isDoomAsset(url) {
  const u = new URL(url);
  if (u.origin !== self.location.origin) return false;
  const path = u.pathname;
  const file = path.split('/').pop();
  if (RUNTIME_PREFIXES.some(p => path.startsWith(p))) return true;
  if (path === '/' + file && (CORE.includes(file) || RUNTIME_FILES.includes(file))) return true;
  return false;
}

async function respond(req, url) {
  // Cache API stores the response URL too, even when the key is clean.
  const key = url.origin + url.pathname;
  const html = url.pathname === '/tym_trampolin_doom.html' || req.mode === 'navigate';
  const cache = await caches.open(CACHE).catch(() => undefined);
  const local = async () => cache?.match(key).catch(() => undefined);
  if (!html && !url.search) {
    const hit = await local();
    if (hit) return hit;
  }
  let response;
  try {
    response = await fetch(req);
  } catch (error) {
    const hit = await local();
    if (hit) return hit;
    throw error;
  }
  if (cache && response.status === 200 && !response.redirected && !url.search &&
      response.url === key && !req.headers.has('Range')) {
    // Lack of space must not prevent a successful network response.
    await cache.put(key, response.clone()).catch(() => {});
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !isDoomAsset(request.url)) return;
  event.respondWith(respond(request, new URL(request.url)));
});
