// Offline support for the editor and previously used fonts. Never cache user data.
const base = new URL('./', self.location.href)
const cacheName = 'fontpair-v1:' + base.pathname
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      const page = await fetch(base)
      if (!page.ok) throw Error('Could not cache the editor.')
      const html = await page.clone().text()
      const assets = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map(
        (match) => new URL(match[1], base),
      )
      await cache.addAll(
        [...assets, new URL('logo.svg', base), new URL('favicon.svg', base)].map(
          (url) => new Request(url, { mode: 'cors' }),
        ),
      )
      await cache.put(base, page)
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== base.origin || !url.pathname.startsWith(base.pathname))
    return
  const page =
    request.mode === 'navigate' && [base.pathname, base.pathname + 'index.html'].includes(url.pathname)
  if (
    !page &&
    !url.pathname.startsWith(base.pathname + 'assets/') &&
    !/\/(?:favicon|logo)\.svg$/.test(url.pathname)
  )
    return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      if (!page) {
        const match = await cache.match(request, { ignoreVary: true })
        if (match) return match
      }
      try {
        const response = await fetch(page ? base : request)
        if (response.ok) await cache.put(page ? base : request, response.clone())
        return response
      } catch (error) {
        const offline = await cache.match(page ? base : request, { ignoreVary: true })
        if (offline) return offline
        throw error
      }
    })(),
  )
})
