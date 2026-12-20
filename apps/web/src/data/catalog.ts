import {
  demoProjectSchema,
  effortModeSchema,
  packageSchema,
  productSchema,
  type DemoProject,
  type EffortMode,
  type EffortModeId,
  type EffortQuiz,
  type Package,
  type Product,
  type ProductCategory,
} from './schemas'

const rawProducts: Omit<Product, 'image'>[] = [
  {
    id: 'proprietorship',
    name: 'Proprietorship Registration',
    category: 'setup',
    emoji: '🏪',
    price: '₹2,999',
    priceNote: 'Govt. fees extra',
    delivery: '3–5 days',
    tagline:
      'A clean, GST-ready sole proprietorship for kirana, tuition and service businesses.',
    includes: [
      'Business name and activity registration',
      'GST-ready paperwork pack',
      'Current account introduction letter',
      'Udyam (MSME) registration add-on',
    ],
    rating: 4.8,
    reviews: 214,
    seller: 'BizLaunch Core Team',
    badge: 'Fastest start',
  },
  {
    id: 'partnership-llp',
    name: 'Partnership / LLP Registration',
    category: 'setup',
    emoji: '🤝',
    price: '₹7,999',
    priceNote: 'Govt. fees extra',
    delivery: '7–10 days',
    tagline:
      'Pick partnership or LLP with a clear structure and a properly drafted agreement.',
    includes: [
      'Partner deed / LLP agreement drafting',
      'Name approval and incorporation filing',
      'PAN, TAN and DIN allotment',
      'Bank account opening support',
    ],
    rating: 4.7,
    reviews: 156,
    seller: 'BizLaunch Core Team',
  },
  {
    id: 'pvt-ltd',
    name: 'Pvt Ltd Company Registration',
    category: 'setup',
    emoji: '🏢',
    price: '₹14,999',
    priceNote: 'Govt. fees extra',
    delivery: '7–10 days',
    tagline:
      'The full Pvt Ltd package — name approval, DIN, PAN, incorporation and your compliance calendar.',
    includes: [
      'Name approval + DIN application',
      'Certificate of Incorporation + PAN/TAN',
      'MoA / AoA drafting and filing',
      'Post-incorporation compliance calendar',
    ],
    rating: 4.9,
    reviews: 412,
    seller: 'BizLaunch Core Team',
    badge: 'Bestseller',
  },
  {
    id: 'gst',
    name: 'GST Registration + Return Filing',
    category: 'setup',
    emoji: '🧾',
    price: '₹2,999',
    priceNote: 'Return filing from ₹999/mo',
    delivery: '3–7 days',
    tagline:
      'GST registration handled end to end, with optional monthly return filing on autopilot.',
    includes: [
      'GST application + officer follow-up',
      'ARN tracking and certificate download',
      'GST rate and HSN / SAC setup',
      'Optional monthly return filing',
    ],
    rating: 4.8,
    reviews: 338,
    seller: 'CA Partner Network',
  },
  {
    id: 'licenses',
    name: 'MSME / FSSAI / Trade License',
    category: 'setup',
    emoji: '📜',
    price: '₹1,499',
    priceNote: 'Per license',
    delivery: '2–5 days',
    tagline:
      'All the small licenses a new shop or cafe needs, handled in one checkout.',
    includes: [
      'Udyam (MSME) registration',
      'FSSAI food license application',
      'Municipal trade license filing',
      'Renewal reminders on your calendar',
    ],
    rating: 4.7,
    reviews: 127,
    seller: 'CA Partner Network',
  },
  {
    id: 'trademark',
    name: 'Trademark Registration',
    category: 'setup',
    emoji: '™️',
    price: '₹6,499',
    priceNote: '+ govt. fees',
    delivery: '5–7 days filing',
    tagline:
      'Protect your brand name before you print a single visiting card.',
    includes: [
      'Class search and TM availability check',
      'TM-A application filing',
      'Government fee handling',
      'Status tracking for 12 months',
    ],
    rating: 4.8,
    reviews: 96,
    seller: 'Legal Partner Network',
  },
  {
    id: 'accounting',
    name: 'Monthly Accounting + GST Filing',
    category: 'management',
    emoji: '📊',
    price: '₹2,999/mo',
    priceNote: 'Billed monthly',
    delivery: 'Starts same day',
    tagline:
      'We keep the books, GST and compliance calendar running in the background.',
    includes: [
      'Bookkeeping in Tally / Zoho Books',
      'Monthly GST return filing',
      'Invoice and receipt templates',
      'Profit report every month',
    ],
    rating: 4.9,
    reviews: 287,
    seller: 'BizLaunch Core Team',
    badge: 'Top rated',
  },
  {
    id: 'crm',
    name: 'CRM Setup & Management',
    category: 'management',
    emoji: '🗂️',
    price: '₹4,999',
    priceNote: 'One-time setup',
    delivery: '3–5 days',
    tagline:
      'A simple CRM for leads, follow-ups and fee reminders — configured for your business.',
    includes: [
      'CRM pipeline and stage design',
      'Lead capture forms + WhatsApp alerts',
      'Fee / quotation follow-up automation',
      '30 days of management and reports',
    ],
    rating: 4.7,
    reviews: 74,
    seller: 'Tech Partner Network',
  },
  {
    id: 'erp',
    name: 'ERP Setup (Tally / Odoo / Zoho)',
    category: 'management',
    emoji: '🏗️',
    price: '₹9,999',
    priceNote: 'Tool licence extra',
    delivery: '5–10 days',
    tagline:
      'Connect billing, inventory and accounts so one entry updates everything.',
    includes: [
      'Tool selection: Tally, Odoo or Zoho',
      'Chart of accounts and item master',
      'Billing, inventory and GST setup',
      'Team training and SOP notes',
    ],
    rating: 4.8,
    reviews: 58,
    seller: 'Tech Partner Network',
  },
  {
    id: 'website',
    name: 'Website + Google Business Profile',
    category: 'management',
    emoji: '🌐',
    price: '₹9,999',
    priceNote: 'Hosting & domain extra',
    delivery: '5–7 days',
    tagline:
      'A fast one-page website and a live Google Business Profile, ready for customers.',
    includes: [
      'Mobile-friendly website (up to 5 sections)',
      'Copywriting and branded design',
      'Google Business Profile setup + verification',
      'Enquiry form wired to WhatsApp',
    ],
    rating: 4.8,
    reviews: 143,
    seller: 'Design Partner Network',
  },
]

const rawPackages: Package[] = [
  {
    id: 'setup',
    name: 'Setup Package',
    emoji: '🚀',
    billing: 'Start with a free launch call',
    price: 'Fixed quote after your launch call',
    priceNote: 'Nothing to pay to explore',
    summary:
      'Everything needed to launch: legal, finance, tech, brand, operations and team setup.',
    includes: [
      'Company registration + GST + MSME',
      'Bank account and payment setup',
      'Website + Google Business Profile',
      'Logo, visiting card and brand pack',
      'Accounting system + SOPs',
    ],
    bestFor: 'New businesses that want to go live in about 21 days.',
    featured: true,
  },
  {
    id: 'operate',
    name: 'Operate Package',
    emoji: '⚙️',
    billing: 'Monthly care plan',
    price: 'Tailored monthly plan',
    priceNote: 'Confirmed in writing before you commit',
    summary:
      'We run the back office — accounting, compliance, CRM, website and reports.',
    includes: [
      'Monthly accounting + GST filing',
      'Compliance calendar and reminders',
      'CRM and website management',
      'Customer follow-ups and reports',
      'One consultant chat for everything',
    ],
    bestFor: 'Running businesses that want a backend team without hiring one.',
  },
  {
    id: 'takeover',
    name: 'Takeover Package',
    emoji: '🔐',
    billing: 'Always available',
    price: 'Free after 6 months on Operate',
    priceNote: 'Your Handover Kit is ready from day one',
    summary:
      'Take full control any time with a complete Handover Kit and training.',
    includes: [
      'Document Vault — PAN, GST, incorporation, trademark',
      'Login Vault — website, CRM, email, bank, portals',
      'SOP Book — “How Your Business Runs”',
      '2–3 training video calls',
      '30-day background support',
    ],
    bestFor: 'Owners ready to run the business themselves.',
  },
  {
    id: 'continue',
    name: 'Continue Forever',
    emoji: '♾️',
    billing: 'Month to month',
    price: 'Stay as long as you like',
    priceNote: 'Cancel or take over anytime',
    summary:
      'We stay as your permanent backend office — no takeover needed.',
    includes: [
      'Everything in the Operate Package',
      'Quarterly business review call',
      'Priority smart suggestions + on-time filings',
      'New services added at member pricing',
    ],
    bestFor: 'Owners who never want to manage back-office work again.',
  },
]

const rawEffortModes: EffortMode[] = [
  {
    id: 'zero',
    name: 'Zero Effort',
    alias: 'Do It For Me',
    ownerHours: '2–3 hours total',
    weDo: 'We do 95% of the work in the background.',
    pricing: 'Concierge — we handle everything',
    includes: [
      'Consultant handles every step',
      'Owner only for OTPs, approvals and KYC',
      'Timeline Tracker + Effort Meter',
      'Handover Kit always included',
    ],
    recommendedFor:
      'Busy owners with little time and a fast launch goal.',
  },
  {
    id: 'guided',
    name: 'Guided Effort',
    alias: 'Do It With Me',
    ownerHours: '8–10 hours',
    weDo: 'We guide you on video calls and a shared checklist.',
    pricing: 'Guided — we do it with you',
    includes: [
      'Video calls for each stage',
      'Step-by-step checklist you complete',
      'Document review before filing',
      '1 dedicated consultant chat',
    ],
    recommendedFor:
      'Owners with some time who want to stay hands-on.',
  },
  {
    id: 'self',
    name: 'Self Effort',
    alias: 'Do It Yourself',
    ownerHours: '20+ hours',
    weDo:
      'You get the timeline, templates and a checklist, plus one doubt call.',
    pricing: 'Self-paced — templates + one call',
    includes: [
      'Ready-made timeline and checklist',
      'Templates for docs, invoices, SOPs',
      '1 doubt-clearing call',
      'Document Vault to organise everything',
    ],
    recommendedFor:
      'Hands-on owners with time and a tight budget.',
  },
]

const rawDemo: DemoProject = {
  name: 'Little Stars Coaching Institute',
  owner: 'Anita (Owner)',
  consultant: 'Riya — Business Process Manager',
  package: 'Zero Effort · Setup + Operate',
  promise: 'Live in 21 days. Owner effort: 3.5 hours total.',
  launchBy: 'Day 21 · 9 days to go',
  initialDone: 4,
  steps: [
    {
      id: 'idea-to-structure',
      title: 'Idea to Structure',
      when: 'Day 0–1',
      ownerMinutes: 30,
      ownerAction:
        'Answer 5 questions about your goal, students and budget.',
      background:
        'Consultant compares Pvt Ltd, LLP and Proprietorship and recommends the best fit.',
      consultant: 'Riya · Business Process Manager',
      checklist: [
        'Share your goal, students and budget',
        'Pick one of the 3 suggested structures',
      ],
      nudge: 'You’re on track — structure chosen in one day.',
    },
    {
      id: 'registration',
      title: 'Name Approval & Registration',
      when: 'Day 1–7',
      ownerMinutes: 45,
      ownerAction:
        'Sign the incorporation docs, complete OTP and video KYC.',
      background:
        'CA files name approval, DIN, PAN and incorporation papers.',
      consultant: 'Rakesh · CA / CS Partner',
      checklist: [
        'Sign incorporation documents',
        'Complete OTP and video KYC',
      ],
      nudge: 'Registration filed on Day 3 — 2 days faster than plan.',
    },
    {
      id: 'gst-msme',
      title: 'GST + MSME Registration',
      when: 'Day 7–10',
      ownerMinutes: 20,
      ownerAction: 'Share the GST OTP when it arrives.',
      background:
        'CA files GST and Udyam; certificates land in your Document Vault.',
      consultant: 'Rakesh · CA / CS Partner',
      checklist: ['Share the GST OTP', 'Confirm the business address'],
      nudge: 'Both certificates verified — nothing pending from you.',
    },
    {
      id: 'bank-payments',
      title: 'Bank Account & Payments',
      when: 'Day 10–13',
      ownerMinutes: 20,
      ownerAction: 'Complete a 15-minute video KYC with the bank.',
      background:
        'Team coordinates with the bank and wires payment links + invoicing.',
      consultant: 'Riya · Business Process Manager',
      checklist: [
        'Complete 15-minute bank video KYC',
        'Approve payment link details',
      ],
      nudge:
        'Bank team is expecting your call today. 15 minutes is all it takes.',
    },
    {
      id: 'brand-website',
      title: 'Brand + Website + Google Profile',
      when: 'Day 12–16',
      ownerMinutes: 30,
      ownerAction: 'Pick a logo option and approve website copy.',
      background:
        'Designer and web team build the site, brochure and Google Business Profile.',
      consultant: 'Riya · Business Process Manager',
      checklist: ['Pick one of 2 logo options', 'Approve website copy'],
      nudge:
        'Two logo options are waiting for your approval — tap one to unlock the website build.',
    },
    {
      id: 'crm',
      title: 'CRM & Admission System',
      when: 'Day 15–18',
      ownerMinutes: 20,
      ownerAction:
        'Review the admission pipeline and fee reminder flow.',
      background:
        'Team configures CRM stages, enquiry forms and WhatsApp fee reminders.',
      consultant: 'Arjun · CRM Specialist',
      checklist: [
        'Review the admission pipeline',
        'Approve fee reminder messages',
      ],
      nudge: 'Once the logo is approved, CRM setup starts automatically.',
    },
    {
      id: 'accounting',
      title: 'Accounting + Compliance Calendar',
      when: 'Day 17–19',
      ownerMinutes: 20,
      ownerAction: 'Confirm your GST cycle and invoice format.',
      background:
        'Accounting system, invoice template and compliance calendar are set up.',
      consultant: 'Rakesh · CA / CS Partner',
      checklist: ['Confirm your GST cycle', 'Approve the invoice format'],
      nudge: 'Your first compliance date will be added to the dashboard.',
    },
    {
      id: 'launch',
      title: 'Launch & Handover',
      when: 'Day 19–21',
      ownerMinutes: 25,
      ownerAction: 'Approve the launch checklist.',
      background:
        'Final checks, first invoice issued, Handover Kit and SOP Book generated.',
      consultant: 'Riya · Business Process Manager',
      checklist: [
        'Approve the launch checklist',
        'Download Handover Kit and Login Vault',
      ],
      nudge:
        'Everything is ready — one approval and your institute goes live.',
    },
  ],
  documents: [
    {
      id: 'incorporation',
      name: 'Certificate of Incorporation',
      kind: 'Legal',
      status: 'verified',
      note: 'Uploaded by CA · Day 7',
    },
    {
      id: 'pan-tan',
      name: 'PAN & TAN',
      kind: 'Legal',
      status: 'verified',
      note: 'Uploaded by CA · Day 7',
    },
    {
      id: 'gst',
      name: 'GST Registration Certificate',
      kind: 'Legal',
      status: 'verified',
      note: 'Uploaded by CA · Day 10',
    },
    {
      id: 'udyam',
      name: 'Udyam (MSME) Certificate',
      kind: 'Legal',
      status: 'verified',
      note: 'Uploaded by CA · Day 10',
    },
    {
      id: 'bank-kit',
      name: 'Bank Account Kit',
      kind: 'Finance',
      status: 'pending',
      note: 'Waiting on your video KYC',
    },
    {
      id: 'logo',
      name: 'Logo & Brand Pack',
      kind: 'Brand',
      status: 'pending',
      note: '2 options ready for approval',
    },
    {
      id: 'sop',
      name: 'SOP Book — How Your Business Runs',
      kind: 'Operations',
      status: 'pending',
      note: 'Drafted · finalised at launch',
    },
    {
      id: 'handover',
      name: 'Login Vault + Handover Kit',
      kind: 'Takeover',
      status: 'pending',
      note: 'Unlocks on launch day',
    },
  ],
  messages: [
    {
      id: 'm1',
      from: 'consultant',
      text: 'Good morning Anita! GST and Udyam are verified — both certificates are now in your Document Vault.',
      time: '9:40 AM',
    },
    {
      id: 'm2',
      from: 'consultant',
      text: 'Next step is the bank account video KYC. It takes 15 minutes. I’ll call you at 11.',
      time: '9:41 AM',
    },
    {
      id: 'm3',
      from: 'owner',
      text: 'Perfect, I’ll be available at 11.',
      time: '10:02 AM',
    },
    {
      id: 'm4',
      from: 'consultant',
      text: 'Also, two logo options are waiting on your dashboard — just tap your favourite. That’s the only thing needed for the website build to start.',
      time: '11:30 AM',
    },
  ],
}

const productImageById: Record<string, string> = {
  proprietorship: '/images/products/product-setup.jpg',
  'partnership-llp': '/images/products/product-setup.jpg',
  'pvt-ltd': '/images/products/product-setup.jpg',
  gst: '/images/products/product-setup.jpg',
  licenses: '/images/products/product-setup.jpg',
  trademark: '/images/products/product-setup.jpg',
  accounting: '/images/businesses/digital-office.jpg',
  crm: '/images/businesses/digital-office.jpg',
  erp: '/images/businesses/digital-office.jpg',
  website: '/images/businesses/digital-office.jpg',
}

export const products: Product[] = productSchema.array().parse(
  rawProducts.map((product) => ({
    ...product,
    image: productImageById[product.id] ?? '/images/products/product-setup.jpg',
  })),
)

export const packages: Package[] = packageSchema.array().parse(rawPackages)

export const effortModes: EffortMode[] = effortModeSchema
  .array()
  .parse(rawEffortModes)

export const demoProject: DemoProject = demoProjectSchema.parse(rawDemo)

export const productCategoryLabels: Record<ProductCategory, string> = {
  setup: 'Setup service',
  management: 'Management service',
}

export function getEffortMode(id: EffortModeId): EffortMode {
  const mode = effortModes.find((item) => item.id === id)
  if (!mode) throw new Error(`Unknown effort mode: ${id}`)
  return mode
}

export function recommendEffortMode(quiz: EffortQuiz): {
  mode: EffortMode
  reasons: string[]
  totalFreeHours: number
} {
  const { hoursPerWeek, launchDays, budget } = quiz
  const totalFreeHours = Math.round((hoursPerWeek * launchDays) / 7)

  const scores: Record<EffortModeId, number> = {
    zero:
      (totalFreeHours <= 6 ? 3 : totalFreeHours <= 12 ? 1 : 0) +
      (launchDays <= 15 ? 2 : launchDays <= 21 ? 1 : 0) +
      (budget === 'high' ? 2 : budget === 'medium' ? 1 : 0),
    guided:
      2 +
      (totalFreeHours >= 8 && totalFreeHours <= 20 ? 1 : 0) +
      (budget === 'medium' ? 1 : 0),
    self:
      (totalFreeHours >= 30 ? 3 : totalFreeHours >= 20 ? 1 : 0) +
      (budget === 'low' ? 2 : 0) +
      (launchDays >= 30 ? 1 : 0),
  }

  const order: EffortModeId[] = ['guided', 'zero', 'self']
  const bestId = order.reduce(
    (best, id) => (scores[id] > scores[best] ? id : best),
    order[0],
  )

  const reasons = [
    `You have about ${totalFreeHours} free hours before launch (${hoursPerWeek} hrs/week × ${launchDays} days).`,
    launchDays <= 15
      ? 'You want to launch within 15 days, so owner work is kept to the bare minimum.'
      : launchDays <= 21
        ? 'A 21-day launch matches our standard process map.'
        : 'You have a relaxed timeline — we can go step by step.',
    budget === 'high'
      ? 'You prefer done-for-you — the best fit is the Zero Effort package.'
      : budget === 'medium'
        ? 'A medium budget balances guidance with cost.'
        : 'A tight budget points to Self Effort — templates, checklist and one doubt call.',
  ]

  return { mode: getEffortMode(bestId), reasons, totalFreeHours }
}
