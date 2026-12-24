# Freebuff task 1 of 2: Community page (frontend)

Run this first. Then run `FREEBUFF_COMMUNITY_BACKEND.md`. Paste everything below the line into Freebuff or Claude Code.

---

Build the BizLaunch **Community** as a social feed and put it in the main header. People come here to meet, discuss ideas, find partners, raise funding, hire and ask experts. `FREEBUFF_COMMUNITY_SOCIAL.md` is the product spec and wins if this file differs from it. Use the `frontend-developer` agent, then `testing-agent`.

For the design, use the `frontend-design` skill. If it is not installed, read and follow `~/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md`.

This task is the web and admin UI only. Do not change `apps/api`. A backend engineer builds the API and the AI next, using the contract at the end of this file, so follow that contract exactly.

## Read first

- `knowledge.md`, `idea.md`, `.agents/frontend-developer.ts`
- `UI_MOTION_RESEARCH.md`, if it exists: follow its approved visual direction
- `apps/web/src/routes/__root.tsx`, `community.tsx`, `answers.tsx`, `account.tsx`
- `apps/web/src/lib/community.ts`, `lib/queries.ts`, `lib/api.ts`, `components/SupportForm.tsx`, `components/AuthPanel.tsx`
- `apps/admin/src/App.tsx`, `lib/nav.ts`, `pages/ReviewsPage.tsx`

## What exists today

- Built: `/community`, `/community/g/{group}`, `/community/{postId}` with comments, and `/community/documents` (the old document page, moved). They use the contract below. The API does not exist yet.
- The Answers page shows "community spaces" and "threads". They are separate seeded content. Leave them alone.
- The app has no AI features yet.

## Routes

| URL | Purpose | Access |
|---|---|---|
| `/community` | Main feed | Public |
| `/community/g/{group}` | One group's feed | Public |
| `/community/new` | Create a post | Anyone can open it; sign in to submit |
| `/community/{postId}` | Post and comments | Public to read; sign in to comment or mark Helpful |
| `/community/members/{memberId}` | Public profile and "Connect" | Public to read; sign in to connect |
| `/community/messages` | Private chats and connection requests | Signed in |
| `/community/documents` | Shared documents | Same as before the move |

- Use flat escaped route files such as `community_.documents.tsx`, `community_.g.$group.tsx` and `community_.$postId.tsx`. Do not create a `community/` folder. A similar folder broke the generated parent route for businesses.
- Never edit `routeTree.gen.ts` by hand.
- Post ids are numbers. Any other word after `/community/` that has no route shows the 404 page.
- `/community#document-{id}` redirects to `/community/documents#document-{id}`.
- Add static new pages to the sitemap generator. Add the group pages when they have real posts.

## Header

- Add **Community** to `primaryNav` and to the main `menuLinks` in `__root.tsx`, and remove it from `moreLinks`. Keep it in the footer.
- The desktop nav appears at 960px and will now have six links plus More. Check 960, 1024 and 1280px, signed in and signed out. If it does not fit on one line, reduce the gaps or move one less important link into More. Do not let it wrap or overflow.
- The link must look active on all `/community` pages.

## Groups

Six fixed groups. Users cannot create groups yet.

| id | Name | Extra fields |
|---|---|---|
| `say-hello` | Say hello | None |
| `ideas` | Ideas | None |
| `find-a-partner` | Find a partner | Skills I have, skills I need, city or remote, time I can give |
| `funding` | Funding | Looking for money or wanting to invest, stage, amount range, what the money is for |
| `hire-and-work` | Hire and work | Hiring or available, skills, city or remote |
| `ask-an-expert` | Ask an expert | None |

## Feed

- Desktop: groups on the left, feed in the middle, and a small right column with "Your profile", the rules and a link to documents. Mobile: one column, with groups as a scrolling row.
- A short title and a "What do you want to share or ask?" box come first. No marketing hero. The feed must be visible on the first screen at 1440px and 360px.
- A post shows the group, author, city, time, title, short text, helpful count and comment count.
- Sort by New, Popular or Unanswered. Keep `sort`, `q`, `city` and `page` in the URL, validated with Zod.
- An empty group shows 2 or 3 starter prompts that open the post form.

## Create a post

- Fields: group, title, text, city (optional), remote yes/no, and the extra fields of the group. Posts are text only.
- Offer **Help me write this post** (AI). It fills the form but never submits it.
- Guests can fill in the form. When they submit, ask them to sign in and keep the draft in `sessionStorage` under `bizlaunch.community.draft.v1`, validated with Zod when read.
- Funding posts wait for admin approval. Say so before and after submitting. Other posts go live at once.
- Warn people not to put phone numbers, email addresses, bank details, PAN or Aadhaar numbers in a post.
- When the form exists, enable the box on the feed, link the starter prompts to it and add an easy-to-reach Post button on phones.

## Post page

- Show the full post, its extra fields, Helpful, Copy link and comments with one level of replies.
- Helpful can be marked once and undone. No downvotes. People cannot mark their own words.
- Guests are asked to sign in when they comment or mark Helpful. Comment drafts stay in `sessionStorage` under `bizlaunch.community.comment-draft.v1`.
- Still to build: edit and delete own posts and comments, save, report, and block a member.

## Profiles, connections and messages

- A profile has a display name, city, short bio, skills and "looking for". Never show email, phone or account ID. Do not label anyone "verified".
- **Connect** sends a short message. A private one-to-one chat opens only after the other person accepts. This replaces the older introductions.
- Either person can block or report at any time. Blocking stops new messages.
- Chat is text only. Poll while the chat is open and stop when the tab is hidden.
- Show in-app notifications for comments, replies, connection requests and messages.

## Funding safety text

Show this on every funding post and on the funding form:

> BizLaunch only introduces people. We do not give investment advice, check claims or handle money. Do your own checks and speak to a CA or lawyer before you invest or accept money.

Do not build payments, donations, investment commitments, share sales, return figures or investor ranking. Do not call anyone "verified".

## Admin

Add a **Community review** page to `specialNav` with pending funding posts and reported content: approve, reject (with a reason), hide, restore, delete, and stop a member from posting. Show the number of reports and the AI's moderation note, labelled as a suggestion. A person always decides. Admins can read a private message only if it was reported. Use the existing Sheet selector, not native `<select>`.

## When the AI is off or fails

Everything must work without AI: browsing, searching, posting, commenting and connecting.

- Guest uses an AI button: ask them to sign in and keep their text.
- `503`: "The AI helper is not available right now. You can still search or write a post yourself."
- `429`: tell the user to try again later.
- While waiting: show progress and disable the button. An answer may take several seconds.
- Treat AI text as plain text. Never render it as HTML.

## Working before the API exists

- Put hooks in `apps/web/src/lib/communityPosts.ts` and Zod schemas in `src/data/schemas.ts`. Components do not call Axios directly.
- Add development sample data behind `VITE_COMMUNITY_MOCK=true`. Allow it only when `import.meta.env.DEV` is true, keep it in one file (`src/data/communitySamples.dev.ts`), and label it as sample data on the page. The backend task deletes it.
- With the flag off and no API, pages show the normal error state with a retry. Never show invented posts, people, numbers or testimonials as real.

## Quality rules

- Loading, empty and error states for every list. Empty lists should invite the first post.
- Works at 360, 768, 960 and 1280px. Inputs 16px, touch targets at least 44px.
- Labels on all inputs, inline errors, `FormErrorSummary`, visible focus, and `aria-live` for AI results.
- Animation is short and respects reduced motion.
- Use the existing CSS tokens and `lucide-react`. No emoji as icons and no new UI framework.
- Do not show BizLaunch rupee prices. Amounts typed by users in their own posts are allowed.
- Do not commit, push or deploy.

## Done when

1. `pnpm typecheck` and `pnpm build` pass.
2. All new pages were checked in a browser with the sample data on, and with it off.
3. The header was checked at the widths above, and old document links still work.
4. `knowledge.md` covers the new routes, storage key and environment flag.
5. The final report lists changed files, test results, anything not checked, and any place the contract was unclear.

## API contract

Base path is `/api/v1`. JSON responses use camelCase inside `{ data }`; request bodies use snake_case, like the existing bookings API. Errors are `{ message }`, or `{ message, errors }` for 422. If you must change the contract, edit this section and say so in your report. The Zod version of the read types is in `apps/web/src/data/schemas.ts`.

### Posts and comments

```ts
type GroupId = 'say-hello' | 'ideas' | 'find-a-partner' | 'funding' | 'hire-and-work' | 'ask-an-expert'

type Author = {
  memberId: string            // public profile id, never the account id
  displayName: string
}

type PartnerDetails = {
  skillsHave: string[]        // up to 8, each up to 40
  skillsNeed: string[]        // up to 8, each up to 40
  timeCommitment: string | null  // up to 80
}
type FundingDetails = {
  side: 'seeking' | 'investing'
  stage: 'idea' | 'started' | 'earning' | 'growing' | null
  amountRange: 'under-5-lakh' | '5-25-lakh' | '25-lakh-1-crore' | 'over-1-crore' | 'discuss'
  purpose: string | null      // up to 300; required when side is 'seeking'
}
type WorkDetails = {
  side: 'hiring' | 'available'
  skills: string[]            // 1-8, each up to 40
}

type PostSummary = {
  id: number
  group: GroupId
  details: PartnerDetails | FundingDetails | WorkDetails | null  // decided by group
  title: string               // 8-120 characters
  excerpt: string             // plain text, up to 280, made by the server
  city: string | null         // up to 120
  remote: boolean
  author: Author
  helpfulCount: number
  commentCount: number        // visible comments and replies
  isMine: boolean             // false for guests
  markedHelpful: boolean      // false for guests
  createdAt: string           // ISO 8601
}
type Post = PostSummary & { body: string }  // 10-3000 characters, plain text

type Reply = {
  id: number
  parentId: number | null
  body: string                // 2-2000 characters, plain text
  author: Author
  helpfulCount: number
  isMine: boolean
  markedHelpful: boolean
  createdAt: string
}
type Comment = Reply & { replies: Reply[] }  // one level only, oldest first

type MyPost = Post & {
  status: 'live' | 'pending' | 'rejected' | 'hidden'
  rejectionReason: string | null
}
```

Post and comment ids are positive integers. `{ helpful }` below means `{ data: { markedHelpful: boolean, helpfulCount: number } }`.

| Method and path | Access | Purpose |
|---|---|---|
| `GET /community/posts?group=&sort=&q=&city=&page=` | Public | Live posts, 20 per page: `{ data: PostSummary[], meta: { page, perPage, total, lastPage } }`. `sort` is `new` (default), `popular` (helpful plus comments) or `unanswered` (no comments, newest first) |
| `GET /community/posts/{id}` | Public | One live post. Its author can also see it in any status. Otherwise 404 |
| `GET /community/posts/mine` | Signed in | `MyPost[]` |
| `GET /community/posts/saved` | Signed in | `PostSummary[]` |
| `POST /community/posts` | Signed in | Create: `{ group, title, body, city?, remote, details? }`, with snake_case keys in `details`. 201 with `MyPost`. Funding starts as `pending`, the rest as `live` |
| `PUT /community/posts/{id}` | Author | Edit. The group cannot change. Funding returns to `pending` |
| `DELETE /community/posts/{id}` | Author | Delete |
| `POST`, `DELETE /community/posts/{id}/helpful` | Signed in, not the author | Mark or undo: `{ helpful }`. Repeating a call changes nothing |
| `POST`, `DELETE /community/posts/{id}/save` | Signed in | Save or remove; 204 |
| `GET /community/posts/{id}/comments` | Public | `Comment[]`, oldest first |
| `POST /community/posts/{id}/comments` | Signed in | `{ body, parent_id? }`; 201 with `Reply`. `parent_id` must be a top-level comment on the same post |
| `PUT`, `DELETE /community/comments/{id}` | Author | `{ body }` to edit, or delete |
| `POST`, `DELETE /community/comments/{id}/helpful` | Signed in, not the author | Mark or undo: `{ helpful }` |

`/community/comments` is separate from the existing `/comments` API, which stays unchanged.

### Members, connections and messages

```ts
type Member = {
  memberId: string
  displayName: string         // 2-60
  city: string | null
  bio: string | null          // up to 400
  skills: string[]            // up to 8, each up to 40
  lookingFor: string | null   // up to 160
  isMe: boolean
  connection: 'none' | 'sent' | 'received' | 'connected'
}
type Connection = {
  id: number
  member: Author
  direction: 'sent' | 'received'
  message: string             // 20-500
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
}
type Chat = {
  id: number
  member: Author
  lastMessage: string | null
  unreadCount: number
  canSend: boolean            // false after either person blocks
  updatedAt: string
}
type Message = { id: number; body: string; isMine: boolean; createdAt: string }  // body 1-2000
type Notification = {
  id: number
  type: 'comment' | 'reply' | 'connection' | 'message'
  text: string
  path: string                // path inside the website
  readAt: string | null
  createdAt: string
}
```

| Method and path | Access | Purpose |
|---|---|---|
| `GET /community/members/{memberId}` | Public | `Member` |
| `GET /community/members/{memberId}/posts?page=` | Public | Live posts by this member, paginated like the feed |
| `GET`, `PUT /community/profile` | Signed in | Own `Member`: `{ display_name, city, bio, skills, looking_for }` |
| `POST /community/connections` | Signed in | `{ member_id, message }`; one open request per pair |
| `GET /community/connections?box=received\|sent` | Signed in | `Connection[]` |
| `PATCH /community/connections/{id}` | Receiver | `{ status: 'accepted' \| 'declined' }`. Accepting opens the chat |
| `GET /community/chats` | Signed in | `Chat[]` |
| `GET /community/chats/{id}/messages?after=` | Both members | Messages after an id, oldest first, up to 50. Marks them as read |
| `POST /community/chats/{id}/messages` | Both members | `{ body }`; 403 when blocked |
| `GET /community/notifications` | Signed in | `{ data: Notification[], meta: { unreadCount } }` |
| `POST /community/notifications/read` | Signed in | Mark all as read; 204 |
| `POST`, `DELETE /community/members/{memberId}/block` | Signed in | Block or unblock; 204 |
| `GET /community/blocks` | Signed in | `Author[]` |
| `POST /community/reports` | Signed in | `{ target_type: 'post' \| 'comment' \| 'member' \| 'message', target_id, reason }`, reason 5-500; one per person per target |

### Admin

`AdminItem` is `{ type: 'post' | 'comment' | 'message', id, group, author, title, body, status, reportCount, reportReasons: string[], aiFlag: 'ok' | 'check' | null, aiNote: string | null, createdAt }`. `group` and `title` are null when they do not apply.

| Method and path | Purpose |
|---|---|
| `GET /admin/community/review?tab=funding\|reported&page=` | Paginated `AdminItem[]`. Private messages appear only if reported |
| `PATCH /admin/community/posts/{id}` | `{ status: 'live' \| 'rejected' \| 'hidden', rejection_reason? }` |
| `PATCH /admin/community/comments/{id}` | `{ status: 'live' \| 'hidden' }` |
| `DELETE /admin/community/posts/{id}`, `/comments/{id}` | Delete |
| `POST`, `DELETE /admin/community/members/{memberId}/suspension` | Stop a member from posting, or allow it again |

### AI

```ts
type Draft = Pick<Post, 'group' | 'details' | 'title' | 'body' | 'city' | 'remote'>
// POST /community/ai/draft returns { data: Draft }
type MatchResult = {
  summary: string
  posts: Array<{ post: PostSummary; reason: string }>   // up to 5, may be empty
  members: Array<{ member: Member; reason: string }>    // up to 5, may be empty
  draft: Draft
}
```

| Method and path | Access | Purpose |
|---|---|---|
| `POST /community/ai/draft` | Signed in | `{ text, group? }`, text 10-2000 characters |
| `POST /community/ai/match` | Signed in | `{ text }`, 10-1000 characters |
