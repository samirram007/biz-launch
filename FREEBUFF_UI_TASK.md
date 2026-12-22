# Freebuff task: research better UI ideas and implement them

Paste everything below the line into Freebuff.

---

You are the orchestrator for this task. Do not write code yourself. Delegate every step to these project agents in `.agents/`:

- `research` studies the current UI and the best comparable products, then proposes improvements with sources. It is read-only, so you save its report.
- `frontend-developer` implements the approved improvements in `apps/web` and `apps/admin`.
- `testing-agent` checks every change: builds, type checks, and no broken pages.

Read `knowledge.md`, `idea.md` and `README.md` before you plan.

## Context the agents need

- **Product:** BizLaunch. We build a business for the client, run it, and they can take it over anytime. Packages are Zero Effort, Guided and Self. Key features: Timeline Tracker, Effort Meter, Document Vault, Takeover Kit.
- **Audience:** Indian 10th and 12th pass students, graduates, housewives, and busy "zero effort" founders. Many are first-time founders on mobile phones with average networks, and many are not technical. The UI must feel trustworthy, simple and calm. It must not feel corporate or confusing.
- **Stack:** React 19, Vite, TanStack Router and Query. Plain CSS with design tokens (CSS variables) in `apps/web/src/styles.css` and `apps/admin/src/styles.css`. Icons are `lucide-react`. The admin app uses Radix Dialog with a Sheet selector (`apps/admin/src/components/ui`). There is no Tailwind. Do not add a UI framework or a heavy dependency without asking me first.
- **Rules:**
  - Never edit `routeTree.gen.ts`.
  - Admin dropdowns keep using the Sheet selector, never a native `<select>`.
  - Show no rupee prices in the UI.
  - Keep the existing routes, URL search params and API hooks working.

## Phase 1: Research (`research` agent)

1. **Audit the current UI.** Read `styles.css`, `components/*`, and the main routes (`index`, `packages`, `businesses`, `businesses_.$businessId`, `products`, `ideas`, `roadmap`, `demo`, `login`, `account`, `documents`). For the admin app, read `App.tsx` and `pages/*`. List concrete problems per page: visual hierarchy, spacing, typography, colour contrast, mobile layout, empty, loading and error states, forms, navigation, and trust signals.
2. **Research the best patterns.** Look at well-designed products in similar spaces, such as business-setup and incorporation services, Indian consumer apps, SaaS onboarding, and admin dashboards. Also read current guidance on accessibility (WCAG 2.2 AA), mobile-first design and form UX. Cite every source with a link.
3. **Propose improvements.** Group them by priority:
   - **P1, high impact and low risk:** design tokens (type scale, spacing, colour contrast), navigation and header, hero and calls to action, mobile layout, form UX, loading skeletons, empty and error states.
   - **P2, medium:** page redesigns (packages comparison, business detail, account dashboard), micro-interactions, the visual style of the Timeline Tracker and Effort Meter.
   - **P3, nice to have:** dark mode, illustrations, animations.

   For each idea give the problem, the proposal, the files affected, the effort (S, M or L), and the source it was inspired by.
4. You (the orchestrator) save the report to `UI_RESEARCH.md` in the repo root. **Show me the P1 and P2 list and wait for my approval before Phase 2.**

## Full responsiveness (required for every page)

The whole website and the admin panel must be fully responsive. This is a required part of the task, not a P3 idea.

- **Breakpoints to test:** 320, 360, 390, 414 (phones), 768 (tablet), 1024 (small laptop), 1280 and 1440+ (desktop). Check portrait and landscape on phone and tablet.
- **Layout and overflow:**
  - Build mobile-first: base styles target phones, and `min-width` media queries add the larger layouts.
  - Use fluid layouts (CSS grid and flexbox, `minmax`, `clamp()` for type and spacing). Avoid fixed pixel widths.
  - No horizontal scroll at any width. Images and media use `max-width: 100%` and `aspect-ratio`, with no stretching.
  - Long text, URLs and table cells wrap or truncate cleanly. Wide tables (comparison tables, admin lists) switch to stacked cards or scroll inside their container on small screens.
  - Respect safe areas on notched phones (`env(safe-area-inset-*)`).
- **Navigation and touch:**
  - The header collapses into a mobile menu (an accessible drawer or sheet that traps focus and closes on Esc and on a route change).
  - Admin: the sidebar becomes a drawer on tablet and phone.
  - Touch targets are at least 44×44px. Nothing depends on hover alone.
  - Modals, sheets and context menus fit on small screens. Admin documents keep long-press and the `⋯` button on touch.
- **Forms:**
  - Inputs are full width on phones.
  - Use the correct `type` and `inputmode` (email, tel, number) so phones show the right keyboard.
  - Input font size is at least 16px so iOS doesn't zoom in.
  - Error messages are visible without scrolling sideways.
- **Pages to cover:** every web route (home, packages, PlanBuilder, businesses list and filters, business detail, products, ideas, roadmap, demo, how-we-work, answers, contact, community, testimonials, search, login, reset-password, account, book, documents, share link) and every admin page.
- **Research:** the `research` agent includes a responsive audit in `UI_RESEARCH.md`: for each page, what breaks at each breakpoint.
- **Verification:** the testing agent checks each page at 360, 768 and 1280 (plus 320 for the narrowest case) and confirms there is no horizontal scroll. It records PASS or FAIL per page per breakpoint in `UI_TASKS.md`.

## Phase 2: Plan

Write `UI_TASKS.md` in the repo root. Turn the approved ideas into modules: Design tokens → Layout and navigation (including the responsive header, mobile menu and admin drawer) → Shared components → **Responsive pass: one module per page or page group (web), then Admin** → the remaining approved improvements. Break each module into small checkbox steps, each with an owner agent. Design tokens and shared components come first, so the pages reuse them.

## Phase 3: Implement (one module at a time)

For each module:
1. `frontend-developer` implements the steps. Reuse the tokens and shared components; don't hard-code colours, spacing or one-off styles. It is mobile-first: check 360px, 768px and 1280px widths. Keyboard focus must stay visible, colour contrast must be AA or better, and every interactive element needs a label.
2. `testing-agent` verifies the module:
   - It runs `pnpm --filter @bizlaunch/web build` and `pnpm --filter @bizlaunch/admin build` (these include type checks).
   - It walks through the changed pages with `pnpm dev`.
   - It confirms routes, filters, forms, login and API data still work.
   - It reports PASS or FAIL for each step.
3. Only start the next module when this one is all PASS.

## Errors: fix first, then continue

- If any error appears (a build or type error, a console error, a broken page or layout, a failed check), stop the current step. Fix that error first and re-run the check. Do not move on while any error is open.
- Keep every change small and limited to its step. One UI change must never break another page. After each step, run both builds again. If something that worked before is now broken, fix it. If it can't be fixed, revert that step's changes and mark it `BLOCKED` with the reason.
- Never hide errors with `@ts-ignore`, `any`, deleted code paths or disabled checks.
- Before the first step, record a baseline: run both builds and write the results at the top of `UI_TASKS.md`. Errors that already existed get fixed first, as step 0.

## Keep task status current so work can resume

- `UI_TASKS.md` is the only source of truth for progress. Update it after **every** step.
- Every step has a status: `[ ] TODO`, `[~] IN PROGRESS`, `[x] DONE`, `[!] BLOCKED`, or `[E] ERROR (fixing)`. Mark a step `IN PROGRESS` before you start it.
- Under each step, write one line: the files changed, the command that verified it and its result, and any error with how it was fixed.
- Keep a `## Current position` section at the top: the phase, module and step, the last thing done, the next action, and any open errors.
- **Resuming:** if this task is started again after an interruption, read `UI_TASKS.md` (and `UI_RESEARCH.md`) first. Continue from `Current position`, re-verify the last `IN PROGRESS` or `ERROR` step, and never redo steps marked `DONE`.

## Finish

When every module is PASS, `testing-agent` runs one final pass:
- Both builds pass.
- Every web and admin route opens without console errors and without horizontal scroll at 320, 360, 768, 1024 and 1440 widths. Record a responsive PASS/FAIL table in `UI_TASKS.md`.
- Login and logout and the protected routes still work.

Add a short "Before → After" summary per page to `UI_TASKS.md`. Do not commit, push or deploy.
