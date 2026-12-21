import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const SiteApp = lazy(() => import('./site/SiteApp'))
const WorldApp = lazy(() => import('./world/WorldApp'))
// ?v=site shows the plain typographic page directly; it is also the fallback for reduced motion and no WebGL
const plain = new URLSearchParams(location.search).get('v') === 'site'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{plain ? <SiteApp /> : <WorldApp Fallback={SiteApp} />}</Suspense>
  </StrictMode>,
)
