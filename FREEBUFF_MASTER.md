# BizLaunch master prompt: redesign, Community page and AI

Use this one prompt to run all three tasks in order. To continue in a new session, paste it again. Paste everything below the line into Freebuff or Claude Code from the project root.

---

Complete the BizLaunch work described in the three task files below. Work through them in order, one at a time. Do not start a part until the one before it is finished and I have approved it.

## Start here

1. Read `knowledge.md`.
2. Read `BUILD_PROGRESS.md` if it exists, and continue from the first unfinished step. If it does not exist, create it with a checklist of the three parts and their steps.
3. Run `git status`. Do not undo or overwrite changes you did not make.
4. Read the full task file for the current part, and every file it tells you to read, before editing code.

## The three parts

| Part | Task file | Result | Agents |
|---|---|---|---|
| 1 | `FREEBUFF_UI_MOTION_BUILD.md` | New design, new headline and the travelling box animation | `frontend-developer`, then `testing-agent` |
| 2 | `FREEBUFF_COMMUNITY_FRONTEND.md` | Community page in the header: hire, consultancy, investment | `frontend-developer`, then `testing-agent` |
| 3 | `FREEBUFF_COMMUNITY_BACKEND.md` | Community API, AI features, and connection to the frontend | `backend-developer`, then `testing-agent` |

In each file, the instructions are below the first `---` line. If your tool does not have these agents, do the work yourself, following the matching file in `.agents/`.

The research is finished and approved in `UI_MOTION_RESEARCH.md`. Do not repeat it.

## If instructions disagree

1. My latest message comes first.
2. Then the task file for the current part.
3. Then `UI_MOTION_RESEARCH.md` and the other project documents.

The API contract at the end of `FREEBUFF_COMMUNITY_FRONTEND.md` applies to both Part 2 and Part 3. Part 2 must use the design approved in Part 1.

## Stop and wait for my approval

1. Part 1: after the still hero, with screenshots at 360 and 1440px
2. Part 1: after the hero animation, with start, middle, end and reduced-motion screenshots
3. At the end of Part 1
4. At the end of Part 2
5. In Part 3: before any real AI call that costs money

At each stop, show the result, say what you need from me, and wait. Between stops, keep working. For small choices, pick the simplest option that fits the task file and note it in `BUILD_PROGRESS.md`. Ask me only if you are blocked or a choice would be hard to undo.

## Rules for every part

- Do not commit, push or deploy. I will commit after each part.
- Do not run `migrate:fresh` or any command that deletes local data.
- Do not print or commit `.env` values. If an API key is needed, tell me which variable to set.
- Never edit `routeTree.gen.ts` by hand.
- Do not show BizLaunch rupee prices, and do not invent reviews, clients, people or statistics.
- Do not add features that the task files do not ask for.
- Update `BUILD_PROGRESS.md` after every step: what is done, what is next, decisions made, and test results.

## Before you call a part finished

1. Go through its "Done when" list and check each item by running it, not by reading the code.
2. Fix failures. If you cannot fix or test something, say so clearly.
3. Report the changed files, the test results, anything not checked, and anything I must do.

After Part 3, run `php artisan test` in `apps/api` and `pnpm typecheck` and `pnpm build` in the root. Then check the home page, `/demo`, the Community pages, sign-in and the admin Community page once more in a browser, and give me one short final report.

Begin now with "Start here".
