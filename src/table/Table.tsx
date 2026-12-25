import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CLIENT_WORK, OWN_WORK, type Project } from '../world/data'
import { About, Nav } from './parts'
import AllWork from './AllWork'
import { go, here, listen, type Page } from './nav'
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
/* where a reload should put you back; at the top, the opening plays again */
const KEEP = 'fisal:y'
const kept = () => { try { const n = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined; return n?.type === 'reload' ? Number(sessionStorage.getItem(KEEP + location.pathname)) || 0 : 0 } catch { return 0 } }
const keep = () => { try { sessionStorage.setItem(KEEP + location.pathname, String(Math.round(scrollY))) } catch { /* private window: it starts at the top */ } }
const FIRST = kept()

const Table = ({ page, onFail }: { page: Page; onFail: () => void }) => {
  const [view, setView] = useState<Page>(page), [quick] = useState(() => page === '/work' || !!location.hash || FIRST > innerHeight * 0.4), [away, setAway] = useState(false)
  const shown = useRef<Page>(page), busy = useRef(false)
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), root = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false), [open, setOpen] = useState(false), [at, setAt] = useState(0), [on, setOn] = useState(0)
  const [tag, setTag] = useState<{ id: StopId; i?: number; x: number; y: number } | null>(null)
  const [paper, setPaper] = useState(-1)
  const visited = useRef<string[]>([])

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
      setAt(near); setOn(up); if (ORDER[near] !== 'phone') setPaper(-1)
      const name = up > 0 && NAME[ORDER[up]]; if (name && !visited.current.includes(name)) { visited.current = [...visited.current, name]; st?.print(visited.current) }
    }
    const size = () => { st?.size(); measure(); scroll() }
    const skip = () => st?.skip()
    const vis = () => st?.pause(document.hidden)
    const move = (e: PointerEvent) => { if (!st || e.pointerType === 'touch') return; const over = (e.target as Element).closest('.t-card,.t-bar,.t-about'); const h = over ? null : st.point(e.clientX, e.clientY); st.over(h); document.documentElement.style.cursor = h ? 'pointer' : '' }
    const click = (e: MouseEvent) => {
      if (!st || (e.target as Element).closest('a,button,.t-card,.t-about')) return
      const h = st.point(e.clientX, e.clientY); if (!h) { setPaper(-1); return }
      jump(ORDER.indexOf(h.id))
    }
    void import('./stage').then(async ({ Stage }) => {
      if (dead) return
      try { st = new Stage(el) } catch { onFail(); return }
      stage.current = st; st.onHover = (h) => setTag(h); st.onAt = show; st.onOpened = () => { setOpen(true); document.documentElement.classList.remove('t-lock') }
      try { await st.load(() => {}) } catch (e) { console.error(e); if (!dead) onFail(); return }
      if (dead) { st.dispose(); return }
      if (FIRST) scrollTo({ top: FIRST, behavior: 'instant' })
      measure(); scroll(); setReady(true)
      if (new URLSearchParams(location.search).has('t')) { st.still(Number(new URLSearchParams(location.search).get('t'))); (window as unknown as { stage: Stage }).stage = st; return }
      if (here() === '/work') { st.startWork(); setOpen(true); document.documentElement.classList.remove('t-lock') } else st.play(quick)
    })
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', size); addEventListener('pointermove', move, { passive: true }); addEventListener('click', click); addEventListener('pagehide', keep)
    for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) addEventListener(n, skip, { passive: true })
    document.addEventListener('visibilitychange', vis)
    if (location.hash === '#about') requestAnimationFrame(() => { measure(); jump(ORDER.length - 1) })
    const off = listen(() => { if (here() !== shown.current || shown.current === '/work' || busy.current) return; if (location.hash === '#about') jump(ORDER.length - 1); else jump(0) })
    return () => {
      off(); dead = true; st?.dispose(); document.documentElement.classList.remove('t-lock'); document.documentElement.style.cursor = ''
      removeEventListener('scroll', scroll); removeEventListener('resize', size); removeEventListener('pointermove', move); removeEventListener('click', click); removeEventListener('pagehide', keep); document.removeEventListener('visibilitychange', vis)
      for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) removeEventListener(n, skip)
    }
  }, [jump, onFail, quick])

  // between the two pages he drives you there
  useEffect(() => {
    const st = stage.current; if (page === shown.current || busy.current) return
    const settle = () => { busy.current = false; setAway(false); document.documentElement.classList.remove('t-lock') }
    const swap = (y: () => number) => () => { shown.current = page; flushSync(() => setView(page)); scrollTo({ top: y(), behavior: 'instant' }); dispatchEvent(new Event('resize')) }
    if (!st || !open) { swap(() => 0)(); if (st && page === '/work') st.startWork(); return }
    busy.current = true; setAway(true); document.documentElement.classList.add('t-lock')
    if (page === '/work') st.toWork(swap(() => 0), settle)
    else { const p = location.hash === '#about' ? ORDER.length - 1 : 0; st.toHome(p, swap(() => (p ? Math.min((SPOT[p] * road.current!.offsetHeight) / ROAD, document.documentElement.scrollHeight - innerHeight) : 0)), settle) }
  }, [page, open, away]) // `away` too: press back mid-drive and he turns round once he has arrived

  useEffect(() => { stage.current?.pick(paper) }, [paper])

  const work = view === '/work', night = !work && ORDER[at] === 'night', picked = paper >= 0 ? PAGES[paper] : null
  return (
    <div className={`t${open ? ' is-open' : ''}${work ? ' is-work' : ''}${away ? ' is-away' : ''}${night ? ' is-night' : ''}`} ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      {/* the headlights are on while the rest is still loading */}
      <div className={`t-dark${ready ? ' is-gone' : ''}${quick ? ' is-soft' : ''}`} aria-hidden="true">{!quick && !ready && <span>Loading</span>}</div>
      <Nav at={work ? 'work' : night ? 'about' : 'home'} clear={!work && at === 0} hide={(!open && !work) || away} />
      {!open && ready && !quick && <button className="t-skip" onClick={() => stage.current?.skip()}>Skip</button>}
      {tag && open && !work && !away && <span className="t-tag" style={{ transform: `translate(${tag.x}px,${tag.y}px) translate(-50%,-100%)` }}>{tag.i !== undefined ? PAGES[tag.i].name : NAME[tag.id] ?? 'Client pages'}</span>}
      {work && <AllWork lane />}
      {!work && <main>
        <div className="t-road" ref={road} style={{ height: `calc(${ROAD} * 100lvh)` }} />
        <section className={`t-stop t-home${on === 0 ? ' is-on' : ''}`}><h1>I built everything on this table.</h1><p>Pick something up.</p></section>
        {ORDER.slice(1, -1).map((id, n) => {
          const i = n + 1, card = CARDS.find((c) => c[0] === id)
          return (
            <section className={`t-stop${on === i ? ' is-on' : ''}`} key={id} id={id} onFocus={() => { if (on !== i) jump(i) }}>
              {card ? (
                <article className="t-card">
                  <h2>{card[1].name}</h2><p>{card[1].line}</p>
                  {card[1].story && <dl>{card[1].story.filter(([k]) => k !== 'The problem').map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>}
                  <div className="t-acts"><a className="t-btn" href={card[1].href} target="_blank" rel="noreferrer">{card[2]}</a><button onClick={() => jump(0)}>Put it back</button></div>
                </article>
              ) : (
                <article className="t-card">
                  <h2>Client pages</h2><p>I've built ten pages for clients. Four of them are on this phone.</p>
                  <ul className="t-names">{PAGES.map((p, k) => <li key={p.name}><button aria-pressed={paper === k} onClick={() => setPaper(paper === k ? -1 : k)}>{p.name}</button></li>)}</ul>
                  <div className="t-acts">{picked ? <a className="t-btn" href={picked.href} target="_blank" rel="noreferrer">Open {picked.name}</a> : <a className="t-btn" href="/work" onClick={(e) => go(e, '/work')}>See all 16 projects</a>}</div>
                </article>
              )}
            </section>
          )
        })}
        <section className={`t-stop t-end${ORDER[on] === 'night' ? ' is-on' : ''}`} onFocus={() => { if (ORDER[on] !== 'night') jump(ORDER.length - 1) }}><About /></section>
      </main>}
    </div>
  )
}
export default Table
