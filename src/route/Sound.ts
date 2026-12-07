let ctx: AudioContext | null = null
let gain: GainNode | null = null

export const setSound = (on: boolean) => {
  if (on && !ctx) {
    ctx = new AudioContext()
    gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
    ;[55, 82.5].forEach((f) => {
      const o = ctx!.createOscillator()
      o.type = 'sine'
      o.frequency.value = f
      o.connect(gain!)
      o.start()
    })
  }
  if (ctx && gain) {
    void ctx.resume()
    gain.gain.linearRampToValueAtTime(on ? 0.05 : 0, ctx.currentTime + 0.6)
  }
}
