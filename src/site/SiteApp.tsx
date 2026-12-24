import { useEffect, useRef } from 'react'
import { go } from '../route'
import '@fontsource-variable/schibsted-grotesk'
import './site.css'
import { CLIENT_WORK, CONTACT, COUNTS, HOME_CLIENT, HOME_OWN, MORE, OWN_WORK, TOTAL, type Project } from '../world/data'
import { sstep } from '../world/state'

/* The road trip in two dimensions: morning at the top, night at the bottom, one highway board per project.
   It is the /work page, and also the home page for anyone who has reduced motion on or no WebGL. */

const STEPS = [
  ['Brief', 'What the page must get a visitor to do.'],
  ['Design', 'One idea per screen, laid out to fit every phone and laptop.'],
  ['Build', 'React, Vite, TypeScript and Tailwind, with a Node and MongoDB backend when the job needs one.'],
  ['Track and pay', 'GTM and Meta Pixel events on each click and signup. Razorpay for payments.'],
  ['Polish', 'Images sized small, animation checked on every screen, PageSpeed run.'],
  ['Deploy', 'Live on Cloudflare Pages.'],
]

// the distance board at the start of the road, with projects where the kilometres would be
const DISTANCES: [string, number][] = [
  ['Built at ADX Media', CLIENT_WORK.length],
  ['Built on my own', OWN_WORK.length],
  ['Tracked with GTM and Meta Pixel', COUNTS.tracked],
  ['Taking Razorpay payments', COUNTS.paid],
]

const Board = ({ p, n, eager, story }: { p: Project; n: number; eager?: boolean; story?: boolean }) => (
  <li className="rd-item" data-in>
    <a className="rd-board" href={p.href} target="_blank" rel="noreferrer">
      <span className="rd-sign">
        <small>Exit {String(n).padStart(2, '0')}</small>
        <b>{p.name}</b>
        <em>{p.host}</em>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8.5 6H18v9.5" /></svg>
      </span>
      <span className="rd-shot"><img src={p.shot} alt={`${p.name} website`} width="896" height="560" loading={eager ? 'eager' : 'lazy'} decoding="async" /></span>
      <span className="rd-line">{p.line}</span>
    </a>
    {story && p.story && <dl className="rd-story">{p.story.map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>}
  </li>
)

// lane marks on the way to the horizon: start and end of each, from the top of the drawing
const MARKS = [[16, 21], [30, 38], [50, 63], [80, 100], [126, 156], [194, 238], [296, 356]]

const MARKS_S = [[14, 19], [27, 35], [46, 58], [74, 91], [112, 135]]

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')

const SiteApp = ({ work }: { work?: boolean }) => {
  const clients = work ? CLIENT_WORK : HOME_CLIENT, own = work ? OWN_WORK : HOME_OWN
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    document.documentElement.classList.add('rd-root')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const q = <T extends HTMLElement>(s: string) => el.querySelector(s) as T
    const road = q('.rd-road'), car = q('.rd-car'), dusk = q('.rd-dusk'), night = q('.rd-night'), beam = q('.rd-beam'), end = q('.rd-contact'), nav = q('.rd-nav')

    // boards swing into place once, as you reach them
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }, { rootMargin: '0px 0px -14% 0px' })
    el.querySelectorAll('[data-in]').forEach((n) => (still ? n.classList.add('is-in') : io.observe(n)))

    let raf = 0, last = -1, x = 0, lean = 0, vel = 0, y0 = scrollY, ink = -1
    const paint = () => {
      const y = scrollY, h = innerHeight, max = Math.max(1, end.offsetTop - h * 0.4), n = Math.min(1, y / max)
      dusk.style.opacity = String(sstep(0.24, 0.46, n)); night.style.opacity = String(sstep(0.46, 0.57, n)); beam.style.opacity = String(sstep(0.5, 0.6, n))
      nav.classList.toggle('is-on', y > h * 0.35)
      // words follow the light: dark by day, white after sunset
      // switched in one go and faded by CSS, so nobody can stop halfway where the words match the ground
      const t = n > 0.507 ? 1 : 0
      // at sunset the ground is halfway between light and dark, so the small words borrow the full ink until it passes
      const b = Math.round(sstep(0.44, 0.48, n) * (1 - sstep(0.53, 0.56, n)) * 20) / 20
      if (t + b * 2 !== ink) {
        ink = t + b * 2
        const st = el.style
        st.setProperty('--fg', `rgb(${mix([11 - 5 * b, 18 - 8 * b, 48 - 20 * b], [255, 255, 255], t)})`); st.setProperty('--fg2', `rgb(${mix([38 - 32 * b, 50 - 40 * b, 82 - 54 * b], [205 + 50 * b, 214 + 41 * b, 245 + 10 * b], t)})`)
        st.setProperty('--ln', `rgb(${mix([176, 112, 0], [255, 200, 87], t)})`); st.setProperty('--edge', `rgb(${mix([243, 245, 247], [127, 208, 255], t)})`)
        st.setProperty('--tar', `rgb(${mix([111, 122, 136], [18, 25, 56], t)})`); st.setProperty('--lit', String(t)); st.setProperty('--glass', mix([226, 234, 222], [10, 15, 36], t))
      }
      if (still) return
      // the car keeps to its lane, drifts through gentle bends and leans into them
      const d = Math.max(-80, Math.min(80, y - y0)); y0 = y; vel += (d - vel) * 0.2
      const w = road.offsetWidth * 0.13, tx = Math.sin(y / 460) * w, tl = Math.max(-9, Math.min(9, -Math.cos(y / 460) * vel * 0.55))
      x += (tx - x) * 0.14; lean += (tl - lean) * 0.14
      car.style.transform = `translate3d(${x.toFixed(2)}px,${Math.max(-10, Math.min(10, vel * 0.25)).toFixed(2)}px,0) rotate(${lean.toFixed(2)}deg)`
    }
    const tick = () => {
      paint()
      // rests as soon as the car has settled
      if (scrollY !== last || Math.abs(vel) > 0.05 || Math.abs(lean) > 0.05) { last = scrollY; raf = requestAnimationFrame(tick) } else raf = 0
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }
    paint(); wake()
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake)
    return () => { removeEventListener('scroll', wake); removeEventListener('resize', wake); cancelAnimationFrame(raf); io.disconnect(); document.documentElement.classList.remove('rd-root') }
  }, [])

  const wa = <a className="rd-cta" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">{work ? 'Message me on WhatsApp' : 'Start a project on WhatsApp'}</a>

  return (
    <div className="rd" ref={root}>
      <div className="rd-bg" aria-hidden="true"><i /><i className="rd-dusk" /><i className="rd-night" /></div>

      <header className="rd-nav">
        <a className="rd-home" href="/" aria-label="Fisal Khan, home" onClick={(e) => (work ? go(e, '/') : undefined)}><img src="/assets/brand/fisal-nav-dark.svg" alt="" width="172" height="79" /><img src="/assets/brand/fisal-nav.svg" alt="" width="172" height="79" /></a>
        <nav aria-label="Main">{work ? <a href="/" onClick={(e) => go(e, '/')}>Home</a> : <a href="#work">Work</a>}<a href={`mailto:${CONTACT.email}`}>Email</a></nav>
      </header>

      <main>
        <section className="rd-hero">
          <div className="rd-view" aria-hidden="true"><img src="/assets/world/morning.webp" alt="" width="2200" height="1151" fetchPriority="high" /></div>
          {/* starts on the horizon of the picture and runs into the road below it, all fixed to the ground */}
          <svg className="rd-bend" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bccbd3" /><stop offset=".16" stopColor="#929daa" /><stop offset=".5" stopColor="#6f7a88" /></linearGradient></defs>
            <path fill="url(#haze)" d="M497 0H503L583 280Q600 340 600 400H400Q400 340 417 280Z" />
            <path className="edge" d="M497 0 417 280Q400 340 400 400H404Q404 341 421.2 281L497.6 0ZM503 0 583 280Q600 340 600 400H596Q596 341 578.8 281L502.4 0Z" />
            {MARKS.map(([a, b]) => <path key={a} className="edge" d={`M${500 - a * 0.0068} ${a}H${500 + a * 0.0068}L${500 + b * 0.0068} ${b}H${500 - b * 0.0068}Z`} />)}
          </svg>
          <svg className="rd-bend-s" viewBox="0 0 82 172" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="haze-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bccbd3" /><stop offset=".16" stopColor="#929daa" /><stop offset=".6" stopColor="#6f7a88" /></linearGradient></defs>
            <path fill="url(#haze-s)" d="M40.4 0H41.6L64 118Q70 150 70 172H12Q12 150 18 118Z" />
            <path className="edge" d="M40.4 0 18 118Q12 150 12 172H15Q15 150 20.3 118L40.6 0ZM41.6 0 64 118Q70 150 70 172H67Q67 150 61.7 118L41.4 0Z" />
            {MARKS_S.map(([a, b]) => <path key={a} className="edge" d={`M${41 - 0.2 - a * 0.0125} ${a}H${41 + 0.2 + a * 0.0125}L${41 + 0.2 + b * 0.0125} ${b}H${41 - 0.2 - b * 0.0125}Z`} />)}
          </svg>
          <div className="rd-hero-text">
            <h1>{work ? "Websites and apps I've built" : 'Landing pages and web apps, built to load fast.'}</h1>
            <p>{work ? `${TOTAL} live projects. Follow the road and open any of them.` : "I'm Fisal, a React and full stack developer at ADX Media in Bengaluru. I build pages for businesses that run ads, and apps of my own."}</p>
            {!work && wa}
          </div>
        </section>

        <div className="rd-trip" id="work">
          <div className="rd-road" aria-hidden="true"><div className="rd-stick"><div className="rd-car"><i className="rd-beam" /><img src="/assets/world/car-top.webp" alt="" width="260" height="536" /></div></div></div>
          <div className="rd-far"><dl data-in>{DISTANCES.map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl></div>
          <section aria-labelledby="adx">
            <ol className="rd-list">
              <li className="rd-head" data-in><h2 id="adx">Built at ADX Media</h2></li>
              {clients.map((p, i) => <Board key={p.name} p={p} n={i + 1} eager={i === 0} />)}
            </ol>
          </section>
          <section aria-labelledby="own">
            <ol className="rd-list">
              <li className="rd-head" data-in><h2 id="own">Built on my own</h2></li>
              {own.map((p, i) => <Board key={p.name} p={p} n={clients.length + i + 1} story={work} />)}
              {!work && <li className="rd-item rd-more" data-in><a className="rd-board" href="/work" onClick={(e) => go(e, '/work')}><span className="rd-sign"><b>{MORE} more projects</b><em>See all my work</em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8.5 6H18v9.5" /></svg></span></a></li>}
            </ol>
          </section>
          <section aria-labelledby="how" className="rd-how">
            <ol className="rd-list">
              <li className="rd-head" data-in><h2 id="how">How I work</h2></li>
              {STEPS.map(([t, d], i) => <li key={t} className="rd-step" data-in><span aria-hidden="true">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}
            </ol>
          </section>
        </div>

        <section className="rd-contact" id="contact">
          <img className="rd-city" src="/assets/world/night.webp" alt="" width="2000" height="1050" loading="lazy" decoding="async" />
          <img className="rd-bye" src="/assets/world/car-bye.webp" alt="Fisal waving from his car" width="1200" height="658" loading="lazy" decoding="async" data-in />
          <div className="rd-contact-text">
            <h2>Have a page or app to build?</h2>
            {wa}
            <a className="rd-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <p><a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub</a></p>
          </div>
        </section>
      </main>
    </div>
  )
}

export default SiteApp
