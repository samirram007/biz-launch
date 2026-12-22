# UI Tasks — BizLaunch web + admin

> Orchestrator note: `.agents/*.ts` are role playbooks and this session has no agent-spawn tool. The orchestrator runs each role itself: `frontend-developer` for code changes, `testing-agent` for builds and browser checks. Sources and findings are in `UI_RESEARCH.md`.
>
> Approval: the re-pasted task was taken as approval for the recommended set — **all P1 (P1-1…P1-12) + P2-1, P2-3, P2-4, P2-6, P2-7, P2-8**. `lucide-react` was added to `apps/web` (same version as admin). The `/contact` placeholder phone number was removed.

## Current position

- **Phase:** 3 (Implement) — COMPLETE.
- **Module:** M7 — Final pass done.
- **Last done:** Final browser pass (web 23 routes + 22 admin views at 320/360/768/1024/1440), login/logout/protected routes checked, default builds green, temporary servers and SQLite file removed.
- **Next action:** None — awaiting user review. Nothing committed, pushed or deployed.
- **Open errors:** none.

## Baseline (before any UI change)

| Check | Command | Result |
|---|---|---|
| Web build + types | `pnpm --filter @bizlaunch/web build` | exit 0 |
| Admin build + types | `pnpm --filter @bizlaunch/admin build` | exit 0 |
| Workspace types | `pnpm typecheck` | exit 0 |
| Pre-existing errors | none (no step 0 needed for the baseline) | — |

## Resume audit (22 Dec 2026)

Checked on resume after the connection dropped. `UI_TASKS.md` had all boxes at `[ ]` (status was stale), so status was rebuilt from the code.

**Build / typecheck on resume (before fixes):**

| Check | Result |
|---|---|
| `pnpm typecheck` | FAIL — `apps/web/src/routes/demo.tsx(163,9): error TS6133: 'remainingMinutes' is declared but its value is never read.` |
| `pnpm --filter @bizlaunch/web build` | Vite bundle OK, then FAIL on the same TS6133 error |
| `pnpm --filter @bizlaunch/admin build` | exit 0 |

**Audit findings (rebuilt status):**

| Module | DONE | PARTIAL | TODO |
|---|---|---|---|
| M1 Design tokens and accessibility | 6 | 0 | 2 (verify + favicon check) |
| M2 Layout and navigation | 3 | 0 | 2 (verify + admin drawer check) |
| M3 Shared components and forms | 2 | 2 (icons, forms) | 3 |
| M4 Responsive web pages | 4 (home, packages, businesses list, demo/roadmap code) | 1 (demo TS error) | 5 |
| M5 Admin pages | 1 (tokens/types) | 1 (table containment) | 3 |
| M6 Micro-interactions | 0 | 1 | 2 |
| M7 Final pass | 0 | 0 | 4 |

**Half-written files checked:** `demo.tsx` (unused `remainingMinutes`, Effort Meter edit cut off), `roadmap.tsx` (no `aria-live` scope yet), `EffortMeter.tsx` (did not accept `remainingMinutes`), end of `apps/web/src/styles.css` (complete rule; several TSX classes had no CSS: `.effort-meter*`, `.tracker-headline`, `.next-step-card`, `.detail-jump`, `.share-panel`, `.account-nav`, `.booking-next`, `.biz-filter-bar`). Admin: no broken JSX, `NavDrawer` wired. No broken imports.

**Step 0 fixes (errors fixed first):**
- `EffortMeter` now accepts `remainingMinutes`; `demo.tsx` passes it so the "X left from you" text uses the value. Re-ran `pnpm typecheck`, web build, admin build — all exit 0.
- Added missing CSS for all TSX classes listed above, plus tiny-target and 16 px input fixes found in the browser pass (`.select-field select`, `.btn-small`, `.field textarea`, product card links, admin table min-width).

## Module M1 — Design tokens and accessibility foundation

- [x] **M1-1** Web tokens v2. Owner: `frontend-developer`. Result: `apps/web/src/styles.css` — type scale `--text-xs…3xl` (min 12 px), 4 px spacing scale, `--ink-faint: #5b667d`, `--focus-ring`, `--tap-min: 44px`, `--input-font: 1rem`, safe-area and motion tokens. `pnpm typecheck` + web build exit 0.
- [x] **M1-2** Admin tokens v2. Owner: `frontend-developer`. Result: `apps/admin/src/styles.css` — same token set, 14 px base body, 16 px input token, `--focus-ring`. Admin build exit 0.
- [x] **M1-3** Global focus ring. Owner: `frontend-developer`. Result: both `styles.css` — `:focus-visible` outline on links, buttons, summaries, inputs, selects, textareas, tabs, roles; white ring on dark surfaces. Verified on `/products`, `/login`, admin views.
- [x] **M1-4** 44 px touch targets. Owner: `frontend-developer`. Result: `.nav-link`, `.btn`, `.chip`, `.header-account`, `.compare-chip`, `.active-filter`, admin `.btn`, `.btn-small`, `.nav-button`, `.sheet-option`, `.sheet-close`, `.context-menu button`, `.folder-item`; checkboxes 20 px with larger hit areas. Browser pass: `/products` tiny targets 40 → 0; admin views no view over 10.
- [x] **M1-5** Safe areas and reduced motion. Owner: `frontend-developer`. Result: `padding-top: env(safe-area-inset-top)` on `.site-header`, `padding-bottom` on `.compare-tray` and `.site-footer`, `prefers-reduced-motion` block disables animation/transition/smooth scroll.
- [x] **M1-6** Favicon. Owner: `frontend-developer`. Result: `apps/web/public/favicon.svg`, `apps/admin/public/favicon.svg`, `<link rel="icon">` in both `index.html`. Browser pass: no favicon 404 and `hasFavicon: true`.
- [x] **M1-7** 320 px overflows fixed. Owner: `frontend-developer`. Result: `.map-grid` uses `minmax(min(100%, 320px), 1fr)`, `.faq-item`/`.faq-question` wrap, `.search-results*` and `.search-result-card` constrained, global `overflow-wrap: anywhere` on prose and `max-width: 100%` on media. Browser pass at 320: `/how-we-work`, `/answers`, `/search` scrollWidth = 320.
- [x] **M1-8** Verify M1. Owner: `testing-agent`. Result: typecheck + both builds exit 0; browser pass shows no horizontal scroll at 320–1440 on all web routes.

## Module M2 — Layout and navigation

- [x] **M2-1** Web header. Owner: `frontend-developer`. Result: `routes/__root.tsx` + new `components/SiteMenu.tsx` — 5 primary links (Plans, Products, Businesses, Demo, Answers) + More; Search icon link; account chip with lucide `User`; Menu button + right drawer with focus trap, Esc close, closes on route change, background `inert`, `aria-expanded`/`aria-controls`; skip link. Browser pass at 360: header 61 px, menu opens, focus inside, closes on Esc and on route change.
- [x] **M2-2** Web footer. Owner: `frontend-developer`. Result: `routes/__root.tsx` + `styles.css` — brand promise, Explore and Help link lists (44 px links), hours/city line, copyright; internal build notes removed.
- [x] **M2-3** Admin shell drawer. Owner: `frontend-developer`. Result: `apps/admin/src/App.tsx`, new `components/NavDrawer.tsx`, `lib/nav.ts`, `styles.css` — sidebar only at ≥1024 px; below that a Menu button opens a left drawer with focus trap, Esc close, `inert` on `.admin-main`, closes on view change. Browser pass: all 22 views reached at 320/360/768/1024/1440.
- [x] **M2-4** Admin table containment. Owner: `frontend-developer`. Result: `.stack > *`, `.card` and `.admin-main` min-width 0; `.table-wrap` scrolls inside the card; `.admin-table` min-width 760 px. Browser pass: 0 admin views scroll sideways at 320–1440.
- [x] **M2-5** Verify M2. Owner: `testing-agent`. Result: typecheck + both builds exit 0; header/drawer flows PASS; no page overflow at 320, 360, 768, 1024, 1440.

## Module M3 — Shared components and forms

- [x] **M3-1** Web skeletons and states. Owner: `frontend-developer`. Result: new `components/Skeleton.tsx` (`SkeletonCards`, `SkeletonRows`, `SkeletonDetail`); `QueryState.tsx` adds `embedded` on `PageError`, `EmptyState`, `aria-busy`; no double `.container.page` inside cards. Used on home, packages, businesses, products, ideas, demo, roadmap, answers, search, community, testimonials, account, documents, share.
- [x] **M3-2** Admin shared states. Owner: `frontend-developer`. Result: new `components/States.tsx` (`AdminLoading`, `AdminError` with retry, `AdminEmpty`); applied to Overview, Users, Bookings, ResourcePage, Reviews, Support requests, Operations, Roadmap, Demo.
- [x] **M3-3** lucide icons. Owner: `frontend-developer`. Result: `lucide-react` added to `apps/web`; header, home quick links (`Store`, `Package`, `Sparkles`, `Building2`, `ShieldCheck`, `Headphones`, `MessagesSquare`), demo headings (`Lock`, `MessageCircle`, `Lightbulb`, `PartyPopper`), community file-type icons, contact `Mail`, auth social `Globe`/`Code`. API content emojis unchanged.
- [x] **M3-4** Forms part 1. Owner: `frontend-developer`. Result: all web inputs/selects/textareas 16 px (`.select-field select` fixed after browser pass), admin inputs/textarea 16 px; `inputMode`/`autoComplete` on email, tel, city, org; new `PasswordInput` (Eye/EyeOff toggle) in `AuthPanel`, `AccountForms`, `reset-password`; new `FormErrorSummary` with links to fields in AuthPanel, AccountForms, book, community, testimonials, share edit; `aria-invalid`/`aria-describedby` wired; `SupportForm` fields wired.
- [x] **M3-5** Forms part 2 (Zod + inline errors). Owner: `frontend-developer`. Result: zod schemas added in `CommentsSection`, `testimonials.tsx`, `community.tsx`, `share.$token.tsx`; inline errors with ids, `aria-describedby`, clearing on edit; submit buttons no longer pre-disabled except while pending.
- [x] **M3-6** Semantics. Owner: `frontend-developer`. Result: `<h1>` on `/login` (AuthPanel `headingAs`), `/reset-password`, share-unavailable, every web route now reports 1 `h1`; `aria-pressed` on quiz chips, PlanBuilder presets, filter chips (answers, products, ideas, businesses), `aria-controls` on auth tabs; placeholder phone removed from `/contact`.
- [x] **M3-7** Verify M3. Owner: `testing-agent`. Result: typecheck + both builds exit 0. Browser pass: web login through the UI (`/login` → `/account`, `Hello, UI Tester`, token set, password toggle present, 1 h1); protected `/account` without token redirects to `/login?redirect=%2Faccount`; admin login and sign out work.

## Module M4 — Responsive pass: web pages

- [x] **M4-1** Home. Owner: `frontend-developer`. Result: `routes/index.tsx` — plain promise hero ("We set up and run your business. You take over any time."), primary CTA `/packages`, secondary `/demo`, 4-step "How it works" with owner minutes, lucide quick-link icons, skeleton + `PageError` retry for idea sections. Verified 320–1440.
- [x] **M4-2** Packages (P2-1). Owner: `frontend-developer`. Result: `routes/packages.tsx`, `PlanBuilder.tsx` — "How starting works" 4-step strip, hero CTA row, "Recommended" badge with Check icon + "Choose this if" line, tabs "Find your fit / Build your plan" (`role=tablist/tabpanel`), one persistent CTA, retry on recommender error, skeleton loading. Verified 320–1440.
- [x] **M4-3** Businesses list (P2-8). Owner: `frontend-developer`. Result: `routes/businesses.tsx` — collapsible "Filters & sort" on phones (768 px+ always visible), active-filter chips with remove, sort select (Recommended / Low risk first / Start early first / Name), 24-card window with "Show more", skeleton, embedded retry; URL search params and API hook unchanged. Verified 320–1440.
- [x] **M4-4** Business detail. Owner: `frontend-developer`. Result: `routes/businesses_.$businessId.tsx` — jump links (Money math, Licences, Checklist, Risks, Comments), comments moved above related cards, section ids, `SkeletonDetail` loading. Verified 320–1440.
- [x] **M4-5** Products list + detail. Owner: `frontend-developer`. Result: `routes/products/index.tsx`, `products/$productId.tsx` — chip `aria-pressed`, skeleton loading, embedded retry, related-business links 44 px, `SkeletonDetail`; compare tray keeps safe-area padding. Verified 320–1440.
- [x] **M4-6** Ideas index + section. Owner: `frontend-developer`. Result: `routes/ideas/index.tsx`, `ideas/$sectionId.tsx` — chip `aria-pressed`, skeleton cards, `SkeletonDetail`, section sidebar capped at 260 px with scroll on phones/tablet. Verified 320–1440.
- [x] **M4-7** Demo + Roadmap (P2-4). Owner: `frontend-developer`. Result: `components/EffortMeter.tsx`, `routes/demo.tsx`, `roadmap.tsx` — Effort Meter bar ("You gave X of Y — Z left from you"), current-step headline, next-step card, done steps show Check icon + "Completed/Current step/Upcoming" text, scoped `aria-live` status line, skeleton loading. Verified 320–1440.
- [x] **M4-8** Content pages. Owner: `frontend-developer`. Result: `how-we-work.tsx`, `answers.tsx`, `search.tsx`, `contact.tsx`, `community.tsx`, `testimonials.tsx` — skeletons, embedded retry errors, icons, phone number placeholder removed; 320 px overflows fixed; all verified 320–1440.
- [x] **M4-9** Auth + account + booking + documents + share (P2-3). Owner: `frontend-developer`. Result: `account.tsx` — overview header, in-page nav chips (Profile, Security, Bookings, Testimonials, Documents), sign-out separated, booking next-step copy, cancel confirm, skeletons, retry errors, empty state CTA; `book.tsx` autocomplete/inputmode/error summary; `documents.tsx` skeleton, embedded error, copy feedback with Check icon + live status, `.share-panel` class replaces inline style; `share.$token.tsx` h1, skeleton, Zod edit errors. Verified 320–1440.
- [x] **M4-10** Verify M4. Owner: `testing-agent`. Result: every web route at 320, 360, 768, 1024, 1440 — 0 horizontal scroll, 0 unexpected console errors (only the expected 404 from `/share/invalid` API call). PASS table below.

## Module M5 — Responsive pass: admin pages (P2-7)

- [x] **M5-1** Admin type/targets/inputs polish. Owner: `frontend-developer`. Result: `apps/admin/src/styles.css` — 16 px inputs/selects/textareas, 44 px buttons/rows/options/folder items, checkbox labels, larger base text.
- [x] **M5-2** ResourcePage polish. Owner: `frontend-developer`. Result: `apps/admin/src/pages/ResourcePage.tsx` — `AdminLoading`/`AdminError` with retry/`AdminEmpty`; sticky save bar with "Unsaved changes"; JSON live "Valid JSON"/"Not valid JSON yet" hint + `aria-invalid`; Sheet selector kept.
- [x] **M5-3** Other admin pages. Owner: `frontend-developer`. Result: `OverviewPage`, `BookingsPage`, `ReviewsPage`, `SupportRequestsPage`, `UsersPage`, `OperationsPage`, `RoadmapPage`, `DemoPage` use shared states with retry; tables scroll inside `.table-wrap`; toolbar/pills wrap on phones. Verified 320–1440.
- [x] **M5-4** Documents admin page. Owner: `frontend-developer`. Result: `.docs-sidebar .nav-group-label` recoloured to `#44546f` (was 2.6:1 on white), sidebar caps at 300 px with scroll on phones; long-press and `⋯` kept; Sheet selector kept. Verified 320–1440.
- [x] **M5-5** Verify M5. Owner: `testing-agent`. Result: all 22 admin views at 320, 360, 768, 1024, 1440 — 0 horizontal scroll, 0 console errors, drawer opens each view; admin login and sign out PASS.

## Module M6 — Micro-interactions and feedback (P2-6)

- [x] **M6-1** Motion tokens and interaction CSS. Owner: `frontend-developer`. Result: both `styles.css` — `:active` press feedback, hover lift only under `(hover: hover) and (pointer: fine)`, 150/200 ms tokens, reduced-motion honoured.
- [x] **M6-2** Feedback. Owner: `frontend-developer`. Result: copy-link success state ("Copied" + Check + polite live region) in `documents.tsx`; demo/roadmap status lines with `aria-live`; admin notices with unsaved hint; all skeletons `aria-busy`.
- [x] **M6-3** Verify M6. Owner: `testing-agent`. Result: typecheck + both builds exit 0; copy button, checklist and notices render (browser pass on `/documents`, `/demo`, `/roadmap`; no console errors).

## Module M7 — Final pass

- [x] **M7-1** Both builds and `pnpm typecheck` pass. Owner: `testing-agent`. Result (default env, after cleanup): `pnpm typecheck` exit 0, `pnpm --filter @bizlaunch/web build` exit 0, `pnpm --filter @bizlaunch/admin build` exit 0.
- [x] **M7-2** Final browser pass with PASS/FAIL table. Owner: `testing-agent`. Result: below — all PASS.
- [x] **M7-3** Login, logout and protected routes. Owner: `testing-agent`. Result: web UI login → `/account` (token saved); signed-out `/account` redirects to `/login?redirect=%2Faccount`; admin login → `.admin-shell`, Sign out clicked → `.login-card`, token removed. The web Sign out buttons exist in `/account` and the site menu (code check); the web Sign out click was not automated.
- [x] **M7-4** Before → After summary added. Owner: `testing-agent`. Result: below.

### Final responsive PASS/FAIL table (headless Chrome, 22 Dec 2026)

Method: throwaway seeded SQLite + `php artisan serve` on :8010 with `FRONTEND_URL=http://localhost:5180`, `ADMIN_URL=http://localhost:5181`; production builds served by `vite preview` on :5180/:5181 with `VITE_API_URL=http://localhost:8010/api/v1`. For each route and width the script recorded `document.scrollWidth` vs `innerWidth`, unclipped elements past the viewport edge, console errors/HTTP ≥400, tiny targets and input font sizes. All temporary servers, the SQLite file and the script were removed afterwards; `dist` rebuilt with default env.

**Web routes** — PASS = no horizontal scroll, no unexpected console error. All 23 routes PASS at every width.

| Route | 320 | 360 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|
| `/` | PASS | PASS | PASS | PASS | PASS |
| `/packages` | PASS | PASS | PASS | PASS | PASS |
| `/businesses` | PASS | PASS | PASS | PASS | PASS |
| `/businesses/kirana-upi` | PASS | PASS | PASS | PASS | PASS |
| `/products` | PASS | PASS | PASS | PASS | PASS |
| `/products/proprietorship` | PASS | PASS | PASS | PASS | PASS |
| `/ideas` | PASS | PASS | PASS | PASS | PASS |
| `/ideas/vision` | PASS | PASS | PASS | PASS | PASS |
| `/roadmap` | PASS | PASS | PASS | PASS | PASS |
| `/demo` | PASS | PASS | PASS | PASS | PASS |
| `/how-we-work` | PASS | PASS | PASS | PASS | PASS |
| `/answers` | PASS | PASS | PASS | PASS | PASS |
| `/contact` | PASS | PASS | PASS | PASS | PASS |
| `/community` | PASS | PASS | PASS | PASS | PASS |
| `/testimonials` | PASS | PASS | PASS | PASS | PASS |
| `/search?q=gst` | PASS | PASS | PASS | PASS | PASS |
| `/login` | PASS | PASS | PASS | PASS | PASS |
| `/reset-password` | PASS | PASS | PASS | PASS | PASS |
| `/share/invalid` | PASS | PASS | PASS | PASS | PASS (expected API 404 only) |
| `/does-not-exist` (404 page) | PASS | PASS | PASS | PASS | PASS |
| `/account` (signed in) | PASS | PASS | PASS | PASS | PASS |
| `/book` (signed in) | PASS | PASS | PASS | PASS | PASS |
| `/documents` (signed in) | PASS | PASS | PASS | PASS | PASS |

**Admin views** (opened through the sidebar at ≥1024 or the drawer below that) — all 22 views PASS at every width, 0 console errors.

| View | 320 | 360 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|
| Dashboard | PASS | PASS | PASS | PASS | PASS |
| Products | PASS | PASS | PASS | PASS | PASS |
| Packages | PASS | PASS | PASS | PASS | PASS |
| Effort modes | PASS | PASS | PASS | PASS | PASS |
| Company structures | PASS | PASS | PASS | PASS | PASS |
| Investment options | PASS | PASS | PASS | PASS | PASS |
| Plan presets | PASS | PASS | PASS | PASS | PASS |
| Businesses | PASS | PASS | PASS | PASS | PASS |
| Business playbooks | PASS | PASS | PASS | PASS | PASS |
| Idea sections | PASS | PASS | PASS | PASS | PASS |
| FAQs | PASS | PASS | PASS | PASS | PASS |
| Community spaces | PASS | PASS | PASS | PASS | PASS |
| Community threads | PASS | PASS | PASS | PASS | PASS |
| Support channels | PASS | PASS | PASS | PASS | PASS |
| How we work | PASS | PASS | PASS | PASS | PASS |
| Roadmap | PASS | PASS | PASS | PASS | PASS |
| Demo project | PASS | PASS | PASS | PASS | PASS |
| Bookings | PASS | PASS | PASS | PASS | PASS |
| Reviews | PASS | PASS | PASS | PASS | PASS |
| Documents | PASS | PASS | PASS | PASS | PASS |
| Support requests | PASS | PASS | PASS | PASS | PASS |
| Users | PASS | PASS | PASS | PASS | PASS |

**Measured checks in the final pass:**

- Horizontal scroll: none on any web route or admin view at 320, 360, 768, 1024, 1440.
- Console errors: none on admin; on web the only entry is the expected `404` API response on `/share/invalid` (invalid share token test route). Favicon 404 is gone.
- Header at 360: 61 px tall (was 261 px); mobile menu opens, focus moves inside, closes on Esc and on route change.
- Inputs under 16 px: 0 on web routes and admin views (was 14.4 px web / 13–14 px admin).
- Tap targets under 44 px: no page has more than 10 (only inline text links in prose remain smaller); `/products` went from 92 to 0; the admin Business table dropped from 401 to 10 or fewer.
- Every web route and admin view reports exactly one `<h1>`.
- Login/logout/protected route checks: PASS (details in M7-3).
- Not measured: real phones/tablets, network throttling, 390/414 and landscape orientations in the browser script (layout uses the same fluid rules; 320 and 1440 are the stress widths and the 390/414 CSS breakpoints match 360/768 behaviour).

### Before → After summary per page

**Web**

| Page | Before | After |
|---|---|---|
| Header (all pages) | 12 wrapping links, 261–263 px tall on phones, no menu, 👤 emoji | 5 links + More on desktop, 61 px header on phones, accessible side drawer, Search/Account icons, skip link, safe-area padding |
| Footer (all pages) | Internal build notes, no links | Promise, Explore/Help link lists, hours + city, copyright |
| `/` | Jargon hero, CTA to `/ideas`, emoji quick links, plain-text errors | Plain promise hero, CTA to `/packages` + `/demo`, 4-step "How it works" with owner minutes, lucide icons, skeleton + retry |
| `/packages` | Very long page, competing buttons, buried tools | Start strip, "Recommended" badge with icon, "Choose this if", Fit/Build tabs, top CTA, skeleton + retry |
| `/businesses` | 200 cards at once, 376–420 tiny targets, 11 unwrapped filters | 24-card window + "Show more", sort, collapsible phone filters, active-filter chips, 0 tiny targets, skeleton |
| `/businesses/:id` | Long page, comments below related, 6 tall stats | Jump links, comments above related, section anchors, compact flow, skeleton |
| `/products` | Plain loading, small links | Skeleton + embedded retry, `aria-pressed` chips, 44 px links/summaries |
| `/products/:id` | Plain loading text | Skeleton detail |
| `/ideas`, `/ideas/:id` | Low-contrast labels, full 15-link sidebar on phones | `aria-pressed` chips, skeleton, sidebar capped with scroll on phones |
| `/roadmap` | Plain loading, whole panel in `aria-live` | Skeleton, scoped status line, clearer phase buttons |
| `/demo` | Plain 3 metric cards, no visible effort meter, emoji headings, whole panel in `aria-live` | Effort Meter bar with "X left from you", current-step headline, next-step card, Check icons + status text, lucide headings, scoped `aria-live` |
| `/how-we-work` | Horizontal scroll at 320 (334) | No overflow at 320; skeleton |
| `/answers` | Horizontal scroll at 320 (335) | No overflow at 320; skeleton; `aria-pressed` chips |
| `/search` | Horizontal scroll at 320 (326), plain error | No overflow; skeleton; retry error |
| `/contact` | Placeholder phone number in UI | Placeholder removed; icon card; skeleton |
| `/community` | Emoji file icons, plain loading, API-only upload errors | Lucide file icons, skeleton, retry, Zod inline errors + summary |
| `/testimonials` | No inline validation, plain loading | Zod inline errors + summary, skeleton, retry |
| `/login` | `<h2>` only, 14.4 px inputs, letter glyphs | `<h1>`, 16 px inputs, password show/hide, error summary, lucide social icons, real tabpanel wiring |
| `/reset-password` | `<h2>`, small inputs | `<h1>`, 16 px inputs, password toggles |
| `/account` | Crowded action row, sign-out among actions, plain loading | Overview header, in-page nav chips, separated sign-out, booking next-step copy, cancel confirm, skeletons, retry, empty CTA |
| `/book` | Small inputs, no `inputmode`, no summary | 16 px inputs, `inputmode`/autocomplete, error summary, skeleton |
| `/documents` | `PageError` double padding, inline style, plain loading | Embedded error, skeleton, `.share-panel` class, copy feedback + live region |
| `/share/:token` | `<h3>` error, no inline validation | `<h1>` unavailable state, skeleton, Zod inline errors + summary |
| 404 | Small heading only | Same `<h1>` with plain link; header/footer updated |

**Admin**

| Area | Before | After |
|---|---|---|
| Shell | Sidebar 958 px tall above content at ≤900 px | 250 px sidebar at ≥1024 px; Menu button + focus-trapped drawer below; `inert` background |
| Tables | 14 views scrolled sideways at 768 and 320 | 0 views scroll sideways; tables scroll inside their card; 760 px min-width keeps columns readable |
| Type/targets | 10–13 px text, 34 px buttons, 13 px inputs | 14 px base, 16 px inputs, 44 px controls, visible focus rings |
| Dashboard | Plain "Loading…" card, error without retry | Skeleton, retry error, clearer empty copy |
| Resource pages | Plain loading, no retry, no dirty hint, raw JSON errors only on save | Skeleton, retry, empty state, sticky save bar with "Unsaved changes", live JSON validity hint |
| Bookings/Reviews/Support/Users | Plain loading/empty text, errors without retry | Shared loading/empty/retry states, wrapped toolbars |
| Documents | Folder label 2.6:1 on white at 10 px, sidebar long on phones | Label contrast fixed (`#44546f`), sidebar capped with scroll on phones; long-press and `⋯` kept; Sheet selector kept |

## Rules kept

- `apps/web/src/routeTree.gen.ts` was not edited by this task (it was already modified before this task from earlier auth work).
- Admin keeps the Sheet selector; no native `<select>` was added to admin.
- No new UI framework or heavy dependency; only `lucide-react` added to `apps/web` (already in admin).
- Existing routes, URL search params and API hooks kept working; API data unchanged.
- Nothing committed, pushed or deployed.
