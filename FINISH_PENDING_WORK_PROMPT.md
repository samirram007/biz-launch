# Finish all pending BizLaunch work

Paste everything below the line into Claude Code or Freebuff from the project root.
To continue in a new session, paste it again. It replaces `FREEBUFF_MASTER.md`.

---

Finish the pending BizLaunch work in the four parts below, in order. Do not start a
part until I have approved the one before it.

## Start here

1. Read `knowledge.md`, `BUILD_PROGRESS.md` and `UI_MOTION_TASKS.md`.
2. Run `git status`. Do not undo or overwrite changes you did not make.
3. Compare the checklist with the code. If they disagree, trust the code and correct
   the checklist.
4. Continue from the first unfinished step. Before editing code for a part, read its
   task files in full.

If instructions disagree, follow this order: my latest message, this prompt,
`FREEBUFF_COMMUNITY_SOCIAL.md` (for Community), the other task files, then the research.

## Part 1: Finish the home page redesign

Task files: `FREEBUFF_UI_MOTION_BUILD.md`, `FREEBUFF_UI_MOTION.md`, `UI_MOTION_RESEARCH.md`

Steps 1 to 4 (baseline, colours, images, animated hero) are built. Do not rebuild them.

1. The hero animation has no recorded approval. Show me its start, middle, end and
   reduced-motion screenshots at 360 and 1440px. **STOP 1: wait for my approval.**
2. Restyle the rest of the home page in `apps/web/src/routes/index.tsx`:
   - Replace internal-sounding text, including "Sell effort levels, not just services",
     "Flipkart-style listings…", "More than a concept" and "Browse every section".
   - Move the 15-section idea grid off the home page. Keep `/ideas` working and linked.
   - Avoid rows of identical white cards.
3. Add the three approved supporting moments, one at a time: Build, Operate, Transfer;
   the moving box marker on `/demo`; the Effort Meter. `EffortMeter.tsx` already
   exists, so check what is missing before changing it.
4. Run the final verification and compare it with the baseline in `UI_MOTION_TASKS.md`.
   Check `/`, `/demo`, `/packages`, `/businesses` and `/login` at 360 and 1440px.
   **STOP 2: show me the results and wait for my approval.**

## Part 2: Community design brief

Task file: `COMMUNITY_DESIGN_RESEARCH_PROMPT.md`

1. Do that research and return the brief it asks for. Use a real browser if you have one.
   If you do not, say which visual details could not be confirmed.
2. Take layout, rhythm and motion ideas from Brivia. Keep the approved BizLaunch
   colours and fonts unless I choose otherwise. Do not copy Brivia's logo, text,
   images or code.
3. The feed must still be visible on the first screen at 360 and 1440px, so do not
   put a large marketing hero above it.
4. List every point where the Brivia style conflicts with `FREEBUFF_COMMUNITY_SOCIAL.md`
   and recommend one option for each.

**STOP 3: show me the brief and wait for my approval.**

## Part 3: Community feed, frontend and API

Main task file: `FREEBUFF_COMMUNITY_SOCIAL.md`. It overrides the product design in
`FREEBUFF_COMMUNITY_FRONTEND.md` and `FREEBUFF_COMMUNITY_BACKEND.md`. Their rules for
privacy, AI, rate limits, investment safety, testing and accessibility still apply.

1. Update the FRONTEND and BACKEND files, including the API contract, and the
   checklist in `BUILD_PROGRESS.md`, to match the SOCIAL file and the approved brief.
2. Build the feed and post page with labelled sample data, for local development only.
   **STOP 4: show me screenshots at 360 and 1440px and wait for my approval.**
3. Build the other Community pages, move the document page to `/community/documents`
   with all its features and old links working, and build the admin review page.
4. Build the API: groups, posts, comments, Helpful, saves, profiles, connections,
   messages, notifications, blocks, reports and admin.
5. Connect the frontend and remove the sample data.
6. Build the AI helper last, tested with fake responses. Everything else must work
   with AI off. **STOP 5: ask me before any real AI call that costs money.**

## Part 4: Final check and cleanup

1. Run `pnpm typecheck` and `pnpm build` in the root, and `php artisan test` in `apps/api`.
2. In a browser, check the home page, `/demo`, all Community pages, sign-in and admin.
   Then run this flow: user A posts, user B comments and sends a connection request,
   A accepts, they chat, B blocks A.
3. Update `knowledge.md` and `apps/api/README.md`.
4. List the finished prompt and plan files that can now be deleted, and anything in
   them worth moving to `knowledge.md` first.
   **STOP 6: delete nothing until I approve the list.** Check that each file is
   committed first, and tell me about any that git could not restore.

## Rules for every part

- Do not commit, push or deploy. I will commit after each part.
- Never run `migrate:fresh` or delete local data, even though `knowledge.md` lists that
  command. Use new migrations only, and a separate database for tests and browser checks.
- Do not reuse or change `community_threads` or `community_spaces`; the Answers page
  uses them. Keep testimonials, comments, documents and bookings working.
- Do not print or commit `.env` values. If a key is needed, tell me which variable to set.
- Never edit `routeTree.gen.ts` by hand. Do not add a dependency without asking me.
- Do not show BizLaunch rupee prices. Do not invent members, posts, reviews, clients
  or statistics.
- Do not add features the task files do not ask for. For small choices, pick the
  simplest option and record it in `BUILD_PROGRESS.md`.
- After every step, update `BUILD_PROGRESS.md` with what is done, what is next, and
  test results. Record my approvals there too.

## Before you call a part finished

Go through the "Done when" list in its task files and test each item by running it, not
only by reading the code. Fix failures. Then report the changed files, test results,
anything you could not check, and anything I must do.

Begin now with "Start here".
