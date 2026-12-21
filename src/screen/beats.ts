export type Link = { label: string; href: string }
export type Beat = {
  id: string
  model: string
  // Blender-space camera (converted to three.js in World.tsx)
  loc: [number, number, number]
  rot: [number, number, number]
  lens: number
  dolly: number
  push?: number // extra move toward the subject on narrow screens
  kicker: string
  title: string
  lines: string[]
  links?: Link[]
}

export const CONTACT = {
  email: 'fisaldev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/fisalkhan',
  github: 'https://github.com/fisal-dev',
}

export const BEATS: Beat[] = [
  { id: 'hero', model: '01_screen', loc: [1.6, -8.5, 0.1], rot: [89, 0, 10], lens: 35, dolly: 1.5, push: 3.5,
    kicker: 'Fisal Khan', title: 'React and full stack developer',
    lines: ['I build fast frontends and the backends behind them.', 'Scroll to step through the screen.'] },
  { id: 'wakes', model: '02_screen_wakes', loc: [0.4, -3.4, 0.05], rot: [90, 0, 3], lens: 35, dolly: 1.2,
    kicker: '01', title: 'It starts as code',
    lines: ['React, Vite, TypeScript and Tailwind on the front.', 'Node and MongoDB behind it.'] },
  { id: 'glass', model: '03_through_glass', loc: [0, -9, 0], rot: [90, 0, 0], lens: 28, dolly: 5,
    kicker: '02', title: 'Through the screen',
    lines: ['Every project goes from a brief to a live site.'] },
  { id: 'stack', model: '04_stack_tunnel', loc: [0, -5, 0], rot: [90, 0, 0], lens: 32, dolly: 16,
    kicker: '03', title: 'The stack I work in',
    lines: ['React, Vite, TypeScript, Tailwind, Node and MongoDB.'] },
  { id: 'work', model: 'a1_gates', loc: [-30, -16, 6], rot: [83, 0, -60], lens: 24, dolly: 28,
    kicker: '04', title: 'How I work',
    lines: ['Brief, design, build, track and pay, polish, deploy.',
      'Tracking and payments with GTM, Meta Pixel and Razorpay. Live on Cloudflare Pages.'] },
  { id: 'route', model: 'route', loc: [0, -78, 62], rot: [49, 0, 0], lens: 28, dolly: 6,
    kicker: '05', title: 'Vadodara to Bengaluru',
    lines: ['MCA and BCA at Parul University, Vadodara.', 'Now building in Bengaluru.'] },
  { id: 'city', model: 'city', loc: [-6, -95, 52], rot: [68, 0, -4], lens: 30, dolly: 10,
    kicker: '06', title: 'The city I built',
    lines: ['Every building is a project you can open.'] },
  { id: 'own', model: 'city', loc: [-30, -38, 5], rot: [88, 0, -42], lens: 28, dolly: 14,
    kicker: '07', title: 'My own projects',
    lines: ['Built on my own time.'],
    links: [
      { label: 'AutoFlow', href: 'https://auto-flow-810.pages.dev' },
      { label: 'Paisa', href: 'https://mypaisa.pages.dev' },
      { label: 'Shop billing demo', href: 'https://shop-billing-demo.pages.dev' },
      { label: 'Sheeba Tyres showpiece', href: 'https://sheeba-tyre-portfolio.pages.dev/' },
      { label: 'Midhula Farm Hut', href: 'https://midhula-farm-hut-3nb.pages.dev' },
    ] },
  { id: 'design', model: 'a2_studio', loc: [0, -34, 8], rot: [85, 0, 0], lens: 30, dolly: 6,
    kicker: '08', title: 'How I design',
    lines: ['A plain first draft on the left, the finished page on the right.',
      'Clear hierarchy, one accent colour, fast to load.'] },
  { id: 'adx', model: 'city', loc: [-46, -5, 7], rot: [87, 0, -78], lens: 28, dolly: 20,
    kicker: '09', title: 'At ADX Media',
    lines: ['Client sites built at ADX Media Advertising LLP.'],
    links: [
      { label: 'adxai.in', href: 'https://adxai.in' },
      { label: 'Pride Astro Hub', href: 'https://skypass.prideastro.com' },
      { label: 'YogBirth', href: 'https://yogbirth.pages.dev/' },
      { label: 'MenoVidhya', href: 'https://ads.wellnesswithsandhya.com' },
      { label: 'Lumos CoWork', href: 'https://ads.lumoscowork.com' },
      { label: 'Success Path', href: 'https://ads.occultyogi.com' },
    ] },
  { id: 'contact', model: 'rooftop', loc: [0, -30, 7], rot: [88, 0, 0], lens: 26, dolly: 4,
    kicker: '10', title: 'Let us talk',
    lines: ['Open to new projects and a new role in Bengaluru.'],
    links: [
      { label: CONTACT.email, href: `mailto:${CONTACT.email}` },
      { label: 'LinkedIn', href: CONTACT.linkedin },
      { label: 'GitHub', href: CONTACT.github },
    ] },
]

export const MODELS = Array.from(new Set(BEATS.map((b) => b.model)))
