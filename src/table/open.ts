import type { MouseEvent } from 'react'

const seen = new Map<string, HTMLImageElement>()
/** fetch and unpack a picture ahead of time, so nothing is unpacked while something moves */
export const warm = (src: string) => {
  if (seen.has(src)) return
  const im = new Image(); seen.set(src, im); im.src = src; im.decode().then(() => { im.dataset.ok = '1' }, () => seen.delete(src))
}

/** the copy of a project's picture that is sharp when it fills this screen */
export const full = (shot: string) => (Math.max(innerWidth, innerHeight * 1.6) * devicePixelRatio > 1700 ? shot.replace('.webp', '-2400.webp') : shot)

type From = { x: number; y: number; w: number }
let busy = false
/** the page comes towards you and fills the screen, then the site opens in its own tab */
export const openUp = (e: MouseEvent<HTMLAnchorElement>, src: string, from: From | null | undefined, soft = false, near?: HTMLImageElement) => {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const big = seen.get(full(src)), im = big?.dataset.ok ? big : near?.complete && near.naturalWidth ? near : null
  if (busy) { e.preventDefault(); return }
  if (!from || !im) return // not here yet: the link just opens
  e.preventDefault(); busy = true
  const href = e.currentTarget.href, W = innerWidth, H = innerHeight, w = Math.max(W, H * 1.6), h = w / 1.6, x = (W - w) / 2, fh = from.w / 1.6
  const box = document.createElement('div'), pic = new Image()
  box.className = 't-open'; box.setAttribute('aria-hidden', 'true'); pic.alt = ''; pic.src = im.currentSrc || im.src; pic.style.cssText = `width:${w}px;height:${h}px`
  box.append(pic); document.body.append(box)
  const how = { duration: 440, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'forwards' as const }
  box.animate({ clipPath: [`inset(${from.y}px ${W - from.x - from.w}px ${H - from.y - fh}px ${from.x}px round 12px)`, 'inset(0 0 0 0 round 0px)'] }, how)
  if (soft) box.animate({ opacity: [0, 1] }, { duration: 110, fill: 'forwards' })
  const run = pic.animate({ transform: [`translate(${from.x}px,${from.y}px) scale(${from.w / w})`, `translate(${x}px,0) scale(1)`] }, how)
  const clear = () => { const a = box.animate({ opacity: [1, 0] }, { duration: 260, fill: 'forwards' }); a.onfinish = () => { box.remove(); busy = false } }
  run.onfinish = () => {
    const tab = window.open(href, '_blank')
    if (tab) { tab.opener = null; setTimeout(clear, 380) } else { clear(); location.href = href }
  }
}
