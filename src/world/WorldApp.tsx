import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import '@fontsource-variable/schibsted-grotesk'
import './world.css'
import { CONTACT, HOME_CLIENT, HOME_OWN, MORE, TOTAL, type Project } from './data'
import { go } from '../route'
import { GANTRY_STEP, GANTRY_Z0, TRAVEL, nightAt, paced, prog, sstep } from './state'

const Scene = lazy(() => import('./Scene'))
// one fixed element: the text changing must never make React walk through the 3D scene again
const SCENE = <Suspense fallback={null}><Scene /></Suspense>

type Beat = { from: number; to: number; title: string; lines?: string[]; links?: Project[]; contact?: boolean; hero?: boolean; code?: boolean; zBefore?: boolean; zAfter?: boolean }

const BEATS: Beat[] = [
  { from: -1, to: 0.045, hero: true, title: 'Landing pages and web apps, built to load fast.',
    lines: ["I'm Fisal, a React and full stack developer at ADX Media in Bengaluru. I build pages for businesses that run ads, and apps of my own."] },
  { from: 0.15, to: 0.225, code: true, title: 'Every page starts here.', lines: ['A brief, a design, then code.'] },
  { from: 0.262, to: 0.46, title: 'The stack I build with',
    lines: ['React, Vite, TypeScript and Tailwind on the front. Node and MongoDB behind it.', 'GTM and Meta Pixel track nine of my client pages. Razorpay takes payments on five.'] },
  { from: 0.488, to: 0.87, title: 'Built at ADX Media', links: HOME_CLIENT, zBefore: true },
  { from: 0.5, to: 0.87, title: 'Built on my own', links: HOME_OWN, zAfter: true },
  { from: 0.93, to: 2, title: 'Start a project', contact: true },
]

// a sign is gone once the camera is this close, so the words move on to the next one with it
const GONE = 16.5
const Z_SWITCH = GANTRY_Z0 - (HOME_CLIENT.length - 1) * GANTRY_STEP + GONE
const zFade = (z: number) => Math.min(1, Math.max(0, (z - (Z_SWITCH - 3)) / 6))

const win = (p: number, a: number, b: number) => {
  const e = 0.012
  if (p < a - e || p > b + e) return 0
  return Math.min(1, (p - (a - e)) / (2 * e), ((b + e) - p) / (2 * e))
}

const mixRgb = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')
// text, scrim and logo follow the sky: dark ink by day, white at night
let lastT = -1
const paintSky = (n: number) => {
  // writing CSS variables on the root restyles the whole page, so only do it when the value actually moved
  const t = Math.round(sstep(0.38, 0.5, n) * 50) / 50
  if (t === lastT) return
  lastT = t
  const st = document.documentElement.style
  st.setProperty('--wd-fg', `rgb(${mixRgb([11, 18, 48], [255, 255, 255], t)})`)
  st.setProperty('--wd-fg2', `rgb(${mixRgb([46, 58, 92], [201, 211, 245], t)})`)
  st.setProperty('--wd-link', `rgb(${mixRgb([176, 112, 0], [255, 200, 87], t)})`)
  st.setProperty('--wd-scrim', mixRgb([236, 242, 250], [7, 11, 28], t))
  st.setProperty('--wd-scrim-a', String(0.5 + 0.4 * t))
  st.setProperty('--wd-logo-day', String(1 - t))
  st.setProperty('--wd-logo-night', String(t))
}

const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

// scrolls for you until he has pulled away; any touch, wheel or key hands the wheel back
const drive = () => {
  const from = scrollY, to = innerHeight * 2.02, t0 = performance.now(), T = 5600
  let raf = 0
  const stop = () => { cancelAnimationFrame(raf); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(e, stop) }
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / T)
    // sets off and stops gently, steady in between
    const k = t < 0.15 ? (t * t) / 0.255 : t > 0.85 ? 1 - ((1 - t) * (1 - t)) / 0.255 : (t - 0.075) / 0.85
    scrollTo(0, from + (to - from) * k)
    if (t < 1) raf = requestAnimationFrame(step); else stop()
  }
  raf = requestAnimationFrame(step)
  for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, stop, { passive: true })
}

// `active` is false while another page is showing: the world waits, built and still, so coming back is instant
const WorldApp = ({ Fallback, active }: { Fallback: React.ComponentType; active: boolean }) => {
  const [fallback] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL())
  // the next sign the camera is facing; everything else that follows the scroll is written straight to the page
  const [nearest, setNearest] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    if (fallback || !active) return
    document.documentElement.classList.add('wd-root')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    scrollTo(0, 0)
    prog.p = prog.target = prog.z = 0; prog.visit++; lastT = -1
    let raf = 0
    const seen: number[] = []
    // scroll length is measured against a fixed unit, so the address bar hiding on a phone does not move the camera
    const probe = document.createElement('div')
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:100lvh;width:0'
    document.body.appendChild(probe)
    const space = document.querySelector('.wd-space') as HTMLElement | null
    const tick = () => {
      const max = (space?.offsetHeight ?? 0) - probe.offsetHeight
      prog.target = max > 0 ? paced(Math.min(1, scrollY / max)) : 0
      paintSky(nightAt(Math.min(Math.max(prog.p, 0), 1)))
      const p = prog.p, z = prog.z
      BEATS.forEach((b, i) => {
        const el = cards.current[i]
        if (!el) return
        let o = b.hero ? Math.min(1, win(p, -1, b.to)) : win(p, b.from, b.to)
        // one heading leaves before the next arrives, so they never sit on top of each other
        if (b.zBefore) o *= Math.max(0, zFade(z) * 2 - 1)
        if (b.zAfter) o *= Math.max(0, 1 - zFade(z) * 2)
        if (o === seen[i]) return
        seen[i] = o
        el.style.opacity = String(o); el.style.transform = `translateY(${(1 - o) * 14}px)`
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none'; el.style.visibility = o > 0 ? 'inherit' : 'hidden'
        el.setAttribute('aria-hidden', String(o < 0.5))
      })
      setNearest(Math.max(0, Math.ceil((GANTRY_Z0 - z + GONE) / GANTRY_STEP)))
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(raf); probe.remove(); document.documentElement.classList.remove('wd-root') }
  }, [fallback, active])

  if (fallback) return active ? <Fallback /> : null

  return (
    <div className={active ? 'wd' : 'wd is-away'} inert={!active}>
      <div className="wd-canvas">{SCENE}</div>
      <header className="wd-nav"><a className="wd-home" href="/" aria-label="Fisal Khan, back to top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }) }}><img className="wd-logo wd-logo-day" src="/assets/brand/fisal-nav-dark.svg" alt="" width="172" height="79" /><img className="wd-logo wd-logo-night" src="/assets/brand/fisal-nav.svg" alt="" width="172" height="79" /></a><nav className="wd-links" aria-label="Main"><a href="/work" onClick={(e) => go(e, '/work')}>All work</a><a href={`mailto:${CONTACT.email}`}>Email</a></nav></header>
      {BEATS.map((b, i) => {
        const now = b.links && (b.zAfter ? HOME_OWN[Math.min(Math.max(nearest - HOME_CLIENT.length, 0), HOME_OWN.length - 1)] : HOME_CLIENT[Math.min(nearest, HOME_CLIENT.length - 1)])
        const last = b.zAfter && nearest >= HOME_CLIENT.length + HOME_OWN.length
        return (
          <section key={i} ref={(el) => { cards.current[i] = el }} className={`wd-card${b.hero ? ' wd-hero' : b.code ? ' wd-code' : ''}`} style={b.hero ? undefined : { opacity: 0, visibility: 'hidden' }}>
            {b.hero ? <h1 aria-label={b.title}>{b.title.split(' ').map((w, k) => <span key={k} aria-hidden="true"><i style={{ animationDelay: `${120 + k * 55}ms` }}>{w}</i> </span>)}</h1> : <h2>{last ? `${MORE} more projects` : b.title}</h2>}
            {b.lines?.map((l) => <p key={l}>{l}</p>)}
            {last ? <p className="wd-now wd-last"><a href="/work" onClick={(e) => go(e, '/work')}>See all my work</a> {TOTAL} live projects on one road.</p> : now && <p className="wd-now"><a href={now.href} target="_blank" rel="noreferrer">{now.name}</a> {now.line}</p>}
            {b.hero && <div className="wd-acts"><a className="wd-cta" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Start a project on WhatsApp</a><button type="button" className="wd-drive" onClick={drive}>Scroll to drive<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 2v15M2.5 11.5 8 17l5.5-5.5" /></svg></button></div>}
            {b.links && !last && <ul className="wd-list">{b.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.name}</a></li>)}</ul>}
            {b.contact && (
              <>
                <a className="wd-cta" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Message me on WhatsApp</a>
                <a className="wd-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                <ul><li><a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li><li><a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub</a></li></ul>
              </>
            )}
          </section>
        )
      })}
      <div className="wd-space" style={{ height: `${TRAVEL + 100}svh` }} />
    </div>
  )
}

export default WorldApp
