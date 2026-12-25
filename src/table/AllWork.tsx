import { CLIENT_WORK, OWN_WORK, type Project } from '../world/data'
import { About, Nav } from './parts'

const ORDER = ['AutoFlow', 'Wonkproof', 'Sheeba Tyres', 'Paisa', 'Shop billing', 'Midhula Farm Hut']
// what lies on each of my own papers
const THING: Record<string, string> = { AutoFlow: 'car', Wonkproof: 'bob', 'Sheeba Tyres': 'tyre', Paisa: 'coins', 'Shop billing': 'receipt', 'Midhula Farm Hut': 'tank' }
const own = ORDER.map((n) => OWN_WORK.find((p) => p.name === n)!)
const tilt = [0.6, -0.7, 0.4, -0.5, 0.7, -0.3, 0.8, -0.6, 0.5, -0.9]

const Paper = ({ p, i, thing }: { p: Project; i: number; thing?: string }) => (
  <li>
    <a className="t-paper" href={p.href} target="_blank" rel="noreferrer" style={{ '--r': `${tilt[i % 10]}deg` } as React.CSSProperties}>
      <span className="t-sheet"><img src={p.shot} alt="" width="896" height="560" loading={i < 3 && thing ? 'eager' : 'lazy'} decoding="async" />{thing && <img className={`t-thing t-${thing}`} src={`/assets/table/on-${thing}.webp`} alt="" loading="lazy" decoding="async" />}</span>
      <b>{p.name}</b>
      <span className="t-line">{p.line}</span>
    </a>
  </li>
)

/** the whole table from above: everything, one tap each, no show to sit through */
const AllWork = ({ lane = false }: { lane?: boolean }) => (
  <div className={`t-work${lane ? ' has-lane' : ''}`}>
    {!lane && <Nav work light />}
    <main>
      <h1>All my work</h1>
      <ul className="t-own">{own.map((p, i) => <Paper key={p.name} p={p} i={i} thing={THING[p.name]} />)}</ul>
      <h2>Client pages</h2>
      <ul className="t-client">{CLIENT_WORK.map((p, i) => <Paper key={p.name} p={p} i={i} />)}</ul>
      <About />
    </main>
  </div>
)
export default AllWork
