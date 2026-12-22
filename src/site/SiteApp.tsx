import { CLIENT_WORK, CONTACT, OWN_WORK, type Project } from '../world/data'
import { lazy, Suspense, useEffect } from 'react'
import '@fontsource-variable/schibsted-grotesk'
import './site.css'

const Hero3D = lazy(() => import('./Hero3D'))

const STEPS = [
  ['Brief', 'What the page must get a visitor to do.'],
  ['Design', 'One idea per screen, laid out to fit every phone and laptop.'],
  ['Build', 'React, Vite, TypeScript and Tailwind, with a Node and MongoDB backend when the job needs one.'],
  ['Track and pay', 'GTM and Meta Pixel events on each click and signup. Razorpay for payments.'],
  ['Polish', 'Images sized small, animation checked on every screen, PageSpeed run.'],
  ['Deploy', 'Live on Cloudflare Pages.'],
]

const Cards = ({ items, eager }: { items: Project[]; eager?: boolean }) => (
  <ul className="st-cards">
    {items.map((p, i) => (
      <li key={p.name}>
        <a href={p.href} target="_blank" rel="noreferrer">
          <span className="st-shot"><img src={p.shot} alt={`${p.name} website`} width="896" height="560" loading={eager && i < 3 ? 'eager' : 'lazy'} decoding="async" /></span>
          <span className="st-name">{p.name}</span>
          <span className="st-line">{p.line}</span>
          <span className="st-host">{p.host}</span>
        </a>
      </li>
    ))}
  </ul>
)

// `work` is the light /work page: no 3D, straight to the projects
const SiteApp = ({ work }: { work?: boolean }) => {
  useEffect(() => {
    document.documentElement.classList.add('st-root')
    if (work) {
      document.title = 'Work | Fisal Khan'
      document.querySelector('link[rel=canonical]')?.setAttribute('href', 'https://fisalkhan.pages.dev/work')
    }
    return () => document.documentElement.classList.remove('st-root')
  }, [work])

  return (
    <div className="st">
      <header className="st-nav">
        <a className="st-home" href="/" aria-label={work ? 'Fisal Khan, home' : 'Fisal Khan, back to top'} onClick={(e) => { if (work) return; e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><img className="st-logo" src="/assets/brand/fisal-nav-dark.svg" alt="" width="172" height="79" /></a>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#how">How I work</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        {work ? (
          <section className="st-top">
            <h1>Websites and apps I've built</h1>
            <p>Fourteen live projects. Open any of them.</p>
          </section>
        ) : (
        <section className="st-hero">
          <div className="st-hero-text">
            <h1>Landing pages that load fast and track every click.</h1>
            <p>
              I'm Fisal, a React and full stack developer at ADX Media in Bengaluru. I build pages for
              businesses that run ads, wired to Razorpay, Meta Pixel and Google Tag Manager.
            </p>
            <div className="st-cta">
              <a className="st-btn" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Start a project on WhatsApp</a>
              <a className="st-link" href="#work">See live work</a>
            </div>
          </div>
          <div className="st-hero-3d" aria-hidden="true">
            <Suspense fallback={null}><Hero3D /></Suspense>
          </div>
        </section>
        )}

        <section id="work" className={work ? 'st-section st-first' : 'st-section'}>
          <h2>Built at ADX Media</h2>
          <Cards items={CLIENT_WORK} eager={work} />
          <h2 className="st-gap">Built on my own</h2>
          <Cards items={OWN_WORK} />
        </section>

        <section id="how" className="st-section st-how">
          <h2>How I work</h2>
          <ol>
            {STEPS.map(([t, d]) => (
              <li key={t}><strong>{t}</strong><span>{d}</span></li>
            ))}
          </ol>
        </section>

        <section id="contact" className="st-section st-contact">
          <h2>Have a page to build?</h2>
          <a className="st-btn st-wa" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">Message me on WhatsApp</a>
          <a className="st-mail" href="mailto:fisaldev@gmail.com">fisaldev@gmail.com</a>
          <p>
            <a href="https://www.linkedin.com/in/fisalkhan" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://github.com/fisal-dev" target="_blank" rel="noreferrer">GitHub</a>
          </p>
        </section>
      </main>
    </div>
  )
}

export default SiteApp
