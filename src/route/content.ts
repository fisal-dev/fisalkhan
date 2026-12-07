export type Card = {
  id: string
  start: number
  end: number
  side: 'left' | 'right' | 'center'
  kicker: string
  title: string
  lines: string[]
  image?: { src: string; alt: string }
  link?: { href: string; label: string }
  logo?: { src: string; alt: string; w: number; h: number }
  avatar?: { src: string; alt: string }
}

export const CHAPTERS: Card[] = [
  {
    id: 'title', start: -0.1, end: 0.1, side: 'left',
    kicker: 'Frontend / full stack developer',
    title: 'Fisal Khan',
    lines: ['20+ pages shipped for 11 clients. React, TypeScript, Node.'],
  },
  {
    id: 'vadodara', start: 0.13, end: 0.3, side: 'right',
    kicker: 'Vadodara',
    title: 'BCA, then MCA',
    lines: ['Learned the fundamentals at Parul University.', 'BCA internship: Android development.'],
  },
  {
    id: 'kochi-irohub', start: 0.33, end: 0.42, side: 'left',
    kicker: 'Kochi',
    title: 'IROHUB Infotech',
    lines: ['Full Stack Developer intern, Nov 2024 to Mar 2025.', 'Built AutoFlow during the internship.'],
  },
  {
    id: 'kochi-autoflow', start: 0.42, end: 0.52, side: 'left',
    kicker: 'Kochi',
    title: 'AutoFlow',
    lines: ['Fleet and vehicle maintenance platform. Fuel logs, service reminders, multi-role access.'],
    image: { src: '/assets/shots/autoflow-home.webp', alt: 'AutoFlow home page' },
    link: { href: 'https://auto-flow-810.pages.dev/', label: 'Open AutoFlow' },
  },
  {
    id: 'bengaluru', start: 0.55, end: 0.67, side: 'right',
    kicker: 'Bengaluru',
    title: 'ADX Media Advertising LLP',
    lines: ['Landing pages for performance-marketing clients. 1.1s LCP.'],
    logo: { src: '/assets/adx-logo.webp', alt: 'ADX logo', w: 338, h: 87 },
  },
  {
    id: 'daman', start: 0.69, end: 0.8, side: 'left',
    kicker: 'Alongside ADX, in Daman',
    title: 'Built for the family shop',
    lines: ['A bill-generation web app with WhatsApp delivery, OTP verification and past bills.', 'And the shop website.'],
    image: { src: '/assets/shots/shop-site-services.webp', alt: 'Shop website services section' },
    link: { href: 'https://sheeba-tyre-portfolio.pages.dev/', label: 'Open the shop website' },
  },
  {
    id: 'now', start: 0.82, end: 0.92, side: 'right',
    kicker: 'Now',
    title: 'AI landing-page builder',
    lines: ['In progress.'],
  },
  {
    id: 'credits', start: 0.94, end: 1.2, side: 'center',
    kicker: 'End credits',
    title: 'Fisal Khan',
    lines: ['fisalkhan.dev@gmail.com'],
    avatar: { src: '/assets/fisal.webp', alt: 'Fisal Khan' },
  },
]

export const CONTACT = {
  email: 'fisalkhan.dev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/fisalkhan',
  github: 'https://github.com/fisal-dev',
  resume: '/assets/resume.pdf',
}

export const PROJECTS_AT = 0.33

export const ROLE_WORDS = ['React sites', 'landing pages', 'full stack apps']

export type Step = { year: number; at: number; title: string; sub: string }
export const STORY: Step[] = [
  { year: 2020, at: 0.1, title: 'BCA, Parul University', sub: 'Vadodara' },
  { year: 2022, at: 0.17, title: 'Android Developer Intern', sub: 'Aarksoft Webtech, Vadodara' },
  { year: 2023, at: 0.24, title: 'MCA, Parul University', sub: 'Full stack web development' },
  { year: 2024, at: 0.33, title: 'Full Stack Developer Intern', sub: 'IROHUB Infotech, Kochi. Built AutoFlow.' },
  { year: 2026, at: 0.55, title: 'React Developer', sub: 'ADX Media Advertising LLP, Bengaluru' },
]
export const STORY_SHOW: [number, number] = [0.08, 0.93]

export type Project = {
  id: string
  title: string
  text: string
  tags: string[]
  image?: { src: string; alt: string }
  logo?: { src: string; alt: string }
  link?: { href: string; label: string }
  note?: string
}
export const WORK: Project[] = [
  {
    id: 'autoflow', title: 'AutoFlow',
    text: 'Fleet and vehicle maintenance platform. Fuel logs, service reminders, multi-role access.',
    tags: ['React', 'Node', 'MongoDB', 'Stripe'],
    image: { src: '/assets/shots/autoflow-home.webp', alt: 'AutoFlow home page' },
    link: { href: 'https://auto-flow-810.pages.dev/', label: 'Open AutoFlow' },
  },
  {
    id: 'shop', title: 'Shop billing and website',
    text: 'Bill generator with WhatsApp delivery, OTP verification and past bills, plus the shop website.',
    tags: ['React', 'WhatsApp', 'OTP'],
    image: { src: '/assets/shots/shop-site-services.webp', alt: 'Shop website services section' },
    link: { href: 'https://sheeba-tyre-portfolio.pages.dev/', label: 'Open the shop website' },
  },
  {
    id: 'adx', title: 'ADX landing pages',
    text: '20+ pages for 11 performance-marketing clients, with Razorpay and Meta Pixel. 1.1s LCP.',
    tags: ['React', 'Vite', 'Razorpay', 'Meta Pixel'],
    logo: { src: '/assets/adx-logo.webp', alt: 'ADX logo' },
    note: 'Client work. Walkthrough on request.',
  },
  {
    id: 'builder', title: 'ADX Page Builder',
    text: 'In progress. An AI tool that turns one prompt into a landing page.',
    tags: ['Next.js', 'AI'],
    note: 'In progress',
  },
]
