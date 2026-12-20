import { operationsPlaybookSchema, type OperationsPlaybook } from './schemas'

const rawPlaybook: OperationsPlaybook = {
  promise: [
    { value: '1', label: 'consultant chat for everything' },
    { value: '~15 min', label: 'typical chat reply (Mon–Sat)' },
    { value: '3–4 hrs', label: 'owner effort in the Setup phase' },
    { value: '21 days', label: 'typical launch promise' },
    { value: '30 days', label: 'background support after takeover' },
  ],
  transparency: [
    {
      area: 'Timeline',
      emoji: '📍',
      transparency:
        'A live Timeline Tracker — “Step 5 of 8 — GST Filed” — with the planned day, the actual day and a plain reason whenever a step slips.',
      priority:
        'Speed with clean filings. We never skip CA verification or rush a document just to move the progress bar faster.',
    },
    {
      area: 'Effort',
      emoji: '⏱️',
      transparency:
        'The Effort Meter shows your hours spent vs. remaining before you start, and updates after every owner action.',
      priority:
        'Your time first. We batch approvals, keep owner work capped at 3–4 hours in Setup and never call you just to “check in”.',
    },
    {
      area: 'Money',
      emoji: '₹',
      transparency:
        'Fixed package price, every inclusion and government fees listed before you pay. No add-on is added to your bill quietly.',
      priority:
        'No hidden charges and no surprise invoices. If scope changes, you get the price in writing first and can say no.',
    },
    {
      area: 'Documents',
      emoji: '📁',
      transparency:
        'The Document Vault marks every file Verified or Pending, with who uploaded it, when, and which step it unlocks.',
      priority:
        'Accuracy over speed. A CA/CS partner signs off every legal filing before it is marked complete in your view.',
    },
    {
      area: 'Decisions',
      emoji: '✅',
      transparency:
        'Every pending item shows an owner, a due date and a one-tap action — you can see exactly what is waiting on you.',
      priority:
        'Batch your decisions. We ask once, clearly, with options — not ten times a day through different people.',
    },
    {
      area: 'Exit',
      emoji: '🔓',
      transparency:
        'Handover Kit readiness is visible from day one: documents, logins, SOP book and training — with the date each was ready.',
      priority:
        'No lock-in. Takeover stays one click away at any point, even mid-package, and your accounts always stay in your name.',
    },
  ],
  operationSteps: [
    {
      step: '1',
      title: 'Owner raises a need',
      owner: 'Owner',
      system:
        'Consultant Chat turns the message into a task with a due date and shows it on the Timeline Tracker.',
      output: 'Task card with owner, due date and expected effort',
      cadence: 'Any time',
    },
    {
      step: '2',
      title: 'Process Manager plans it',
      owner: 'Business Process Manager',
      system:
        'Breaks the task into steps, assigns owner-effort minutes and locks the deadline for each step.',
      output: 'Step plan + Effort Meter update',
      cadence: 'Same day',
    },
    {
      step: '3',
      title: 'System assigns a professional',
      owner: 'CA / designer / developer',
      system:
        'Picks the best specialist from the hired network at a fixed per-task price. The owner is not disturbed.',
      output: 'Professional assigned with a deadline',
      cadence: 'Within 24 hrs',
    },
    {
      step: '4',
      title: 'Work happens in the background',
      owner: 'Hired professional network',
      system:
        'Uploads drafts, forms and documents to the Document Vault for review.',
      output: 'Draft or filing ready for review',
      cadence: 'By deadline',
    },
    {
      step: '5',
      title: 'CA / CS partner verifies',
      owner: 'In-house CA / CS partner',
      system:
        'Checks legal accuracy and marks each document Verified in the vault before the owner ever sees it.',
      output: 'Verified document + tracker update',
      cadence: 'Before owner sees it',
    },
    {
      step: '6',
      title: 'Owner approves in one tap',
      owner: 'Owner',
      system:
        'Shows only what needs a decision, then moves the tracker and records the effort used.',
      output: 'Step complete + report entry',
      cadence: 'At owner’s convenience',
    },
  ],
  rhythms: [
    {
      cadence: 'Daily',
      title: 'Morning dashboard sweep',
      items: [
        'Check every live order for stuck or late steps',
        'Reply to consultant chat within about 15 minutes',
        'Update tracker and Effort Meter',
        'Escalate any delayed filing by 4 PM',
      ],
    },
    {
      cadence: 'Weekly',
      title: 'Owner digest + review',
      items: [
        'Review pending owner decisions and batch them',
        'Friday progress summary on WhatsApp',
        'Check compliance deadlines for the next 30 days',
        'Reassign delayed tasks to a backup professional',
      ],
    },
    {
      cadence: 'Monthly',
      title: 'Month-end close',
      items: [
        'Accounting entries and bank reconciliation',
        'GST return filing',
        'Profit and cash-flow report to the owner',
        'Document Vault backup and index update',
      ],
    },
    {
      cadence: 'Quarterly',
      title: 'Business review',
      items: [
        'Compare actual vs planned launch time and cost',
        'Recommend the next service or savings opportunity',
        'Confirm takeover / continue readiness',
        'Collect owner feedback and rating',
      ],
    },
  ],
  researchTracks: [
    {
      id: 'process-research',
      title: 'Process research',
      emoji: '🗺️',
      method:
        'Shadow one launch per business type and map every step, document, OTP and signature required.',
      sample: '5 business types × 5 owners = 25 process maps',
      questions: [
        'Which steps need the owner physically present?',
        'What can run fully in the background?',
        'Where do applications usually get stuck?',
      ],
      status: 'In progress',
      progress: 45,
    },
    {
      id: 'effort-research',
      title: 'Effort research',
      emoji: '🎤',
      method:
        '20 owner interviews of 30–40 minutes each, ranking the most painful and most time-consuming tasks.',
      sample: '20 owners across Kolkata & Mathura',
      questions: [
        'What was most painful in starting the business?',
        'What took the most time?',
        'What would you pay to NOT do?',
      ],
      status: 'Starting Dec 2026',
      progress: 15,
    },
    {
      id: 'professional-research',
      title: 'Professional research',
      emoji: '🧮',
      method:
        'Cost-per-task and turnaround calls with CAs, CSs and agencies to design fixed-price seller payouts.',
      sample: '15 CAs, CSs and agencies',
      questions: [
        'What is the real CA cost per task?',
        'What turnaround time is realistic?',
        'Will they work at a fixed price per task?',
      ],
      status: 'Queued',
      progress: 10,
    },
    {
      id: 'timeline-research',
      title: 'Standard Timeline Database',
      emoji: '📚',
      method:
        'Track actual completion days for every licence and setup task across cities and states.',
      sample: 'Every task in the process engine',
      questions: [
        'What is the realistic fastest day count?',
        'Which day counts vary by state or city?',
        'Where does owner delay add extra days?',
      ],
      status: 'Building',
      progress: 30,
    },
  ],
  benchmarks: [
    { task: 'Pvt Ltd incorporation', days: '7–10 days', ownerEffort: '45 min' },
    { task: 'GST registration', days: '3–7 days', ownerEffort: '20 min' },
    { task: 'Bank account opening', days: '2–3 days', ownerEffort: '20 min' },
    { task: 'Business website', days: '5 days', ownerEffort: '30 min' },
    { task: 'MSME / Udyam registration', days: '1–3 days', ownerEffort: '10 min' },
    { task: 'Trademark filing', days: '5–7 days', ownerEffort: '15 min' },
    { task: 'FSSAI food license', days: '3–7 days', ownerEffort: '15 min' },
    { task: 'Municipal trade license', days: '5–10 days', ownerEffort: '20 min' },
  ],
  businessTypes: [
    {
      id: 'kirana',
      name: 'Kirana / Daily-needs shop',
      emoji: '🛒',
      timeline: '7–12 days',
      ownerEffort: '2.5 hrs',
      build: [
        'Proprietorship or partnership + GST',
        'Udyam (MSME) + current account',
        'POS billing + UPI QR + WhatsApp catalogue',
        'Google Business Profile and local posters',
      ],
      operate: [
        'Monthly GST + accounting',
        'Stock and credit (khata) reminders',
        'Festival offers on WhatsApp',
      ],
      takeover: [
        'SOP: billing, stock, khata',
        'Login vault: POS, GST, WhatsApp',
        '3-hour training: billing + GST basics',
      ],
    },
    {
      id: 'coaching',
      name: 'Coaching institute',
      emoji: '📚',
      timeline: '18–21 days',
      ownerEffort: '3.5 hrs',
      build: [
        'Registration + GST (if applicable)',
        'Admission CRM + fee receipts',
        'Website + Google Business Profile',
        'Batch and timetable SOPs',
      ],
      operate: [
        'Fee collection reminders',
        'Monthly accounting + GST',
        'Enquiry follow-ups and parent updates',
      ],
      takeover: [
        'SOP: admissions, fees, batches',
        'CRM + website logins',
        'Training: fees, GST filing, reports',
      ],
    },
    {
      id: 'ecommerce',
      name: 'E-commerce seller',
      emoji: '📦',
      timeline: '15–20 days',
      ownerEffort: '3 hrs',
      build: [
        'Company / GST + IEC if exporting',
        'Store on Shopify or WooCommerce',
        'Payment gateway + shipping pickup',
        'Barcode, SKU and returns SOP',
      ],
      operate: [
        'Order updates + returns handling',
        'GST returns + inventory reports',
        'Catalogue updates and ad support',
      ],
      takeover: [
        'SOP: packing, dispatch, returns',
        'Store, payment, shipping logins',
        'Training: orders, returns, GST',
      ],
    },
    {
      id: 'cafe',
      name: 'Cafe / Food outlet',
      emoji: '☕',
      timeline: '20–30 days',
      ownerEffort: '4 hrs',
      build: [
        'LLP / Pvt Ltd + GST',
        'FSSAI + municipal trade licence',
        'Brand pack + Google profile + website',
        'Billing POS + kitchen SOPs',
      ],
      operate: [
        'Daily sales and expense tracking',
        'Monthly GST + accounting',
        'Google reviews + Instagram calendar',
      ],
      takeover: [
        'SOP: kitchen, billing, hygiene',
        'Vendor list + price sheet',
        'Training: POS, GST, reports',
      ],
    },
    {
      id: 'it-agency',
      name: 'IT services / Agency',
      emoji: '💻',
      timeline: '10–18 days',
      ownerEffort: '3 hrs',
      build: [
        'Pvt Ltd or LLP registration',
        'GST + current account + invoicing',
        'Portfolio website + proposals',
        'CRM pipeline + contract templates',
      ],
      operate: [
        'Invoice reminders + billing',
        'GST + accounting + profit reports',
        'Lead follow-ups + case studies',
      ],
      takeover: [
        'SOP: sales-to-delivery handoff',
        'Client, domain and tool logins',
        'Training: proposals, billing, GST',
      ],
    },
  ],
}

export const operationsPlaybook: OperationsPlaybook =
  operationsPlaybookSchema.parse(rawPlaybook)
