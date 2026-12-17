import { roadmapPhaseSchema, type RoadmapPhase } from './schemas'

const rawPhases: RoadmapPhase[] = [
  {
    id: 'validate',
    when: 'Dec 2026 – Jan 2027',
    title: 'Validate',
    emoji: '🧪',
    summary:
      'Talk to 20 new shop owners and startups in Kolkata and Mathura. Test the zero-effort promise, map the first niche and price it.',
    focus: [
      '20 owner interviews across 5 business types',
      'Map the first niche: coaching institutes',
      'Price-test 3 package options on WhatsApp',
    ],
    milestones: [
      { id: 'm1', label: 'Interview 20 owners' },
      { id: 'm2', label: 'Finish 5 process maps' },
      { id: 'm3', label: 'Confirm niche and pricing' },
      { id: 'm4', label: 'Sign first 2 pilot customers' },
    ],
    kpis: ['20 interviews completed', '2 pilot customers signed'],
  },
  {
    id: 'landing-page',
    when: 'Feb – Mar 2027',
    title: 'Landing page',
    emoji: '🖥️',
    summary:
      'Launch the landing page with 5 packages, add payment links and take orders on WhatsApp manually.',
    focus: [
      'Landing page with 5 fixed packages',
      'Razorpay / PhonePe payment links',
      'WhatsApp order and update workflow',
    ],
    milestones: [
      { id: 'm1', label: 'Publish landing page' },
      { id: 'm2', label: 'Add payment links' },
      { id: 'm3', label: 'Take first 10 paid orders' },
      { id: 'm4', label: 'Set up order tracker sheet' },
    ],
    kpis: ['Landing page live', '10 paid orders'],
  },
  {
    id: 'sellers-mvp',
    when: 'Apr – Jun 2027',
    title: 'Sellers + MVP',
    emoji: '🤝',
    summary:
      'Onboard 10–15 CAs and consultants as sellers, and build the first MVP website with live tracking.',
    focus: [
      'Onboard 10–15 seller professionals',
      'Build the buyer MVP with Timeline Tracker',
      'Standard Timeline Database v1',
    ],
    milestones: [
      { id: 'm1', label: 'Onboard 15 professionals' },
      { id: 'm2', label: 'Publish MVP website' },
      { id: 'm3', label: 'Launch Timeline Tracker v1' },
      { id: 'm4', label: 'Standardise seller payouts' },
    ],
    kpis: ['15 sellers onboard', 'MVP live'],
  },
  {
    id: 'beta',
    when: 'Jul – Sep 2027',
    title: 'Beta launch',
    emoji: '🚀',
    summary:
      'Launch beta in one city, add the Document Vault and Consultant Chat, and prove the promise with 50–100 orders.',
    focus: [
      'Run beta in one city',
      'Add Document Vault and Consultant Chat',
      'Collect reviews and seller ratings',
    ],
    milestones: [
      { id: 'm1', label: 'Open beta in 1 city' },
      { id: 'm2', label: 'Ship Document Vault' },
      { id: 'm3', label: 'Complete 50 orders' },
      { id: 'm4', label: 'Publish first 20 reviews' },
    ],
    kpis: ['50–100 orders', '4.8 average rating'],
  },
  {
    id: 'scale',
    when: 'Oct – Dec 2027',
    title: 'Scale',
    emoji: '📈',
    summary:
      'Add reviews, full tracking and marketplace features, and copy the system to new niches.',
    focus: [
      'Full marketplace with seller dashboards',
      'Admin panel for commission and quality',
      'Expand to cafes, boutiques and e-commerce',
    ],
    milestones: [
      { id: 'm1', label: 'Launch seller dashboard' },
      { id: 'm2', label: 'Launch admin panel' },
      { id: 'm3', label: 'Expand to 3 new niches' },
      { id: 'm4', label: 'Go live in 10 cities / pan-India online' },
    ],
    kpis: ['3 niches live', 'Full marketplace features'],
  },
]

export const roadmapPhases: RoadmapPhase[] = roadmapPhaseSchema
  .array()
  .parse(rawPhases)

export function milestoneKey(phaseId: string, milestoneId: string): string {
  return `${phaseId}:${milestoneId}`
}

export const roadmapMilestoneKeys: string[] = roadmapPhases.flatMap((phase) =>
  phase.milestones.map((milestone) => milestoneKey(phase.id, milestone.id)),
)
