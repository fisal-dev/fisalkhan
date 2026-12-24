import { CONTACT } from '../world/data'
import Logo from './Logo'
import { go } from './nav'

export const Nav = ({ work, light, bar, hide }: { work?: boolean; light?: boolean; bar?: boolean; hide?: boolean }) => (
  <header className={`t-nav${light ? ' is-light' : ''}${bar ? ' is-bar' : ''}${hide ? ' is-off' : ''}`}>
    <a href="/" className="t-brand" aria-label="fisal, home" onClick={(e) => go(e, '/')}><Logo /></a>
    <nav aria-label="Main">
      <a href="/work" aria-current={work ? 'page' : undefined} onClick={(e) => go(e, '/work')}>All work</a>
      <a href="/#about" onClick={(e) => go(e, '/#about')}>About</a>
      <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
    </nav>
  </header>
)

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
