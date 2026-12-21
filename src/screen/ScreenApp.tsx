import { lazy, Suspense, useEffect, useState } from 'react'
import { BEATS, CONTACT } from './beats'
import { prog } from './World'
import { nowHour, phaseAt, type Mode } from './time'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './screen.css'

const World = lazy(() => import('./World'))

const hasWebGL = () => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}
const smooth = (x: number) => { const t = Math.min(Math.max(x, 0), 1); return t * t * (3 - 2 * t) }

const Static = () => (
  <main className="fb">
    <h1>Fisal Khan, React and full stack developer</h1>
    {BEATS.map((b) => (
      <section key={b.id}>
        <p className="kicker">{b.kicker}</p>
        <h2>{b.title}</h2>
        {b.lines.map((l) => <p key={l}>{l}</p>)}
        {b.links && <ul>{b.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>}
      </section>
    ))}
    <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
  </main>
)

const ScreenApp = () => {
  const [static_] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL())
  const [mode, setMode] = useState<Mode>(() => (localStorage.getItem('screen-mode') as Mode) || 'auto')
  const [p, setP] = useState(0)

  useEffect(() => {
    const apply = () => {
      const day = mode === 'auto' && phaseAt(nowHour()).windows < 0.35
      document.documentElement.dataset.day = day ? '1' : ''
    }
    apply()
    const id = window.setInterval(apply, 60000)
    return () => { window.clearInterval(id); delete document.documentElement.dataset.day }
  }, [mode])

  useEffect(() => {
    if (static_) return
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    let raf = 0
    const tick = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      prog.target = max > 0 ? window.scrollY / max : 0
      setP((v) => (Math.abs(v - prog.p) > 0.0005 ? prog.p : v))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [static_])

  const pick = (m: Mode) => { setMode(m); try { localStorage.setItem('screen-mode', m) } catch { /* ignore */ } }
  if (static_) return <Static />

  const n = BEATS.length
  const f = Math.min(Math.max(p, 0), 0.9999) * n
  const i = Math.floor(f), t = f - i
  const b = BEATS[i]
  const fin = i === 0 ? 1 : smooth(t / 0.18)
  const fout = i === n - 1 ? 1 : smooth((1 - t) / 0.18)
  const o = Math.min(fin, fout)

  return (
    <>
      <header className="sc-top">
        <span className="sc-brand">Fisal Khan</span>
        <div className="sc-mode" role="group" aria-label="Time of day">
          <button type="button" aria-pressed={mode === 'auto'} onClick={() => pick('auto')}>Auto</button>
          <button type="button" aria-pressed={mode === 'night'} onClick={() => pick('night')}>Night</button>
        </div>
      </header>
      <div className="sc-stage"><Suspense fallback={null}><World mode={mode} /></Suspense></div>
      <div className="sc-fade" style={{ opacity: 1 - o }} aria-hidden="true" />
      <section className="sc-card" style={{ opacity: o, pointerEvents: o > 0.5 ? 'auto' : 'none' }} aria-live="polite">
        <p className="kicker">{b.kicker}</p>
        <h2>{b.title}</h2>
        {b.lines.map((l) => <p key={l}>{l}</p>)}
        {b.links && <ul>{b.links.map((l) => <li key={l.href}><a href={l.href} target={l.href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer">{l.label}</a></li>)}</ul>}
      </section>
      <div className="sc-space" aria-hidden="true" />
    </>
  )
}
export default ScreenApp
