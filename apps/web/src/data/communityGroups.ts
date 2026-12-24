import type { CommunityGroupId } from './schemas'

export interface CommunityGroup {
  id: CommunityGroupId
  /** Position in the fixed list, shown as the group's number. */
  number: string
  name: string
  description: string
  prompts: string[]
}

export const communityGroups: CommunityGroup[] = [
  {
    id: 'say-hello',
    number: '01',
    name: 'Say hello',
    description: 'Introduce yourself and what you are working on.',
    prompts: [
      'Tell us what business you want to start and in which city.',
      'Already running something? Say what you sell and who buys it.',
      'What is one thing you wish you had known before you started?',
    ],
  },
  {
    id: 'ideas',
    number: '02',
    name: 'Ideas',
    description: 'Share a business idea and get honest feedback.',
    prompts: [
      'Describe your idea in two lines. Who pays, and how often?',
      'Which part of your idea worries you the most?',
      'What would you test in the first two weeks?',
    ],
  },
  {
    id: 'find-a-partner',
    number: '03',
    name: 'Find a partner',
    description: 'Look for a co-founder or a business partner.',
    prompts: [
      'What are you good at, and what do you need someone else to do?',
      'How many hours a week can you give, and from which city?',
      'What should a partner know before they say yes?',
    ],
  },
  {
    id: 'funding',
    number: '04',
    name: 'Funding',
    description: 'Ask for investment, or say you want to invest.',
    prompts: [
      'What will the money pay for in the first six months?',
      'What have you already built, sold or tested?',
      'Want to invest? Say which stage and type of business suits you.',
    ],
  },
  {
    id: 'hire-and-work',
    number: '05',
    name: 'Hire and work',
    description: 'Find people for a job, or offer your own work.',
    prompts: [
      'What job needs doing, by when, and in which city?',
      'Looking for work? Describe the last job you did well.',
      'Is this a one-time task or something every month?',
    ],
  },
  {
    id: 'ask-an-expert',
    number: '06',
    name: 'Ask an expert',
    description: 'Tax, legal, marketing and other questions.',
    prompts: [
      'Ask one clear question, and say what you have tried so far.',
      'Which licence or registration are you unsure about?',
      'Tell us your business type and city so the answer fits.',
    ],
  },
]

export const communityGroupById = Object.fromEntries(
  communityGroups.map((group) => [group.id, group]),
) as Record<CommunityGroupId, CommunityGroup>

export const FUNDING_NOTICE =
  'BizLaunch only introduces people. We do not give investment advice, check claims or handle money. Do your own checks and speak to a CA or lawyer before you invest or accept money.'
