import { CHAPTERS, CONTACT } from './content'

export const Fallback = ({ visible }: { visible: boolean }) => (
  <main className={visible ? 'fallback' : 'sr-only'}>
    <h1>Fisal Khan, frontend / full stack developer</h1>
    {CHAPTERS.map((c) => (
      <section key={c.id} id={c.id === 'kochi-irohub' ? 'projects' : undefined}>
        <p className="kicker">{c.kicker}</p>
        <h2>{c.title}</h2>
        {c.lines.map((l) => <p key={l}>{l}</p>)}
        {c.image && <img src={c.image.src} alt={c.image.alt} width={560} height={350} loading="lazy" />}
        {c.link && <p><a href={c.link.href}>{c.link.label}</a></p>}
      </section>
    ))}
    <p>
      <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> · <a href={CONTACT.linkedin}>LinkedIn</a> ·{' '}
      <a href={CONTACT.github}>GitHub</a> · <a href={CONTACT.resume} download>Download resume</a>
    </p>
  </main>
)
