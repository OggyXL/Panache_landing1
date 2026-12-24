/*
 * Qalviro service worker: makes visited calculators work offline.
 *
 * - /_next/static/* (content-hashed, never changes): cache first.
 * - Pages: network first, so online visitors always get the latest HTML;
 *   offline, the last cached copy is served, or a small offline page.
 * - RSC payloads for client-side navigation are not cached (they depend on
 *   router state). Offline, Next.js falls back to a full page load, which
 *   is then answered from the page cache.
 * - Other same-origin files (icons, manifest, search index): stale while
 *   revalidate.
 *
 * Calculations need no network, so a cached page is fully usable offline.
 * Bump VERSION when this file's caching logic changes.
 */
const VERSION = "v1";
const STATIC = `qalviro-static-${VERSION}`;
const PAGES = `qalviro-pages-${VERSION}`;
const ASSETS = `qalviro-assets-${VERSION}`;
const MAX_PAGES = 80;
const PRECACHE = ["/", "/search", "/saved"];

const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Offline | Qalviro</title>
<style>body{font-family:system-ui,sans-serif;margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fafaff;color:#1e2030;text-align:center;padding:24px}
a{color:#4f46e5}@media (prefers-color-scheme:dark){body{background:#14161f;color:#eef}a{color:#a5b4fc}}</style>
</head><body><main><h1>You are offline</h1>
<p>This page has not been saved for offline use yet. Calculators you have opened before work without a connection.</p>
<p><a href="/">Go to the homepage</a></p></main></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => undefined) // Precaching is best-effort.
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const current = new Set([STATIC, PAGES, ASSETS]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("qalviro-") && !current.has(k))
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimPages() {
  const cache = await caches.open(PAGES);
  const keys = await cache.keys();
  await Promise.all(
    keys
      .slice(0, Math.max(0, keys.length - MAX_PAGES))
      .map((k) => cache.delete(k)),
  );
}

async function networkFirstPage(request) {
  // Cache by path only: ?inputs=... links reuse the same page.
  const url = new URL(request.url);
  const key = url.origin + url.pathname;
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(PAGES);
      await cache.put(key, response.clone());
      trimPages();
    }
    return response;
  } catch {
    const cached = await caches.match(key);
    return (
      cached ||
      new Response(OFFLINE_HTML, {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      })
    );
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(STATIC)).put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isRsc =
    request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
  if (isRsc) return; // network only

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else if (!url.pathname.startsWith("/_next/")) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
