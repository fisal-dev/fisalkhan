import { lazy, Suspense, useEffect, useState } from 'react'
import '@fontsource-variable/schibsted-grotesk'
import './world.css'
import { CLIENT_WORK, CONTACT, OWN_WORK, type Project } from './data'
import { prog } from './Scene'

const Scene = lazy(() => import('./Scene'))

type Beat = { from: number; to: number; title: string; lines?: string[]; links?: Project[]; contact?: boolean; hero?: boolean; zBefore?: boolean; zAfter?: boolean }

const BEATS: Beat[] = [
  { from: -1, to: 0.1, hero: true, title: 'Landing pages that load fast and track every click.',
    lines: ["I'm Fisal, a React and full stack developer at ADX Media in Bengaluru. I build pages for businesses that run ads."] },
  { from: 0.15, to: 0.235, title: 'Every page starts here.', lines: ['A brief, a design, then code.'] },
  { from: 0.262, to: 0.478, title: 'The stack I build with',
    lines: ['React, Vite, TypeScript and Tailwind on the front. Node and MongoDB behind it.', 'GTM, Meta Pixel and Razorpay for tracking and payments.'] },
  { from: 0.478, to: 0.87, title: 'Built at ADX Media', links: CLIENT_WORK, zBefore: true },
  { from: 0.5, to: 0.87, title: 'Built on my own', links: OWN_WORK, zAfter: true },
  { from: 0.93, to: 2, title: 'Start a project', contact: true },
]

// switch when the last client sign (YogBirth, z=-166) leaves the frame, ~10 units before the camera reaches it
const Z_SWITCH = -156
const zFade = (z: number) => Math.min(1, Math.max(0, (z - (Z_SWITCH - 3)) / 6))

const win = (p: number, a: number, b: number) => {
  const e = 0.012
  if (p < a - e || p > b + e) return 0
  return Math.min(1, (p - (a - e)) / (2 * e), ((b + e) - p) / (2 * e))
}

const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

const WorldApp = ({ Fallback }: { Fallback: React.ComponentType }) => {
  const [fallback] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL())
  const [p, setP] = useState(0)
  const [z, setZ] = useState(0)

  useEffect(() => {
    if (fallback) return
    document.documentElement.classList.add('wd-root')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    scrollTo(0, 0)
    let raf = 0
    // scroll length is measured against a fixed unit, so the address bar hiding on a phone does not move the camera
    const probe = document.createElement('div')
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:100lvh;width:0'
    document.body.appendChild(probe)
    const space = document.querySelector('.wd-space') as HTMLElement | null
    const tick = () => {
      const max = (space?.offsetHeight ?? 0) - probe.offsetHeight
      prog.target = max > 0 ? Math.min(1, scrollY / max) : 0
      setZ((q) => (Math.abs(q - prog.z) > 0.2 ? prog.z : q))
      setP((q) => (Math.abs(q - prog.p) > 0.002 ? prog.p : q))
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(raf); probe.remove(); document.documentElement.classList.remove('wd-root') }
  }, [fallback])

  if (fallback) return <Fallback />

  return (
    <div className="wd">
      <div className="wd-canvas"><Suspense fallback={null}><Scene /></Suspense></div>
      <header className="wd-nav"><a className="wd-home" href="/" aria-label="Fisal Khan, back to top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }) }}><img className="wd-logo" src="/assets/brand/fisal-nav.svg" alt="" width="172" height="79" /></a><a href={`mailto:${CONTACT.email}`}>Email</a></header>
      {BEATS.map((b, i) => {
        let o = b.hero ? Math.min(1, win(p, -1, b.to)) : win(p, b.from, b.to)
        if (b.zBefore) o *= zFade(z)
        if (b.zAfter) o *= 1 - zFade(z)
        return (
          <section key={i} className={`wd-card${b.hero ? ' wd-hero' : ''}`} style={{ opacity: o, pointerEvents: o > 0.5 ? 'auto' : 'none', transform: `translateY(${(1 - o) * 14}px)` }} aria-hidden={o < 0.5}>
            {b.hero ? <h1>{b.title}</h1> : <h2>{b.title}</h2>}
            {b.lines?.map((l) => <p key={l}>{l}</p>)}
            {b.links && <ul>{b.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.name}</a></li>)}</ul>}
            {b.contact && (
              <>
                <a className="wd-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                <ul><li><a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li><li><a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub</a></li></ul>
              </>
            )}
          </section>
        )
      })}
      <div className="wd-space" />
    </div>
  )
}

export default WorldApp
