import { lazy, Suspense, useEffect, useState } from 'react'
import { Overlay } from './route/Overlay'
import { Fallback } from './route/Fallback'
import { CONTACT, PROJECTS_AT } from './route/content'
import { state } from './route/state'
import { setSound } from './route/Sound'
import './route/route.css'

const Stage = lazy(() => import('./route/Stage'))

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

const App = () => {
  const [mode] = useState<'3d' | 'static'>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL() ? 'static' : '3d')
  const [sound, setSoundOn] = useState(false)
  const [weather, setWeather] = useState(true)

  useEffect(() => {
    if (mode !== '3d') return
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      state.target = max > 0 ? window.scrollY / max : 0
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [mode])

  const goProjects = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: max * PROJECTS_AT, behavior: 'smooth' })
  }

  return (
    <>
      <a className="skip" href="#projects" onClick={mode === '3d' ? (e) => { e.preventDefault(); goProjects() } : undefined}>Skip to projects</a>
      <header className="top">
        <a className="brand" href="/">Fisal Khan</a>
        <nav aria-label="Main">
          {mode === '3d'
            ? <button type="button" className="link" onClick={goProjects}>See projects</button>
            : <a className="link" href="#projects">See projects</a>}
          <a className="link" href={CONTACT.resume} download>Resume</a>
          {mode === '3d' && (
            <button type="button" className="link" aria-pressed={weather}
              onClick={() => { setWeather(!weather); state.weather = !weather }}>
              Weather {weather ? 'on' : 'off'}
            </button>
          )}
          {mode === '3d' && (
            <button type="button" className="link" aria-pressed={sound}
              onClick={() => { setSoundOn(!sound); setSound(!sound) }}>
              Sound {sound ? 'on' : 'off'}
            </button>
          )}
        </nav>
      </header>
      {mode === '3d' ? (
        <>
          <div className="stage"><Suspense fallback={null}><Stage /></Suspense></div>
          <div className="bars" aria-hidden="true" />
          <Overlay />
          <div className="scroll-space" aria-hidden="true" />
          <Fallback visible={false} />
        </>
      ) : <Fallback visible />}
    </>
  )
}

export default App
