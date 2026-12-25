import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { can3d } from './table/can3d'

// a piece that got lost on the way is asked for again before giving up
const twice = <T,>(get: () => Promise<T>) => get().catch(() => new Promise<void>((r) => setTimeout(r, 700)).then(get))
const Site = lazy(() => twice(() => import('./table/TableApp')))
if (can3d()) void import('./table/stage').catch(() => {})

createRoot(document.getElementById('root')!).render(<StrictMode><Suspense fallback={null}><Site /></Suspense></StrictMode>)
