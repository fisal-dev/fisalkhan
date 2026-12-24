import { useCallback, useEffect, useState } from 'react'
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
  const fail = useCallback(() => setLive(false), [])
  useEffect(() => {
    const sync = () => {
      const p = here(); setPage(p)
      if (location.hash === '#about') requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('about')?.scrollIntoView({ block: 'center' })))
      else scrollTo(0, 0)
    }
    const off = listen(sync); addEventListener('popstate', sync)
    return () => { off(); removeEventListener('popstate', sync) }
  }, [])
  useEffect(() => { document.title = HEAD[page][0]; document.body.style.background = page === '/work' ? '#6b4428' : live ? '#000' : '#d9d0c0'; document.querySelector('link[rel=canonical]')?.setAttribute('href', HEAD[page][1]) }, [page, live])
  if (page === '/work') return <AllWork />
  return live ? <Table onFail={fail} /> : <Plain />
}
export default TableApp
