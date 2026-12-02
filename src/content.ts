// Every string on the public site lives here, so pricing and copy can be
// updated without touching layout.

export const brand = {
  name: 'Pixel Forge Solutions',
  wordmark: 'Pixel Forge',
  suffix: 'Solutions',
  email: 'pixelforgesoln@gmail.com',
  tagline: 'Websites forged with intent.',
}

export const nav = {
  links: [
    { label: 'Services', href: '#services' },
    { label: 'Work', href: '#work' },
    { label: 'Process', href: '#process' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Contact', href: '#contact' },
  ],
  cta: { label: 'Start a project', href: '#contact' },
  staff: { label: 'Staff portal', href: '/admin' },
}

export const hero = {
  badge: 'A new studio — now taking on five builds',
  line1: 'We forge websites',
  line2: 'that earn trust.',
  highlight: 'earn trust.',
  description:
    'Pixel Forge Solutions is a new web studio building fast, sharp, hand-crafted websites and web apps for founders and small businesses. Fixed prices, honest timelines, zero templates.',
  primary: { label: 'Start a project', href: '#contact' },
  secondary: { label: 'See pricing', href: '#pricing' },
  footnote: 'Fixed-price quotes · Replies within one business day',
}

export const stats = [
  { value: 5, prefix: '', suffix: '', label: 'Website types we build' },
  { value: 7, prefix: '', suffix: ' days', label: 'Typical landing build' },
  { value: 100, prefix: '', suffix: '', label: 'Performance target' },
  { value: 2000, prefix: '₹', suffix: '+', label: 'Starting price' },
]

export const marquee = [
  'Landing pages',
  'E-commerce',
  'Portfolios',
  'Web apps',
  'UI & UX',
  'Performance',
  'SEO foundations',
  'Analytics',
  'Care plans',
]

export const services = {
  eyebrow: 'What we do',
  title: 'Small team. Serious craft.',
  description:
    'Every build is designed and coded by hand — no page builders, no bloated themes, nothing you cannot maintain later.',
  items: [
    {
      icon: 'globe',
      title: 'Marketing websites',
      description: 'One-page sites that explain the offer, prove the value and turn visitors into enquiries.',
      points: ['Copy structure', 'Responsive build', 'Contact capture'],
    },
    {
      icon: 'shopping-bag',
      title: 'E-commerce',
      description: 'Catalogue, cart and checkout set up so a small shop can start selling without a heavy platform.',
      points: ['Product pages', 'Payments', 'Order flow'],
    },
    {
      icon: 'code-2',
      title: 'Web apps & dashboards',
      description: 'Internal tools, booking flows and customer portals with real authentication and data.',
      points: ['Accounts & roles', 'Database', 'Admin panels'],
    },
    {
      icon: 'palette',
      title: 'Brand & UI design',
      description: 'A clear visual system — type, spacing, components — so the site still looks considered in year three.',
      points: ['Design direction', 'Component library', 'Typography'],
    },
    {
      icon: 'zap',
      title: 'Performance & SEO',
      description: 'Fast pages, clean semantics and correct metadata. The unglamorous work that decides whether you rank.',
      points: ['Core Web Vitals', 'On-page SEO', 'Analytics'],
    },
    {
      icon: 'shield-check',
      title: 'Care & maintenance',
      description: 'Monthly updates, backups, security headers and small changes — so nobody has to think about the site.',
      points: ['Monitoring', 'Backups', 'Small fixes'],
    },
  ],
}

export const work = {
  eyebrow: 'Selected builds',
  title: 'What we build, and how it feels.',
  description:
    'A young studio, so this is a working preview of the archetypes we build rather than a wall of old logos. Your project becomes the first case study.',
  items: [
    {
      variant: 'store',
      kicker: 'E-commerce',
      title: 'A storefront that sells on the first screen',
      description:
        'Product grid, quick-add, trust badges and a checkout that does not lose people on the last step.',
      tags: ['Storefront', 'Payments', 'Mobile-first'],
    },
    {
      variant: 'studio',
      kicker: 'Portfolio',
      title: 'A body of work, framed properly',
      description:
        'Editorial layout and large imagery with motion that stays quiet enough to keep the work the hero.',
      tags: ['Editorial', 'Motion', 'Case studies'],
    },
    {
      variant: 'dashboard',
      kicker: 'Web app',
      title: 'A portal your customers actually use',
      description:
        'Sign-in, roles and a clean dashboard built on a real database, with an admin panel for your team.',
      tags: ['Auth & roles', 'Database', 'Admin'],
    },
  ],
}

export const process = {
  eyebrow: 'Process',
  title: 'Four steps. No mystery.',
  description:
    'You always know what is happening, what it costs and what is next. Fixed scope agreed before any code is written.',
  steps: [
    {
      number: '01',
      title: 'Discovery call',
      meta: '30 minutes',
      description:
        'You tell us the business, the audience and the goal. We tell you honestly whether a website is the right answer and which package fits.',
    },
    {
      number: '02',
      title: 'Design direction',
      meta: '1–2 days',
      description:
        'A single direction: type, layout and motion. You review real screens before a line of production code exists.',
    },
    {
      number: '03',
      title: 'Build & refine',
      meta: '3–10 days',
      description:
        'Hand-coded, responsive and measured. You get a live preview link and two rounds of revisions inside the agreed scope.',
    },
    {
      number: '04',
      title: 'Launch & handover',
      meta: 'Same day',
      description:
        'Domain, hosting, analytics and security headers set up. We hand over the code and show you how to edit the parts you own.',
    },
  ],
}

export const pricing = {
  eyebrow: 'Pricing',
  title: 'Clear prices, before we start.',
  description:
    'Fixed ranges for the five things we build most. You get a written quote after the discovery call — no hourly surprises.',
  note: 'All prices in INR. Hosting and domain are billed at cost.',
  items: [
    {
      key: 'landing',
      name: 'Basic landing page',
      min: 2000,
      max: 5000,
      timeline: '3–5 days',
      ideal: 'A single offer, a launch, a lead capture page.',
      includes: ['One scrolling page', 'Mobile & tablet', 'Contact form', 'Basic SEO tags'],
    },
    {
      key: 'portfolio',
      name: 'Personal portfolio',
      min: 3000,
      max: 7000,
      timeline: '3–6 days',
      ideal: 'Freelancers, designers, consultants and CV sites.',
      includes: ['Case study layout', 'About & contact', 'Image optimisation', 'Motion touches'],
    },
    {
      key: 'business',
      name: 'Small business website',
      min: 5000,
      max: 12000,
      timeline: '5–8 days',
      ideal: 'Local services that need credibility and enquiries.',
      includes: ['Up to 5 sections', 'Services & pricing', 'Map & contact', 'Analytics setup'],
    },
    {
      key: 'multipage',
      name: 'Multi-page business website',
      min: 8000,
      max: 20000,
      timeline: '7–14 days',
      ideal: 'Established businesses with several services.',
      includes: ['Up to 8 pages', 'CMS-ready content', 'Blog structure', 'Search foundations'],
      popular: true,
    },
    {
      key: 'ecommerce',
      name: 'E-commerce website',
      min: 15000,
      max: 40000,
      timeline: '2–4 weeks',
      ideal: 'Shops that need catalogue, cart and payments.',
      includes: ['Product catalogue', 'Cart & checkout', 'Payment gateway', 'Order notifications'],
    },
  ],
}

export const faq = {
  title: 'Questions we get asked.',
  items: [
    {
      q: 'Are these websites built from templates?',
      a: 'No. We hand-code each build with React or plain HTML depending on the project, starting from our own component library. Nothing is a purchased theme, and you own the result.',
    },
    {
      q: 'How long does a project take?',
      a: 'A landing page is usually live in 3–5 days, a multi-page business site in 1–2 weeks, and e-commerce in 2–4 weeks. The timeline is agreed in writing before we start.',
    },
    {
      q: 'What is included in the price?',
      a: 'Design, build, responsive testing, basic SEO metadata, a contact form connected to your email, and one handover call. Hosting and domain registration are billed at cost.',
    },
    {
      q: 'Do I own the code and content?',
      a: 'Yes. On final payment you own the design, the code and the content. We keep no lock-in and will hand over the repository and accounts.',
    },
    {
      q: 'How do payments work?',
      a: '50% to begin, 50% on approval before launch. For e-commerce and larger builds we split it into three milestones. Everything is on a written scope.',
    },
    {
      q: 'Can you maintain the site afterwards?',
      a: 'Yes. Care plans cover hosting checks, backups, security updates and a set number of small changes each month. They are optional and month to month.',
    },
  ],
}

export const contact = {
  eyebrow: 'Contact',
  title: 'Tell us what you are building.',
  description:
    'Send a short brief and you will get a real reply — a scope, a price range and a start date. No automated sales sequence.',
  email: brand.email,
  note: 'Prefer email? Write to us directly and we will pick it up from there.',
  projectTypes: pricing.items.map((item) => item.name),
  budgets: ['Under ₹5,000', '₹5,000 – ₹12,000', '₹12,000 – ₹20,000', '₹20,000 – ₹40,000', 'Not sure yet'],
}

export const footer = {
  blurb:
    'A new web studio building hand-crafted websites and web apps for small businesses that want to look bigger than they are.',
  columns: [
    {
      title: 'Services',
      links: ['Marketing websites', 'E-commerce', 'Web apps', 'UI & UX design', 'Performance'],
    },
    {
      title: 'Studio',
      links: ['Selected builds', 'Process', 'Pricing', 'Contact'],
    },
  ],
  legal: `© ${new Date().getFullYear()} Pixel Forge Solutions. All rights reserved.`,
}
