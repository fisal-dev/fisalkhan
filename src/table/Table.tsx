import { useCallback, useEffect, useRef, useState } from 'react'
import { CLIENT_WORK, OWN_WORK, type Project } from '../world/data'
import { About, Nav } from './parts'
import { go } from './nav'
import type { Stage } from './stage'
import { ORDER, type StopId } from './stops'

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
  const [ready, setReady] = useState(false), [open, setOpen] = useState(false), [at, setAt] = useState(0)
  const [tag, setTag] = useState<{ id: StopId; i?: number; x: number; y: number } | null>(null)
  const [paper, setPaper] = useState(-1)
  const visited = useRef<string[]>([])

  const jump = useCallback((i: number, smooth = true) => {
    const s = root.current?.querySelectorAll<HTMLElement>('[data-stop]')[i]; if (!s) return
    scrollTo({ top: i ? s.offsetTop + s.offsetHeight / 2 - innerHeight / 2 : 0, behavior: smooth ? 'smooth' : 'instant' })
  }, [])

  useEffect(() => {
    let dead = false
    const el = canvas.current!, stops = [...root.current!.querySelectorAll<HTMLElement>('[data-stop]')]
    const quick = seen() || !!location.hash || scrollY > innerHeight * 0.5
    if (!quick) document.documentElement.classList.add('t-lock')
    let st: Stage | null = null
    let mids: number[] = []
    const measure = () => { mids = stops.map((s, i) => (i ? Math.min(s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, document.documentElement.scrollHeight - innerHeight) : 0)) }
    let now = -1
    const scroll = () => {
      const y = scrollY; let i = 0; while (i < mids.length - 2 && y >= mids[i + 1]) i++
      const p = Math.max(0, Math.min(mids.length - 1, i + (y - mids[i]) / Math.max(1, mids[i + 1] - mids[i])))
      st?.go(p); const n = Math.round(p)
      if (n !== now) { now = n; setAt(n); const name = NAME[ORDER[n]]; if (name && !visited.current.includes(name)) { visited.current = [...visited.current, name]; st?.print(visited.current) } if (ORDER[n] !== 'papers') setPaper(-1) }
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
      stage.current = st; st.onHover = (h) => setTag(h); st.onOpened = () => { once(); setOpen(true); document.documentElement.classList.remove('t-lock') }
      try { await st.load(() => {}) } catch (e) { console.error(e); if (!dead) onFail(); return }
      if (dead) { st.dispose(); return }
      measure(); scroll(); setReady(true)
      if (new URLSearchParams(location.search).has('t')) { st.still(Number(new URLSearchParams(location.search).get('t'))); (window as unknown as { stage: Stage }).stage = st; return }
      st.play(quick)
    })
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', size); addEventListener('pointermove', move, { passive: true }); addEventListener('click', click)
    for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) addEventListener(n, skip, { passive: true })
    document.addEventListener('visibilitychange', vis)
    if (location.hash === '#about') requestAnimationFrame(() => { measure(); jump(ORDER.length - 1, false) })
    return () => {
      dead = true; st?.dispose(); document.documentElement.classList.remove('t-lock'); document.documentElement.style.cursor = ''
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
        <section className="t-stop t-home" data-stop><h1>I built everything on this table.</h1><p>Pick something up.</p></section>
        {CARDS.map(([id, p, label], i) => (
          <section className="t-stop" data-stop key={id} id={id}>
            <article className={`t-card${at === i + 1 ? ' is-on' : ''}`}>
              <h2>{p.name}</h2><p>{p.line}</p>
              {p.story && <dl>{p.story.filter(([k]) => k !== 'The problem').map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>}
              <div className="t-acts"><a className="t-btn" href={p.href} target="_blank" rel="noreferrer">{label}</a><button onClick={() => jump(0)}>Put it back</button></div>
            </article>
          </section>
        ))}
        <section className="t-stop t-right" data-stop id="papers">
          <article className={`t-card${ORDER[at] === 'papers' ? ' is-on' : ''}`}>
            {picked ? <><h2>{picked.name}</h2><p>{picked.line}</p><div className="t-acts"><a className="t-btn" href={picked.href} target="_blank" rel="noreferrer">Open the site</a><button onClick={() => setPaper((paper + 3) % 4)}>Next paper</button><button onClick={() => setPaper(-1)}>Put it back</button></div></>
              : <><h2>Client pages</h2><p>Four of the ten pages I've built for clients. Pick one up.</p><ul className="t-names">{PAPERS.map((p, i) => <li key={p.name}><button onClick={() => setPaper(i)}>{p.name}</button></li>).reverse()}</ul><div className="t-acts"><a className="t-btn" href="/work" onClick={(e) => go(e, '/work')}>See all 16 projects</a></div></>}
          </article>
        </section>
        <section className="t-stop t-end" data-stop><About /></section>
      </main>
    </div>
  )
}
export default Table
