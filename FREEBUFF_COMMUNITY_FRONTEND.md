# Freebuff task 1 of 2: Community page (frontend)

Run this first. Then run `FREEBUFF_COMMUNITY_BACKEND.md`. Paste everything below the line into Freebuff or Claude Code.

---

Build a **Community** page for BizLaunch and put it in the main header. Anyone can come here to **hire** someone, get **consultancy**, or find **investment**. Use the `frontend-developer` agent, then `testing-agent`.

For the design, use the `frontend-design` skill. If it is not installed, read and follow `~/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md`.

This task is the web and admin UI only. Do not change `apps/api`. A backend engineer builds the API and the AI next, using the contract at the end of this file, so follow that contract exactly.

## Read first

- `knowledge.md`, `idea.md`, `.agents/frontend-developer.ts`
- `UI_MOTION_RESEARCH.md`, if it exists: follow its approved visual direction
- `apps/web/src/routes/__root.tsx`, `community.tsx`, `answers.tsx`, `account.tsx`
- `apps/web/src/lib/community.ts`, `lib/queries.ts`, `lib/api.ts`, `components/SupportForm.tsx`, `components/AuthPanel.tsx`
- `apps/admin/src/App.tsx`, `lib/nav.ts`, `pages/ReviewsPage.tsx`

## What exists today

- `/community` is a **document sharing** page. It is linked only from the More menu and the footer. Keep all of its features, but move them (see Routes).
- The Answers page shows "community spaces" and "threads". They are separate seeded content. Leave them alone.
- The app has no AI features yet.

## Routes

| URL | Purpose | Access |
|---|---|---|
| `/community` | New community home and list of posts | Public |
| `/community/new` | Create a post | Anyone can open it; sign in to submit |
| `/community/{postId}` | Post detail and "Request an introduction" | Public to read; sign in to send |
| `/community/documents` | The current document sharing page, moved | Same as today |

- Use flat escaped route files: `community_.new.tsx`, `community_.$postId.tsx`, `community_.documents.tsx`. Do not create a `community/` folder. A similar folder broke the generated parent route for businesses.
- Never edit `routeTree.gen.ts` by hand.
- Find every existing link to `/community`, including `#document-{id}` links from search results. Point document links to `/community/documents`.
- Link to the documents page from the new community home.
- Add the static new pages to the sitemap generator.

## Header

- Add **Community** to `primaryNav` and to the main `menuLinks` in `__root.tsx`, and remove it from `moreLinks`. Keep it in the footer.
- The desktop nav appears at 960px and will now have six links plus More. Check 960, 1024 and 1280px, signed in and signed out. If it does not fit on one line, reduce the gaps or move one less important link into More. Do not let it wrap or overflow.
- The link must look active on all `/community` pages.

## Community home

Someone new should understand the page and start within a few seconds.

1. **Heading and one line of text.** For example: "Find people to build your business with". Use plain words.
2. **Three clear choices:**
   - **Hire**: find a person or team for a job
   - **Consultancy**: get advice from an expert such as a CA, CS, lawyer or marketer
   - **Investment**: meet investors, or meet founders looking for one
3. **Ask box (AI helper).** One text box: "Tell us what you need". Example: "I need a CA in Kolkata to file GST for my shop." The result shows:
   - a short summary of what was understood
   - up to 5 matching posts, each with one line on why it matches
   - a **Use this to create a post** button that opens `/community/new` with a draft filled in
   - a small "Written by AI. Please check before posting." label
4. **List of posts** with filters and search.
5. **How it works**, in three short steps: post, get introduced, agree the terms yourselves.

Each category has two sides, and every post shows its side clearly:

| Category | `need` | `offer` |
|---|---|---|
| hire | I want to hire | I am available for work |
| consultancy | I need advice | I give advice |
| investment | I am looking for investment | I want to invest |

Keep category, side, city, search and page in the URL search params, validated with Zod.

## Create a post

- Fields: category, side, title, description, city (optional), remote yes/no, skills or topics (up to 8), budget note (optional).
- For investment, also: business stage and amount range, using the values in the contract.
- Offer **Help me write this** (AI). It fills the form but never submits it. The user can edit everything.
- Guests can fill in the form. When they submit, ask them to sign in and keep the draft in `sessionStorage` under `bizlaunch.community.draft.v1`, validated with Zod when read.
- After submitting, explain that the post is checked by the team before it goes public.
- Warn people not to put phone numbers, email addresses, bank details, PAN or Aadhaar numbers in a post.

## Post detail and introductions

- Show the post, author's first name, city, date and a **Request an introduction** button.
- The request is a short message. The author accepts or declines it.
- Contact details appear only after the author accepts, and only to those two people. Say this next to the button, before sending.
- Include **Report this post**.
- Do not show the introduction button on the user's own post.
- On `/account`, add **My posts** (with status, edit and close) and **Introductions** (received and sent, with accept and decline).

## Investment safety text

Show this on investment posts and on the investment form:

> BizLaunch only introduces people. We do not give investment advice, check claims or handle money. Do your own checks and speak to a CA or lawyer before you invest or accept money.

Do not build payments, share sales, public fundraising, return calculators or "guaranteed returns" wording. Do not call anyone "verified".

## Admin

Add a **Community posts** page to `specialNav`, with a status filter, approve, reject (with a reason), close and delete. Show the number of reports and the AI's moderation note, labelled as a suggestion. A person always decides. Use the existing Sheet selector, not native `<select>`.

## When the AI is off or fails

Everything must work without AI: browsing, searching, posting and introductions.

- Guest uses an AI button: ask them to sign in and keep their text.
- `503`: "The AI helper is not available right now. You can still search or write a post yourself."
- `429`: tell the user to try again later.
- While waiting: show progress and disable the button. An answer may take several seconds.
- Treat AI text as plain text. Never render it as HTML.

## Working before the API exists

- Put hooks in `apps/web/src/lib/communityPosts.ts` and Zod schemas in `src/data/schemas.ts`. Components do not call Axios directly.
- Add development sample data behind `VITE_COMMUNITY_MOCK=true`. Allow it only when `import.meta.env.DEV` is true, keep it in one file, and mark its posts as samples. The backend task deletes it.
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

Base path is `/api/v1`. JSON responses use camelCase inside `{ data }`; request bodies use snake_case, like the existing bookings API. Errors are `{ message }`, or `{ message, errors }` for 422. If you must change the contract, edit this section and say so in your report.

**Post**

```ts
type Post = {
  id: number
  category: 'hire' | 'consultancy' | 'investment'
  side: 'need' | 'offer'
  title: string               // 8-120 characters
  body: string                // 30-3000 characters
  city: string | null         // up to 120
  remote: boolean
  tags: string[]              // up to 8, each up to 40
  budgetNote: string | null   // up to 160
  investmentStage: 'idea' | 'started' | 'earning' | 'growing' | null
  amountRange: 'under-5-lakh' | '5-25-lakh' | '25-lakh-1-crore' | 'over-1-crore' | 'discuss' | null
  authorName: string          // first name only
  isMine: boolean
  createdAt: string
}
type MyPost = Post & {
  status: 'pending' | 'approved' | 'rejected' | 'closed'
  rejectionReason: string | null
}
type AdminPost = MyPost & {
  reportCount: number
  aiFlag: 'ok' | 'check' | null
  aiNote: string | null
}
```

`investment_stage` is accepted only for investment posts with side `need`. `amount_range` is accepted only for investment posts.

| Method and path | Access | Purpose |
|---|---|---|
| `GET /community/posts?category=&side=&city=&q=&page=` | Public | Approved posts, 12 per page: `{ data: Post[], meta: { page, perPage, total, lastPage } }` |
| `GET /community/posts/{id}` | Public | One approved post; its author can also see it in any status |
| `GET /community/posts/mine` | Signed in | `MyPost[]` |
| `POST /community/posts` | Signed in | Create, status `pending`; 201 |
| `PUT /community/posts/{id}` | Author | Edit; returns to `pending` |
| `POST /community/posts/{id}/close` | Author | Close |
| `POST /community/posts/{id}/reports` | Signed in | `{ reason }`, 5-500 characters; one per user per post |
| `POST /community/posts/{id}/introductions` | Signed in | `{ message }`, 20-1000 characters |
| `GET /community/introductions?box=received\|sent` | Signed in | Own introductions |
| `PATCH /community/introductions/{id}` | Post author | `{ status: 'accepted' \| 'declined' }` |
| `POST /community/ai/match` | Signed in | `{ text }`, 10-1000 characters |
| `POST /community/ai/draft` | Signed in | `{ text, category?, side? }`, text 10-2000 characters |
| `GET /admin/community/posts?status=&page=` | Admin | Paginated `AdminPost[]` |
| `PATCH /admin/community/posts/{id}` | Admin | `{ status, rejection_reason? }` |
| `DELETE /admin/community/posts/{id}` | Admin | Delete |

```ts
type Introduction = {
  id: number
  post: { id: number; title: string; category: Post['category'] }
  otherPersonName: string     // first name only
  message: string
  status: 'pending' | 'accepted' | 'declined'
  contact: { name: string; email: string } | null  // only when accepted
  createdAt: string
}
type Draft = {
  category: Post['category']
  side: Post['side']
  title: string
  body: string
  city: string | null
  remote: boolean
  tags: string[]
}
// POST /community/ai/match
type MatchResult = {
  summary: string
  matches: Array<{ post: Post; reason: string }>  // up to 5, may be empty
  draft: Draft
}
// POST /community/ai/draft returns { data: Draft }
```
