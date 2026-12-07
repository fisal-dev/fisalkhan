import { useEffect, useRef, useState } from 'react'
import { STORY, STORY_SHOW } from './content'
import { state, vis } from './state'

const pad = (n: number) => String(n).padStart(2, '0')

const yearAt = (p: number) => {
  if (p <= STORY[0].at) return STORY[0].year
  for (let i = 0; i < STORY.length - 1; i++) {
    const a = STORY[i]
    const b = STORY[i + 1]
    if (p < b.at) return Math.round(a.year + ((p - a.at) / (b.at - a.at)) * (b.year - a.year))
  }
  return STORY[STORY.length - 1].year
}

const railAt = (p: number) => {
  const n = STORY.length - 1
  if (p <= STORY[0].at) return 0
  for (let i = 0; i < n; i++) {
    if (p < STORY[i + 1].at) return (i + (p - STORY[i].at) / (STORY[i + 1].at - STORY[i].at)) / n
  }
  return 1
}

export const Story = ({ goTo }: { goTo: (p: number) => void }) => {
  const root = useRef<HTMLDivElement>(null)
  const yr = useRef<HTMLSpanElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const last = useRef(0)
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const p = state.p
      const el = root.current
      if (el) {
        const v = vis(p, STORY_SHOW[0], STORY_SHOW[1])
        el.style.opacity = String(v)
        el.style.visibility = v < 0.01 ? 'hidden' : 'visible'
        let i = 0
        STORY.forEach((s, k) => { if (p >= s.at) i = k })
        if (i !== last.current) { last.current = i; setIdx(i) }
        if (yr.current) yr.current.textContent = String(yearAt(p))
        const t = railAt(p)
        if (rail.current) rail.current.style.transform = `scaleY(${t})`
        if (bar.current) bar.current.style.transform = `scaleX(${(i + 1) / STORY.length})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const cur = STORY[idx]
  return (
    <div ref={root} className="story">
      <div className="story-count" aria-hidden="true">
        <span ref={yr} className="story-year">{STORY[0].year}</span>
        <div className="story-meta">
          <span className="story-step">{pad(idx + 1)} / {pad(STORY.length)}</span>
          <span className="story-bar"><span ref={bar} className="story-bar-fill" /></span>
          <span className="story-title">{cur.title}</span>
        </div>
      </div>
      <nav className="story-rail" aria-label="Timeline">
        <span className="story-line"><span ref={rail} className="story-line-fill" /></span>
        {STORY.map((s, i) => (
          <button key={s.year} type="button" className={`story-dot${i === idx ? ' on' : ''}${i < idx ? ' done' : ''}`}
            aria-label={`${s.year}: ${s.title}`} aria-current={i === idx ? 'step' : undefined}
            onClick={() => goTo(s.at + 0.005)}>
            <span className="story-dot-year">{s.year}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
