let known: boolean | undefined
/** only with a real graphics card: drawn by the processor alone, the table would freeze the page */
export const can3d = () => {
  if (known !== undefined) return known
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).get('v') === 'plain') return (known = false)
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    const card = gl?.getExtension('WEBGL_debug_renderer_info'), name = gl && card ? String(gl.getParameter(card.UNMASKED_RENDERER_WEBGL)) : ''
    known = !!gl && !/swiftshader|llvmpipe|softpipe|basic render/i.test(name)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch { known = false }
  return known
}
