import type { MouseEvent } from 'react'

export type Page = '/' | '/work'
export const here = (): Page => (location.pathname.replace(/\/+$/, '') === '/work' ? '/work' : '/')
const heard = new Set<() => void>()
export const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f) } }

/** moves between the two pages without a reload; new tab and new window clicks stay with the browser */
export const go = (e: MouseEvent, to: string) => {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault(); history.pushState(null, '', to); heard.forEach((f) => f())
}
