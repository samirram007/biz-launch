# UI Research — BizLaunch web + admin

> Orchestrator note: the `.agents/*.ts` files are role definitions, and this session has no agent-spawn tool. The `research` role playbook was run by the orchestrator (read-only code audit + web research + headless-Chrome measurements). Baseline before any change: `pnpm --filter @bizlaunch/web build` exit 0, `pnpm --filter @bizlaunch/admin build` exit 0, `pnpm typecheck` exit 0 — no pre-existing build or type errors.

**Status:** Phase 1 report. Phase 2 (`UI_TASKS.md`) starts only after the P1/P2 list below is approved.

## How this audit was done

1. Read `styles.css` (web 5,275 lines, admin 1,067 lines), all `components/*`, the main web routes and the admin `App.tsx` + `pages/*`.
2. Measured the running apps in headless Chrome (CDP) at **320, 360, 768, 1024, 1440 px**. Because the local MariaDB on port 3307 is down (existing API on port 8000 returns 500 for DB-backed routes), a throwaway seeded SQLite database and temporary API + preview servers were used for the measurement only. Everything was removed afterwards. No app code was changed.
3. For every route the script recorded: document `scrollWidth` vs viewport width, visible elements past the viewport edge, header/nav/sidebar height, heading count, input font sizes, tap targets under 44×44 px, text contrast below WCAG AA, and console errors. A signed-in test user and the seeded admin account were used for protected pages.
4. Limitations: measured in Chrome emulation, not on a real phone; no network throttling; contrast results were verified by hand (gradient backgrounds produced false alarms, which are excluded below); admin views are React state, so they were opened by clicking the sidebar buttons.

---

## 1. Audit of the current UI

### 1.1 Global problems

| # | Problem | Evidence |
|---|---|---|
| G1 | **Muted text fails WCAG AA contrast.** `--ink-faint: #7b869b` measures **3.67:1** on white, **3.39:1** on `--bg` (#f4f6fb), **3.27:1** on `--surface-alt` and **3.20:1** on `--accent-soft`. AA needs 4.5:1. | `.result-count`, `.reading-time`, `.idea-number`, `.product-category`, `.stat-label`, `.form-note`, `.account-muted`, `.phase-pill`, `.biz-services-label` in `apps/web/src/styles.css`. |
| G2 | **Keyboard focus is mostly invisible.** Only 3 `:focus` rules (form fields, search input) and 1 `:focus-visible` rule (`.link-button`) exist. Buttons, nav links, chips, cards, `<summary>`, tabs and close buttons have no focus ring. | `grep focus apps/web/src/styles.css` → 11 matches, 3 are unrelated `.tp-board.focus-*`; same in `apps/admin/src/styles.css` (2 matches). WCAG 2.4.7 / 2.4.13 (2 px indicator, 3:1). |
| G3 | **Tap targets are below 44×44 px.** `.nav-link` is 33 px high on phones (37 px at ≥768), `.brand` 38 px, `.btn` ≈41 px, `.chip` ≈33 px, `.header-account` ≈35 px. Measured 14–24 undersized targets on home/login/account, 38 on `/packages`, **376–420 on `/businesses`** (chips, `<summary>`, links). Admin: 24–44 per view. | Script counts + `styles.css` lines 118–131 (`.nav-link`), 165–180 (`.btn`), 845–857 (`.chip`). WCAG 2.5.8 asks ≥24 px; Chrome form guidance recommends 44–48 px for this audience. |
| G4 | **Form controls are 14.4 px** (`font-size: 0.9rem`), so iOS Safari zooms the page when an input gets focus. All text inputs on the web app measured under 16 px (e.g. `/login` 2/2, `/book` 6/6, `/account` 5/5, `/documents` 3/3). Admin inherits ~13 px on most forms (How we work 7/7, Demo project 4/10). | `styles.css` `.form-field input…` line 2517; admin `.field input…` lines 286–298 (no font-size → inherits 13 px root/body). |
| G5 | **Emoji and text glyphs are used as UI icons.** Header account uses 👤; home quick links use 7 emojis; demo headings use 💡🔐💬🎉; auth social buttons use “G” and “⌥”; community file types use emoji. `lucide-react` is installed in admin only, not in web. (Content emojis that come from the API — product, package, business, phase — are data, not UI chrome.) | `apps/web/src/routes/__root.tsx:69`, `routes/index.tsx` (7), `routes/demo.tsx` (5), `routes/community.tsx` (7), `components/AuthPanel.tsx` (2), `apps/web/package.json` (no `lucide-react`), `apps/admin/package.json` (has it). |
| G6 | **No favicon → every page logs a console 404.** Measured on `/` and on every admin view: `Failed to load resource: 404`. Both `index.html` files have no `<link rel="icon">` and no `public/favicon.*`, so the browser requests `/favicon.ico`. | `apps/web/index.html`, `apps/admin/index.html`, `apps/web/public/` (no favicon). Breaks the “no console errors” finish check. |
| G7 | **No safe-area handling.** No `env(safe-area-inset-*)` anywhere. The fixed `.compare-tray` at the bottom overlaps the iPhone home indicator, and the sticky header has no top inset. | `apps/web/src/styles.css` `.compare-tray` line 1106, `.site-header` line 99. |
| G8 | **No reduced-motion handling.** `scroll-behavior: smooth`, transforms and transitions run for users who ask for less motion. No `@media (prefers-reduced-motion)`. | `styles.css` lines 35–37, 165–180. |
| G9 | **Design tokens are incomplete.** Colours and radii exist, but there is no type scale, spacing scale, focus-ring token, tap-target token or motion token; 65 font-size declarations are ≤0.7 rem; many colours are hard-coded (`#fff`, `#1d4ed8`, `#a9bce0`, `#ffcf6b`). | `apps/web/src/styles.css:1–30`; `apps/admin/src/styles.css:1–15` (no spacing/focus/motion tokens at all). |
| G10 | **Google Fonts is a render-blocking third party.** Average Indian networks will wait on `fonts.googleapis.com`. `display=swap` is present, which limits blocking. | `apps/web/index.html` preconnect + stylesheet. (P3: self-host.) |

### 1.2 Web pages

**Header (all pages).** 12 nav items + brand + auth action wrap inside a sticky header: measured **263 px tall at 320**, **261 px at 360**, **147 px at 768**, **105 px at 1024+**. On a phone the header takes about one third of the screen and stays on top while scrolling. There is no mobile menu. Active state is a light pill, fine.

**Footer (all pages).** Two lines: “Business Setup & Management Platform — idea workspace, 2027.” and “Structured notes rendered from a Zod-validated content model.” Reads like internal build notes. No links, no contact, no trust signals (`.site-footer`, `__root.tsx:82–89`).

| Page | Problems found |
|---|---|
| `/` Home | 6 long sections; primary blue CTA “Explore all 15 sections” goes to `/ideas` (internal concept notes) instead of plans/products/contact. Hero leads with “A Flipkart for business setup and management…” and eyebrow “India · Business setup OS · 2027” — jargon for first-time founders. Quick-link cards use emojis. Idea-sections error is plain text with no retry. Footer as above. Trust strip (“You own every account”, “Takeover any time”) is good and should stay. |
| `/packages` (Plans) | Very long page: 3 package cards → 3-step PlanBuilder → recommender quiz → effort-mode grid. Hierarchy does not say what to do first; every card has a “Book this package” primary button. Recommender chips and PlanBuilder preset chips have no `aria-pressed` (only colour). Loading state is a plain `<h3>`. Page length becomes ~2 screens of scroll on mobile with no section nav. |
| `/businesses` | 200 cards render at once with image, 3 metrics, why, first step, service chips, link and `<details>`-like content — **376–420 tap targets under 44 px**; filter bar has 8 chips + start-early + 3 native selects with no collapse on phones; no sorting; no “show more” (heavy on mid-range phones). Empty state with “Clear filters” is good. Result count uses the failing `--ink-faint`. |
| `/businesses/$businessId` | Good, rich page. Small problems: stat labels are 11 px and low contrast; comments are at the very bottom after 6 related cards; 6 stat cards stack tall on phones; aside CTA appears after the whole playbook; hero H1 includes an emoji (marked `aria-hidden`, fine). |
| `/products` | Filter + chips fine; compare tray is fixed bottom (safe-area issue, hint hidden at ≤720 px); compare button uses `title` for the limit message (not visible on touch); result count low contrast; product cards put `+ Compare` after the details link. |
| `/products/$productId` | Same detail pattern as business; clean. No issues found at the measured widths. |
| `/ideas` | Internal concept index. Works, same low-contrast labels and plain loading text. |
| `/ideas/$sectionId` | Sidebar with all 15 sections stacks above the article on phones (long before content) — no collapse. Breadcrumb links are low contrast (3.39:1). Tables scroll in `.table-wrap` (good). |
| `/roadmap` | Tracker metrics are plain numbers; progress bar has proper `role="progressbar"`. Loading plain text; “Source notes” low contrast; phase buttons short. Selected phase panel sits below the list on mobile. Save failure notice exists (good). |
| `/demo` | Timeline Tracker is a list + detail panel; Effort Meter is three plain metric cards (“Owner effort spent / remaining”) with no visual meter — the key feature is not visible at a glance. Section headings use emojis (💡🔐💬🎉). Step panel uses `aria-live="polite"` on a large region, which re-announces too much. |
| `/how-we-work` | **Horizontal scroll at 320 px: scrollWidth 334 vs 320** — `.map-grid` content is 320 px wide inside a 293 px column. Transparency board stacks correctly at ≤900. Long page with no section jump links. |
| `/answers` | **Horizontal scroll at 320 px: scrollWidth 335 vs 320** — `.faq-item` content is up to 321 px inside 291 px. Loading plain text; FAQ search state is not in the URL (refresh clears it). |
| `/contact` | Shows **“+91 90000 00000 · placeholder number until launch”** in the UI — a trust red flag; remove it or replace with a real channel before launch. Support form select is native (fine on web). 4/4 inputs under 16 px; `type=email` is set; no `inputmode` needed here. |
| `/community` | Page header uses `.page-head` (no PageHero) — fine. Dropzone is a `div[role=button]` that contains a hidden `<input type=file>`: nested interactive element and weak drag-only affordance. Upload form has no Zod validation or field-level errors; display name/description errors only come back from the API. Emoji file-type icons. Loading is plain text; error has no retry. |
| `/testimonials` | Rating picker works (`aria-pressed`). Form has no Zod field errors (only HTML `required`/`minLength` and a disabled button). “Your testimonials” has no loading state (shows “not written yet” while loading). |
| `/search` | **Horizontal scroll at 320 px: scrollWidth 326 vs 320** — `.search-results` content is 312 px inside 293 px. Error is plain text, no retry. Input 14.4 px; autofocus can bring up the keyboard on phones. |
| `/login` | No `<h1>` (AuthPanel uses `<h2>`). Tabs use `role=tab` with no `aria-controls`/`tabpanel`. Social buttons use “G”/“⌥”. Heading hierarchy and trust line missing. Inputs 14.4 px. |
| `/reset-password` | No `<h1>` (uses `<h2>`). Inputs 14.4 px. Invalid-link message is clear. |
| `/account` | Good forms (Zod + inline errors). Four action buttons in a row crowd on phones; “Sign out” sits among page actions. “My bookings” and “My testimonials” loading/error are plain text; error has no retry; empty booking state is text only (no button, though one exists above). |
| `/book` | Works behind `RequireAuth`; 6/6 inputs under 16 px; phone field has no `inputmode="tel"`; no step indicator; package options use emoji. |
| `/documents` | Upload/list/share panel works. Share panel uses an inline `style={{ marginTop: 12 }}`, its own native select and an error state that renders `PageError` (which includes `.container.page` padding) inside a card → double padding/spacing bug. Share list has no loading skeleton. |
| `/share/$token` | Preview and edit form work; invalid/expired state has no `<h1>` (uses `<h3>`); no responsive check failures measured. |
| 404 | Clear content, but `document.title` stays the home title (minor). |

### 1.3 Admin app

| Area | Problems found |
|---|---|
| **Shell / navigation** | Below 900 px the sidebar turns into a full-width dark block **958 px tall above the content** (measured at 320 and 768: main content starts at y=958). No menu button, no drawer, no focus trap, no Esc close. Sidebar groups + 22 buttons must be scrolled past to reach the page. At 1440 px the 250 px sticky sidebar is fine. |
| **Horizontal overflow** | `.stack` is a grid; cards expand to the table’s min-content width, so the page scrolls sideways instead of the table. At **768 px**: Products 903, Packages 954, Businesses 973, Idea sections 810, FAQs 821, Community threads 1058, Support channels 857 (all vs 768). At **320 px** most views overflow (Dashboard 338, Products 903, Packages 954, Businesses 973, Community threads 1058, Users 609, Documents 344, …). |
| **Typography & targets** | Nav group labels 10 px, muted text 12 px, buttons 13 px, tables 12–13 px. Buttons ≈34 px high; checkboxes small. 24–44 undersized targets per view. Inputs inherit 13 px (iOS zoom on admin forms). |
| **Top bar** | `.admin-topbar` is a flex row without wrap; at 320 px it grows to 78–152 px and the user chip wraps awkwardly. No page-level retry on query errors. |
| **Dashboard** | 8 stat cards stack fine; loading is a plain “Loading dashboard…” card; error is a notice without retry; no distinction between first-run empty and filtered empty. |
| **Content pages (ResourcePage)** | Good Sheet selector. Problems: overflow from tables (above), plain-text loading, no error retry, `+ New …` form renders above the list with no sticky actions. Complex fields are raw JSON textareas (demo/operations too). |
| **Bookings / Reviews / Support requests / Users** | Sheet selector kept. Small type and targets; tables overflow on small screens; `window.confirm` dialogs; no empty-state actions; User list row checkboxes < 44 px. |
| **Documents** | Folder sidebar + drag/drop + context menu + share panel. At 320 px the page overflows (344 vs 320); `.nav-group-label` on a white background measures **2.61:1 at 10 px** (folder label); touch long-press and `⋯` button exist (keep). |
| **Favicon** | Missing → 404 console entry on every view. |

### 1.4 Responsive audit (measured)

Web (document `scrollWidth` vs viewport; ✓ = no horizontal scroll, no element past the edge):

| Page | 320 | 360 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|
| Header (all pages) | ✗ 263 px tall | ✗ 261 px | ✗ 147 px | ✗ 105 px (2 rows) | ✗ 105 px (2 rows) |
| `/` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/packages` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/businesses` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/businesses/kirana-upi` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/products` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/products/:id` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/ideas` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/ideas/vision` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/roadmap` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/demo` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/how-we-work` | **✗ 334** | ✓ | ✓ | ✓ | ✓ |
| `/answers` | **✗ 335** | ✓ | ✓ | ✓ | ✓ |
| `/contact` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/community` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/testimonials` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/search?q=gst` | **✗ 326** | ✓ | ✓ | ✓ | ✓ |
| `/login`, `/reset-password`, `/share/invalid`, 404 | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/account`, `/book`, `/documents` (signed in) | ✓ | ✓ | ✓ | ✓ | ✓ |

Admin (views clicked in the sidebar; `scrollWidth` vs viewport):

| View | 320 | 768 | 1440 |
|---|---|---|---|
| Sidebar layout | **958 px tap before content** | **958 px tap before content** | ✓ 250 px sticky |
| Dashboard | **✗ 338** | ✓ | ✓ |
| Products | **✗ 903** | **✗ 903** | ✓ |
| Packages | **✗ 954** | **✗ 954** | ✓ |
| Effort modes | **✗ 640** | ✓ | ✓ |
| Company structures | **✗ 555** | ✓ | ✓ |
| Investment options | **✗ 544** | ✓ | ✓ |
| Plan presets | **✗ 499** | ✓ | ✓ |
| Businesses | **✗ 973** | **✗ 973** | ✓ |
| Business playbooks | **✗ 608** | ✓ | ✓ |
| Idea sections | (not opened in run 1) | **✗ 810** | ✓ |
| FAQs | **✗ 821** | **✗ 821** | ✓ |
| Community spaces | **✗ 753** | ✓ | ✓ |
| Community threads | **✗ 1058** | **✗ 1058** | ✓ |
| Support channels | **✗ 857** | **✗ 857** | ✓ |
| How we work / Demo project / Roadmap | ✓ | ✓ | ✓ |
| Bookings | ✗ 321 | ✓ | ✓ |
| Reviews / Support requests | ✓ | ✓ | ✓ |
| Documents | **✗ 344** | ✓ | ✓ |
| Users | **✗ 609** | ✓ | ✓ |

Console: every page was free of JS exceptions. The only console errors were the favicon 404 (all pages) and the expected 404 API response on `/share/nope`.

---

## 2. Best patterns and current guidance (sources)

### Accessibility and mobile-first foundations
- **WCAG 2.2 AA** — contrast ≥4.5:1 for normal text (SC 1.4.3), non-text contrast ≥3:1 for controls and focus state (SC 1.4.11), no two-dimensional scrolling at 320 CSS px (SC 1.4.10 Reflow), focus must not be hidden behind sticky content (SC 2.4.11), focus indicator at least a 2 px perimeter with 3:1 change (SC 2.4.13), targets ≥24 px or spaced (SC 2.5.8). Sources: [WCAG 2.2](https://www.w3.org/TR/WCAG22), [What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22), [Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Understanding 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast), [Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [Understanding 2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html), [Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
- **Mobile-first and fluid sizing** — base styles for phones, `min-width` queries for larger layouts; `clamp()` for fluid type with a rem part so zoom still works; the maximum should be no more than 2.5× the minimum. Sources: [Chrome — Responsive design](https://developer.chrome.com/docs/modern-web-guidance/guides/css/responsive-design), [web.dev — Learn Responsive Design](https://web.dev/learn/design), [MDN clamp()](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp).
- **Reduced motion** — respect `prefers-reduced-motion`; default to static and opt in to motion. Sources: [Chrome — Motion](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion), [WCAG technique C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39).
- **Forms** — single-column on phones, labels visible above the field, correct `type`/`autocomplete`/`inputmode`, controls at least 1 rem (16 px) so iOS does not zoom, tap targets ~48 px, hints and error messages next to the field. Sources: [Chrome — Forms](https://developer.chrome.com/docs/modern-web-guidance/guides/forms/forms), [web.dev — Form design basics](https://web.dev/learn/forms/design-basics), [GOV.UK Design System — Text input](https://design-system.service.gov.uk/components/text-input).
- **Loading, empty and error states** — skeletons match the final layout and stay under ~10 s; announce with `aria-busy` plus a status region; empty states say what will appear and how to add it; errors say what went wrong and how to fix it, without blame. Sources: [NN/g — Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens), [Chrome — Skeleton loading pattern](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/skeleton), [NN/g — Designing Empty States](https://www.nngroup.com/articles/empty-state-interface-design), [Agriculture Design System — Loading, empty and error states](https://design-system.agriculture.gov.au/patterns/loading-error-empty-states).

### Indian consumer apps and comparable business-setup products
- **Zomato order tracker** — a simpler tracker with conversational copy beat a detailed transparency view: 27% fewer orders needing support and 16% fewer cancellations in an A/B test. Lesson for Timeline Tracker: one clear current stage, plain words, next action. Source: [Zomato Order Tracker case study](https://www.tushardebnath.com/work/zomato).
- **PhonePe redesign** — “move fast, don’t break trust”: familiarity and predictable patterns build confidence. Lesson: keep calm, familiar controls; do not redesign for novelty. Source: [PhonePe Design — Move fast, don’t break trust](https://design.phonepe.com/stories/behind-phonepe-redesign).
- **CRED onboarding** — “one decision at a time”: break long journeys into focused steps and reveal detail only after the decision. Lesson for PlanBuilder, booking and the packages page. Source: [CRED case study](https://www.sayansengupta.com/work/CRED).
- **Designing for Indian users** — tap targets 44–48 px, readable text in sunlight, skeletons instead of blank screens, light images, no heavy animation, progress saved on long forms, visible trust signals (address/phone, reviews, clear response time, WhatsApp). Sources: [Designing apps for Indian users](https://www.tithimondal.in/blog/designing-apps-for-indian-users), [Designing for Indian Users: Language, Payments, Trust](https://amionyx.com/blog/designing-for-indian-users-language-payments-and-trust), [Mobile-First Onboarding for India](https://productgrowth.in/insights/consumer/mobile-first-onboarding-guide).
- **IndiaFilings** — plan cards with a “Most Popular” badge, “Choose the right plan”, a “What’s included” list and a “+6 more” expansion. Source: [IndiaFilings company registration pricing](https://www.indiafilings.com/company-registration/pricing).
- **Vakilsearch** — “Choose your service → share details in your dashboard → …” as a four-phase, trackable flow; package cards with “Choose this if” labels and a ticked inclusion list; visible scale trust (“Trusted by 5L+ entrepreneurs”, “7 working days”). Sources: [Vakilsearch home](https://vakilsearch.com/), [Vakilsearch company registration](https://vakilsearch.com/company-registration).
- **LegalZoom** — three tiers with a clear “Recommended” tag and processing time on each tier. Source: [LegalZoom corporation pricing](https://www.legalzoom.com/business/business-formation/inc-pricing.html).
- **Stripe Atlas** — “What’s included” grouped by outcome and a short timeline statement (“most companies are incorporated within one business day”). Source: [Stripe Atlas](https://stripe.com/atlas).
- **IndianWorkspace / CreateCompany.ai** — the owner’s side is shown as a short list with minutes per step (“about 10 minutes”, “about 5 minutes”) and one promise headline (“About 30 minutes of your time. We do everything else.”). Sources: [IndianWorkspace startup package](https://www.indianworkspace.com/services/startup-registration), [CreateCompany.ai](https://createcompany.ai/).
- **EasyKagaz** — packages as swipeable cards with “Most popular”, plain-language “who it is for”, and a pay-half-now story. Source: [EasyKagaz business website package](https://easykagaz.com/business-website).

### Admin dashboards
- **Responsive app shell** — below 1024 px the sidebar becomes a drawer opened by a Menu button (`aria-expanded`, `aria-controls`), background is `inert`, focus moves to Close, Esc closes; wide tables scroll inside themselves; sticky header never covers the focused element. Source: [uipotion — Dashboard layout with collapsible sidebar](https://uipotion.com/potions/layouts/dashboard).
- **Dashboard design principles** — design empty, loading and error states first; progressive disclosure (summary → detail); tabular numerals and consistent units; whitespace and type weight instead of borders. Sources: [Admin Dashboard Design: Principles, Layouts & Examples](https://adminlte.io/blog/admin-dashboard-design), [Building an Admin Dashboard UI](https://semicolonweb.com/blog/admin-dashboard-ui-layout-patterns).

---

## 3. Proposed improvements

Effort key: **S** = under half a day, **M** = about a day, **L** = more than a day.

### P1 — High impact, low risk

#### P1-1 Design tokens v2 (type, spacing, colour, focus, targets)
- **Problem:** Ad-hoc sizes (10–13 px labels), failing muted colour (`--ink-faint` 3.2–3.7:1), hard-coded colours, no spacing/focus/motion tokens.
- **Proposal:** Add tokens to both `styles.css`: a 6-step type scale (minimum 12 px for meta, 16 px body/inputs), a 4 px spacing scale (`--space-1…8`), a darker `--ink-faint` (`#5b667d` or similar, verified ≥4.5:1 on `--surface`, `--bg`, `--surface-alt` and `--accent-soft`), `--focus-ring`, `--tap-min: 44px`, `--radius-*`, `--safe-bottom`, `--duration-fast` / `--ease-out`. Replace failing uses with the new token; keep the calm navy/blue identity.
- **Files:** `apps/web/src/styles.css`, `apps/admin/src/styles.css`.
- **Effort:** S.
- **Source:** WCAG 1.4.3 / 1.4.11 / 2.4.13; Chrome responsive design; G9, G1.

#### P1-2 Global focus style, keyboard reach and 44 px targets
- **Problem:** Focus rings missing on almost every control; nav links 33–37 px, buttons ≈41 px, chips ≈33 px; admin buttons ≈34 px.
- **Proposal:** One global `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px }` (and `:focus:not(:focus-visible)` reset), applied to links, buttons, chips, `<summary>`, tabs, checkboxes and sheet triggers. Raise `.nav-link`, `.header-account`, `.btn`, `.chip`, `.compare-chip`, admin `.btn` / `.nav-button` to a 44 px minimum height on touch (padding or `min-height`); enlarge checkbox label hit areas; add a skip-to-content link in `__root.tsx`. Ensure hover is never the only state.
- **Files:** both `styles.css`; `apps/web/src/routes/__root.tsx`; admin `sheet.tsx`/`search-select.tsx` styles.
- **Effort:** S.
- **Source:** WCAG 2.4.7, 2.4.13, 2.5.8; Chrome Forms (48 px); Indian-user guidance (44–48 px).

#### P1-3 Web header and mobile navigation
- **Problem:** Sticky header is 261–263 px tall on phones (12 wrapping links), 147 px at tablet, 105 px at 1024; no mobile menu; account uses 👤 emoji.
- **Proposal:** Reduce primary nav to 5 key items (Plans, Products, Businesses, Demo, Answers) plus a “More” drawer (Ideas, How we work, Roadmap, Community, Testimonials, Contact, Search). On ≤768 px show brand + primary CTA + Menu button; the drawer traps focus, closes on Esc and on route change, uses `aria-expanded`/`aria-controls`, and fits 320 px. Move “Sign in / Account” + “Sign out” into the header menu/account chip. Use `lucide-react` icons (Menu, X, User). Keep header compact (≤72 px) and safe-area aware.
- **Files:** `apps/web/src/routes/__root.tsx`, new `components/SiteMenu.tsx`, `styles.css`, `apps/web/package.json` (add `lucide-react` — already used by admin).
- **Effort:** M.
- **Source:** uipotion responsive shell; WCAG 2.4.11/1.4.10; PhonePe familiarity; G5, G7.

#### P1-4 Home hero, primary CTA and footer trust
- **Problem:** Hero leads with jargon (“Flipkart for business setup…”, “Business setup OS · 2027”); the primary CTA goes to internal concept notes (`/ideas`); the footer is internal build notes with no trust links or contact.
- **Proposal:** Plain promise first (“We register, set up and run your business. You take over any time.”), one primary CTA (“Find my package” → `/packages` or “Book a free launch call” → `/contact`), one secondary (“See the live demo”), and a small “How it works” strip (4 steps with owner minutes). Replace the footer with real links (Plans, Products, Businesses, How we work, Demo, Answers, Contact, Search, Roadmap, Community) + contact hours + city line. Keep the “Built for…” line and trust list. Replace quick-link emojis with lucide icons. Keep zero BizLaunch rupee prices.
- **Files:** `apps/web/src/routes/index.tsx`, `apps/web/src/routes/__root.tsx`, `styles.css`.
- **Effort:** M.
- **Source:** IndianWorkspace promise + step minutes; Vakilsearch trust stats; Indian trust-signal list; Tushar/Zomato plain copy.

#### P1-5 Forms: 16 px inputs, correct keyboards, inline errors everywhere
- **Problem:** 14.4 px inputs cause iOS zoom; community/testimonial/comment forms skip Zod and field-level errors; `inputmode` missing on phone; duplicate/partial error wiring.
- **Proposal:** Set all inputs/selects/textareas to `font-size: max(1rem, 1em)` and 16 px minimum; full-width controls on phones; add `inputmode="tel"` + `autocomplete="tel"`, `autocomplete="address-level2"` on city, keep `email`/`name` autocomplete; wire `aria-invalid` + `aria-describedby` for every error; show a short error summary at the top of a failed form (links to fields); add Zod schemas + inline errors for community upload, testimonial, comment and share-edit forms; add show/hide password toggles (lucide Eye/EyeOff); keep the existing schemas for auth/account/book/documents/support.
- **Files:** both `styles.css`; `components/AuthPanel.tsx`, `AccountForms.tsx`, `SupportForm.tsx`, `CommentsSection.tsx`; `routes/book.tsx`, `documents.tsx`, `community.tsx`, `testimonials.tsx`, `share.$token.tsx`, `reset-password.tsx`; `lib/authSchemas.ts`, `lib/bookingSchemas.ts`, `data/schemas.ts`.
- **Effort:** M.
- **Source:** web.dev form basics; Chrome Forms; GOV.UK text input; CRED one-decision-at-a-time; G4.

#### P1-6 Loading skeletons, useful errors, real empty states (web + admin)
- **Problem:** Loading is plain text nearly everywhere; several errors have no retry; empty states are single muted sentences; `PageError` nests a `.container.page` inside cards on `/documents`.
- **Proposal:** New shared `components/Skeleton.tsx` + `QueryState` variants: skeleton cards (grid/list), skeleton rows (tables), skeleton detail header; container gets `aria-busy` and one polite status message. Standard `PageError` with retry used on every failed query (add to home idea list, community docs, search, account bookings/testimonials, admin views). Empty states get an icon, a sentence and one action button (e.g. “Upload your first document”, “Book a launch call”, “Clear filters”); distinguish first-run empty from filtered empty. Fix `PageError` spacing inside cards. Apply the same patterns to admin.
- **Files:** `apps/web/src/components/QueryState.tsx` (+ new `Skeleton.tsx`), `routes/*` that render loading/error, `styles.css`; `apps/admin/src` pages + `styles.css`.
- **Effort:** M.
- **Source:** NN/g skeleton screens; Chrome skeleton pattern; NN/g empty states; Agriculture Design System; admin dashboard guidance.

#### P1-7 Fix 320 px overflows (web) and long-text wrapping
- **Problem:** Horizontal scroll at 320 on `/how-we-work` (334), `/answers` (335), `/search` (326); long words/URLs in cards and tables can push widths.
- **Proposal:** Let `.map-grid` columns shrink (`minmax(0, 1fr)`), allow `.faq-item` content to wrap (`min-width: 0`, `overflow-wrap: anywhere`), and contain `.search-results` cards (`max-width: 100%`, long meta wraps/truncates). Add a global rule for long URLs/words inside prose. Re-measure all routes at 320–1440.
- **Files:** `apps/web/src/styles.css`, `routes/answers.tsx` / `routes/search.tsx` if markup needs wrappers.
- **Effort:** S.
- **Source:** WCAG 1.4.10 Reflow; §1.4 audit.

#### P1-8 Admin responsive shell, drawer and table containment
- **Problem:** Sidebar 958 px tall above content at ≤900 px; 7 views overflow horizontally at 768; tables widen cards instead of scrolling inside; no drawer.
- **Proposal:** Keep the 250 px sticky sidebar at ≥1024 px. Below 1024 px move it into a left drawer opened by a Menu button in the top bar (`aria-expanded`, `aria-controls`, focus trap, Esc close, background `inert`, closes on view change); compact top bar with page title + account menu (name/email + Sign out). Add `.stack > * { min-width: 0 }` and `.card { min-width: 0 }` so `.table-wrap` scrolls inside its card; at ≤640 px render tables as stacked cards (label/value rows) or keep internal horizontal scroll inside `.table-wrap` — never page scroll. Raise type to 13–14 px minimum, controls to 16 px and 44 px targets. Keep the Sheet selector everywhere and keep touch long-press/`⋯` in Documents.
- **Files:** `apps/admin/src/App.tsx`, new `components/NavDrawer.tsx` (or inside App), `styles.css`; `pages/*Page.tsx` table wrappers; `components/ui/*` styles.
- **Effort:** L.
- **Source:** uipotion dashboard layout; admin dashboard principles; WCAG 2.4.11/1.4.10; §1.3–1.4 audit.

#### P1-9 Favicon: remove the console 404
- **Problem:** Every web and admin page logs a failed `/favicon.ico` request.
- **Proposal:** Add a small `favicon.svg` (brand “BL” mark) to `apps/web/public` and `apps/admin/public` and link it in both `index.html`.
- **Files:** `apps/web/index.html`, `apps/admin/index.html`, both `public/favicon.svg`.
- **Effort:** S.
- **Source:** Own audit finding (G6); required for the “no console errors” finish check.

#### P1-10 Icon consistency with lucide-react
- **Problem:** UI chrome uses emoji and letter glyphs; `lucide-react` is the project icon library but web does not depend on it.
- **Proposal:** Add `lucide-react` to `apps/web` (same package admin already uses — small, tree-shaken, no UI framework) and replace chrome emojis with icons: header account/menu, home quick links, demo headings (Lightbulb, Lock, MessageCircle, PartyPopper), auth social glyphs (or a simple letter chip is fine), community file-type icons, support/contact icons. Keep API content emojis (business, product, package, phase, space) as they are part of the content model. Give every icon `aria-hidden="true"` unless it is the only label.
- **Files:** `apps/web/package.json`, `routes/index.tsx`, `routes/demo.tsx`, `routes/community.tsx`, `components/AuthPanel.tsx`, `routes/__root.tsx`, `styles.css`; admin where emoji still appears in chrome (e.g. `RoadmapPage` emoji field is content, keep).
- **Effort:** S–M.
- **Source:** Project stack rule (“Icons are lucide-react”); G5.

#### P1-11 Accessibility semantics + safe areas + reduced motion
- **Problem:** Missing `<h1>` on `/login`, `/reset-password`, invalid share; small headings used for page states; fixed compare tray ignores safe area; no reduced-motion rule.
- **Proposal:** AuthPanel accepts an optional `headingLevel`/renders `<h1>` on the dedicated pages; add `<h1>` to share-unavailable and 404 states; add `padding-bottom: env(safe-area-inset-bottom)` to `.compare-tray` and `padding-top: env(safe-area-inset-top)` to the sticky header; add `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important } }`; mark active quiz/recommender/PlanBuilder chips with `aria-pressed`.
- **Files:** `apps/web/src/styles.css`, `components/AuthPanel.tsx`, `routes/login.tsx`, `reset-password.tsx`, `share.$token.tsx`, `routes/packages.tsx`, `components/PlanBuilder.tsx`, `routes/products/index.tsx`, `__root.tsx`.
- **Effort:** S.
- **Source:** WCAG 1.4.10, 2.4.11, C39; Chrome Motion; §1.2 audit.

#### P1-12 Required full responsive pass (web, page by page)
- **Problem:** Base CSS is desktop-first (only six `max-width` media queries, all near the end of a 5,275-line file); several page groups need explicit mobile layouts; the repo task requires every page at 320–1440, portrait and landscape, with no horizontal scroll.
- **Proposal:** Convert the layout layer to mobile-first base styles + `min-width` media queries (or add equivalent overrides where a full rewrite is risky), fluid grids/flex with `minmax`, `clamp()` for headings, `max-width: 100%` + `aspect-ratio` for images. Wide tables switch to stacked cards or scroll inside their container. Headers, cards, filters, pagination/compare tray, `/ideas` sidebar (collapsible on mobile), business/product detail asides (CTA before long content on phones), roadmap/demo step lists, documents/share panels, auth pages and admin pages all verified at **320, 360, 390, 414, 768, 1024, 1280, 1440** in portrait and landscape. Hover never required; modals/sheets/menus fit small screens. Testing-agent records PASS/FAIL per page per breakpoint in `UI_TASKS.md`.
- **Files:** both `styles.css`, page components as needed (listed per-module in `UI_TASKS.md`).
- **Effort:** L.
- **Source:** WCAG 1.4.10 Reflow; Chrome responsive design; web.dev learn design; `FREEBUFF_UI_TASK.md` “Full responsiveness” section.

### P2 — Medium effort

#### P2-1 Packages page redesign (plans, comparison, plan builder, recommender)
- **Problem:** Long page with competing primary buttons; no at-a-glance comparison of Zero Effort vs Guided vs Self; PlanBuilder and recommender are buried.
- **Proposal:** Top “How it works” strip (choose package → free launch call → fixed written quote → launch). One comparison table/cards with rows “You give / We do / Time to launch / Best for” and a “Choose this if” line; “Most popular/recommended” shown as text + badge (not colour alone). Put PlanBuilder and the recommender in tabs or a two-step flow (“Find your fit” then “Build your plan”) with one persistent CTA. Keep the “no payment to explore” line and no rupee prices.
- **Files:** `apps/web/src/routes/packages.tsx`, `components/PlanBuilder.tsx`, `styles.css`.
- **Effort:** L.
- **Source:** IndiaFilings plan cards; Vakilsearch “Choose this if” + phases; LegalZoom recommended tier; CRED one decision at a time.

#### P2-2 Business detail and product detail redesign
- **Problem:** 6 stat cards stack tall; comments far below related cards; CTA in aside appears after the playbook on phones; long page without section jump.
- **Proposal:** Sticky mobile action bar (“Talk to a consultant — free” / “Build my plan”), jump chip row (Money math, Licences, Checklist, Risks, Comments) with anchor links, compact 2×2 stat grid on phones with tabular numerals, move comments above related businesses, collapsible long sections (`<details>` or accordion) on phones only if content still accessible.
- **Files:** `routes/businesses_.$businessId.tsx`, `routes/products/$productId.tsx`, `components/CommentsSection.tsx`, `styles.css`.
- **Effort:** L.
- **Source:** Admin dashboard progressive disclosure; Zomato clutter reduction; Indian trust signals; WCAG 2.4.11 for sticky bars.

#### P2-3 Account dashboard redesign
- **Problem:** Four action buttons crowd the header; profile/password/bookings/testimonials all stack; sign-out sits between page actions; booking cards lack next-step guidance.
- **Proposal:** Account overview header (name, email, quick links: Documents, Bookings, Testimonials, Sign out in an account menu); section tabs or in-page nav (Overview, Profile, Security, Bookings, Documents, Testimonials); booking cards with status pill + plain next step (“We will call you on WhatsApp”) and cancel confirmation; empty states with CTA. Keep all existing Zod forms/hooks.
- **Files:** `routes/account.tsx`, `components/AccountForms.tsx`, `styles.css`.
- **Effort:** M.
- **Source:** CRED focused steps; admin/dashboard state guidance; §1.2 audit.

#### P2-4 Timeline Tracker and Effort Meter visual redesign (demo + roadmap)
- **Problem:** The Effort Meter is three plain metric cards; the tracker is a list + detail panel; emojis in headings; large `aria-live` region.
- **Proposal:** Vertical/horizontal stepper with numbered dots, connectors, done/active/upcoming states (icon + text, not colour alone), “Step 3 of 8 — GST Filed” headline, one plain next-step card. Effort Meter as a real bar: “You gave 1.2 of 3.5 hrs — 2.3 hrs left”, segmented by the owner’s part, plus the “0 min from you” moments. Short conversational copy per step. Scope `aria-live` to the step title/status line only. Keep saved progress and API hooks.
- **Files:** `routes/demo.tsx`, `routes/roadmap.tsx`, `styles.css`.
- **Effort:** M.
- **Source:** Zomato order tracker A/B (simple, conversational); Floow delivery tracking states; NN/g progress indicators.

#### P2-5 Home page hierarchy and trust
- **Problem:** Six long sections in a row; concept-note index competes with product content; trust signals thin outside hero.
- **Proposal:** Hero promise + CTA → “How it works” 4 steps with owner minutes → effort modes → what you own/guarantee row → testimonials preview (approved only) → popular businesses/products → one CTA band → compact links. Move the 15 idea sections off the home page (keep `/ideas`). Keep sections accessible by heading.
- **Files:** `routes/index.tsx`, `styles.css`.
- **Effort:** M.
- **Source:** IndianWorkspace step-minutes promise; Vakilsearch trust; Indian trust-signal list.

#### P2-6 Micro-interactions and feedback
- **Problem:** Buttons jump on hover, no pressed/active feedback; copy-link and save feedback minimal; no motion policy.
- **Proposal:** `:active` scale, subtle hover lifts only on pointer-fine devices, 150–200 ms tokens; toast/inline success with `aria-live`; copy-link button success state; checklist tick feedback; skeleton shimmer disabled under reduced motion. No new dependency.
- **Files:** both `styles.css`, `routes/documents.tsx` (copy feedback), `routes/demo.tsx`, `routes/roadmap.tsx`.
- **Effort:** S.
- **Source:** Chrome Motion; Floow micro-interactions; WCAG C39.

#### P2-7 Admin page polish
- **Problem:** Plain loading text; no retry; long edit forms above lists with no sticky actions; raw JSON editors for Demo/Operations; tables overflow; no stacked cards on phones.
- **Proposal:** Shared skeleton/error/empty components; sticky action bar in edit forms (Save / Cancel with “Unsaved changes” hint when dirty); delete confirmations remain; JSON fields with live “valid/invalid JSON” hint + field example; content tables become cards under 640 px or scroll inside `.table-wrap`; filter toolbar collapses into a “Filters” drawer on phones; consistent heading + record count. Keep Sheet selector.
- **Files:** `apps/admin/src/pages/*Page.tsx`, `components/*`, `styles.css`.
- **Effort:** M.
- **Source:** Admin dashboard principles; uipotion; design-system state patterns.

#### P2-8 Business/product browsing on mobile (filters + performance)
- **Problem:** 200 business cards render at once with 400+ tap targets; 11 filter controls unwrapped; no sorting; average phones/networks.
- **Proposal:** Collapsible “Filters & sort” sheet on phones with active-filter chips + Clear; show a first page (e.g. 24) with “Show more” or pagination (use existing API params if supported; otherwise client-side windowing without changing URLs/hooks); lazy images already present; result count + sort (“Daily earning”, “Setup range”, “Low risk”). Keep all URL search params working.
- **Files:** `routes/businesses.tsx`, `routes/products/index.tsx`, `styles.css`, possibly `lib/queries.ts` (no breaking changes).
- **Effort:** M.
- **Source:** WCAG 1.4.10; Indian mid-range phone guidance; NN/g list patterns.

### P3 — Nice to have

- **P3-1 Dark mode** — token-only theme via `prefers-color-scheme` and a manual toggle; verify contrast for every token.
- **P3-2 Illustration and image upgrade** — custom explainer graphics for Build → Operate → Transfer and Takeover Kit; compress hero/footer photos to AVIF/WebP; self-host Inter/Plus Jakarta Sans to remove the Google Fonts dependency.
- **P3-3 Animation and delight** — route transitions, progress count-ups, illustration motion, all reduced-motion aware and lightweight.
- **P3-4 Admin URL state** — make admin views deep-linkable (`/admin/products` etc.) with back/forward support (currently React state only).
- **P3-5 Language toggle (Hindi/English)** — plain-language UI for the target audience; large content effort.
- **P3-6 PWA/offline shell** — cached app shell and saved checklists for weak networks.

---

## 4. Rules this plan keeps

- Never edit `apps/web/src/routeTree.gen.ts`.
- Admin keeps the Sheet selector; no native `<select>` added to admin.
- No BizLaunch rupee prices; existing business-idea rupee ranges are content, not BizLaunch prices.
- Existing routes, URL search params and API hooks stay working; the only dependency proposal is `lucide-react` for web (already in admin, named in the stack brief).
- Every page must pass at 320–1440 with no horizontal scroll, visible focus, AA contrast, labeled controls and 44 px touch targets.

## 5. Open questions for the user (before Phase 2)

1. Approve which P1/P2 items? (Recommended: all P1 + P2-1, P2-3, P2-4, P2-6, P2-7, P2-8; P2-2 and P2-5 are larger visual changes and can follow.)
2. OK to add `lucide-react` to `apps/web` for P1-3 / P1-10? (It is already a dependency of `apps/admin` and is the icon library named in the brief.)
3. The contact page shows a placeholder phone number (“+91 90000 00000 · placeholder number until launch”). Remove it, or keep with different wording?
