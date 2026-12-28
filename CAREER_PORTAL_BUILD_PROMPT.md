# Prompt: build the career portal

Paste everything below the line into Claude Code or Freebuff, opened at the repo root.

---

You are a full-stack developer on BizLaunch. Build a career portal across `apps/api` (Laravel), `apps/web` (public site) and `apps/admin` (admin panel). If a `frontend-design` skill is available, load it for the public pages.

## Goal

There is no career page on the website today. Build it from scratch, working end to end:

1. **Career page** at `/careers`, with a page for each job
2. **Application form** with resume upload, connected to the real API
3. **API** and database tables for jobs and applications
4. **Admin pages** to publish jobs and manage applicants

Build all three stages below in one run, in order. Run the tests after each stage and fix failures before moving on. Do not stop for approval between stages. Do not stop at a plan, a mock-up or a form that does not save.

This is BizLaunch's **own** careers site. It is not a job board where other companies post jobs. Do not build employer accounts, paid listings, candidate search, resume parsing or AI scoring.

## Start here

1. Run `git status`. Preserve every change you find.
2. Read `knowledge.md`, `BUILD_PROGRESS.md`, `apps/api/README.md`, and the relevant files in `.agents/`: `backend-developer.ts`, `frontend-developer.ts`, `testing-agent.ts`.
3. Read these as patterns to copy:
   - **API module:** `apps/api/app/Modules/Support/`, `app/Providers/ModuleServiceProvider.php`, `app/Providers/AppServiceProvider.php` (rate limiters), `routes/api.php`
   - **Private files:** `apps/api/app/Modules/Documents/`
   - **Web:** `routes/businesses.tsx`, `routes/businesses_.$businessId.tsx`, `routes/account.tsx`, `routes/__root.tsx`, `components/SupportForm.tsx`, `components/QueryState.tsx`, `lib/api.ts`, `lib/queries.ts`, `lib/seo.tsx`, `data/schemas.ts`, `styles.css`
   - **Admin:** `App.tsx`, `components/NavDrawer.tsx`, `pages/BookingsPage.tsx`, `components/ui/`
4. Add a "Career portal" part with the stages below to `BUILD_PROGRESS.md`. I have approved starting it alongside the unfinished parts. Do not work on those parts.

If the code and this prompt disagree, follow the code's conventions and tell me.

## Stage 1: API

Create `apps/api/app/Modules/Careers/` with the same layers as `Support`, and bind its interfaces in `ModuleServiceProvider`. Add new migrations only; never edit old ones. Laravel already uses a `jobs` table for its queue, so use these names:

**`job_openings`**
- `slug` (unique), `title`, `department`, `location`
- `work_mode`: `onsite`, `hybrid`, `remote`
- `employment_type`: `full_time`, `part_time`, `contract`, `internship`
- `experience_min` and `experience_max` in years, nullable
- `salary_min`, `salary_max`, nullable, in rupees, and `salary_period`: `month` or `year`
- `summary`, `description`, and JSON lists `responsibilities`, `requirements`, `nice_to_have`
- `openings_count`, `status`: `draft`, `published`, `closed`
- `published_at`, `closes_at`, timestamps

**`job_applications`**
- `reference` (unique and hard to guess), `job_opening_id`, nullable `user_id`
- `name`, `email`, `phone`, `city`, `experience_years`, nullable `notice_period_days`, `portfolio_url`, `cover_note`
- `resume_path`, `resume_original_name`, `resume_mime`, `resume_size`
- `status`: `new`, `reviewing`, `interview`, `offer`, `hired`, `rejected`, `withdrawn`
- `consented_at`, timestamps
- Unique on `job_opening_id` + normalised (lowercase) `email`

**`job_application_events`**: application, admin user, type (`status_changed` or `note`), old status, new status, note, timestamps. Admin only.

### Routes under `/api/v1`

| Route | Access | Purpose |
|---|---|---|
| `GET /careers/jobs` | Public | Open jobs: search, filters, pagination, filter options |
| `GET /careers/jobs/{slug}` | Public | One job |
| `POST /careers/jobs/{slug}/applications` | Public, rate limited | Apply (multipart) |
| `GET /careers/applications/mine` | Signed in | My applications |
| `POST /careers/applications/{reference}/withdraw` | Signed in, own only | Withdraw |
| `GET, POST /admin/careers/jobs` | Admin | List and create |
| `GET, PUT, DELETE /admin/careers/jobs/{id}` | Admin | View, edit and delete |
| `GET /admin/careers/applications` | Admin | Filter by job and status, search, paginate |
| `GET, PATCH, DELETE /admin/careers/applications/{id}` | Admin | View, change status, erase |
| `POST /admin/careers/applications/{id}/notes` | Admin | Add a private note |
| `GET /admin/careers/applications/{id}/resume` | Admin | Download the resume |

### Rules

- A job is open only when it is `published` and `closes_at` is empty or in the future. Drafts return 404. Closed jobs still load by link, marked closed, but reject applications.
- Guests can apply. If a valid token is sent, set `user_id` from the token, never from the request body. Do not link old guest applications to an account by email, because emails may be unverified.
- A second application to the same job with the same email returns 422 with a clear message. The database constraint must also handle two requests at once.
- Resume: required; PDF, DOC or DOCX; 5 MB maximum. Check the real file type, not just the name. Store it on the private `local` disk under a random name. Never return its path or a public URL. Delete the file if saving the application fails.
- Send resumes as attachments with `X-Content-Type-Options: nosniff`.
- Add a named `job-applications` rate limiter and a hidden honeypot field.
- An applicant can withdraw only before `hired` or `rejected`.
- Show applicants a simple status only. Never expose notes, events or other applicants.
- A job with applications cannot be deleted, only closed. Erasing an application removes its resume and events too.
- Record every status change with the admin who made it.
- Consent is required. Do not log applicant details or resume contents.
- Use the existing error shapes: `{message}` and `{message, errors}`.

Email: send the applicant a confirmation through Laravel mail. A mail failure must not fail the application. Local mail uses the `log` driver, so do not claim real delivery works. Status emails are out of scope.

Do not seed fake jobs. Use factories in tests.

Write `tests/Feature/CareersTest.php` covering: hidden drafts, expired jobs, filters, guest and signed-in applying, ignored `user_id` input, duplicates, bad and oversized files, missing consent, honeypot, rate limit, withdrawing only your own application, admin-only access, resume download, status history, and file deletion.

When the tests pass, continue to Stage 2.

## Stage 2: public website

- **`/careers`**: a short, honest introduction, then the job list. Search plus department, location, work mode and job type filters, all kept in the URL. The first job, or the empty state, should be visible at 1440x900 without scrolling.
- **`/careers/{slug}`**: job details, key facts, closing date, and the application form on the same page. On phones, an Apply button jumps to the form.
- **Application form:** contact details, experience, optional links and note, resume picker with file name and size, and consent. Validate with Zod, show field errors and an error summary, and stop double submits. Keep typed text if sending fails. After success, show the reference.
- **`/account`**: a "My job applications" section with status and Withdraw, which asks for confirmation.
- Add Careers to the More menu and footer, not the main header.
- Add page titles and descriptions through `lib/seo.tsx`. Add `JobPosting` structured data only for open jobs, using real values only.
- Add `/careers` to `scripts/generate-sitemap.mjs`. Jobs live in the database, so do not invent sitemap entries for them; mention this limit in your report.

Use flat route files: `careers.tsx` and `careers_.$slug.tsx`. Do not create a `careers/` folder. Let the plugin regenerate `routeTree.gen.ts`.

Design:
- Keep the "Warm Dispatch" colours, fonts and existing components. Style with `.cr-*` classes in `styles.css`.
- Make the list easy to scan: title first, then location, work mode and type. Avoid a grid of identical cards.
- Build loading, empty, no-match, error, closed-job and success states. With no open jobs, say so plainly and link to `/contact`.
- Show salary only when the job has one. Salary is the one exception to the "no rupee amounts" rule.
- Do not invent benefits, team photos, employee quotes, awards or staff numbers.

When typecheck and build pass, continue to Stage 3.

## Stage 3: admin panel

- **Careers: jobs:** list with status and applicant count; create, edit, preview, publish and close. Confirm before deleting.
- **Careers: applicants:** filter by job and status, search, and open an applicant to see details, download the resume, change status, add notes and read the history. Confirm before erasing.
- Add both views to `App.tsx` and the navigation. Use the existing Sheet and `search-select` components, not native `<select>`.
- Download resumes through the authenticated API client. Never put a token in a URL.

## Rules

- Do not commit, push or deploy. Delete only files you created.
- Do not add dependencies.
- Do not run `migrate:fresh` or `db:wipe` on the local database, or change its data. Do not edit `.env` files or print their values.
- Local MariaDB on port 3307 is often down. Tests use in-memory SQLite. For browser checks, use a throwaway SQLite database outside the repo, and delete it afterwards.
- Do not change the home page, `/demo`, the Community pages, `idea*.md`, `AGENTS.md` or other prompt files.
- No dead or pretend controls.
- Stop only processes you started.

## Check your work

- Run `pnpm test:api`, `pnpm typecheck` and `pnpm build`.
- Test the whole path in a browser: admin publishes a job, a guest applies, a signed-in user applies and withdraws, and the admin downloads a resume and changes a status.
- Check widths 320, 360, 768, 1280 and 1440 for sideways scrolling, keyboard use, visible focus, AA contrast, 44 px touch targets, reduced motion and console errors.
- Confirm a guest and a normal user cannot open any admin route or resume.
- Save screenshots in `ui-shots/careers/`, look at them, and fix what is wrong. Use made-up applicant details only.
- Update `knowledge.md`, `apps/api/README.md` and `BUILD_PROGRESS.md`.

## Final report

Start with how to open the career page and publish the first job. Then list the changed files, routes, migrations, test results and screenshot paths. Say what you could not verify and what I must decide before launch, including how long to keep applicant data and the privacy wording beside the consent box.
