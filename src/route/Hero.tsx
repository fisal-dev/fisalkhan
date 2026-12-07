import { useEffect, useRef, useState } from 'react'
import { CONTACT, ROLE_WORDS } from './content'
import { state, vis } from './state'

export const Hero = ({ onWork }: { onWork: () => void }) => {
  const ref = useRef<HTMLElement>(null)
  const [w, setW] = useState(0)

  useEffect(() => {
    const t = window.setInterval(() => setW((x) => (x + 1) % ROLE_WORDS.length), 2400)
    return () => window.clearInterval(t)
  }, [])

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = ref.current
      if (el) {
        const v = vis(state.p, -0.1, 0.1)
        el.style.opacity = String(v)
        el.style.transform = `translateY(${(1 - v) * 24}px)`
        el.style.visibility = v < 0.01 ? 'hidden' : 'visible'
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section ref={ref} className="hero" aria-label="Introduction">
      <div className="hero-text">
        <p className="kicker">Frontend / full stack developer</p>
        <h2 className="hero-name">Fisal Khan</h2>
        <p className="hero-role">
          <span className="sr-only">I build fast React sites, landing pages and full stack apps.</span>
          <span aria-hidden="true">I build fast </span>
          <span key={w} className="role-word" aria-hidden="true">{ROLE_WORDS[w]}</span>
        </p>
        <p className="hero-sub">20+ pages shipped for 11 clients. React, TypeScript, Node.</p>
        <div className="row">
          <button type="button" className="btn" onClick={onWork}>See my work</button>
          <a className="btn ghost" href={CONTACT.resume} download>Download resume</a>
        </div>
      </div>
      <div className="hero-photo">
        <img src="/assets/fisal.webp" alt="Fisal Khan" width={480} height={480} />
        <span className="chip c1" aria-hidden="true">React</span>
        <span className="chip c2" aria-hidden="true">TypeScript</span>
        <span className="chip c3" aria-hidden="true">Node</span>
      </div>
    </section>
  )
}
