import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// the table is the site now; the road trip stays reachable at ?v=road until it is retired
const old = ['road', 'site'].includes(new URLSearchParams(location.search).get('v') ?? '')
const Site = lazy(() => (old ? import('./App') : import('./table/TableApp')))

createRoot(document.getElementById('root')!).render(<StrictMode><Suspense fallback={null}><Site /></Suspense></StrictMode>)
