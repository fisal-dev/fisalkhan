import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { can3d } from './table/can3d'

// a piece that got lost on the way is asked for again before giving up
const twice = <T,>(get: () => Promise<T>) => get().catch(() => new Promise<void>((r) => setTimeout(r, 700)).then(get))
const Site = lazy(() => twice(() => import('./table/TableApp')))
if (can3d()) void import('./table/stage').catch(() => {})

createRoot(document.getElementById('root')!).render(<StrictMode><Suspense fallback={null}><Site /></Suspense></StrictMode>)

// the demo servers sleep when unused, so they are woken here and are up by the time someone opens a demo
const SERVERS = ['https://shop-billing-demo-7uxw.onrender.com/health', 'https://auto-flow-ykko.onrender.com/health']
const wake = () => SERVERS.forEach((url) => void fetch(url, { mode: 'no-cors', cache: 'no-store' }).catch(() => {}))
// after the page and its 3D have had the connection to themselves
if (import.meta.env.PROD) window.addEventListener('load', () => setTimeout(wake, 3000), { once: true })
