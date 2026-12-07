import { useEffect, useRef } from 'react'
import { WORK } from './content'

export const Work = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    close.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="work" role="dialog" aria-modal="true" aria-label="Work" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="work-inner">
        <div className="work-head">
          <div>
            <p className="kicker">Work</p>
            <h2>Things I have built</h2>
          </div>
          <button ref={close} type="button" className="btn ghost" onClick={onClose}>Close</button>
        </div>
        <ul className="work-grid">
          {WORK.map((p) => (
            <li key={p.id} className="work-card">
              <div className="work-shot">
                {p.image && <img src={p.image.src} alt={p.image.alt} width={560} height={350} loading="lazy" />}
                {!p.image && p.logo && <img className="work-logo" src={p.logo.src} alt={p.logo.alt} width={338} height={87} loading="lazy" />}
                {!p.image && !p.logo && <span className="work-soon" aria-hidden="true">{p.title}</span>}
              </div>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <ul className="work-tags" aria-label="Built with">
                {p.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
              {p.link
                ? <a className="work-link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label} <span aria-hidden="true">↗</span></a>
                : <span className="work-note">{p.note}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
