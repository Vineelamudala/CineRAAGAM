/* Cineraagam service worker — makes the app installable and resilient offline.
 *
 * Deliberately conservative:
 *  - Only same-origin GET requests are handled. Supabase (auth, game API,
 *    signed audio URLs) is cross-origin and never cached.
 *  - /admin and /api (except the public catalogue) are never cached.
 *  - Hashed build assets: cache-first. Pages and the public movie catalogue:
 *    network-first, with the saved copy used only when offline. (The catalogue
 *    used to be stale-while-revalidate, which showed the PREVIOUS visit's list,
 *    so a movie added yesterday was missing from the search on today's first visit.)
 */
const VERSION = 'v3'; // v3: drops catalogue copies saved by the old stale-first rule
const STATIC_CACHE = `cineraagam-static-${VERSION}`;
const PAGE_CACHE = `cineraagam-pages-${VERSION}`;
const OFFLINE_URL = '/offline';
const PRECACHE = [OFFLINE_URL, '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(STATIC_CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set([STATIC_CACHE, PAGE_CACHE]);
    for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase & other origins: browser default
  if (url.pathname.startsWith('/admin')) return;

  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (url.pathname === '/api/catalog') {
    event.respondWith(networkFirst(request));
    return;
  }
  if (url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
  }
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(STATIC_CACHE)).put(request, response.clone());
  return response;
}

/** Always ask the server first (the latest movie list); the saved copy is only for offline. */
async function networkFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || Response.error();
  }
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    // Pages are static shells (player data loads client-side), safe to keep for offline use.
    if (response.ok && response.type === 'basic') cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || (await caches.match(OFFLINE_URL)) || Response.error();
  }
}
