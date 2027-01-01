import { createRoot } from 'react-dom/client'
import App from './App'
import { storage, fail } from './stores/studio'
import './styles/style.css'
const root = createRoot(document.getElementById('root')!)
storage()
  .catch(fail)
  .finally(() => root.render(<App />))
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(async (registration) => {
      const cache = await caches.open('fontpair-v1:' + new URL(registration.scope).pathname)
      const used = performance
        .getEntriesByType('resource')
        .map((e) => e.name)
        .filter((url) => url.startsWith(registration.scope + 'assets/'))
      for (const url of new Set(used))
        if (!(await cache.match(url))) await cache.add(new Request(url, { mode: 'cors' }))
    })
    .catch(() => console.warn('Offline cache unavailable.'))
}
