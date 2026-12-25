import { useEffect, useRef, useState } from 'react'
import { CONTACT } from '../world/data'
import Logo from './Logo'
import { go } from './nav'

type Where = 'home' | 'work' | 'about'
const LINKS: [Where, string, string][] = [['home', '/', 'Home'], ['work', '/work', 'All work'], ['about', '/#about', 'About']]

/** one bar on every page; on a small screen the links wait behind Menu */
export const Nav = ({ at, clear, hide }: { at: Where; clear?: boolean; hide?: boolean }) => {
  const [open, setOpen] = useState(false), root = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc) }
  }, [open])
  const links = (
    <>
      {LINKS.map(([id, to, name]) => <a key={id} href={to} aria-current={at === id ? 'page' : undefined} onClick={(e) => { setOpen(false); go(e, to) }}>{name}</a>)}
      <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>WhatsApp</a>
    </>
  )
  return (
    <header className={`t-nav${clear && !open ? ' is-clear' : ''}${hide ? ' is-off' : ''}`} ref={root}>
      <div className="t-bar">
        <a href="/" className="t-brand" aria-label="fisal, home" onClick={(e) => { setOpen(false); go(e, '/') }}><Logo /></a>
        <nav className="t-links" aria-label="Main">{links}</nav>
        <button className="t-menu" ref={button} aria-expanded={open} aria-controls="t-drop" onClick={() => setOpen(!open)}>
          <span className="t-word"><span aria-hidden={open}>Menu</span><span aria-hidden={!open}>Close</span></span>
          <span className="t-lines" aria-hidden="true" />
        </button>
      </div>
      <nav className={`t-drop${open ? ' is-open' : ''}`} id="t-drop" aria-label="Menu" inert={!open}>{links}</nav>
    </header>
  )
}

export const Ways = () => (
  <>
    <a className="t-btn" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Message on WhatsApp</a>
    <p className="t-ways"><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub</a></p>
  </>
)

export const About = () => (
  <div className="t-about" id="about">
    <h2>Is yours next?</h2>
    <p>I'm Fisal, a React and full stack developer at ADX Media in Bengaluru. I build pages for businesses that run ads, and apps of my own.</p>
    <Ways />
    <p className="t-credit">Car model by Eric Chadwick, Darmstadt Graphics Group, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, recoloured and simplified.</p>
  </div>
)
