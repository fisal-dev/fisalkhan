export type Project = { name: string; line: string; host: string; href: string; shot: string }

export const CLIENT_WORK: Project[] = [
  { name: 'ADX Media site', line: 'Company website for the agency I work at.', host: 'adxai.in', href: 'https://adxai.in', shot: '/assets/work/adx.webp' },
  { name: 'Gowtham Balaji', line: 'Signup page for a leadership masterclass.', host: 'gowthambalaji.com', href: 'https://www.gowthambalaji.com', shot: '/assets/work/gowtham.webp' },
  { name: 'Smitaa Nair', line: 'Signup page for a 3-day sales bootcamp.', host: 'bootcamp.rapidsalessprint.com', href: 'https://bootcamp.rapidsalessprint.com', shot: '/assets/work/smitaa.webp' },
  { name: 'Akshat Dani', line: 'Signup page for an AI workforce workshop.', host: 'aiworkforce.co.in', href: 'https://aiworkforce.co.in', shot: '/assets/work/akshat.webp' },
  { name: 'Pride Astro Hub', line: 'Landing page for a free three-month Full Sky Pass.', host: 'skypass.prideastro.com', href: 'https://skypass.prideastro.com', shot: '/assets/work/pride.webp' },
  { name: 'MenoVidhya', line: 'Workshop signup page for Sandhya Manian. Scores 96+ on mobile PageSpeed.', host: 'ads.wellnesswithsandhya.com', href: 'https://ads.wellnesswithsandhya.com', shot: '/assets/work/menovidhya.webp' },
  { name: 'Lumos CoWork', line: 'Lead capture page for a coworking space.', host: 'ads.lumoscowork.com', href: 'https://ads.lumoscowork.com', shot: '/assets/work/lumos.webp' },
  { name: 'Success Path', line: 'Product site for a numerology report.', host: 'ads.occultyogi.com', href: 'https://ads.occultyogi.com', shot: '/assets/work/successpath.webp' },
  { name: 'YogBirth', line: 'Consultation signup page for a fertility program. Scores 100 on mobile PageSpeed.', host: 'yogbirth.pages.dev', href: 'https://yogbirth.pages.dev', shot: '/assets/work/yogbirth.webp' },
]

export const OWN_WORK: Project[] = [
  { name: 'AutoFlow', line: 'Fleet management platform on the MERN stack.', host: 'auto-flow-810.pages.dev', href: 'https://auto-flow-810.pages.dev', shot: '/assets/work/autoflow.webp' },
  { name: 'Paisa', line: 'Salary and expense tracker that installs as an app.', host: 'mypaisa.pages.dev', href: 'https://mypaisa.pages.dev', shot: '/assets/work/paisa.webp' },
  { name: 'Shop billing', line: 'Billing app that sends bills on WhatsApp. Demo.', host: 'shop-billing-demo.pages.dev', href: 'https://shop-billing-demo.pages.dev', shot: '/assets/work/billing.webp' },
  { name: 'Sheeba Tyres', line: 'A website I built for a tyre shop.', host: 'sheeba-tyre-portfolio.pages.dev', href: 'https://sheeba-tyre-portfolio.pages.dev', shot: '/assets/work/sheeba.webp' },
  { name: 'Midhula Farm Hut', line: 'Homepage built for a website competition.', host: 'midhula-farm-hut-3nb.pages.dev', href: 'https://midhula-farm-hut-3nb.pages.dev', shot: '/assets/work/midhula.webp' },
]

// counted from the live pages on 22 Dec 2026: what each one actually loads, not what it mentions.
// recount before changing: tracked = GTM and Meta Pixel in the page, paid = opens Razorpay checkout
export const COUNTS = { tracked: 8, paid: 5 }

export const CONTACT = {
  email: 'fisalkhan.dev@gmail.com',
  whatsapp: `https://wa.me/919054344299?text=${encodeURIComponent('Hi Fisal, I saw your portfolio and want to talk about a website.')}`,
  linkedin: 'https://www.linkedin.com/in/fisalkhan',
  github: 'https://github.com/fisal-dev',
}
