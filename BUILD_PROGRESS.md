# Build progress

Three parts, in order. Do not start a part until the one before is finished and the user approves it.

## Part 1 — UI motion build (`FREEBUFF_UI_MOTION_BUILD.md`)

- [x] 1. Record baseline (typecheck, builds, gzip sizes, Lighthouse mobile `/`, before screenshots 360 + 1440)
- [x] 2. Design tokens + image optimisation (Direction A "Warm Dispatch", remove photo backgrounds, resize/encode content photos)
- [x] 3. Static finished hero scene at 360 and 1440 — **WAITING for approval (1)**
- [x] 4. Animate the hero — **WAITING for approval (2)**
- [ ] 5. Restyle the rest of the home page, fix internal-sounding copy
- [ ] 6. Supporting moments: Build/Operate/Transfer, demo marker, Effort Meter
- [ ] 7. Final verification — **STOP for approval (3)**

## Part 2 — Community frontend (`FREEBUFF_COMMUNITY_SOCIAL.md`, contract in `FREEBUFF_COMMUNITY_FRONTEND.md`)

Started before Part 1 was finished, at the user's request.

- [x] 1. Update both Community files, the API contract and these checklists to match the social spec
- [x] 2. Move the document page to `/community/documents`, redirect old `#document-{id}` links, update links + sitemap
- [x] 3. Header: Community in the primary nav and menu, removed from More
- [x] 4. Feed, group feeds and post page with comments, using dev-only sample data — **WAITING for approval (4)**
- [ ] 5. Create post page, enable the feed's Post box and starter prompts, Post button on phones
- [ ] 6. Edit, delete, save, report and block
- [ ] 7. Profiles, Connect, messages and notifications
- [ ] 8. Admin: Community review page
- [ ] 9. Final verification — **STOP for approval (5)**

## Part 3 — Community backend (`FREEBUFF_COMMUNITY_BACKEND.md`)

- [ ] 1. Read required files and the API contract
- [ ] 2. API: groups, posts, comments, Helpful, saves
- [ ] 3. API: profiles, connections, messages, notifications, blocks
- [ ] 4. API: reports, automatic hiding, admin review; fix document links in `/search`
- [ ] 5. Connect the frontend and delete the sample data
- [ ] 6. AI: writing help, matching, moderation notes. Ask before any real paid AI call — **STOP for approval (6)**
- [ ] 7. Tests + final check of home, `/demo`, Community, sign-in, admin

## Decisions log

- Part 1 step 2: API had no vendor dir and no MariaDB. Ran `composer install` and served a throwaway SQLite copy at `/tmp/bizlaunch-check.sqlite` on port 8000 for visual checks only. No app data or `.env` changed.
- Part 1 step 2: `cta-bg.jpg` and `footer-bg.jpg` deleted; `hero-bg.jpg` kept at 1200x630 (82 kB) because `seo.tsx` and `index.html` use it as the social image.
- Part 1 step 3: Stop labels are SVG text (SVG `aria-hidden`), with the same 7 stops in a screen-reader `<ol>`. Takeover Kit chips are real HTML text under the scene. Chosen for legibility at 360px and to keep the scene simple.
- Part 1 step 3: Hero stacks at ≤1150px so the desktop scene never shrinks below ~600px (labels stay ≥12px). Mobile scene (vertical route) shows at ≤760px.
- Verify screenshots are saved in `ui-shots/part1/` (temporary, not part of the app).
- Part 1 step 4: the box keeps its base `translate` + `scale(1.04)` for the static picture; motion uses `offset-path` with an invisible square anchor inside the box group so the bbox centre (offset anchor) stays on the box body. Timeline is 4.8 s, plays once, Replay appears only at the end.
- Part 1 step 4: per-stop captions are plain HTML in a fixed-height strip below the scene (2.7 rem), so text never shifts layout and stays ≥ 14.7 px on mobile.
- Part 2: `/community/new` is not built, so the feed's Post box is disabled and says "coming soon". Without the API the feed says it is not open yet.
- Part 2: run the sample data with `VITE_COMMUNITY_MOCK=true pnpm dev:web`. It works only in dev mode.
- Part 2: the funding notice is shown in full on funding posts in the feed as well as on the post page.
- Part 2: screenshots are in `ui-shots/community/`.

## Part 4 — Career portal (`CAREER_PORTAL_BUILD_PROMPT.md`)

All three stages are built. The user asked for one run without approval stops.

- [x] 1. Migration only: `job_openings`, `job_applications`, `job_application_events` (new file; old ones untouched)
- [x] 2. `app/Modules/Careers/` mirrors the Support module (Contracts/Services/Repositories/Facades/Http/Requests/Http/Resources/Models), bound in `ModuleServiceProvider`
- [x] 3. Routes under `/api/v1`: public jobs index/show + apply, signed-in mine + withdraw, admin jobs CRUD, admin applications list/show/status/notes/erase/resume
- [x] 4. Rules implemented: open = published and open or future close, drafts 404, closed loads but rejects applying, `user_id` from token only, 422 duplicate + DB unique, resume PDF/DOC/DOCX ≤ 5 MB with real MIME check on the private `local` disk with a random name, file deleted when saving fails, download as attachment with `nosniff`, no path/URL returned, `job-applications` rate limiter (10/min + 60/min IP), honeypot `website`, consent required, withdraw before hired/rejected, job with applications cannot be deleted, erase removes resume + events, every status change logged with the admin, applicant sees status only, confirmation mail through Laravel mail (array/log; failure does not fail the application)
- [x] 5. `tests/Feature/CareersTest.php`: 25 tests, 165 assertions — all pass. Full suite: 63 passed, 886 assertions
- [x] 6. `php artisan test` green (63 passed); no new dependencies, no commits, no seeding
- [x] 7. Stage 2, website: `/careers`, `/careers/{slug}` with the application form, "My job applications" in `/account`, links in More and the footer, sitemap entry
- [x] 8. Stage 3, admin: Careers: jobs and Careers: applicants
- [x] 9. Browser check of the full path on a throwaway SQLite database, 320-1440 px. Screenshots in `ui-shots/careers/`
- [ ] 10. Run `php artisan migrate` on the real database (it was offline)
- [ ] 11. Before launch: decide how long to keep applicant data, and review the consent text

### Decisions log
- Part 4: resume saved with `$file->store('careers/resumes', 'local')` and the file is deleted in the controller's `catch` block when the DB write fails.
- Part 4: `JobApplicationResource` falls back to `JobApplication::find()` when given an array (the repo returns arrays for lists) so `mine`, admin list and admin detail all render.
- Part 4: events are ordered newest first; the admin detail response shows them in that order and each event carries `old_status`/`new_status` plus `by`/`admin`.
- Part 4: `PATCH` was added alongside `PUT` on admin job updates because the panel uses PATCH.
- Part 4: admin job delete returns 422 when applications exist (close instead).
- Part 4: the admin list returns plain objects; the detail returns the resource so events and admin names appear.
- Part 4: `tests/Feature/AuthTest.php` needed a URI override for the new admin `{id}` routes so the admin-route coverage test can GET a list instead.
- Part 4: fixes made after Stage 1: the admin jobs list returned applications; public lists lost work mode, salary and dates; `?open=1` could show drafts; status changes saved an invented "Looking good" note; references were short and guessable; two duplicate applications at once caused a 500. Publishing no longer needs a date, and `new` and `reviewing` applications can be rejected.
