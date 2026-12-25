import { useCallback, useEffect, useRef, useState } from 'react'
import { CLIENT_WORK, OWN_WORK, type Project } from '../world/data'
import { About, Nav } from './parts'
import { go, listen } from './nav'
import type { Stage } from './stage'
import { ORDER, ROAD, SPOT, type StopId } from './stops'

const find = (n: string) => [...OWN_WORK, ...CLIENT_WORK].find((p) => p.name === n)!
const CARDS: [StopId, Project, string][] = [
  ['car', find('AutoFlow'), 'Open AutoFlow'],
  ['frame', find('Wonkproof'), 'Open Wonkproof'],
  ['tyre', find('Sheeba Tyres'), 'Open the site'],
  ['tank', find('Midhula Farm Hut'), 'Open the site'],
  ['coins', find('Paisa'), 'Open Paisa'],
  ['printer', find('Shop billing'), 'Open Shop billing'],
]
// in the order the papers lie on the table, from the back
const PAPERS = ['ADX Media site', 'Pride Astro Hub', 'MenoVidhya', 'Gowtham Balaji'].map(find)
const NAME: Partial<Record<StopId, string>> = Object.fromEntries(CARDS.map(([id, p]) => [id, p.name]))
const SEEN = 'fisal:table'
const seen = () => { try { return sessionStorage.getItem(SEEN) === '1' } catch { return false } }
const once = () => { try { sessionStorage.setItem(SEEN, '1') } catch { /* private window: it just plays again */ } }

const Table = ({ onFail }: { onFail: () => void }) => {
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
    const quick = seen() || !!location.hash || scrollY > innerHeight * 0.5
    if (!quick) document.documentElement.classList.add('t-lock')
    let st: Stage | null = null
    let mids: number[] = []
    const measure = () => { const unit = road.current!.offsetHeight / ROAD, end = document.documentElement.scrollHeight - innerHeight; mids = SPOT.map((v) => Math.min(v * unit, end)) }
    const scroll = () => {
      const y = scrollY; let i = 0; while (i < mids.length - 2 && y >= mids[i + 1]) i++
      st?.go(Math.max(0, Math.min(mids.length - 1, i + (y - mids[i]) / Math.max(1, mids[i + 1] - mids[i]))))
    }
    const show = (near: number, up: number) => {
      setAt(near); setOn(up); if (ORDER[near] !== 'papers') setPaper(-1)
      const name = up > 0 && NAME[ORDER[up]]; if (name && !visited.current.includes(name)) { visited.current = [...visited.current, name]; st?.print(visited.current) }
    }
    const size = () => { st?.size(); measure(); scroll() }
    const skip = () => st?.skip()
    const vis = () => st?.pause(document.hidden)
    const move = (e: PointerEvent) => { if (!st || e.pointerType === 'touch') return; const over = (e.target as Element).closest('.t-card,.t-nav,.t-about'); const h = over ? null : st.point(e.clientX, e.clientY); st.over(h); document.documentElement.style.cursor = h ? 'pointer' : '' }
    const click = (e: MouseEvent) => {
      if (!st || (e.target as Element).closest('a,button,.t-card,.t-about')) return
      const h = st.point(e.clientX, e.clientY); if (!h) { setPaper(-1); return }
      if (h.id === 'papers' && h.i !== undefined) { setPaper(h.i); jump(ORDER.indexOf('papers')) } else jump(ORDER.indexOf(h.id))
    }
    void import('./stage').then(async ({ Stage }) => {
      if (dead) return
      try { st = new Stage(el) } catch { onFail(); return }
      stage.current = st; st.onHover = (h) => setTag(h); st.onAt = show; st.onOpened = () => { once(); setOpen(true); document.documentElement.classList.remove('t-lock') }
      try { await st.load(() => {}) } catch (e) { console.error(e); if (!dead) onFail(); return }
      if (dead) { st.dispose(); return }
      measure(); scroll(); setReady(true)
      if (new URLSearchParams(location.search).has('t')) { st.still(Number(new URLSearchParams(location.search).get('t'))); (window as unknown as { stage: Stage }).stage = st; return }
      st.play(quick)
    })
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', size); addEventListener('pointermove', move, { passive: true }); addEventListener('click', click)
    for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) addEventListener(n, skip, { passive: true })
    document.addEventListener('visibilitychange', vis)
    if (location.hash === '#about') requestAnimationFrame(() => { measure(); jump(ORDER.length - 1) })
    const off = listen(() => { if (location.hash === '#about') jump(ORDER.length - 1); else if (location.pathname === '/') jump(0) })
    return () => {
      off(); dead = true; st?.dispose(); document.documentElement.classList.remove('t-lock'); document.documentElement.style.cursor = ''
      removeEventListener('scroll', scroll); removeEventListener('resize', size); removeEventListener('pointermove', move); removeEventListener('click', click); document.removeEventListener('visibilitychange', vis)
      for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) removeEventListener(n, skip)
    }
  }, [jump, onFail])

  useEffect(() => { stage.current?.pick(paper) }, [paper])

  const night = ORDER[at] === 'night', picked = paper >= 0 ? PAPERS[paper] : null
  return (
    <div className={`t${open ? ' is-open' : ''}${night ? ' is-night' : ''}`} ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      {/* the headlights are on while the rest is still loading */}
      <div className={`t-dark${ready ? ' is-gone' : ''}`} aria-hidden="true"><i /><i /></div>
      <Nav light={night} bar={at > 0 && !night} hide={!open} />
      {!open && ready && <button className="t-skip" onClick={() => stage.current?.skip()}>Skip</button>}
      {tag && open && <span className="t-tag" style={{ transform: `translate(${tag.x}px,${tag.y}px) translate(-50%,-100%)` }}>{tag.i !== undefined ? PAPERS[tag.i].name : NAME[tag.id]}</span>}
      <main>
        <div className="t-road" ref={road} style={{ height: `calc(${ROAD} * 100lvh)` }} />
        <section className={`t-stop t-home${on === 0 ? ' is-on' : ''}`}><h1>I built everything on this table.</h1><p>Pick something up.</p></section>
        {CARDS.map(([id, p, label], i) => (
          <section className={`t-stop${on === i + 1 ? ' is-on' : ''}`} key={id} id={id} onFocus={() => { if (on !== i + 1) jump(i + 1) }}>
            <article className="t-card">
              <h2>{p.name}</h2><p>{p.line}</p>
              {p.story && <dl>{p.story.filter(([k]) => k !== 'The problem').map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>}
              <div className="t-acts"><a className="t-btn" href={p.href} target="_blank" rel="noreferrer">{label}</a><button onClick={() => jump(0)}>Put it back</button></div>
            </article>
          </section>
        ))}
        <section className={`t-stop t-right${ORDER[on] === 'papers' ? ' is-on' : ''}`} id="papers" onFocus={() => { if (ORDER[on] !== 'papers') jump(ORDER.indexOf('papers')) }}>
          <article className="t-card">
            {picked ? <><h2>{picked.name}</h2><p>{picked.line}</p><div className="t-acts"><a className="t-btn" href={picked.href} target="_blank" rel="noreferrer">Open the site</a><button onClick={() => setPaper((paper + 3) % 4)}>Next paper</button><button onClick={() => setPaper(-1)}>Put it back</button></div></>
              : <><h2>Client pages</h2><p>Four of the ten pages I've built for clients. Pick one up.</p><ul className="t-names">{PAPERS.map((p, i) => <li key={p.name}><button onClick={() => setPaper(i)}>{p.name}</button></li>).reverse()}</ul><div className="t-acts"><a className="t-btn" href="/work" onClick={(e) => go(e, '/work')}>See all 16 projects</a></div></>}
          </article>
        </section>
        <section className={`t-stop t-end${ORDER[on] === 'night' ? ' is-on' : ''}`} onFocus={() => { if (ORDER[on] !== 'night') jump(ORDER.length - 1) }}><About /></section>
      </main>
    </div>
  )
}
export default Table
