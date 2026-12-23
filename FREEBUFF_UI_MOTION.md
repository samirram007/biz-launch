# Freebuff task: visual design and animation (research, then build)

Paste everything below the line into Freebuff or Claude Code.

---

Make the BizLaunch website visually attractive and give it one memorable animation: **boxes travelling along a route**, showing a business being built step by step and delivered to its owner.

Work in two phases:

1. **Research** with the `research` agent. Save the result, show me the summary, and stop for my approval.
2. **Build** with the `frontend-developer` agent and the `frontend-design` skill, then verify with `testing-agent`.

If you can't spawn agents, follow the playbooks in `.agents/research.ts`, `.agents/frontend-developer.ts` and `.agents/testing-agent.ts` yourself. If the `frontend-design` skill isn't available, read `~/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md` and follow it. If you can't read that either, tell me.

Read first: `knowledge.md`, `idea.md`, `apps/web/src/styles.css` and `apps/web/src/routes/index.tsx`.

## Context

- **Product:** we build a business for the client, run it, and they can take over any time. Key terms: Zero Effort / Guided / Self packages, Timeline Tracker, Effort Meter, Document Vault, Takeover Kit.
- **Audience:** Indian students, graduates, housewives and busy first-time founders. Most use mid-range or low-end Android phones on average networks. The site must feel trustworthy, clear and warm.
- **Stack:** React 19, Vite, TanStack Router, plain CSS with tokens, `lucide-react`. No Tailwind or UI framework.
- **Already done:** the usability, responsive and accessibility pass (M1 to M7). Do not repeat that audit. This task covers the still open items: home page hierarchy, illustrations and images, and animation.
- **Current look:** navy and blue, Inter and Plus Jakarta Sans, a dark photo hero, and many similar white card grids. Motion is limited to hover, menu and skeleton effects.
- **Known performance problem:** the JPGs in `apps/web/public/images` are about 1 to 2 MB each, including the hero, CTA and footer backgrounds.

## Main idea to research: the business delivery route

A box starts as an idea and travels along a route. At each stop, something real is added:

`Idea → Registration → GST → Bank account → Website → Launch → Owner`

At the end, the box opens as a ready business, or is handed over as the Takeover Kit. The visitor should understand "they build it, I receive it" within about 5 seconds, without reading a paragraph.

Check the stops against `idea.md` and the demo steps so the site tells one consistent story. Treat this idea as the starting point, and challenge it if the research supports something better.

---

## Phase 1: Research (no code changes)

The `research` agent is read-only, so you save its report as `UI_MOTION_RESEARCH.md` in the repo root. Put a `## Status` section at the top and update it after each step, so an interrupted run can resume.

1. **Current visual audit.** Review home, packages, demo, roadmap, how-we-work and businesses. Say what looks generic, repetitive or flat, with file and line. Also flag home page copy that sounds written for our internal team instead of the customer, such as "Sell effort levels, not just services".
2. **Visual references.** Study at least 8 live sites or products, covering:
   - delivery and order tracking
   - business setup or fintech, including Indian products
   - product sites known for explaining a process through motion

   For each: link, what it does well, what we can borrow, and what would not suit our audience. Do not copy their artwork or branding.
3. **Travelling-box techniques.** Compare these for our exact use case:
   - CSS `offset-path` (motion path)
   - CSS transforms with keyframes
   - inline SVG, including SMIL
   - Web Animations API
   - CSS scroll-driven animations
   - Motion (formerly Framer Motion)
   - GSAP with MotionPath and ScrollTrigger
   - Lottie or Rive

   Use a table with: current browser support, added gzip size, performance on low-end Android, responsive path handling, reduced-motion handling, pause control, React 19 fit, licence, and maintenance effort. Use official docs, MDN, caniuse and Bundlephobia, and record the date checked. Prefer CSS, SVG and the Web Animations API. Recommend a library only if it does something necessary that these can't.
4. **Motion rules.** Summarise current guidance, with sources, on WCAG 2.2.2 (Pause, Stop, Hide), WCAG 2.3.3, `prefers-reduced-motion`, compositor-friendly properties, LCP, INP and CLS.
5. **Visual direction.** Propose 2 distinct directions that suit this audience, then recommend one. Each needs a palette with hex values and contrast ratios, typefaces (consider Hindi support and font weight), an illustration style for the box and stops, a layout idea, and an ASCII wireframe of the home hero at 360px and 1440px.
6. **Storyboard for the travelling box.** Give a frame-by-frame table: time or scroll position, what moves, what the visitor learns, duration and easing. Define separate desktop and mobile versions, the reduced-motion version, and what happens at the end (stop or loop).
7. **Motion map.** List where motion belongs and where it does not. Consider:

   | Place | Possible motion |
   |---|---|
   | Home hero | The main box journey |
   | Build → Operate → Transfer | The box changes state between stages |
   | Demo Timeline Tracker | The box moves to the next stop when a step is completed |
   | Effort Meter | The bar moves when the value changes |
   | Packages | Shows how much of the work we carry in each effort mode |
   | Takeover Kit | The box opens to show documents, logins, SOPs and training |

   Keep, change or drop each one, with a reason. Choose one main moment and at most 3 supporting ones. Keep forms, login, documents, account and the admin app free of decorative motion.
8. **Image plan.** Which photos to keep, replace with illustration, resize or convert to AVIF/WebP, with a target size for each.
9. **Build plan.** Small ordered steps, each with files affected, effort (S/M/L), risk and how to verify it.

**Then stop.** Show me the recommended direction, the storyboard, the chosen technique with the reason, the motion map, and any new dependency. Wait for my approval.

---

## Phase 2: Build (only after I approve)

Load the `frontend-design` skill before writing any UI code. Track progress in `UI_MOTION_TASKS.md`, updating it after every step.

**Order**

1. Record the baseline: typecheck, builds, JS and CSS gzip size, and Lighthouse mobile for `/`.
2. Update design tokens and optimise the images.
3. Build the box, stops and route as reusable SVG/React components. Get the **static** version right first at 360px and 1440px.
4. Animate the home hero, then show me screenshots of the start, middle and end states.
5. Restyle the rest of the home page so it matches and no longer reads as repeated card grids.
6. Add the approved supporting moments, one at a time.
7. Run the final verification.

**Animation requirements**

- Animate only `transform`, `opacity` and `offset-distance`. The one exception is a small progress bar.
- The headline and main button are visible and usable immediately. They never wait for the animation.
- Reserve space for the scene so it causes no layout shift.
- Prefer playing once and resting on a meaningful final frame. Anything that moves automatically for more than 5 seconds needs a visible, keyboard-accessible pause button.
- Pause when the scene is off-screen or the tab is hidden.
- Never hijack scrolling.
- With `prefers-reduced-motion: reduce`, show a complete static picture of the journey. The global rule in `styles.css` only shortens CSS animations, so elements fall back to their base styles: make those the finished picture. SMIL and JavaScript animation need their own check.
- Unsupported browsers get the same static picture.
- Mark decorative SVG `aria-hidden="true"` and give the journey a text equivalent, such as an ordered list. Do not announce each movement to screen readers.
- On mobile, design a simpler or vertical route. Do not just shrink the desktop scene.

**Project rules**

- No rupee prices. No invented reviews, client counts, logos or statistics. Label sample progress as an example.
- Keep all routes, URL search params, API hooks and storage keys working.
- Never edit `routeTree.gen.ts`. Leave the admin app unchanged.
- Add no dependency beyond what I approved.
- Do not commit, push or deploy.

**Done when**

- `pnpm typecheck`, `pnpm build:web` and `pnpm build:admin` pass.
- There is no horizontal scroll or console error at 320, 360, 768, 1024 and 1440px.
- On `/`, Lighthouse mobile performance is no worse than the baseline, CLS is below 0.1, and LCP is below 2.5 s. If a target is missed, report the number and the cause.
- The animation is smooth under 4x CPU throttling, with evidence from a performance trace.
- Reduced motion, keyboard use, the pause control (if there is one) and text contrast (WCAG AA) are checked.
- You have reviewed screenshots of your own work and removed any effect that does not help explain the product.

Finish with: before and after screenshots, files changed, measured results, and anything not verified.
