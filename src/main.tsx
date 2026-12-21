import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { lazy, Suspense } from 'react'

const ScreenApp = lazy(() => import('./screen/ScreenApp'))
const SiteApp = lazy(() => import('./site/SiteApp'))
const v = new URLSearchParams(location.search).get('v')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {v === 'route' ? <App /> : <Suspense fallback={null}>{v === 'screen' ? <ScreenApp /> : <SiteApp />}</Suspense>}
  </StrictMode>,
)
