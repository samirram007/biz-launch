# Freebuff task: UI research only

Paste everything below the line into Freebuff. This prompt covers research only. When the research is approved, use `FREEBUFF_UI_TASK.md` to implement it.

---

Use the `research` agent for this task. Do not change any code. The only file you write is `UI_RESEARCH.md` in the repo root. The research agent is read-only, so you save its report.

Read `knowledge.md`, `idea.md` and `README.md` first.

## Context

- **Product:** BizLaunch. We build a business for the client, run it, and they can take it over anytime. Packages are Zero Effort, Guided and Self. Key features: Timeline Tracker, Effort Meter, Document Vault, Takeover Kit.
- **Audience:** Indian 10th and 12th pass students, graduates, housewives, and busy "zero effort" founders. Most are first-time founders on mobile phones with average networks, and many are not technical. The UI must feel trustworthy, simple and calm.
- **Stack:** React 19, Vite, TanStack Router. Plain CSS with design tokens in `apps/web/src/styles.css` and `apps/admin/src/styles.css`. Icons are `lucide-react`. The admin app uses Radix Dialog with a Sheet selector. There is no Tailwind, and proposals must not depend on adding a UI framework.
- **Constraints:** no rupee prices in the UI. Admin dropdowns stay as the Sheet selector.

## Research steps

Split the work into the steps below. Update `UI_RESEARCH.md` after each step, with a `## Status` section at the top that shows which steps are done, which one is in progress, and what is next. If the task is interrupted, read that file first and continue from there. Never redo a step already marked done.

1. **Current design system audit.** Review the tokens in both `styles.css` files:
   - colours, with contrast ratios checked against WCAG AA
   - type scale, spacing, radius and shadows
   - inconsistencies, hard-coded values and duplicated styles
2. **Page-by-page UX audit, web.** Cover home, packages and PlanBuilder, businesses list and filters, business detail, products list and detail, ideas, roadmap, demo, how-we-work, answers, contact, community, testimonials, search, login, reset-password, account, book, documents, and share link. For each page, list:
   - what works and what is confusing
   - visual hierarchy and calls to action
   - forms
   - loading, empty and error states
   - trust signals
3. **Page-by-page UX audit, admin.** Cover `App.tsx` (layout and sidebar) and every page in `apps/admin/src/pages`. Focus on data tables, filters, bulk actions, forms, and dashboard readability.
4. **Responsive audit.** For every web route and admin page, say what breaks or looks bad at 320, 360, 768, 1024 and 1440px. Cover horizontal overflow, the header and navigation on mobile, wide tables, modals and sheets, touch target size, hover-only interactions, form inputs (font size, keyboard type), and images.
5. **Accessibility audit.** Check keyboard navigation, focus visibility, labels and ARIA on interactive elements, heading order, alt text, and colour contrast.
6. **Competitor and pattern research.** Study at least 6 well-designed products, for example:
   - business setup and incorporation services (Indian and international)
   - Indian consumer apps known for simple UX
   - SaaS onboarding and pricing pages
   - modern admin dashboards

   For each one, note the specific patterns worth borrowing: pricing and package comparison, step and progress trackers, onboarding, mobile navigation, empty states, trust sections. Cite every source with a link.
7. **Guidelines research.** Summarise current best practice, with sources, on:
   - mobile-first and responsive layout (fluid type with `clamp()`, container queries, breakpoints)
   - WCAG 2.2 AA
   - form UX
   - performance on low-end Android phones (image sizes, fonts, layout shift)
8. **Recommendations.** Turn the findings into a prioritised list:
   - **P1, high impact and low risk:** must-dos, including all responsive fixes.
   - **P2, medium:** page redesigns and better components.
   - **P3, nice to have.**

   For each item give the problem, the proposal (concrete enough to implement), the files affected, the effort (S, M or L), and the source or inspiration.
9. **Proposed design tokens.** Suggest an updated token set (colours with contrast values, a fluid type scale, spacing scale, breakpoints) as a CSS-variable block ready to paste, plus a short list of shared components to create or improve (buttons, cards, tables-to-cards, mobile menu, drawer, skeleton, empty state).

## Output

`UI_RESEARCH.md` with these sections: Status, Summary (the top 10 changes), Design system audit, Web audit, Admin audit, Responsive audit, Accessibility audit, Competitor patterns, Guidelines, Recommendations (P1/P2/P3), Proposed tokens and components, Sources.

## Rules

- Do not edit any code, config or other files.
- Every claim about the current UI must point to a file and line. Every outside idea must have a source link. Do not invent findings.
- If a page or file can't be read, note it in the Status section and continue with the rest.
- When done, show me the Summary and the P1 and P2 lists, and stop. Implementation happens only after I approve, using `FREEBUFF_UI_TASK.md`.
