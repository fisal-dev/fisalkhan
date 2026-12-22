import type { MouseEvent } from 'react'

/* Two pages, one app: links between them go through here so the car can drive the next page in. */

export type Page = '/' | '/work'
export const here = (): Page => (location.pathname.replace(/\/+$/, '') === '/work' ? '/work' : '/')

let onGo: ((to: Page) => void) | null = null
export const listen = (f: typeof onGo) => { onGo = f }

export const go = (e: MouseEvent, to: Page) => {
  // new tab, new window and download clicks stay with the browser
  if (!onGo || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  onGo(to)
}
