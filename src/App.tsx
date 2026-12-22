import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { here, hold, listen, type Page } from './route'
import './app.css'

const loadSite = () => import('./site/SiteApp')
const loadWorld = () => import('./world/WorldApp')
// the heavy parts of the home page, fetched ahead of time from the work page
const warmWorld = () => { void loadWorld(); void import('./world/Scene'); void fetch('/models/fisal.glb') }
const SiteApp = lazy(loadSite)
const WorldApp = lazy(loadWorld)
// ?v=site shows the light version of the home page directly; it is also the fallback for reduced motion and no WebGL
const plain = new URLSearchParams(location.search).get('v') === 'site'

const HEAD: Record<Page, [string, string]> = {
  '/': ['Fisal Khan | Frontend / Full Stack Developer', 'https://fisalkhan.pages.dev/'],
  '/work': ['Work | Fisal Khan', 'https://fisalkhan.pages.dev/work'],
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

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
      const land = el.children[0], car = el.children[1]
      // to the work page he drives right, home again he drives left
      el.style.setProperty('--dir', to === '/work' ? '1' : '-1'); el.hidden = false
      hold(true)
      const slide = (n: Element, a: string, b: string, duration: number, easing: string, delay = 0) => n.animate([{ transform: `translate3d(${a},0,0)` }, { transform: `translate3d(${b},0,0)` }], { duration, delay, easing, fill: 'both' }).finished
      const off = `calc(50vw + ${car.clientWidth * 0.56}px)`
      // the road arrives first, he comes in behind it and reaches the middle
      const here2 = slide(car, `calc(-1 * (${off}))`, '0px', 980, 'cubic-bezier(.2,.62,.38,1)', 90)
      await slide(land, '-101%', '0%', 520, 'cubic-bezier(.4,0,.1,1)')
      await next
      await here2
      swap(to, y)
      // he cruises in the middle until the next page has something to show
      if (to === '/') { for (let i = 0; i < 70 && !document.querySelector('.wd-canvas[data-ready]'); i++) await wait(50); await wait(260) }
      else await Promise.race([wait(500), (document.querySelector('.rd-view img') as HTMLImageElement | null)?.decode().catch(() => {})])
      hold(true)
      // then on and out of the other side, with the road following him
      await Promise.all([slide(car, '0px', off, 820, 'cubic-bezier(.5,0,.85,.55)'), slide(land, '0%', '101%', 700, 'cubic-bezier(.6,0,.3,1)', 330)])
      el.hidden = true; busy = false; hold(false)
      // back or forward pressed while driving
      if (here() !== shown) void drive(here(), true)
    }
    listen((to) => { if (busy || to === shown) return; history.pushState(null, '', to); void drive(to, false) })
    const pop = () => { void drive(here(), true) }
    addEventListener('popstate', pop)
    // fetch the other page once this one is quiet, so the change is instant
    const idle = setTimeout(() => { if (shown === '/work') warmWorld(); else void loadSite()
      for (const n of ['car-side', 'rim', 'far', 'trees', 'clouds']) new Image().src = `/assets/world/${n}.webp` }, 3500)
    return () => { listen(null); removeEventListener('popstate', pop); clearTimeout(idle) }
  }, [])

  return (
    <>
      <Suspense fallback={null}>{page === '/work' ? <SiteApp work /> : plain ? <SiteApp /> : <WorldApp Fallback={SiteApp} />}</Suspense>
<div className="wipe" ref={wipe} hidden aria-hidden="true">
        <div className="wipe-land"><i className="sky" /><i className="far" /><i className="near" /><div className="wipe-road"><i /></div></div>
        <div className="wipe-car"><div className="wipe-body"><img src="/assets/world/car-side.webp" alt="" width="1000" height="365" /><img className="rim" src="/assets/world/rim.webp" alt="" width="128" height="128" /><img className="rim" src="/assets/world/rim.webp" alt="" width="128" height="128" /></div></div>
      </div>
    </>
  )
}

export default App
