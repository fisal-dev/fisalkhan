import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// the table is the site now; the road trip stays reachable at ?v=road until it is retired
const old = ['road', 'site'].includes(new URLSearchParams(location.search).get('v') ?? '')
// a piece that got lost on the way is asked for again before giving up
const twice = <T,>(get: () => Promise<T>) => get().catch(() => new Promise<void>((r) => setTimeout(r, 700)).then(get))
const Site = lazy(() => twice<{ default: React.ComponentType }>(() => (old ? import('./App') : import('./table/TableApp'))))
if (!old && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // the car and the 3D code are asked for right away, side by side with the page
  void import('./table/stage').catch(() => {})
  const l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = '/assets/table/car.glb'; document.head.append(l)
}

createRoot(document.getElementById('root')!).render(<StrictMode><Suspense fallback={null}><Site /></Suspense></StrictMode>)
