# Freebuff task: Community as a social feed

Paste everything below the line into Freebuff or Claude Code. Where it conflicts with the two older FREEBUFF_COMMUNITY files, this one wins.

---

Redesign the BizLaunch Community page as a social community, like a mix of Reddit and a Facebook group. People come here to meet, discuss ideas, find business partners, raise funding, hire and get advice. Today /community is only a document upload page, and it feels empty.

Use the frontend-developer agent and the frontend-design skill for the UI, then backend-developer, then testing-agent.

## Before you start
Read knowledge.md, BUILD_PROGRESS.md, UI_MOTION_RESEARCH.md, FREEBUFF_COMMUNITY_FRONTEND.md and FREEBUFF_COMMUNITY_BACKEND.md. Also read the current community, answers, account and __root routes in apps/web, and the Community and Support modules in apps/api.

If Part 1 in BUILD_PROGRESS.md is not finished and approved, tell me and ask before starting.

This prompt changes the product design in the two FREEBUFF_COMMUNITY files. Where they conflict, follow this prompt. Keep their rules for privacy, AI, rate limits, investment safety, testing and accessibility. First update both files, including the API contract, and the Part 2 and Part 3 checklists in BUILD_PROGRESS.md. Then build from the updated contract.

## Groups
Start with six fixed groups. Users cannot create groups yet.
- Say hello: introduce yourself
- Ideas: share an idea and get feedback
- Find a partner: look for a co-founder or business partner
- Funding: ask for investment, or say you want to invest
- Hire and work: find people or offer your work
- Ask an expert: tax, legal, marketing and other questions

## Pages
- /community: main feed
- /community/g/{group}: one group's feed
- /community/new: create a post
- /community/{postId}: post and comments
- /community/members/{memberId}: public profile
- /community/messages: private chats, signed-in users only
- /community/documents: move the current document page here with all its features, and fix old links, including #document-{id} links

Use flat escaped route files. Do not create a community/ route folder or edit routeTree.gen.ts by hand. Add Community to the main header and remove it from More.

## Layout
- Desktop: groups on the left, feed in the middle, and a small right column with "Your profile", community rules and a link to documents.
- Mobile: one column, with groups as a horizontal scrolling row and an easy-to-reach Post button.
- Remove the big marketing heading. Use a short title and a "What do you want to share or ask?" box at the top, so people can start immediately.
- The feed must be visible on the first screen at 1440px and 360px.
- Match the approved BizLaunch colours and fonts. Do not copy Reddit's or Facebook's branding.

## Posts and comments
- A post card shows the group, author, city, time, title, short text, helpful count and comment count.
- Sort by New, Popular or Unanswered. Add search and a city filter. Keep these in the URL.
- Users can mark a post or comment as Helpful once, and undo it. No downvotes.
- Comments allow one level of replies.
- Users can edit and delete their own posts and comments, save posts, share a link, report content and block a member.
- Posts are text only in this version.

Extra fields by group:
- Find a partner: skills I have, skills I need, city or remote, time I can give
- Funding: looking for money or wanting to invest, stage, amount range, what the money is for
- Hire and work: hiring or available, skills, city or remote

## Profiles and private chat
- A profile has a display name, city, short bio, skills and "looking for". Never show email, phone or account ID. Do not label anyone "verified".
- "Connect" sends a request with a short message. A private one-to-one chat opens only after the other person accepts. Use this in place of the older "introductions" feature.
- Email addresses are shared only if a person chooses to type theirs in the private chat.
- Either person can block or report at any time. Blocking stops new messages.
- Chat is text only. Refresh messages by polling while the chat is open, and stop when the tab is hidden. Do not add WebSockets or public live chat rooms yet.
- Show in-app notifications for comments, replies, connection requests and messages.

## Funding rules
People may describe what they need and connect privately. Do not build payments, donations, investment commitments, share sales, return figures or investor ranking.

Show this on every funding post and on the funding form:
"BizLaunch only introduces people. We do not give investment advice, check claims or handle money. Do your own checks and speak to a CA or lawyer before you invest or accept money."

## Moderation
- Funding posts need admin approval before they are public.
- Other posts and comments go live immediately, with rate limits.
- Block phone numbers and email addresses in public posts and comments. Allow normal text such as "10-25 lakh" and "GST for 2026-27".
- Hide content automatically after reports from 3 different members, until an admin reviews it.
- In admin, add a review page for pending funding posts and reported content: approve, hide, restore, delete, and stop a member from posting. Admins can read a private message only if it was reported.

## AI helper
Keep the AI rules in the backend file, and offer three things:
- Help me write this post
- Find posts and people that match what I need
- Private moderation notes for admins
AI must never post, comment, message or approve anything by itself. Everything else must work when AI is off.

## Guests and empty groups
- Guests can read public posts, comments and profiles. Ask them to sign in when they post, comment, mark Helpful or connect, and keep their draft.
- An empty group shows 2 or 3 starter prompts that open the post form, for example "Tell us what business you want to start and in which city".
- Never create fake members, posts, comments or counts. Sample data is allowed only in local development, and must be labelled.

## Order of work
1. Update the two files and the checklist. Build the feed and post page with local sample data. Take screenshots at 360 and 1440px, then STOP for my approval.
2. Build the remaining frontend pages and admin UI.
3. Build the API: groups, posts, comments, Helpful, saves, profiles, connections, messages, notifications, blocks, reports and admin.
4. Connect the frontend and remove the sample data.
5. Add AI last. Ask me before making any paid AI call.

## Rules
- Use new migrations only. Do not reuse or change community_threads and community_spaces, which belong to the Answers page. Keep testimonials, existing comments and documents working.
- Never run migrate:fresh or delete local data. Use a separate test database.
- Never print or commit .env values. Do not commit, push or deploy.

## Done when
- php artisan test, pnpm typecheck and pnpm build pass.
- Tests cover guest access, wrong-user access, blocked members, private messages, hidden content and pending funding posts.
- This works in a browser: user A posts, user B comments and sends a connection request, A accepts, they chat, then B blocks A.
- Every page works at 360, 768, 960 and 1280px, by keyboard, and with loading, empty and error states.
- knowledge.md, apps/api/README.md and BUILD_PROGRESS.md are updated.
- The final report lists changed files, test results and anything not checked.
