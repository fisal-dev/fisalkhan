import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { here, hold, listen, type Page } from './route'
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

const App = () => {
  const [page, setPage] = useState<Page>(here)
  // once built, the 3D home page is kept, so going back to it takes no time
  const [world, setWorld] = useState(() => here() === '/')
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
      flushSync(() => { setPage(to); if (to === '/') setWorld(true) })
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
      const middle = slide(car, `calc(-1 * (${off}))`, '0px', 700, 'cubic-bezier(.2,.62,.38,1)', 40)
      await slide(land, '-101%', '0%', 380, 'cubic-bezier(.4,0,.1,1)')
      await next
      const built = !!document.querySelector('.wd-canvas[data-ready]')
      // a page that already exists is switched while he is still driving in
      if (to === '/' && built) { swap(to, y); hold(false) }
      await middle
      if (to !== '/' || !built) swap(to, y)
      // otherwise he cruises in the middle until there is something to show
      if (to === '/') { if (!built) { hold(false); for (let i = 0; i < 70 && !document.querySelector('.wd-canvas[data-ready]'); i++) await wait(50); await wait(200) } }
      else await Promise.race([wait(400), (document.querySelector('.rd-view img') as HTMLImageElement | null)?.decode().catch(() => {})])
      hold(true)
      // then on and out of the other side, with the road following him
      await Promise.all([slide(car, '0px', off, 620, 'cubic-bezier(.45,0,.85,.6)'), slide(land, '0%', '101%', 520, 'cubic-bezier(.55,0,.3,1)', 210)])
      el.hidden = true; busy = false
      // the 3D only runs while its page is the one on show
      if (to === '/') hold(false)
      // back or forward pressed while driving
      if (here() !== shown) void drive(here(), true)
    }
    listen((to) => { if (busy || to === shown) return; history.pushState(null, '', to); void drive(to, false) })
    const pop = () => { void drive(here(), true) }
    addEventListener('popstate', pop)
    // get the other page ready once this one is quiet, so the change is instant
    let lastMove = performance.now()
    const moved = () => { lastMove = performance.now() }
    addEventListener('scroll', moved, { passive: true }); addEventListener('pointerdown', moved)
    const quiet = setInterval(() => {
      if (busy || still.matches || performance.now() - lastMove < 1600) return
      clearInterval(quiet)
      for (const n of ['car-side', 'rim', 'far', 'trees', 'clouds']) new Image().src = `/assets/world/${n}.webp`
      if (shown === '/') { void loadSite(); return }
      void loadWorld().then(async () => {
        if (busy || shown === '/' || plain) return
        setWorld(true)
        for (let i = 0; i < 160 && !document.querySelector('.wd-canvas[data-ready]'); i++) await wait(50)
        if (!busy && shown === '/work') hold(true)
      })
    }, 400)
    return () => { listen(null); removeEventListener('popstate', pop); clearInterval(quiet); removeEventListener('scroll', moved); removeEventListener('pointerdown', moved) }
  }, [])

  return (
    <>
      {/* separate boundaries, so one page loading never hides the other */}
      <Suspense fallback={null}>{world && !plain && <WorldApp Fallback={SiteApp} active={page === '/'} />}</Suspense>
      <Suspense fallback={null}>{page === '/work' ? <SiteApp work /> : plain ? <SiteApp /> : null}</Suspense>
<div className="wipe" ref={wipe} hidden aria-hidden="true">
        <div className="wipe-land"><i className="sky" /><i className="far" /><i className="near" /><div className="wipe-road"><i /></div></div>
        <div className="wipe-car"><div className="wipe-body"><img src="/assets/world/car-side.webp" alt="" width="1000" height="365" /><img className="rim" src="/assets/world/rim.webp" alt="" width="128" height="128" /><img className="rim" src="/assets/world/rim.webp" alt="" width="128" height="128" /></div></div>
      </div>
    </>
  )
}

export default App
