import {
  communitySpaceSchema,
  communityThreadSchema,
  faqItemSchema,
  supportChannelSchema,
  type CommunitySpace,
  type CommunityThread,
  type FaqCategory,
  type FaqItem,
  type SupportChannel,
} from './schemas'

const rawFaqs: FaqItem[] = [
  {
    id: 'what-we-do',
    category: 'getting-started',
    question: 'What exactly does BizLaunch do?',
    answer:
      'We build and run the boring parts of a new business: company registration, GST, MSME, trademark, bank account, website, Google Business Profile, CRM/ERP setup, accounting and compliance. You can take over at any time, or keep us as your permanent backend office.',
    tags: ['overview', 'services'],
  },
  {
    id: 'owner-time',
    category: 'getting-started',
    question: 'How much time do I have to give?',
    answer:
      'Zero Effort owners give 2–3 hours in total — mostly OTPs, video KYC and approvals. Guided Effort takes 8–10 hours across video calls and checklists, and Self Effort needs 20+ hours with templates and one doubt call.',
    tags: ['effort', 'time'],
  },
  {
    id: 'choose-structure',
    category: 'getting-started',
    question:
      'How do I choose between Proprietorship, Partnership, LLP and Pvt Ltd?',
    answer:
      'Answer five questions about your goal, partners, expected revenue and funding plans. Your consultant compares the options and recommends the structure that fits — for example, a Proprietorship for a single-owner shop or a Pvt Ltd if you plan to raise money.',
    tags: ['structure', 'pvt ltd', 'llp'],
  },
  {
    id: 'launch-time',
    category: 'process',
    question: 'How long does it take to launch?',
    answer:
      'The standard promise is live in 21 days with about 3 hours of owner effort. A typical Pvt Ltd + GST + Website package can go live in 18 days. Standard timelines: Pvt Ltd 7–10 days, GST 3–7 days, bank account 2–3 days, website 5 days.',
    tags: ['timeline', 'days'],
  },
  {
    id: 'tracking',
    category: 'process',
    question: 'How will I know what is happening with my order?',
    answer:
      'Every business gets a Timeline Tracker like a food-delivery order — “Step 3 of 8 — GST Filed”. You also get an Effort Meter showing hours spent vs. remaining, Smart Suggestions for anything pending, a Document Vault and one consultant chat.',
    tags: ['tracking', 'timeline tracker', 'effort meter'],
  },
  {
    id: 'who-works',
    category: 'process',
    question: 'Who actually does the work?',
    answer:
      'You talk to one in-house Business Process Manager who owns your timeline, backed by a CA/CS partner who verifies legal work. Specialists from our hired professional network — CAs, lawyers, designers, developers — complete tasks in the background but never bother you directly.',
    tags: ['consultant', 'ca'],
  },
  {
    id: 'setup-price',
    category: 'pricing',
    question: 'How do I get a quote for my package?',
    answer:
      'Book a free 15-minute launch call and tell us your business type and timeline. We confirm a fixed, all-inclusive quote in writing before you pay anything — and nothing is charged until you approve it. The Setup plan covers legal registration, finance setup, website and Google Business Profile, branding, SOPs and the accounting system.',
    tags: ['setup', 'quote'],
  },
  {
    id: 'operate-price',
    category: 'pricing',
    question: 'What does the Operate plan include?',
    answer:
      'We run monthly accounting and GST filing, keep your compliance calendar, manage your CRM and website, follow up on customers and send you regular reports. It is a monthly plan, tailored to your business and confirmed in writing before you commit — no setup charge to explore it.',
    tags: ['operate', 'monthly', 'accounting'],
  },
  {
    id: 'takeover-cost',
    category: 'takeover',
    question: 'How does takeover work and what will I receive?',
    answer:
      'In one click you receive the Document Vault, Login Vault, SOP Book, 2–3 training video calls and 30 days of background support. Takeover is free after 6+ months on the monthly Operate plan — and your Handover Kit is kept ready from day one, so you are never locked in.',
    tags: ['takeover', 'handover'],
  },
  {
    id: 'ownership',
    category: 'takeover',
    question: 'Do I own my business and all my accounts?',
    answer:
      'Yes. All certificates, registrations, logins and SOPs are handed over in the Handover Kit, and the business remains in your name throughout. Even if we stop working together, you will not be stuck.',
    tags: ['ownership', 'documents', 'login vault'],
  },
  {
    id: 'document-safety',
    category: 'takeover',
    question: 'Where are my documents stored?',
    answer:
      'Every original — PAN, GST, incorporation, trademark, licenses — is kept in your Document Vault, sorted by category and marked verified or pending. The same vault becomes your Handover Kit when you take over.',
    tags: ['document vault', 'documents'],
  },
  {
    id: 'sellers',
    category: 'support',
    question: 'I am a CA or consultant. Can I sell on BizLaunch?',
    answer:
      'Yes. Once the marketplace layer is live, professionals can list services, receive tasks from our process team and get paid per task — without directly managing the owner. Commercial terms are shared when you apply and agreed before any task is assigned.',
    tags: ['sellers', 'ca', 'partners'],
  },
  {
    id: 'get-help',
    category: 'support',
    question: 'How do I get help when I am stuck?',
    answer:
      'Use the single consultant chat in your dashboard for anything — documents, approvals, compliance or reports. Before you buy, use the launch call or the support form on this page; we reply the same working day (Mon–Sat, 9 AM – 8 PM IST).',
    tags: ['support', 'contact', 'chat'],
  },
]

const rawCommunitySpaces: CommunitySpace[] = [
  {
    id: 'founder-circle',
    emoji: '💬',
    name: 'Founder Circle on WhatsApp',
    meta: 'Peer advice · Mon–Sat',
    description:
      'Ask anything about registrations, GST, pricing or hiring. Owners and our CA partners answer within hours.',
  },
  {
    id: 'ama',
    emoji: '🎙️',
    name: 'Weekly Ask-Me-Anything',
    meta: 'Live call · Fridays 6 PM',
    description:
      'Bring your business question — structure, loan, compliance or marketing — and get it answered live by a CA or our process team.',
  },
  {
    id: 'meetups',
    emoji: '🤝',
    name: 'Niche meetups',
    meta: 'Kolkata & Mathura · Monthly',
    description:
      'Meet owners in your niche — coaching, cafes, boutiques, e-commerce — and swap vendors, prices and playbooks.',
  },
  {
    id: 'playbooks',
    emoji: '📚',
    name: 'Playbooks & templates',
    meta: 'Library · Always open',
    description:
      'Registration checklists, SOP templates, invoice formats, launch plans and pricing sheets from real launches.',
  },
]

const rawCommunityThreads: CommunityThread[] = [
  {
    id: 'structure-coaching',
    title:
      'Do I need a Pvt Ltd or can I start as a proprietorship for a coaching institute?',
    body: 'Starting with 2 teachers, 40 students and one centre in Salt Lake. Confused about GST and how fees should be billed.',
    author: 'Sourav · Kolkata',
    tag: 'Coaching',
    answers: 6,
    votes: 24,
    answeredBy: 'Rakesh (CA Partner)',
  },
  {
    id: 'gst-docs',
    title:
      'GST registration took 5 days — here is the exact document list that worked',
    body: 'Sharing my checklist: PAN, Aadhaar, photo, rent agreement, electricity bill and bank proof. Keep them as clear PDFs.',
    author: 'Priya · Mathura',
    tag: 'GST',
    answers: 3,
    votes: 18,
  },
  {
    id: 'takeover-worth',
    title: 'Is the Takeover Package worth it after 6 months of Operate?',
    body: 'Thinking about taking accounting in-house. What exactly did you get in the Handover Kit, and did training feel enough?',
    author: 'Imran · Ranchi',
    tag: 'Pricing',
    answers: 4,
    votes: 11,
    answeredBy: 'Riya (Business Process Manager)',
  },
  {
    id: 'payments-cafe',
    title: 'Razorpay vs PhonePe for a new cafe — which settles faster?',
    body: 'Need UPI and card payments for daily sales plus online orders on a one-page website.',
    author: 'Meera · Kolkata',
    tag: 'Payments',
    answers: 5,
    votes: 15,
  },
]

const rawSupportChannels: SupportChannel[] = [
  {
    id: 'consultant-chat',
    emoji: '💬',
    name: 'Consultant Chat',
    detail:
      'One chat inside your dashboard for every step — documents, approvals, compliance and reports. No calling CAs or banks yourself.',
    availability: 'Mon–Sat · 9 AM – 8 PM IST · replies in about 15 minutes',
  },
  {
    id: 'launch-call',
    emoji: '📞',
    name: '15-minute launch call',
    detail:
      'Talk to a Business Process Manager about your idea, structure and the right package before you pay anything.',
    availability: 'Free · book any working day',
  },
  {
    id: 'whatsapp',
    emoji: '📲',
    name: 'WhatsApp updates',
    detail:
      'Order and progress updates where you already are — step complete, document ready, action needed from you.',
    availability: 'Automated · always on',
  },
  {
    id: 'billing',
    emoji: '🧾',
    name: 'Order & billing support',
    detail:
      'Invoices, refunds, package changes or seller questions — handled in one thread and sorted the same day.',
    availability: 'Mon–Sat · 9 AM – 8 PM IST',
  },
]

export const faqs: FaqItem[] = faqItemSchema.array().parse(rawFaqs)

export const faqCategoryLabels: Record<FaqCategory, string> = {
  'getting-started': 'Getting started',
  process: 'Process & tracking',
  pricing: 'Plans & billing',
  takeover: 'Takeover & ownership',
  support: 'Support & sellers',
}

export const communitySpaces: CommunitySpace[] =
  communitySpaceSchema.array().parse(rawCommunitySpaces)

export const communityThreads: CommunityThread[] =
  communityThreadSchema.array().parse(rawCommunityThreads)

export const supportChannels: SupportChannel[] =
  supportChannelSchema.array().parse(rawSupportChannels)
