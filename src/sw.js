/* Service worker — offline support without serving a stale dataset.
 *
 * Template: the build (vite.config.js → serviceWorker plugin) replaces
 * __VERSION__ with a hash of the bundle and datasets, and __PRECACHE__ with
 * the files of that build. Each deploy therefore gets its own cache, and the
 * previous one is deleted on activation.
 *
 * Strategies:
 *  - assets/*  (content-hashed file names, immutable)  → cache first
 *  - pages and data/*.json (same URL, new content)     → network first,
 *    falling back to the cache only when offline, so an online visit always
 *    gets the current ATT&CK release and Sigma index
 *  - anything else on this origin                      → network first
 * Requests to other origins (fonts) are left to the browser.
 *
 * Lookups ignore Vary: the precache is fetched without an Origin header, but
 * module scripts (crossorigin) send one, and servers answer with Vary: Origin /
 * Accept-Encoding — a strict match would miss every precached asset offline.
 *
 * A new worker waits until the page asks it to take over (SKIP_WAITING), so
 * an open tab never mixes code from two deploys. */

const VERSION = "__VERSION__";
const PRECACHE = __PRECACHE__;
const CACHE = `aaw-${VERSION}`;
const SCOPE = new URL("./", self.location).pathname;
const SHELL = "./"; // index.html, stored once for every navigation

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // cache: "reload" skips the HTTP cache, so the precache matches this deploy.
      cache.addAll(PRECACHE.map((path) => new Request(path, { cache: "reload" })))),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("aaw-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE)) return;

  const path = url.pathname.slice(SCOPE.length);
  if (req.mode === "navigate") event.respondWith(networkFirst(req, SHELL));
  else if (path.startsWith("assets/")) event.respondWith(cacheFirst(req));
  else event.respondWith(networkFirst(req));
});

async function networkFirst(req, key = req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(key, res.clone());
    return res;
  } catch {
    const hit = await cache.match(key, { ignoreSearch: true, ignoreVary: true });
    return hit || Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
}
