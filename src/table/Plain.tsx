import { OWN_WORK, CLIENT_WORK } from './data'
import { About, Nav } from './parts'
import { go } from './nav'

/** the same table as a picture, for reduced motion or a device without 3D */
const Plain = () => (
  <div className="t-plain">
    <Nav at="home" />
    <main>
      <section className="t-still"><picture><source media="(max-aspect-ratio: 4/5)" srcSet="/assets/table/still-tall.webp" width="1170" height="2532" /><img src="/assets/table/still.webp" alt="" width="2560" height="1600" fetchPriority="high" /></picture><h1>I built everything on this table.</h1></section>
      <ul className="t-list">{[...OWN_WORK, ...CLIENT_WORK.slice(0, 4)].map((p) => <li key={p.name}><a href={p.href} target="_blank" rel="noreferrer"><b>{p.name}</b><span>{p.line}{p.built && <small>Built with {p.built}</small>}</span></a></li>)}</ul>
      <p className="t-more"><a href="/work" onClick={(e) => go(e, '/work')}>See all 16 projects</a></p>
      <About />
    </main>
  </div>
)
export default Plain
