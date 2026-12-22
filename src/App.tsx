import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { here, listen, type Page } from './route'
import './app.css'

const loadSite = () => import('./site/SiteApp')
const loadWorld = () => import('./world/WorldApp')
const SiteApp = lazy(loadSite)
const WorldApp = lazy(loadWorld)
// ?v=site shows the light version of the home page directly; it is also the fallback for reduced motion and no WebGL
const plain = new URLSearchParams(location.search).get('v') === 'site'

const HEAD: Record<Page, [string, string]> = {
  '/': ['Fisal Khan | Frontend / Full Stack Developer', 'https://fisalkhan.pages.dev/'],
  '/work': ['Work | Fisal Khan', 'https://fisalkhan.pages.dev/work'],
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const EASE_IN = 'cubic-bezier(.65,0,.35,1)', EASE_OUT = 'cubic-bezier(.22,1,.36,1)'

const App = () => {
  const [page, setPage] = useState<Page>(here)
  const wipe = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = HEAD[page][0]
    document.querySelector('link[rel=canonical]')?.setAttribute('href', HEAD[page][1])
  }, [page])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    let busy = false, shown: Page = here(), workY = 0
    const still = matchMedia('(prefers-reduced-motion: reduce)')

    const swap = (to: Page, y: number) => {
      if (shown === '/work') workY = scrollY
      flushSync(() => setPage(to))
      shown = to
      scrollTo(0, y)
    }
    const drive = async (to: Page, back: boolean) => {
      if (busy || to === shown) return
      busy = true
      const next = to === '/work' ? loadSite() : loadWorld()
      const y = back && to === '/work' ? workY : 0
      const el = wipe.current!
      if (still.matches) { await next; swap(to, y); busy = false; return }
      // to the work page he drives right, home again he drives left
      const dir = to === '/work' ? 1 : -1
      el.style.setProperty('--dir', String(dir)); el.hidden = false
      const move = (a: number, b: number, duration: number, easing: string) => el.animate([{ transform: `translate3d(${a * dir}%,0,0)` }, { transform: `translate3d(${b * dir}%,0,0)` }], { duration, easing, fill: 'forwards' }).finished
      await move(-135, 0, 560, EASE_IN)
      await next
      swap(to, y)
      // the 3D page gets a moment to draw its first frame behind the curtain
      if (to === '/') for (let i = 0; i < 24 && !document.querySelector('.wd-canvas[data-ready]'); i++) await wait(50)
      else await Promise.race([wait(400), (document.querySelector('.rd-view img') as HTMLImageElement | null)?.decode().catch(() => {})])
      await move(0, 135, 680, EASE_OUT)
      el.hidden = true; busy = false
      // back or forward pressed while driving
      if (here() !== shown) void drive(here(), true)
    }
    listen((to) => { if (busy || to === shown) return; history.pushState(null, '', to); void drive(to, false) })
    const pop = () => { void drive(here(), true) }
    addEventListener('popstate', pop)
    // fetch the other page once this one is quiet, so the change is instant
    const idle = setTimeout(() => { void (shown === '/work' ? loadWorld() : loadSite()); new Image().src = '/assets/world/car-side.webp' }, 3500)
    return () => { listen(null); removeEventListener('popstate', pop); clearTimeout(idle) }
  }, [])

  return (
    <>
      <Suspense fallback={null}>{page === '/work' ? <SiteApp work /> : plain ? <SiteApp /> : <WorldApp Fallback={SiteApp} />}</Suspense>
      <div className="wipe" ref={wipe} hidden aria-hidden="true"><i /><img src="/assets/world/car-side.webp" alt="" width="1000" height="367" loading="lazy" /></div>
    </>
  )
}

export default App
