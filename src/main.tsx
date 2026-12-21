import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { lazy, Suspense } from 'react'

const ScreenApp = lazy(() => import('./screen/ScreenApp'))
const useScreen = new URLSearchParams(location.search).get('v') === 'screen'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {useScreen ? <Suspense fallback={null}><ScreenApp /></Suspense> : <App />}
  </StrictMode>,
)
