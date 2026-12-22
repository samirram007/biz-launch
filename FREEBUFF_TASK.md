# Freebuff task: finish the API, wire it to the frontend, verify everything

Paste everything below the line into Freebuff.

---

You are the orchestrator for this task. Do not write code yourself. Delegate every step to the project agents in `.agents/`:

- `backend-developer` builds and fixes the Laravel API in `apps/api`.
- `frontend-developer` connects `apps/web` and `apps/admin` to that API.
- `testing-agent` writes and runs the tests and reports PASS or FAIL.
- `research` (optional) looks up library or framework details when an agent is unsure.

Read `knowledge.md` and `README.md` before you plan.

## How to run this task

1. **Plan first.** Before any code changes, write `TASKS.md` in the repo root. List the modules below in order. Under each module, list its steps as checkboxes (`- [ ]`), and give every step an owner agent. Show me the plan, then start.
2. **Work one module at a time**, always in this order:
   1. `backend-developer` finishes the API steps for the module and adds or updates feature tests in `apps/api/tests/Feature`.
   2. `frontend-developer` connects web and/or admin to those endpoints. It replaces static imports from `apps/web/src/data/*` with TanStack Query hooks in `src/lib`.
   3. `testing-agent` verifies the module: runs `php artisan test` (only the module's tests, then the full suite), `pnpm --filter @bizlaunch/web build` and `pnpm --filter @bizlaunch/admin build`, then reports PASS/FAIL for each step.
   4. If anything fails, send the failure back to the agent that owns the step, fix it, and verify again. Do not start the next module until this one is all PASS.
   5. Tick the steps off in `TASKS.md` and add a one-line result under the module.
3. **Stop on errors. Fix first, then continue:**
   - If any error appears (a failing test, a build or type error, a PHP or runtime error, a failed migration, a console error), stop the current step immediately. Fix that error before you do anything else, then re-run the check that failed. Do not move to the next step or module while any error is open, even a small one.
   - Keep every change small and limited to the step it belongs to. One step must never break code that already works. After each step, re-run the full suite (`php artisan test` plus both builds). If something that passed before now fails, fix the regression before going on. If it can't be fixed, revert that step's changes and mark the step `BLOCKED` with the reason.
   - Never "fix" an error by deleting tests, skipping tests, disabling type checks, or adding `@ts-ignore`, `any` or `--no-verify`.
   - Before the first step, record a baseline: run `php artisan test` and both builds, and write the results at the top of `TASKS.md`. Errors that already existed get fixed first, as step 0.
4. **Keep task status current so work can resume:**
   - `TASKS.md` is the only source of truth for progress. Update it after **every** step, not at the end of a module.
   - Every step has a status: `[ ] TODO`, `[~] IN PROGRESS`, `[x] DONE`, `[!] BLOCKED`, or `[E] ERROR (fixing)`. Mark the step `IN PROGRESS` before you start it.
   - Under each step, write one line: the files changed, the command that verified it and its result, and any error with how it was fixed.
   - Keep a `## Current position` section at the top of `TASKS.md` with the current module and step, the last thing done, the next action, and any open errors.
   - **Resuming:** if this task is started again or picks up after an interruption, read `TASKS.md` first. Continue from `Current position`, re-verify the last `IN PROGRESS` or `ERROR` step, and never redo steps already marked `DONE`.
5. **Rules for every agent:**
   - Follow the module layout in `apps/api/app/Modules/<Domain>` (Contracts, Services, Repositories, Facades, Http/Requests, Http/Resources, Models). Bind services in the ModuleServiceProvider.
   - All routes live under `/api/v1`. Admin routes go under `/api/v1/admin` with the `auth:api` and `admin` middleware.
   - Never edit `apps/web/src/routeTree.gen.ts`.
   - Every API response the frontend uses gets a TypeScript type in `src/lib/types.ts`. Every form validates with Zod.
   - Do not commit, push or deploy.
   - Never report PASS for a command that was not run.

## Modules

### Module 1: Auth (backend + web + admin). Do this first.
Endpoints: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/social/{provider}/redirect|callback`.

Steps:
1. Backend: review `AuthController`, `AuthService`, `UserRepository` and the form requests. Validate inputs (email format, unique email, password min 8 and confirmed). Return a consistent JSON error shape for 401, 403 and 422. Rate-limit login and register.
2. Backend: add `POST /auth/forgot-password` and `POST /auth/reset-password` if they are missing. Add `PUT /auth/me` (update name and email) and `PUT /auth/password` (change password, current password required).
3. Backend: make sure `UserResource` never exposes the password, remember token or other secrets, and that `isAdmin` is set correctly.
4. Web: login and register forms in `routes/login.tsx`, social login through `auth.callback.tsx`, and an account page (`account.tsx`) for editing the profile and changing the password.
5. Web: on a 401 in `lib/api.ts`, try `/auth/refresh` once, retry the request, and log out if the refresh fails. Guard protected routes (account, bookings, documents) so they redirect to `/login` and come back afterwards.
6. Admin: login uses the same API, and a non-admin user is refused with a clear message. Same 401 refresh and logout handling.
7. Tests: extend `tests/Feature/AuthTest.php` (see the final verification list below).

### Module 2: Catalog, Ideas, Businesses, Packages (public content)
Endpoints: `/products`, `/ideas`, `/businesses`, `/packages`, `/packages/effort-modes`, `/packages/recommend`, `/packages/plan-builder`.
1. Backend: check that each endpoint returns everything the web pages currently read from `src/data/*` (catalog, ideas, businesses, businessDetails, businessPlaybooks, plan). Seed any missing data.
2. Web: switch `products`, `ideas`, `businesses`, `businesses_.$businessId`, `packages` and `PlanBuilder` to API hooks, with loading, empty and error states.
3. Admin: CRUD for these through `/admin/content/{resource}`.
4. Testing: feature tests for every endpoint, plus both builds.

### Module 3: Roadmap, Demo, How we work (Operations)
Endpoints: `/roadmap`, `/roadmap/progress`, `/demo`, `/demo/progress`, `/how-we-work` and their admin routes.
1. Backend: the progress endpoints save per user and require auth.
2. Web: `roadmap.tsx`, `demo.tsx` and `how-we-work.tsx` read from the API. Logged-in users save their progress to the API instead of localStorage.
3. Admin: `RoadmapPage`, `DemoPage` and `OperationsPage` edit through the admin endpoints.
4. Testing.

### Module 4: Bookings
1. Backend: `GET/POST/DELETE /bookings` (users can only see and delete their own) and the admin booking routes.
2. Web: `book.tsx` creates a booking, and the account page lists and cancels bookings.
3. Admin: `BookingsPage` lists bookings and updates or deletes them.
4. Testing, including a check that user A cannot delete user B's booking (403 or 404).

### Module 5: Support and Answers
1. Backend: `/answers`, `/faqs`, `/support/channels`, `POST /support/requests` (validated and rate-limited), and the admin support-request routes.
2. Web: `answers.tsx`, `contact.tsx` and `SupportForm` use the API instead of `src/data/help.ts`.
3. Admin: `SupportRequestsPage`.
4. Testing.

### Module 6: Community (testimonials, comments, community documents)
1. Backend: the public list endpoints, authenticated create, `/testimonials/mine`, and admin moderation.
2. Web: `testimonials.tsx` and `community.tsx`. Posting requires login.
3. Admin: `ReviewsPage`.
4. Testing.

### Module 7: Documents and Shares
1. Backend: folders, documents (CRUD, move, copy, download, preview), permissions, share links, and the public `/shares/{token}` routes. Users must only reach their own documents or ones shared with them.
2. Web: the documents UI and `share.$token.tsx`.
3. Admin: `DocumentsPage`.
4. Testing, including access-control cases.

### Module 8: Search and Admin dashboard and users
1. Backend: `/search` and `/admin/dashboard`, `/admin/users` (list, update, delete), `/admin/cache/flush`.
2. Web: `search.tsx`. Admin: `OverviewPage` and `UsersPage`.
3. Testing.

## Final verification: the whole user auth system (testing-agent)

When all modules are PASS, the `testing-agent` runs a full auth verification and writes the results to `AUTH_VERIFICATION.md`:

**API feature tests (must exist and pass):**
- Register: success; duplicate email (422); bad email or short password (422); the response never contains the password.
- Login: success returns a JWT; wrong password (401); unknown email (401); rate limit kicks in.
- `/auth/me`: works with a valid token; 401 with no token, a bad token or an expired token.
- Refresh: a valid token gets a new token; the old token stops working if blacklisting is enabled.
- Logout: the token is invalidated, and `/auth/me` returns 401 afterwards.
- Forgot and reset password: the full flow works; an invalid or expired reset token is rejected.
- Update profile and change password: a wrong current password is rejected, and the new password works on login.
- Admin guard: every `/admin/*` route returns 401 without a token and 403 for a non-admin user, and works for an admin.
- Ownership: a user cannot read or change another user's bookings, documents or progress.
- Social login redirect and callback: an unsupported provider is rejected (mock Socialite).

**Frontend checks (both builds pass, then a manual or scripted walkthrough with `pnpm dev`):**
- Web: register, then log out, log in, refresh the page (session survives), open the account page, change the password, log out, and confirm protected routes redirect to `/login`.
- Web: an expired token is refreshed automatically once, and the user is logged out if the refresh fails.
- Admin: an admin can log in; a non-admin is refused; logout works.

**Report format:** a table of each check with PASS/FAIL, the command that was run, and the file and line of any failure. Finish with `php artisan test` (full suite) and both builds green. If anything fails, send it back to the owning agent and repeat until it is all PASS.
