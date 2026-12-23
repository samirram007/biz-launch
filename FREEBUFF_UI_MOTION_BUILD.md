# BizLaunch visual redesign: Phase 2 build prompt

Run this after the research in `UI_MOTION_RESEARCH.md`. It already includes the new headline quote, so do not run the quote prompt separately. Run the Community prompts after this one.

Paste everything below the line into Freebuff or Claude Code.

---

Build Phase 2 of the BizLaunch visual redesign. The research in `UI_MOTION_RESEARCH.md` is approved. Do not repeat it.

Use the `frontend-developer` agent to build and `testing-agent` to verify. Before writing UI code, load the `frontend-design` skill. If it is not installed, read `~/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md`.

## Read first

- `UI_MOTION_RESEARCH.md` (all of it)
- `FREEBUFF_UI_MOTION.md`, Phase 2: its animation requirements, project rules and "Done when" list all apply
- `knowledge.md`

If this prompt and the research disagree, follow this prompt.

## Approved

- Direction A, "Warm Dispatch"
- CSS `offset-path` with transform and opacity. No new dependency.
- Hero journey: 4.8 seconds, plays once, rests on the open box, then shows a Replay button
- The three supporting moments in section 7, and no others
- Remove the dark hero photo
- Move the 15-section idea grid off the home page. Keep `/ideas` working and linked.
- Add the moving box marker to `/demo`
- Do not add the Hindi font now. Add it when the site has Hindi text.

## New hero text

This replaces the headline in the research wireframes.

- Eyebrow: Business setup in India
- h1: Want to start a business, but don't know where to begin?
- Highlighted line inside the same h1: Don't worry. BizLaunch is here to do it for you.
- Paragraph: We set up and run your business: registration, GST, bank account, website, CRM and accounting. You take over any time.
- Keep both buttons, the trust list and the "Built for" line. Replace the right-hand panel with the box scene.
- This headline is longer than the old one. On a 360 x 800 phone, the main button must be visible without scrolling.

## Corrections to the research

1. **Desktop scene size:** a 1180 x 520 scene would shrink to about half size in the right-hand column, making the labels too small. Design it for its real size, about 560 to 600px wide. Use a two-row S-shaped route: stops 1 to 4, then 5 to 7. Labels must be at least 12px as displayed.
2. **Timing:** seven stops means six moves. From 0.3 to 0.9s, the box stays at stop 1 and "Structure chosen" goes in. It then moves once in each 0.6s step, reaching Owner and opening by 4.5s. It rests until 4.8s. Set each stop's `offset-distance` from its real position on the path, not from equal percentages.
3. **Ending:** do not turn the box 90 degrees. Use a small scale change and open the lid.
4. **First paint:** the finished picture is the base style, but it must not flash before the animation starts. Set the start state before first paint, only when motion will really play.
5. **Mobile start:** if the scene starts below the screen, play it when it scrolls into view. If the observer fails, show the finished picture.
6. **Icons:** the emoji in the wireframes are placeholders. Use `lucide-react` icons or custom SVG.
7. **Numbers:** images total about 20 MB, not 34 or 41 MB. Dark marigold on paper is 4.7:1, not 5.12:1. It still passes AA. Check the final colours again yourself.
8. **Social image:** `hero-bg.jpg` is also the social sharing image in `apps/web/src/lib/seo.tsx` and `apps/web/index.html`. Keep that path, resized to 1200 x 630. Delete the CTA and footer photos only after nothing uses them.

## Build order

Track progress in `UI_MOTION_TASKS.md` and update it after every step.

1. Record the baseline before any edit: typecheck, both builds, JS and CSS gzip size, Lighthouse mobile for `/`, and "before" screenshots at 360 and 1440px.
2. Update the design tokens and optimise the images. Check the other pages too, because the new colours affect the whole site.
3. Build the new hero with the STATIC finished scene, at 360 and 1440px.
   **STOP. Show me both screenshots and wait for my approval.**
4. Animate the hero.
   **STOP. Show me the start, middle and end at 360 and 1440px, plus the reduced-motion version, and wait for my approval.**
5. Restyle the rest of the home page in the order given in section 9, step 4. Replace the internal-sounding text listed in section 1.2. Avoid rows of identical white cards.
6. Add the three supporting moments one at a time: Build, Operate, Transfer; the demo marker; the Effort Meter.
7. Run the final verification.

## Rules

- The headline and buttons work immediately and never wait for the animation.
- No looping, scroll hijacking, typing effects or carousels.
- Use real text for the seven stops, readable by screen readers.
- No rupee prices, and no invented reviews, clients or statistics. Label the 21-day sample as an example.
- Keep all routes, search params, API hooks and storage keys working.
- Never edit `routeTree.gen.ts`. Do not change the admin app or `apps/api`.
- Do not build the Community page in this task.
- Do not commit, push or deploy.

## Done when

- Every item in the "Done when" list of `FREEBUFF_UI_MOTION.md` is met or reported with the reason.
- `/`, `/demo`, `/packages`, `/businesses` and `/login` have been checked at 360 and 1440px in the new colours.
- You have given me before and after screenshots, changed files, measured results, and anything you could not verify.
