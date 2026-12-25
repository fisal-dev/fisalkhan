import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CLIENT_WORK, OWN_WORK, type Project } from './data'
import { About, Nav } from './parts'
import AllWork from './AllWork'
import { go, here, listen, type Page } from './nav'
import { full as sharp, openUp, warm } from './open'
import type { Stage } from './stage'
import { ORDER, ROAD, SPOT, type StopId } from './stops'

const find = (n: string) => [...OWN_WORK, ...CLIENT_WORK].find((p) => p.name === n)!
const CARDS: [StopId, Project, string][] = [
  ['coins', find('Paisa'), 'Open Paisa'],
  ['tyre', find('Sheeba Tyres'), 'Open the site'],
  ['tank', find('Midhula Farm Hut'), 'Open the site'],
  ['frame', find('Wonkproof'), 'Open Wonkproof'],
  ['car', find('AutoFlow'), 'Open AutoFlow'],
  ['printer', find('Shop billing'), 'Open Shop billing'],
]
// the same order as the pages on the phone
const PAGES = ['Gowtham Balaji', 'Pride Astro Hub', 'MenoVidhya', 'ADX Media site'].map(find)
const NAME: Partial<Record<StopId, string>> = Object.fromEntries(CARDS.map(([id, p]) => [id, p.name]))
const KIT: [string, string][] = [['Pages and apps', 'React, Next.js, TypeScript, Tailwind, Vite'], ['3D and motion', 'Three.js, GSAP'], ['Servers and data', 'Node.js, Express, MongoDB']]
/* where a reload should put you back; at the top, the opening plays again */
const KEEP = 'fisal:y'
const kept = () => { try { const n = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined; return n?.type === 'reload' ? Number(sessionStorage.getItem(KEEP + location.pathname)) || 0 : 0 } catch { return 0 } }
const keep = () => { try { sessionStorage.setItem(KEEP + location.pathname, String(Math.round(scrollY))) } catch { /* private window: it starts at the top */ } }
const FIRST = kept()

/* while he drives, the page holds still but keeps its scrollbar: hiding that would push everything sideways */
const KEYS = [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']
const hold = () => {
  let y = scrollY
  const stop = (e: Event) => { if (e.cancelable) e.preventDefault() }, key = (e: KeyboardEvent) => { if (KEYS.includes(e.key) && !(e.target as Element).closest('a,button')) e.preventDefault() }
  const back = () => { if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }) }
  addEventListener('wheel', stop, { passive: false }); addEventListener('touchmove', stop, { passive: false }); addEventListener('keydown', key); addEventListener('scroll', back)
  return { move: (to: number) => { scrollTo({ top: to, behavior: 'instant' }); y = scrollY }, free: () => { removeEventListener('wheel', stop); removeEventListener('touchmove', stop); removeEventListener('keydown', key); removeEventListener('scroll', back) } }
}

/** `again`: the 3D had to be started over; go straight to where the visitor was */
const Table = ({ page, onFail, again }: { page: Page; onFail: (worked: boolean) => void; again: boolean }) => {
  const [view, setView] = useState<Page>(page), [quick] = useState(() => page === '/work' || !!location.hash || (again ? scrollY : FIRST) > innerHeight * 0.4), [away, setAway] = useState(false)
  const shown = useRef<Page>(page), busy = useRef(false), still = useRef<ReturnType<typeof hold> | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), root = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false), [full, setFull] = useState(false), [open, setOpen] = useState(false), [at, setAt] = useState(0), [on, setOn] = useState(0)
  const [tag, setTag] = useState<StopId | null>(null), label = useRef<HTMLSpanElement>(null), spot = useRef([0, 0])
  const [paper, setPaper] = useState(-1)
  const visited = useRef<string[]>([]), now = useRef(0)

  // the label follows the object without asking React for a new page sixty times a second
  const place = useCallback(() => {
    const el = label.current; if (!el) return
    const w = el.offsetWidth / 2 + 12; el.style.transform = `translate(${Math.max(w, Math.min(innerWidth - w, spot.current[0]))}px,${Math.max(110, spot.current[1])}px) translate(-50%,-100%)`
  }, [])
  useLayoutEffect(place, [tag, place])

  const road = useRef<HTMLDivElement>(null)
  const jump = useCallback((i: number) => {
    const unit = road.current!.offsetHeight / ROAD
    stage.current?.jump(i); scrollTo({ top: Math.min(SPOT[i] * unit, document.documentElement.scrollHeight - innerHeight), behavior: 'instant' })
  }, [])

  useEffect(() => {
    let dead = false
    const el = canvas.current!
    if (!quick) document.documentElement.classList.add('t-lock')
    let st: Stage | null = null
    let mids: number[] = []
    const measure = () => {
      const slot = getComputedStyle(root.current!), w = parseFloat(slot.getPropertyValue('--lane-w')) * (innerWidth <= 760 ? 1 : Math.max(0.75, Math.min(1.1, innerWidth / 1440))), g = Math.max(20, Math.min(72, innerWidth * 0.05)); st?.road(innerWidth <= 760 ? 12 + w / 2 : g + w / 2, w * 0.62)
      if (!road.current?.offsetHeight) return
      const unit = road.current!.offsetHeight / ROAD, end = document.documentElement.scrollHeight - innerHeight; mids = SPOT.map((v) => Math.min(v * unit, end)) }
    let last = scrollY
    const scroll = () => {
      if (shown.current === '/work') { const y = scrollY; st?.ride(y / Math.max(1, document.documentElement.scrollHeight - innerHeight), y - last); last = y; return }
      const y = scrollY; let i = 0; while (i < mids.length - 2 && y >= mids[i + 1]) i++
      st?.go(Math.max(0, Math.min(mids.length - 1, i + (y - mids[i]) / Math.max(1, mids[i + 1] - mids[i]))))
    }
    const show = (near: number, up: number) => {
      now.current = up; setAt(near); setOn(up); if (ORDER[near] !== 'phone') setPaper(-1)
      const name = up > 0 && NAME[ORDER[up]]; if (name && !visited.current.includes(name)) { visited.current = [...visited.current, name]; st?.list(visited.current.includes('Shop billing') ? visited.current : [...visited.current, 'Shop billing']) }
      if (up > 0) for (const p of ORDER[up] === 'phone' ? PAGES : [NAME[ORDER[up]] && find(NAME[ORDER[up]]!)]) if (p) warm(sharp(p.shot))
    }
    const size = () => { st?.size(); measure(); scroll() }
    const skip = () => st?.skip()
    const free = (e: PageTransitionEvent) => { if (!e.persisted) { dead = true; st?.dispose() } } // hand the memory back before a reload asks for it again
    const vis = () => st?.pause(document.hidden)
    const move = (e: PointerEvent) => { if (!st || e.pointerType === 'touch') return; const over = (e.target as Element).closest('.t-card,.t-bar,.t-about'); const h = over ? null : st.point(e.clientX, e.clientY); st.over(h); document.documentElement.style.cursor = h ? 'pointer' : '' }
    const click = (e: MouseEvent) => {
      if (!st || (e.target as Element).closest('a,button,.t-card,.t-about')) return
      const h = st.point(e.clientX, e.clientY); if (!h) { setPaper(-1); return }
      if (now.current === ORDER.indexOf(h.id)) st.act(h.id); else jump(ORDER.indexOf(h.id))
    }
    // nothing may leave a visitor in the dark: if a file is lost or nothing happens for a while, it is started over, then the picture takes its place
    let alarm = 0, over = false
    const fail = (e?: unknown) => { if (e) console.error(e); if (dead || over) return; over = true; clearTimeout(alarm); onFail(opened) }
    const step = () => { clearTimeout(alarm); alarm = window.setTimeout(() => { if (document.hidden) step(); else fail('slow') }, 13000) }
    let opened = false; step()
    void import('./stage').then(async ({ Stage }) => {
      if (dead) return
      step(); st = new Stage(el)
      st.onLost = () => { if (document.hidden) document.addEventListener('visibilitychange', () => fail('lost'), { once: true }); else fail('lost') }
      stage.current = st; st.onHover = (h) => { if (h) spot.current = [h.x, h.y]; setTag(h?.id ?? null); place() }; st.onAt = show; st.onOpened = () => { opened = true; setOpen(true); document.documentElement.classList.remove('t-lock') }
      await st.load(step); if (dead) { st.dispose(); return }
      const test = new URLSearchParams(location.search).has('t'), wait = quick || test || here() === '/work'
      if (!wait) { measure(); setReady(true); st.play(false) }
      await st.furnish(step); if (dead) { st.dispose(); return }
      clearTimeout(alarm); setFull(true)
      if (!again && FIRST) scrollTo({ top: FIRST, behavior: 'instant' })
      measure(); scroll(); setReady(true)
      if (test) { st.still(Number(new URLSearchParams(location.search).get('t'))); (window as unknown as { stage: Stage }).stage = st; return }
      if (here() === '/work') { st.startWork(); setOpen(true); document.documentElement.classList.remove('t-lock') } else if (wait) { opened = true; st.play(true) }
    }).catch(fail)
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', size); addEventListener('pointermove', move, { passive: true }); addEventListener('click', click); addEventListener('pagehide', keep); addEventListener('pagehide', free)
    for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) addEventListener(n, skip, { passive: true })
    document.addEventListener('visibilitychange', vis)
    if (location.hash === '#about') requestAnimationFrame(() => { measure(); jump(ORDER.length - 1) })
    const off = listen(() => { if (here() !== shown.current || shown.current === '/work' || busy.current) return; if (location.hash === '#about') jump(ORDER.length - 1); else jump(0) })
    return () => {
      off(); dead = true; still.current?.free(); still.current = null; st?.dispose(); document.documentElement.classList.remove('t-lock'); document.documentElement.style.cursor = ''
      removeEventListener('scroll', scroll); removeEventListener('resize', size); removeEventListener('pointermove', move); removeEventListener('click', click); removeEventListener('pagehide', keep); removeEventListener('pagehide', free); clearTimeout(alarm); document.removeEventListener('visibilitychange', vis)
      for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) removeEventListener(n, skip)
    }
  }, [jump, onFail, quick, place, again])

  // between the two pages he drives you there
  useEffect(() => {
    const st = stage.current; if (page === shown.current || busy.current) return
    const settle = () => { still.current?.free(); still.current = null; busy.current = false; setAway(false) }
    const swap = (y: () => number) => () => { shown.current = page; flushSync(() => setView(page)); if (still.current) still.current.move(y()); else scrollTo({ top: y(), behavior: 'instant' }); dispatchEvent(new Event('resize')) }
    if (!st || !open) { swap(() => 0)(); if (st && page === '/work') st.startWork(); return }
    busy.current = true; setAway(true); still.current = hold()
    if (page === '/work') st.toWork(swap(() => 0), settle)
    else { const p = location.hash === '#about' ? ORDER.length - 1 : 0; st.toHome(p, swap(() => (p ? Math.min((SPOT[p] * road.current!.offsetHeight) / ROAD, document.documentElement.scrollHeight - innerHeight) : 0)), () => { setAt(p); settle() }) }
  }, [page, open, away]) // `away` too: press back mid-drive and he turns round once he has arrived

  useEffect(() => { stage.current?.pick(paper) }, [paper])

  // have the other page's pictures unpacked before he drives there
  useEffect(() => {
    if (!open || view === '/work') return
    const t = setTimeout(() => { for (const p of [...OWN_WORK, ...(innerWidth > 760 ? CLIENT_WORK : [])]) warm(p.shot.replace('.webp', '-800.webp')) }, 2500)
    return () => clearTimeout(t)
  }, [open, view])

  // the bar stays put during the drive and already points at where you are going
  const moving = away || page !== view, going = page === '/work' ? 'work' : location.hash === '#about' ? 'about' : 'home'
  const work = view === '/work', night = !work && ORDER[at] === 'night', picked = paper >= 0 ? PAGES[paper] : null
  return (
    <div className={`t${open ? ' is-open' : ''}${work ? ' is-work' : ''}${away ? ' is-away' : ''}${night ? ' is-night' : ''}`} ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      {/* the headlights are on while the rest is still loading */}
      <div className={`t-dark${ready ? ' is-gone' : ''}${quick ? ' is-soft' : ''}`} aria-hidden="true"></div>
      {!full && !quick && <span className="t-wait">Loading</span>}
      <Nav at={moving ? going : work ? 'work' : night ? 'about' : 'home'} clear={!work && at === 0 && !moving} hide={!open && !work} />
      {!open && full && !quick && <button className="t-skip" onClick={() => stage.current?.skip()}>Skip</button>}
      {tag && open && !work && !away && on === 0 && <span className="t-tag" ref={label}>{NAME[tag] ?? (tag === 'blocks' ? 'What I build with' : 'Client pages')}</span>}
      {work && <AllWork lane />}
      {!work && <main>
        <div className="t-road" ref={road} style={{ height: `calc(${ROAD} * 100lvh)` }} />
        <section className={`t-stop t-home${on === 0 ? ' is-on' : ''}`}><h1>I built everything on this table.</h1><p>Pick something up.</p></section>
        {ORDER.slice(1, -1).map((id, n) => {
          const i = n + 1, card = CARDS.find((c) => c[0] === id)
          return (
            <section className={`t-stop${Math.abs(at - i) < 2 ? ' is-near' : ''}${on === i ? ' is-on' : ''}`} key={id} id={id} onFocus={() => { if (on !== i) jump(i) }}>
              {card ? (
                <article className="t-card">
                  <h2>{card[1].name}</h2><p>{card[1].line}</p>
                  {card[1].story && <dl>{card[1].story.map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>}
                  {card[1].built && <p className="t-with"><b>Built with</b> {card[1].built}</p>}
                  <div className="t-acts"><a className="t-btn" href={card[1].href} target="_blank" rel="noreferrer" onClick={(e) => openUp(e, card[1].shot, stage.current?.spotOf(id), true)}>{card[2]}</a><button onClick={() => jump(0)}>Put it back</button></div>
                </article>
              ) : id === 'blocks' ? (
                <article className="t-card t-kit">
                  <h2>What I build with</h2><p>The tools behind every project on this table.</p>
                  <dl>{KIT.map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>
                  <div className="t-acts"><a className="t-btn" href="/work" onClick={(e) => go(e, '/work')}>See all 16 projects</a><button onClick={() => jump(0)}>Put it back</button></div>
                </article>
              ) : (
                <article className="t-card">
                  <h2>Client pages</h2><p>I've built ten pages for clients. Four of them are on this phone.</p>
                  <ul className="t-names">{PAGES.map((p, k) => <li key={p.name}><button aria-pressed={paper === k} onClick={() => setPaper(paper === k ? -1 : k)}>{p.name}</button></li>)}</ul>
                  <p className="t-with"><b>Built with</b> React, TypeScript, Tailwind</p>
                  <div className="t-acts">{picked ? <a className="t-btn" href={picked.href} target="_blank" rel="noreferrer" onClick={(e) => openUp(e, picked.shot, stage.current?.spotOf('phone'), true)}>Open {picked.name}</a> : <a className="t-btn" href="/work" onClick={(e) => go(e, '/work')}>See all 16 projects</a>}</div>
                </article>
              )}
            </section>
          )
        })}
        <section className={`t-stop t-end${at > ORDER.length - 3 ? ' is-near' : ''}${ORDER[on] === 'night' ? ' is-on' : ''}`} onFocus={() => { if (ORDER[on] !== 'night') jump(ORDER.length - 1) }}><About /></section>
      </main>}
    </div>
  )
}
export default Table
