// Source of /sw.js. Served by app/sw.js/route.ts so every deploy gets a fresh cache name
// and installed apps drop stale pages automatically.
export function serviceWorkerSource(version: string): string {
  return `// ZoZin service worker: offline support for the trainer and the list.
const CACHE = "zo-zin-${JSON.stringify(version).slice(1, -1)}"
const PAGES = ["/", "/oefenen", "/lijst", "/chat", "/privacy", "/voorwaarden", "/hulp"]

self.addEventListener("install", event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => cache.addAll(PAGES))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener("fetch", event => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Hashed build assets and icons never change: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        cached =>
          cached ||
          fetch(request).then(response => {
            if (response.ok) {
              const copy = response.clone()
              caches.open(CACHE).then(cache => cache.put(request, copy))
            }
            return response
          })
      )
    )
    return
  }

  // Pages: network first so updates show up, cache as offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then(cache => cache.put(request, copy))
          }
          return response
        })
        .catch(() =>
          caches.match(request).then(cached => cached || caches.match("/oefenen"))
        )
    )
  }
})
`
}
