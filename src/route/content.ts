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
