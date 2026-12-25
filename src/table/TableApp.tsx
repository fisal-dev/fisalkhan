import { useCallback, useEffect, useRef, useState } from 'react'
import { here, listen, type Page } from './nav'
import AllWork from './AllWork'
import Plain from './Plain'
import Table from './Table'
import './table.css'

const HEAD: Record<Page, [string, string]> = {
  '/': ['Fisal Khan | Frontend / Full Stack Developer', 'https://fisalkhan.pages.dev/'],
  '/work': ['All work | Fisal Khan', 'https://fisalkhan.pages.dev/work'],
}
const can3d = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).get('v') === 'plain') return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

const TableApp = () => {
  const [page, setPage] = useState<Page>(here), [live, setLive] = useState(can3d)
  const [tries, setTries] = useState(0), left = useRef(3)
  // start the 3D over with a fresh canvas; if it never got going twice, show the picture instead
  const fail = useCallback((worked: boolean) => { left.current -= worked ? 1 : 2; if (left.current > 0) setTries((n) => n + 1); else setLive(false) }, [])
  // with 3D on, the table looks after its own scrolling and drives between the two pages
  const scrolls = useRef(!live)
  useEffect(() => { scrolls.current = !live }, [live])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const sync = () => {
      const p = here(); setPage(p); if (!scrolls.current) return
      if (location.hash === '#about') requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('about')?.scrollIntoView({ block: 'center' })))
      else scrollTo(0, 0)
    }
    const off = listen(sync); addEventListener('popstate', sync)
    return () => { off(); removeEventListener('popstate', sync) }
  }, [])
  useEffect(() => { document.title = HEAD[page][0]; document.body.style.background = page === '/work' ? '#6b4428' : '#d9d0c0'; document.querySelector('link[rel=canonical]')?.setAttribute('href', HEAD[page][1]) }, [page, live])
  if (live) return <Table key={tries} again={tries > 0} page={page} onFail={fail} />
  return page === '/work' ? <AllWork /> : <Plain />
}
export default TableApp
