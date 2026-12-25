export type Project = { name: string; line: string; href: string; shot: string; built?: string; story?: [label: string, text: string][] }

// every project shows on /work; the ones with a `story` tell it on their card at the table
export const CLIENT_WORK: Project[] = [
  { name: 'ADX Media site', line: 'Company website for the agency I work at.', href: 'https://adxai.in', shot: '/assets/work/adx.webp' },
  { name: 'Gowtham Balaji', line: 'Signup page for a leadership masterclass.', href: 'https://www.gowthambalaji.com', shot: '/assets/work/gowtham.webp' },
  { name: 'The Ugly Duckling', line: 'Lead page for a studio that makes AI video ads.', href: 'https://ads.theuglyducklings.in', shot: '/assets/work/tud.webp' },
  { name: 'MenoVidhya', line: 'Workshop signup page for Sandhya Manian. Scores 96+ on mobile PageSpeed.', href: 'https://ads.wellnesswithsandhya.com', shot: '/assets/work/menovidhya.webp' },
  { name: 'Pride Astro Hub', line: 'Landing page for a free three-month Full Sky Pass.', href: 'https://skypass.prideastro.com', shot: '/assets/work/pride.webp' },
  { name: 'YogBirth', line: 'Consultation signup page for a fertility program. Scores 100 on mobile PageSpeed.', href: 'https://yogbirth.pages.dev', shot: '/assets/work/yogbirth.webp' },
  { name: 'Smitaa Nair', line: 'Signup page for a 3-day sales bootcamp.', href: 'https://bootcamp.rapidsalessprint.com', shot: '/assets/work/smitaa.webp' },
  { name: 'Akshat Dani', line: 'Signup page for an AI workforce workshop.', href: 'https://aiworkforce.co.in', shot: '/assets/work/akshat.webp' },
  { name: 'Success Path', line: 'Product site for a numerology report.', href: 'https://ads.occultyogi.com', shot: '/assets/work/successpath.webp' },
  { name: 'Lumos CoWork', line: 'Lead capture page for a coworking space.', href: 'https://ads.lumoscowork.com', shot: '/assets/work/lumos.webp' },
]

export const OWN_WORK: Project[] = [
  { name: 'AutoFlow', line: 'Car and bike service booking for garages and their customers. Demo.', href: 'https://auto-flow-810.pages.dev', shot: '/assets/work/autoflow.webp', built: 'React, TypeScript, Three.js, Node.js, Express, MongoDB', story: [
    ['What I built', 'Pick a garage, book a slot and follow the job. Tap a part of the 3D car to see its services. The garage runs every job from one board.'],
    ['The hard part', 'Extra work needs a yes. The garage sends a price and a photo, the customer approves or declines, and the job keeps the answer.'],
  ] },
  { name: 'Wonkproof', line: 'AI website builder that tests each site and fixes it.', href: 'https://wonkproof.vercel.app', shot: '/assets/work/wonkproof.webp', built: 'Next.js, TypeScript, Tailwind, Gemini', story: [
    ['What I built', 'Five checks run on every site. Each fault goes back to the AI with the exact message, up to twice.'],
    ['The hard part', "Running code nobody has read. It opens in a sealed frame in the visitor's browser and never runs on the server."],
  ] },
  { name: 'Sheeba Tyres', line: 'A website I built for a tyre shop.', href: 'https://sheeba-tyre-portfolio.pages.dev', shot: '/assets/work/sheeba.webp', built: 'React, TypeScript, Tailwind' },
  { name: 'Paisa', line: 'Salary and expense tracker that installs as an app.', href: 'https://mypaisa.pages.dev/?demo', shot: '/assets/work/paisa.webp', built: 'React, TypeScript, Tailwind, Google Sheets', story: [
    ['What I built', 'An app that works offline, installs on a phone and saves to my own Google Sheet.'],
    ['The hard part', "Making a 4-digit PIN safe. Five wrong tries lock the device, and its data can't be opened without a second key kept online."],
  ] },
  { name: 'Shop billing', line: 'Billing app that sends bills on WhatsApp. Demo.', href: 'https://shop-billing-demo.pages.dev', shot: '/assets/work/billing.webp', built: 'React, TypeScript, Node.js, Express, MongoDB', story: [
    ['What I built', 'Bills, stock, warranties and past sales in one place, on the counter PC or a phone.'],
    ['The hard part', 'No bill goes to a wrong number. The customer confirms a one-time code first.'],
  ] },
  { name: 'Midhula Farm Hut', line: 'Homepage built for a website competition.', href: 'https://midhula-farm-hut-3nb.pages.dev', shot: '/assets/work/midhula.webp', built: 'React, TypeScript, Tailwind, GSAP' },
]

export const CONTACT = {
  email: 'fisalkhan.dev@gmail.com',
  whatsapp: `https://wa.me/919054344299?text=${encodeURIComponent('Hi Fisal, I saw your portfolio and want to talk about a website.')}`,
  linkedin: 'https://www.linkedin.com/in/fisalkhan',
  github: 'https://github.com/fisal-dev',
}
