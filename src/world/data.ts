export type Project = { name: string; line: string; host: string; href: string; shot: string; home?: boolean; built?: string; story?: [label: string, text: string][] }

// every project shows on /work, in this order; the ones marked `home` are also the signs along the home page drive
export const CLIENT_WORK: Project[] = [
  { name: 'ADX Media site', line: 'Company website for the agency I work at.', host: 'adxai.in', href: 'https://adxai.in', shot: '/assets/work/adx.webp', home: true },
  { name: 'Gowtham Balaji', line: 'Signup page for a leadership masterclass.', host: 'gowthambalaji.com', href: 'https://www.gowthambalaji.com', shot: '/assets/work/gowtham.webp', home: true },
  { name: 'The Ugly Duckling', line: 'Lead page for a studio that makes AI video ads.', host: 'ads.theuglyducklings.in', href: 'https://ads.theuglyducklings.in', shot: '/assets/work/tud.webp', home: true },
  { name: 'MenoVidhya', line: 'Workshop signup page for Sandhya Manian. Scores 96+ on mobile PageSpeed.', host: 'ads.wellnesswithsandhya.com', href: 'https://ads.wellnesswithsandhya.com', shot: '/assets/work/menovidhya.webp', home: true },
  { name: 'Pride Astro Hub', line: 'Landing page for a free three-month Full Sky Pass.', host: 'skypass.prideastro.com', href: 'https://skypass.prideastro.com', shot: '/assets/work/pride.webp', home: true },
  { name: 'YogBirth', line: 'Consultation signup page for a fertility program. Scores 100 on mobile PageSpeed.', host: 'yogbirth.pages.dev', href: 'https://yogbirth.pages.dev', shot: '/assets/work/yogbirth.webp' },
  { name: 'Smitaa Nair', line: 'Signup page for a 3-day sales bootcamp.', host: 'bootcamp.rapidsalessprint.com', href: 'https://bootcamp.rapidsalessprint.com', shot: '/assets/work/smitaa.webp' },
  { name: 'Akshat Dani', line: 'Signup page for an AI workforce workshop.', host: 'aiworkforce.co.in', href: 'https://aiworkforce.co.in', shot: '/assets/work/akshat.webp' },
  { name: 'Success Path', line: 'Product site for a numerology report.', host: 'ads.occultyogi.com', href: 'https://ads.occultyogi.com', shot: '/assets/work/successpath.webp' },
  { name: 'Lumos CoWork', line: 'Lead capture page for a coworking space.', host: 'ads.lumoscowork.com', href: 'https://ads.lumoscowork.com', shot: '/assets/work/lumos.webp' },
]

export const OWN_WORK: Project[] = [
  { name: 'AutoFlow', line: 'Car and bike service booking for garages and their customers. Demo.', host: 'auto-flow-810.pages.dev', href: 'https://auto-flow-810.pages.dev', shot: '/assets/work/autoflow.webp', built: 'React, TypeScript, Three.js, Node.js, Express, MongoDB', home: true, story: [
    ['The problem', 'My first version buried booking a service under fuel logs, charts and other extras.'],
    ['What I built', 'Pick a garage, book a slot and follow the job. Tap a part of the 3D car to see its services. The garage runs every job from one board.'],
    ['The hard part', 'Extra work needs a yes. The garage sends a price and a photo, the customer approves or declines, and the job keeps the answer.'],
  ] },
  { name: 'Wonkproof', line: 'AI website builder that tests each site and fixes it.', host: 'wonkproof.vercel.app', href: 'https://wonkproof.vercel.app', shot: '/assets/work/wonkproof.webp', built: 'Next.js, TypeScript, Tailwind, Gemini', home: true, story: [
    ['The problem', 'AI writes websites quickly, then hands over dead links, errors and text nobody can read.'],
    ['What I built', 'Five checks run on every site. Each fault goes back to the AI with the exact message, up to twice.'],
    ['The hard part', "Running code nobody has read. It opens in a sealed frame in the visitor's browser and never runs on the server."],
  ] },
  { name: 'Sheeba Tyres', line: 'A website I built for a tyre shop.', host: 'sheeba-tyre-portfolio.pages.dev', href: 'https://sheeba-tyre-portfolio.pages.dev', shot: '/assets/work/sheeba.webp', built: 'React, TypeScript, Tailwind', home: true },
  { name: 'Paisa', line: 'Salary and expense tracker that installs as an app.', host: 'mypaisa.pages.dev', href: 'https://mypaisa.pages.dev/?demo', shot: '/assets/work/paisa.webp', built: 'React, TypeScript, Tailwind, Google Sheets', story: [
    ['The problem', 'I was making a new salary spreadsheet every year.'],
    ['What I built', 'An app that works offline, installs on a phone and saves to my own Google Sheet.'],
    ['The hard part', "Making a 4-digit PIN safe. Five wrong tries lock the device, and its data can't be opened without a second key kept online."],
  ] },
  { name: 'Shop billing', line: 'Billing app that sends bills on WhatsApp. Demo.', host: 'shop-billing-demo.pages.dev', href: 'https://shop-billing-demo.pages.dev', shot: '/assets/work/billing.webp', built: 'React, TypeScript, Node.js, Express, MongoDB', story: [
    ['The problem', 'Bills for tyres and batteries had to reach the right customer on WhatsApp.'],
    ['What I built', 'Bills, stock, warranties and past sales in one place, on the counter PC or a phone.'],
    ['The hard part', 'No bill goes to a wrong number. The customer confirms a one-time code first.'],
  ] },
  { name: 'Midhula Farm Hut', line: 'Homepage built for a website competition.', host: 'midhula-farm-hut-3nb.pages.dev', href: 'https://midhula-farm-hut-3nb.pages.dev', shot: '/assets/work/midhula.webp', built: 'React, TypeScript, Tailwind, GSAP' },
]

export const HOME_CLIENT = CLIENT_WORK.filter((p) => p.home)
export const HOME_OWN = OWN_WORK.filter((p) => p.home)
export const TOTAL = CLIENT_WORK.length + OWN_WORK.length
export const MORE = TOTAL - HOME_CLIENT.length - HOME_OWN.length

// counted from the live pages on 22 Dec 2026: what each one actually loads, not what it mentions.
// recount before changing: tracked = GTM and Meta Pixel in the page, paid = opens Razorpay checkout
export const COUNTS = { tracked: 9, paid: 5 }

export const CONTACT = {
  email: 'fisalkhan.dev@gmail.com',
  whatsapp: `https://wa.me/919054344299?text=${encodeURIComponent('Hi Fisal, I saw your portfolio and want to talk about a website.')}`,
  linkedin: 'https://www.linkedin.com/in/fisalkhan',
  github: 'https://github.com/fisal-dev',
}
