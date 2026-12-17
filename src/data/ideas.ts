import {
  ideaSchema,
  type Block,
  type Idea,
  type IdeaSection,
} from './schemas'

const rawIdea: Idea = {
  title: 'Business Setup & Management Platform',
  subtitle:
    'A “Flipkart for business setup & management” in India — zero effort, full transparency.',
  sections: [
    {
      id: 'vision',
      number: 1,
      title: 'Vision',
      emoji: '🚀',
      tagline:
        'A marketplace and productized service that lets new business owners launch and run with zero effort.',
      category: 'strategy',
      blocks: [
        {
          type: 'paragraph',
          text: 'Build a “Flipkart for Business Setup & Management” by 2027. New business owners get company registration, GST, MSME, trademark, accounting, compliance, website, CRM/ERP setup and business management — all with zero effort and full transparency. Sellers (CAs, CSs, consultants, agencies) fulfil the work and the platform takes a commission.',
        },
        {
          type: 'callout',
          tone: 'insight',
          title: 'Core USP',
          text: 'We build it. We run it. You take over anytime, or we keep running it for you.',
        },
        {
          type: 'quote',
          text: 'Your business will be live in 21 days. You need to give only 3 hours total. We will do the rest in background.',
        },
        {
          type: 'stats',
          items: [
            { value: '21 days', label: 'Typical go-live promise' },
            { value: '~3 hrs', label: 'Total owner effort' },
            { value: '10–20%', label: 'Marketplace commission' },
          ],
        },
      ],
    },
    {
      id: 'business-models',
      number: 2,
      title: 'Business Models',
      emoji: '🧩',
      tagline:
        'Start as productized services, then evolve into a marketplace with Build → Operate → Transfer/Continue.',
      category: 'strategy',
      blocks: [
        {
          type: 'table',
          headers: ['Model', 'How it works', 'Example'],
          rows: [
            [
              'Marketplace',
              'List services, CA/consultants fulfil, take 10–20% commission',
              'Flipkart + IndiaFilings',
            ],
            [
              'Productized Services',
              'Sell fixed packages yourself',
              'Pvt Ltd + GST in 7 days @ ₹9,999',
            ],
            [
              'SaaS + Services',
              'CRM/ERP tool + setup service together',
              'Zoho + setup help',
            ],
          ],
        },
        {
          type: 'callout',
          tone: 'success',
          title: 'Recommendation',
          text: 'Start with Productized Services (Model 2), then move to Marketplace (Model 1).',
        },
        {
          type: 'paragraph',
          text: 'Build → Operate → Transfer/Continue (BOT + Continue): we register and set up the business, run it in the background, then let the owner take over or continue with us.',
        },
        {
          type: 'table',
          headers: ['Phase', 'What we do', 'Owner does'],
          rows: [
            [
              'BUILD (Day 1–30)',
              'Register company, GST, bank, website, CRM/ERP, branding, SOPs, accounting setup',
              'Only 3–4 hours — approvals, KYC, decisions',
            ],
            [
              'OPERATE (Month 1–6)',
              'Run in background — accounting, GST filing, CRM, website, customer follow-ups, reports',
              'Watches dashboard, takes decisions',
            ],
            [
              'DECIDE (anytime)',
              'Owner chooses TAKEOVER or CONTINUE',
              '—',
            ],
          ],
        },
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Takeover',
              body: 'Owner takes full control. We hand over a Handover Kit — all logins, docs, SOPs and training.',
            },
            {
              title: 'Continue',
              body: 'We stay as their backend team for a monthly management fee.',
            },
          ],
        },
      ],
    },
    {
      id: 'products',
      number: 3,
      title: 'First 10 Products',
      emoji: '🛍️',
      tagline:
        'Setup and management services listed like Flipkart products with price, delivery time and inclusions.',
      category: 'product',
      blocks: [
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Setup services',
              body: 'Everything needed to make the business legal and launch-ready.',
              tags: [
                'Proprietorship / Partnership / Pvt Ltd / LLP Registration',
                'GST Registration + Return Filing',
                'MSME / Udyam, FSSAI, Trade License',
                'Trademark Registration',
              ],
            },
            {
              title: 'Management services',
              body: 'Ongoing back-office and growth work run for the owner.',
              tags: [
                'Monthly Accounting + GST Filing',
                'CRM Setup & Management',
                'ERP Setup (Tally / Odoo / Zoho)',
                'Website + Google Business Profile Setup',
                'Business Plan + Loan / Funding Docs',
              ],
            },
          ],
        },
        {
          type: 'callout',
          tone: 'insight',
          title: 'Listing format',
          text: 'Each product should look like a Flipkart listing: Title, Price, Delivery Time, What’s Included, Reviews, Seller Rating.',
        },
      ],
    },
    {
      id: 'process-engine',
      number: 4,
      title: 'The Business Process Engine',
      emoji: '📍',
      tagline:
        'Swiggy/Zomato-style order tracking for starting a business — every business is a process map.',
      category: 'product',
      blocks: [
        {
          type: 'table',
          headers: [
            'Stage',
            'What happens in background',
            'Owner effort',
            'Our / Consultant effort',
          ],
          rows: [
            [
              '1. Idea to Structure',
              'Suggest Pvt Ltd vs LLP vs Proprietorship based on goal',
              '30 min — answer 5 questions',
              'Consultant analyzes + suggests',
            ],
            [
              '2. Registration',
              'Name approval, DIN, PAN, Incorporation, GST, MSME',
              '1 hour — sign docs, OTP, video KYC',
              'CA / professional files everything',
            ],
            [
              '3. Setup',
              'Bank account, website, Google profile, CRM/ERP setup',
              '1 hour — approve logo, details',
              'Team sets up in background',
            ],
            [
              '4. Launch',
              'Compliance calendar, accounting, first invoice',
              '30 min — launch approval',
              'System auto-reminds + manages',
            ],
            [
              '5. Growth',
              'Monthly GST, accounting, marketing',
              '0–2 hours / month',
              'Managed package',
            ],
          ],
        },
        {
          type: 'quote',
          text: 'Pvt Ltd + GST + Website = Live in 18 Days. Your effort = 3.5 Hours.',
        },
      ],
    },
    {
      id: 'consultant-model',
      number: 5,
      title: 'Consultant Model — Own + Hired',
      emoji: '🤝',
      tagline:
        'An in-house consultant is the single face for the owner; hired professionals work in the background per task.',
      category: 'operations',
      blocks: [
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Layer 1: In-house core team',
              subtitle: 'The face of “Zero Effort”',
              tags: [
                '1 Business Process Manager — owns timeline, talks to owner, updates dashboard',
                '1 CA / CS Partner — signs and verifies legal work',
                'Owner only talks to 1 person',
              ],
            },
            {
              title: 'Layer 2: Hired professionals',
              subtitle: 'Marketplace of specialists',
              tags: [
                'CAs, lawyers, web developers, accountants on contract',
                'Work in background, don’t talk to owner directly',
                'Paid per task, not salary',
              ],
            },
          ],
        },
        {
          type: 'callout',
          tone: 'insight',
          title: 'Workflow',
          text: 'Owner → In-House Consultant → System assigns task to Professional → Professional completes in background → Owner sees progress bar move.',
        },
      ],
    },
    {
      id: 'effort-modes',
      number: 6,
      title: 'Effort Modes (Package Logic)',
      emoji: '⚙️',
      tagline:
        'Sell by effort level — Zero Effort, Guided Effort, or Self Effort — and suggest a mode automatically.',
      category: 'product',
      blocks: [
        {
          type: 'table',
          headers: ['Mode', 'Owner gives', 'We do', 'Pricing'],
          rows: [
            [
              'Zero Effort (Do It For Me)',
              '2–3 hours total',
              '95% of work',
              'Highest — best for busy owners',
            ],
            [
              'Guided Effort (Do It With Me)',
              '8–10 hours',
              'Guide on video call + checklist',
              'Medium',
            ],
            [
              'Self Effort (Do It Yourself)',
              '20+ hours',
              'Timeline + templates + checklist + 1 doubt call',
              'Lowest',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'The suggestion engine picks a mode based on how busy the owner is, how fast they want to launch, and budget.',
        },
        {
          type: 'quote',
          text: 'You want to launch in 15 days and you have only 2 hours/week. We suggest Zero Effort Package. Your timeline: 15 days.',
        },
      ],
    },
    {
      id: 'pillars',
      number: 7,
      title: '6 Pillars of “Everything For Their Future”',
      emoji: '🏛️',
      tagline:
        'Not just registration — we set up legal, finance, tech, brand, operations and team.',
      category: 'operations',
      blocks: [
        {
          type: 'cards',
          columns: 3,
          items: [
            {
              title: 'Legal Foundation',
              body: 'Company, GST, MSME, trademark, licenses, agreements, contracts.',
            },
            {
              title: 'Finance System',
              body: 'Bank account, accounting software, invoicing, GST calendar, expense tracking, profit report.',
            },
            {
              title: 'Tech Setup',
              body: 'Website, Google Business, domain, email, CRM, ERP, WhatsApp automation.',
            },
            {
              title: 'Brand Setup',
              body: 'Logo, visiting card, social pages, brochure, product photos, packaging design.',
            },
            {
              title: 'Operations Setup',
              body: 'SOPs for orders, customers and refunds; daily checklist; price list; vendor list.',
            },
            {
              title: 'Team Setup (optional)',
              body: 'Hiring templates, offer letter, salary structure, attendance, roles.',
            },
          ],
        },
      ],
    },
    {
      id: 'takeover-kit',
      number: 8,
      title: 'Takeover Kit (Trust Product)',
      emoji: '🔐',
      tagline:
        'One-click handover so the owner never feels locked in — document vault, logins, SOPs, training.',
      category: 'product',
      blocks: [
        {
          type: 'list',
          items: [
            'Document Vault — all originals: PAN, GST, incorporation, trademark',
            'Login Vault — website, CRM, email, bank, GST portal passwords',
            'SOP Book — 20–30 page PDF: “How Your Business Runs”',
            'Training — 2–3 video calls (CRM, GST filing, reports)',
            '30-Day Support — we stay in background after takeover',
          ],
        },
        {
          type: 'callout',
          tone: 'success',
          title: 'Why it builds trust',
          text: 'The owner knows: even if we stop, they won’t be stuck.',
        },
      ],
    },
    {
      id: 'features',
      number: 9,
      title: 'Product Features To Build',
      emoji: '📱',
      tagline:
        'Transparency tools — timeline tracker, effort meter, smart suggestions, vault and one chat.',
      category: 'product',
      blocks: [
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Timeline Tracker',
              body: 'Like Zomato delivery — “Step 3 of 8 — GST Filed”.',
            },
            {
              title: 'Effort Meter',
              body: '“You have spent 1.2 hrs of 3.5 hrs. Remaining: 2.3 hrs.”',
            },
            {
              title: 'Smart Suggestions',
              body: 'Based on progress — “You are 2 days delayed in KYC, do this today to stay on track.”',
            },
            {
              title: 'Document Vault',
              body: 'All PAN, GST and licenses in one place.',
            },
            {
              title: 'Consultant Chat',
              body: 'One chat for everything.',
            },
          ],
        },
      ],
    },
    {
      id: 'pricing',
      number: 10,
      title: 'Pricing & Revenue',
      emoji: '💰',
      tagline:
        'Setup, operate and takeover packages, plus recurring seller and management revenue streams.',
      category: 'growth',
      blocks: [
        {
          type: 'paragraph',
          text: 'By service package:',
        },
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Setup Package',
              subtitle: 'One-time · ₹19,999 – ₹49,999',
              body: 'Depends on business type. Includes legal + tech + brand + SOPs.',
            },
            {
              title: 'Operate Package',
              subtitle: 'Monthly · ₹2,999 – ₹9,999',
              body: 'We run accounting, compliance, CRM and website.',
            },
            {
              title: 'Takeover Package',
              subtitle: 'One-time · ₹4,999',
              body: 'Free if on Operate for 6+ months. Includes Handover Kit + training + 30-day support.',
            },
            {
              title: 'Continue Forever',
              subtitle: 'Monthly · Operate pricing',
              body: 'Stay on Operate package — we become the permanent backend office.',
            },
          ],
        },
        {
          type: 'paragraph',
          text: 'Revenue streams:',
        },
        {
          type: 'list',
          items: [
            'Commission: 15–20% per order from seller',
            'Subscription: ₹999/mo for sellers to get leads',
            'Management retainer: ₹1,999 – ₹4,999/mo for accounting + CRM',
            'Upsell: GST filing, website, CRM after registration',
          ],
        },
      ],
    },
    {
      id: 'research',
      number: 11,
      title: 'Research To Do',
      emoji: '🔍',
      tagline:
        'Four background research tracks: process, effort, professional pricing and standard timelines.',
      category: 'strategy',
      blocks: [
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: '1. Process research',
              body: 'For Kirana, Coaching, E-commerce, Cafe, IT Services — map every step, document, time, owner OTPs/signatures needed, and what can be done without the owner.',
            },
            {
              title: '2. Effort research',
              body: 'Interview 20 owners: “What was most painful? What took most time? What would you pay to NOT do?”',
            },
            {
              title: '3. Professional research',
              body: 'CA cost per task, turnaround time, and willingness to work at a fixed price.',
            },
            {
              title: '4. Standard Timeline Database',
              body: 'Pvt Ltd: 7–10 days · GST: 3–7 days · Bank: 2–3 days · Website: 5 days.',
            },
          ],
        },
        {
          type: 'callout',
          tone: 'insight',
          title: 'Example research sheet — Coaching Institute',
          text: 'Build: registration, website, CRM for leads, fee receipts, batch management. Operate: fee collection reminder, GST, attendance, marketing. Takeover: what the owner must learn to run alone (3-hour training enough?).',
        },
      ],
    },
    {
      id: 'niche',
      number: 12,
      title: 'Niche',
      emoji: '🎯',
      tagline:
        'Niche = Who + What Business + What Problem. Start with coaching institutes in Kolkata + Mathura.',
      category: 'growth',
      blocks: [
        {
          type: 'callout',
          tone: 'success',
          title: 'Formula',
          text: 'Niche = Who + What Business + What Problem.',
        },
        {
          type: 'list',
          items: [
            'Bad: “We help businesses”',
            'Good: “We setup Pvt Ltd + Website + CRM for new IT agencies in 21 days”',
            'Better: “We build ready-to-run coaching institutes — registration to first admission in 30 days, owner gives only 4 hours”',
          ],
        },
        {
          type: 'steps',
          items: [
            {
              title: 'Know the owners',
              text: 'Which business owners do you know personally — friends, family, college?',
            },
            {
              title: 'Easiest fixed timeline',
              text: 'Which business is easiest to setup with a fixed timeline? Coaching is easier than Cafe.',
            },
            {
              title: 'Who pays for Zero Effort',
              text: 'Busy working professional > Student.',
            },
          ],
        },
        {
          type: 'callout',
          tone: 'insight',
          title: 'Suggested first niche',
          text: 'New Coaching / Institute / Skill Centers in Kolkata + Mathura for 3 months. Fixed timeline, busy teacher-owners, need CRM + website + admission system. Once 10 coaching institutes are won, copy the system to Cafe, Boutique and E-commerce.',
        },
      ],
    },
    {
      id: 'tech-stack',
      number: 13,
      title: 'Tech Stack (Planned)',
      emoji: '🛠️',
      tagline:
        'A lean Phase 1 MVP on no-code/Next.js, then a full Phase 2 platform with buyer, seller and admin apps.',
      category: 'product',
      blocks: [
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Phase 1 MVP',
              subtitle: 'Jan–Mar 2027',
              tags: [
                'WordPress / Webflow / Next.js site',
                'Razorpay / PhonePe payments',
                'Zoho / HubSpot for leads',
                'WhatsApp automation for order updates',
              ],
            },
            {
              title: 'Phase 2 Full Platform',
              subtitle: 'Apr–Aug 2027',
              tags: [
                'Buyer web/app: search, compare, buy, track, upload docs, chat',
                'Seller dashboard: list services, manage orders, upload docs',
                'Admin panel: orders, payments, commission, quality',
                'Next.js + Node.js + PostgreSQL + Razorpay + AWS S3',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'timeline',
      number: 14,
      title: 'Timeline To Launch 2027',
      emoji: '🗓️',
      tagline:
        'From validation in Dec 2026 to a scaled marketplace by the end of 2027.',
      category: 'growth',
      blocks: [
        {
          type: 'timeline',
          items: [
            {
              when: 'Dec 2026 – Jan 2027',
              title: 'Validate',
              text: 'Talk to 20 new shop owners / startups in Kolkata / Mathura.',
            },
            {
              when: 'Feb – Mar 2027',
              title: 'Landing page',
              text: 'Launch landing page with 5 packages; take orders on WhatsApp manually.',
            },
            {
              when: 'Apr – Jun 2027',
              title: 'Sellers + MVP',
              text: 'Onboard 10–15 CAs / consultants as sellers; build MVP website.',
            },
            {
              when: 'Jul – Sep 2027',
              title: 'Beta launch',
              text: 'Launch beta in 1 city; get 50–100 orders.',
            },
            {
              when: 'Oct – Dec 2027',
              title: 'Scale',
              text: 'Add reviews, tracking and full marketplace features.',
            },
          ],
        },
      ],
    },
    {
      id: 'open-questions',
      number: 15,
      title: 'Open Questions',
      emoji: '❓',
      tagline: 'Decisions still to lock before building.',
      category: 'strategy',
      blocks: [
        {
          type: 'list',
          items: [
            'Who is the customer — new shop owners, startups, students, or all?',
            'Will you do the services yourself or bring CAs / consultants as sellers?',
            'First city — Kolkata, Mathura, or pan-India online?',
            'Which business type to map first — Coaching, Kirana, E-commerce, Cafe, or IT / Agency?',
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Next decision',
          text: 'Pick one niche and one business type to map first, then build the timeline + effort calculator for it.',
        },
      ],
    },
  ],
}

export const idea: Idea = ideaSchema.parse(rawIdea)

export const sections: IdeaSection[] = [...idea.sections].sort(
  (a, b) => a.number - b.number,
)

export function getSection(sectionId: string): IdeaSection | undefined {
  return sections.find((section) => section.id === sectionId)
}

export function getAdjacentSections(sectionId: string): {
  previous?: IdeaSection
  next?: IdeaSection
} {
  const index = sections.findIndex((section) => section.id === sectionId)
  if (index === -1) return {}
  return {
    previous: index > 0 ? sections[index - 1] : undefined,
    next: index < sections.length - 1 ? sections[index + 1] : undefined,
  }
}

export const categoryLabels: Record<IdeaSection['category'], string> = {
  strategy: 'Strategy',
  product: 'Product',
  operations: 'Operations',
  growth: 'Growth',
}

function blockText(block: Block): string {
  switch (block.type) {
    case 'paragraph':
    case 'quote':
      return block.text
    case 'list':
      return block.items.join(' ')
    case 'table':
      return [...block.headers, ...block.rows.flat()].join(' ')
    case 'cards':
      return block.items
        .map((item) =>
          [item.title, item.subtitle ?? '', item.body ?? '', ...(item.tags ?? [])].join(
            ' ',
          ),
        )
        .join(' ')
    case 'callout':
      return `${block.title ?? ''} ${block.text}`
    case 'steps':
      return block.items.map((item) => `${item.title} ${item.text}`).join(' ')
    case 'timeline':
      return block.items
        .map((item) => `${item.when} ${item.title} ${item.text}`)
        .join(' ')
    case 'stats':
      return block.items.map((item) => `${item.value} ${item.label}`).join(' ')
  }
}

export function sectionSearchText(section: IdeaSection): string {
  return [
    section.title,
    section.tagline,
    section.id,
    ...section.blocks.map(blockText),
  ]
    .join(' ')
    .toLowerCase()
}

export function sectionReadingMinutes(section: IdeaSection): number {
  const words = sectionSearchText(section)
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 180))
}
