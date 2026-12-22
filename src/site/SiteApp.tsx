import { CONTACT } from '../world/data'
import { lazy, Suspense, useEffect } from 'react'
import '@fontsource-variable/schibsted-grotesk'
import './site.css'

const Hero3D = lazy(() => import('./Hero3D'))

type Project = { name: string; line: string; host: string; href: string }

const CLIENT_WORK: Project[] = [
  { name: 'ADX Media', line: 'Company website for the agency I work at.', host: 'adxai.in', href: 'https://adxai.in' },
  { name: 'Pride Astro Hub', line: 'Landing page for a free three-month Full Sky Pass.', host: 'skypass.prideastro.com', href: 'https://skypass.prideastro.com' },
  { name: 'MenoVidhya', line: 'Workshop signup page for Sandhya Manian.', host: 'ads.wellnesswithsandhya.com', href: 'https://ads.wellnesswithsandhya.com' },
  { name: 'Lumos CoWork', line: 'Lead capture page for a coworking space.', host: 'ads.lumoscowork.com', href: 'https://ads.lumoscowork.com' },
  { name: 'Success Path', line: 'Product site, tuned for PageSpeed.', host: 'ads.occultyogi.com', href: 'https://ads.occultyogi.com' },
  { name: 'YogBirth', line: 'Multi-page gemstone astrology site.', host: 'yogbirth.pages.dev', href: 'https://yogbirth.pages.dev' },
]

const OWN_WORK: Project[] = [
  { name: 'AutoFlow', line: 'Fleet management platform on the MERN stack.', host: 'auto-flow-810.pages.dev', href: 'https://auto-flow-810.pages.dev' },
  { name: 'Paisa', line: 'Salary and expense tracker that installs as an app.', host: 'mypaisa.pages.dev', href: 'https://mypaisa.pages.dev' },
  { name: 'Shop billing', line: 'Bill generator with OTP check and WhatsApp delivery. Demo data.', host: 'shop-billing-demo.pages.dev', href: 'https://shop-billing-demo.pages.dev' },
  { name: 'Sheeba Tyres', line: 'A website I built for a tyre shop.', host: 'sheeba-tyre-portfolio.pages.dev', href: 'https://sheeba-tyre-portfolio.pages.dev' },
  { name: 'Midhula Farm Hut', line: 'Homepage built for a website competition.', host: 'midhula-farm-hut-3nb.pages.dev', href: 'https://midhula-farm-hut-3nb.pages.dev' },
]

const STEPS = [
  ['Brief', 'What the page must get a visitor to do.'],
  ['Design', 'One idea per screen, laid out to fit every phone and laptop.'],
  ['Build', 'React, Vite, TypeScript and Tailwind, with a Node and MongoDB backend when the job needs one.'],
  ['Track and pay', 'GTM and Meta Pixel events on each click and signup. Razorpay for payments.'],
  ['Polish', 'Images sized small, animation checked on every screen, PageSpeed run.'],
  ['Deploy', 'Live on Cloudflare Pages.'],
]

const Rows = ({ items }: { items: Project[] }) => (
  <ul className="st-rows">
    {items.map((p) => (
      <li key={p.name}>
        <a href={p.href} target="_blank" rel="noreferrer">
          <span className="st-name">{p.name}</span>
          <span className="st-line">{p.line}</span>
          <span className="st-host">{p.host}</span>
        </a>
      </li>
    ))}
  </ul>
)

const SiteApp = () => {
  useEffect(() => {
    document.documentElement.classList.add('st-root')
    return () => document.documentElement.classList.remove('st-root')
  }, [])

  return (
    <div className="st">
      <header className="st-nav">
        <a className="st-home" href="/?v=site" aria-label="Fisal Khan, back to top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><img className="st-logo" src="/assets/brand/fisal-nav-dark.svg" alt="" width="172" height="79" /></a>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#how">How I work</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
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

        <section id="work" className="st-section">
          <h2>Built at ADX Media</h2>
          <Rows items={CLIENT_WORK} />
          <h2 className="st-gap">Built on my own</h2>
          <Rows items={OWN_WORK} />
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
