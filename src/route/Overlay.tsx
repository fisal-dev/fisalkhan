import { useEffect, useRef } from 'react'
import { CHAPTERS, CONTACT } from './content'
import { state, vis } from './state'

export const Overlay = () => {
  const els = useRef<(HTMLElement | null)[]>([])
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const p = state.p
      CHAPTERS.forEach((c, i) => {
        const el = els.current[i]
        if (!el) return
        const v = vis(p, c.start, c.end)
        el.style.opacity = String(v)
        el.style.transform = `translateY(${(1 - v) * 24}px)`
        el.style.pointerEvents = v > 0.6 ? 'auto' : 'none'
        el.style.visibility = v < 0.01 ? 'hidden' : 'visible'
      })
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="route-overlay" aria-hidden="false">
      {CHAPTERS.map((c, i) => (
        <section key={c.id} ref={(el) => { els.current[i] = el }} className={`card card-${c.side}`} aria-label={c.title}>
          {c.avatar && <img className="avatar" src={c.avatar.src} alt={c.avatar.alt} width={112} height={112} />}
          <p className="kicker">{c.kicker}</p>
          <h2 className={c.id === 'title' || c.id === 'credits' ? 'big' : ''}>{c.title}</h2>
          {c.lines.map((l) => <p key={l}>{l}</p>)}
          {c.logo && <img className="logo-chip" src={c.logo.src} alt={c.logo.alt} width={c.logo.w} height={c.logo.h} />}
          {c.image && <img src={c.image.src} alt={c.image.alt} width={560} height={350} loading="lazy" />}
          {c.link && <a className="btn ghost" href={c.link.href} target="_blank" rel="noreferrer">{c.link.label}</a>}
          {c.id === 'title' && (
            <div className="row">
              <a className="btn" href="#projects" data-go="projects">See projects</a>
              <a className="btn ghost" href={CONTACT.resume} download>Download resume</a>
            </div>
          )}
          {c.id === 'credits' && (
            <div className="row">
              <a className="btn" href={`mailto:${CONTACT.email}`}>Email me</a>
              <a className="btn ghost" href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="btn ghost" href={CONTACT.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="btn ghost" href={CONTACT.resume} download>Download resume</a>
            </div>
          )}
        </section>
      ))}
      <div className="rail"><div ref={bar} className="rail-fill" /></div>
    </div>
  )
}
