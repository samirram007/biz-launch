import { planBuilderDataSchema, type PlanBuilderData } from './schemas'

const rawPlanBuilder: PlanBuilderData = {
  structures: [
    {
      id: 'proprietorship',
      name: 'Proprietorship',
      emoji: '🏪',
      bestFor: 'One owner running a local shop, tuition or service business.',
      liability: 'Unlimited personal liability',
      compliance: 'Lightest — basic GST and income tax',
      funding: 'Hard to raise equity or large loans',
      setupTime: '3–5 days',
    },
    {
      id: 'partnership',
      name: 'Partnership',
      emoji: '🤝',
      bestFor: '2–3 known partners sharing a shop, cafe or service business.',
      liability: 'Unlimited, joint and several',
      compliance: 'Low — deed + basic GST',
      funding: 'Limited; banks usually ask for collateral',
      setupTime: '5–7 days',
    },
    {
      id: 'llp',
      name: 'LLP',
      emoji: '⚖️',
      bestFor: 'Professional services and agencies that want low compliance.',
      liability: 'Limited to capital contributed',
      compliance: 'Moderate — annual filings',
      funding: 'Moderate; some investors prefer Pvt Ltd',
      setupTime: '7–10 days',
    },
    {
      id: 'pvt-ltd',
      name: 'Pvt Ltd',
      emoji: '🏢',
      bestFor: 'Startups planning investment, ESOPs or hiring at scale.',
      liability: 'Limited to shares held',
      compliance: 'Highest — board meetings, audits',
      funding: 'Best for equity investors and bank loans',
      setupTime: '7–10 days',
    },
  ],
  investments: [
    {
      id: 'starter',
      label: 'Test small',
      range: 'Under ₹25k',
      note: 'Services, WhatsApp or doorstep ideas you can test with your first 10 customers.',
    },
    {
      id: 'local',
      label: 'Set up a local unit',
      range: '₹25k–₹1L',
      note: 'Single shop, repair counter, tiffin kitchen or a small farm plot.',
    },
    {
      id: 'shop',
      label: 'Shop or small unit',
      range: '₹1L–₹5L',
      note: 'Rented shop, machinery, dairy or a small distribution route.',
    },
    {
      id: 'scale',
      label: 'Multi-unit / export',
      range: '₹5L+',
      note: 'Multiple units, cold chain, import/export lots or a small factory.',
    },
  ],
  presets: [
    {
      id: 'local-shop',
      name: 'Local shop starter',
      emoji: '🏪',
      description: 'Register, get GST + MSME and start billing with a website.',
      productIds: ['proprietorship', 'gst', 'licenses', 'accounting', 'website'],
    },
    {
      id: 'pvt-startup',
      name: 'Startup launch',
      emoji: '🚀',
      description: 'Pvt Ltd with GST, books, CRM and brand protection.',
      productIds: [
        'pvt-ltd',
        'gst',
        'accounting',
        'website',
        'crm',
        'trademark',
      ],
    },
    {
      id: 'exporter',
      name: 'Export ready',
      emoji: '🌐',
      description:
        'Business structure, GST, trademark and compliance for shipping goods.',
      productIds: [
        'partnership-llp',
        'gst',
        'trademark',
        'accounting',
        'website',
      ],
    },
    {
      id: 'digital-agency',
      name: 'Service / Agency',
      emoji: '💻',
      description: 'Registration, invoicing, CRM pipeline and books for services.',
      productIds: ['pvt-ltd', 'gst', 'accounting', 'crm', 'website'],
    },
  ],
}

export const planBuilderData: PlanBuilderData =
  planBuilderDataSchema.parse(rawPlanBuilder)
