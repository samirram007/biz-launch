# Freebuff task: resume the interrupted UI task

Paste everything below the line into Freebuff.

---

The UI task from `FREEBUFF_UI_TASK.md` was interrupted when the internet connection dropped. Resume it. All of its rules still apply: one module at a time, fix errors first, small steps, update status after every step, no new UI framework, no rupee prices, Sheet selector in admin, never edit `routeTree.gen.ts`, and do not commit, push or deploy.

Use `frontend-developer` for code changes and `testing-agent` for verification. Read `UI_TASKS.md`, `UI_RESEARCH.md` and `knowledge.md` first.

## Known state when the connection dropped (checked on 22 Dec)

- **`UI_TASKS.md` is out of date.** Every step is still `[ ] TODO` and `Current position` says M1-1. The status was last saved at 08:33, but code kept changing until 08:45 without status updates. **Do not trust the checkboxes. Rebuild the status from the code.**
- **Files changed after the last status update** (signs of M1 to M4 work):
  - Web: `styles.css`, `routes/__root.tsx`, `index.tsx`, `packages.tsx`, `businesses.tsx`, `contact.tsx`, `demo.tsx`, `roadmap.tsx`, `login.tsx`, `reset-password.tsx`, `components/SiteMenu.tsx`, `Skeleton.tsx`, `QueryState.tsx`, `EffortMeter.tsx`, `FormErrorSummary.tsx`, `PasswordInput.tsx`, `AuthPanel.tsx`, `AccountForms.tsx`, `PlanBuilder.tsx`, and `public/favicon.svg`.
  - Admin: `styles.css`, `App.tsx`, `components/NavDrawer.tsx`, `States.tsx`, `lib/nav.ts`, and `public/favicon.svg`.
- **Open error:** `pnpm typecheck` fails with `apps/web/src/routes/demo.tsx(163,9): error TS6133: 'remainingMinutes' is declared but its value is never read.` The demo page edit (M4-7) was probably cut off halfway.
- Admin typecheck passes. The builds have not been run since the interruption.

## Step 1: check how much is remaining (no new features yet)

1. `testing-agent` runs `pnpm typecheck`, `pnpm --filter @bizlaunch/web build` and `pnpm --filter @bizlaunch/admin build`, and records the results.
2. `frontend-developer` audits **every step M1-1 to M7-4** in `UI_TASKS.md` against the real code (`git diff`, the files listed in each step, `grep` for the expected tokens, components and attributes). It marks each step as:
   - `[x] DONE`: fully implemented. Note the evidence (file plus what was found).
   - `[~] PARTIAL`: started but incomplete. List exactly what is missing.
   - `[ ] TODO`: not started.
3. Look closely at files that may have been half-written when the connection dropped, especially `demo.tsx`, `roadmap.tsx`, `EffortMeter.tsx` and the end of `apps/web/src/styles.css`. Check for unfinished JSX, unused variables, CSS classes used in TSX but never defined (and the reverse), and broken imports.
4. Update `UI_TASKS.md`:
   - correct every checkbox
   - add a `## Resume audit (date)` section listing the build and typecheck results, done/partial/todo counts per module, and open errors
   - rewrite `## Current position` to show the first PARTIAL or TODO step and the next action
5. **Show me the remaining-work summary:** done, partial and todo counts per module, the open errors, and the step you will resume from. Then continue straight on to Step 2. Do not wait for approval unless something looks broken or risky.

## Step 2: fix errors first

- Fix the `demo.tsx` TS6133 error properly: finish the intended use of `remainingMinutes` from M4-7 (the Effort Meter "Z left" text). Do not delete it blindly.
- Fix every other error the build, typecheck or audit found.
- Re-run typecheck and both builds. Continue only when all three exit 0. Mark these as step 0 fixes in `UI_TASKS.md`.

## Step 3: finish PARTIAL steps, then continue TODO

- Complete the PARTIAL steps in module order, then continue the TODO steps from where `Current position` points, through M7.
- After each step:
  - run typecheck and both builds
  - run the module's verify step at the end of each module (320, 360, 768, 1024 and 1440 widths, no horizontal scroll, and login and protected routes still working)
  - tick the step, add its one-line result, and update `Current position`
- **Save status after every single step**, so another interruption loses at most one step. If a step is cut off again, the next resume repeats only that step.
- If a step breaks something that worked before, fix it. If it can't be fixed, revert that step's changes only and mark it `[!] BLOCKED` with the reason.

## Finish

Complete M7: the final browser pass with the PASS/FAIL table, login and logout checks, and the "Before → After" summary per page in `UI_TASKS.md`. Then report back with a final summary.
