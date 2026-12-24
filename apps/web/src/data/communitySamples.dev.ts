/**
 * SAMPLE DATA FOR LOCAL DESIGN WORK. Nobody here is real.
 * Loaded only when Vite runs in dev mode with VITE_COMMUNITY_MOCK=true, and
 * deleted when the community API is connected.
 */
import type {
  CommunityComment,
  CommunityPost,
  CommunityPostPage,
  CommunityReply,
} from './schemas'
import type { CommunityFeedFilters, HelpfulTarget } from '../lib/communityPosts'

const PER_PAGE = 8
const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 3_600_000).toISOString()
const person = (displayName: string) => ({
  memberId: `sample-${displayName.toLowerCase()}`,
  displayName,
})

type Seed = Pick<CommunityPost, 'title' | 'body' | 'city'> &
  Partial<Pick<CommunityPost, 'remote' | 'helpfulCount'>> & {
    by: string
    hours: number
  } & Pick<CommunityPost, 'group' | 'details'>

const seeds: Seed[] = [
  {
    group: 'find-a-partner',
    title: 'I can cook for 200 people. I need someone who can sell.',
    body: 'I have run a hostel kitchen for six years and want to start a lunch tiffin service for offices.\n\nI can handle the menu, buying and staff. I am looking for a partner who enjoys meeting office managers, taking orders and chasing payments. Equal partnership, and we both put in the same amount.',
    city: 'Kolkata',
    by: 'Mitali',
    hours: 2,
    helpfulCount: 14,
    details: {
      skillsHave: ['Bulk cooking', 'Kitchen staff', 'Food costing'],
      skillsNeed: ['Office sales', 'Collections'],
      timeCommitment: 'Full time from January',
    },
  },
  {
    group: 'ask-an-expert',
    title: 'Do I need GST if I only sell pickles at local fairs?',
    body: 'I make pickles at home and sell at three or four fairs a year in and around Mathura. A friend told me to register for GST for 2026-27, another says it is not needed at my size.\n\nI already have an FSSAI registration. What should I check before I decide?',
    city: 'Mathura',
    by: 'Rekha',
    hours: 5,
    helpfulCount: 6,
    details: null,
  },
  {
    group: 'funding',
    title: 'Looking for 5-25 lakh to add a second cold room',
    body: 'We store flowers for wedding decorators and turn customers away every season because the one cold room is full.\n\nThe money would pay for a second room and a backup generator. I can share our order book and electricity bills with anyone who is serious.',
    city: 'Kolkata',
    by: 'Arup',
    hours: 9,
    helpfulCount: 9,
    details: {
      side: 'seeking',
      stage: 'earning',
      amountRange: '5-25-lakh',
      purpose: 'Second cold room and a backup generator',
    },
  },
  {
    group: 'ideas',
    title: 'A repair van for mixers and fans that visits housing societies',
    body: 'Small appliances get thrown away because nobody wants to carry them to a shop. My idea is a van that parks inside a society one Sunday a month and repairs on the spot.\n\nWould your society allow it? What would you pay for a mixer repair at your gate?',
    city: 'Pune',
    by: 'Sameer',
    hours: 20,
    helpfulCount: 21,
    details: null,
  },
  {
    group: 'hire-and-work',
    title: 'Need a part-time accountant for a two-shop pharmacy',
    body: 'Daily sales entry, purchase bills and monthly GST filing with our CA. About ten hours a week. You should be comfortable with Tally and with calling suppliers when a bill is missing.',
    city: 'Lucknow',
    remote: true,
    by: 'Farhan',
    hours: 27,
    helpfulCount: 3,
    details: { side: 'hiring', skills: ['Tally', 'GST filing', 'Hindi'] },
  },
  {
    group: 'say-hello',
    title: 'Hello from a retired teacher starting a toy library',
    body: 'I taught for thirty years and now have a room full of wooden toys and puzzles. I want parents to borrow them for a week instead of buying plastic ones. Happy to hear from anyone who has run a lending business.',
    city: 'Mysuru',
    by: 'Lakshmi',
    hours: 31,
    helpfulCount: 17,
    details: null,
  },
  {
    group: 'funding',
    title: 'I want to invest in food businesses that already sell',
    body: 'I ran a packaging unit for years and would like to put money into one or two small food businesses. I prefer owners who already have regular customers and want help with packing and supply.',
    city: 'Ahmedabad',
    remote: true,
    by: 'Nilesh',
    hours: 48,
    helpfulCount: 11,
    details: {
      side: 'investing',
      stage: 'earning',
      amountRange: 'discuss',
      purpose: null,
    },
  },
  {
    group: 'hire-and-work',
    title: 'Product photographer, available on weekdays',
    body: 'I shoot jewellery, clothes and packaged food with natural light. I can travel within the city or work from samples you courier to me.',
    city: 'Jaipur',
    remote: true,
    by: 'Ishaan',
    hours: 70,
    details: {
      side: 'available',
      skills: ['Product photos', 'Editing', 'Catalogue layout'],
    },
  },
  {
    group: 'find-a-partner',
    title: 'Developer looking for someone who knows farming well',
    body: 'I can build the ordering app and handle deliveries data. I need a partner who understands how farmer groups sell vegetables, and who they trust.',
    city: null,
    remote: true,
    by: 'Kavya',
    hours: 96,
    helpfulCount: 8,
    details: {
      skillsHave: ['App development', 'Data'],
      skillsNeed: ['Farm supply', 'Local contacts'],
      timeCommitment: '15 hours a week',
    },
  },
  {
    group: 'ideas',
    title: 'Laundry pick-up only for paying guest houses',
    body: 'One fixed day per building, one price per bag. Fewer stops, less confusion. What have I missed?',
    city: 'Bengaluru',
    by: 'Tenzin',
    hours: 120,
    helpfulCount: 5,
    details: null,
  },
]

const replyBase = { helpfulCount: 0, isMine: false, markedHelpful: false }

const comments: Record<number, CommunityComment[]> = {
  1: [
    {
      ...replyBase,
      id: 101,
      parentId: null,
      author: person('Dev'),
      body: 'Start with one office tower and offer a free tasting day. Office managers talk to each other, so the second order is much easier than the first.',
      helpfulCount: 5,
      createdAt: hoursAgo(1.5),
      replies: [
        {
          ...replyBase,
          id: 102,
          parentId: 101,
          author: person('Mitali'),
          body: 'That is a good idea. I can manage a tasting for about 40 people.',
          createdAt: hoursAgo(1),
        },
      ],
    },
    {
      ...replyBase,
      id: 103,
      parentId: null,
      author: person('Sana'),
      body: 'Agree in writing who collects payments and what happens if one of you leaves.',
      helpfulCount: 8,
      createdAt: hoursAgo(0.6),
      replies: [],
    },
  ],
  4: [
    {
      ...replyBase,
      id: 104,
      parentId: null,
      author: person('Rohit'),
      body: 'Our society would allow it if you bring your own power and clear the waste.',
      createdAt: hoursAgo(12),
      replies: [],
    },
  ],
}

function commentCount(id: number): number {
  return (comments[id] ?? []).reduce(
    (sum, comment) => sum + 1 + comment.replies.length,
    0,
  )
}

const posts = seeds.map(({ by, hours, ...seed }, index) => ({
  remote: false,
  helpfulCount: 0,
  ...seed,
  id: index + 1,
  excerpt: seed.body.replace(/\s+/g, ' ').slice(0, 280),
  author: person(by),
  commentCount: 0,
  isMine: false,
  markedHelpful: false,
  createdAt: hoursAgo(hours),
})) as CommunityPost[]

const withCount = (post: CommunityPost): CommunityPost => ({
  ...post,
  commentCount: commentCount(post.id),
})

const pause = () => new Promise((resolve) => setTimeout(resolve, 250))

export async function listSamplePosts(
  filters: CommunityFeedFilters,
): Promise<CommunityPostPage> {
  await pause()
  const q = filters.q?.toLowerCase()
  const city = filters.city?.toLowerCase()
  const found = posts.map(withCount).filter((post) => {
    if (filters.group && post.group !== filters.group) return false
    if (city && !post.city?.toLowerCase().includes(city)) return false
    if (q && !`${post.title} ${post.body}`.toLowerCase().includes(q))
      return false
    return filters.sort !== 'unanswered' || post.commentCount === 0
  })
  if (filters.sort === 'popular') {
    found.sort(
      (a, b) =>
        b.helpfulCount + b.commentCount - (a.helpfulCount + a.commentCount),
    )
  }
  const page = filters.page ?? 1
  return {
    data: found.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    meta: {
      page,
      perPage: PER_PAGE,
      total: found.length,
      lastPage: Math.max(1, Math.ceil(found.length / PER_PAGE)),
    },
  }
}

export async function getSamplePost(id: number): Promise<CommunityPost> {
  await pause()
  const post = posts.find((item) => item.id === id)
  if (!post) throw new Error('There is no sample post with this number.')
  return withCount(post)
}

export async function listSampleComments(
  postId: number,
): Promise<CommunityComment[]> {
  await pause()
  return structuredClone(comments[postId] ?? [])
}

let nextCommentId = 900

export async function addSampleComment(
  postId: number,
  payload: { body: string; parentId?: number },
): Promise<void> {
  await pause()
  const reply: CommunityReply = {
    ...replyBase,
    id: nextCommentId++,
    parentId: payload.parentId ?? null,
    author: person('You'),
    body: payload.body,
    isMine: true,
    createdAt: new Date().toISOString(),
  }
  const list = (comments[postId] ??= [])
  const parent = list.find((comment) => comment.id === payload.parentId)
  if (parent) parent.replies.push(reply)
  else list.push({ ...reply, replies: [] })
}

export async function setSampleHelpful(
  target: HelpfulTarget,
  helpful: boolean,
) {
  await pause()
  const item =
    target.type === 'post'
      ? posts.find((post) => post.id === target.id)
      : (comments[target.postId] ?? [])
          .flatMap((comment) => [comment, ...comment.replies])
          .find((comment) => comment.id === target.id)
  if (!item) throw new Error('There is no sample item with this number.')
  if (item.markedHelpful !== helpful) {
    item.markedHelpful = helpful
    item.helpfulCount += helpful ? 1 : -1
  }
  return { markedHelpful: item.markedHelpful, helpfulCount: item.helpfulCount }
}
