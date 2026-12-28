export const resourceGroups: Array<{ label: string; keys: string[] }> = [
  {
    label: 'Catalog',
    keys: ['products', 'packages', 'effort-modes'],
  },
  {
    label: 'Plan builder',
    keys: ['company-structures', 'investment-options', 'plan-presets'],
  },
  {
    label: 'Businesses',
    keys: ['businesses', 'business-playbooks'],
  },
  {
    label: 'Site content',
    keys: [
      'ideas',
      'faqs',
      'community-spaces',
      'community-threads',
      'support-channels',
    ],
  },
]

export const specialNav: Array<{ key: string; label: string }> = [
  { key: 'operations', label: 'How we work' },
  { key: 'roadmap', label: 'Roadmap' },
  { key: 'demo', label: 'Demo project' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'career-jobs', label: 'Careers: jobs' },
  { key: 'career-applicants', label: 'Careers: applicants' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'documents', label: 'Documents' },
  { key: 'support-requests', label: 'Support requests' },
  { key: 'users', label: 'Users' },
]
