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

## Part 2 — Community frontend (`FREEBUFF_COMMUNITY_FRONTEND.md`)

- [ ] 1. Read required files, check routes and links to `/community`
- [ ] 2. Move document page to `/community/documents`, add flat routes, update links + sitemap
- [ ] 3. Header: add Community to primary nav + menu, check 960/1024/1280
- [ ] 4. Community home: heading, three choices, AI ask box, post list with filters/search, how it works
- [ ] 5. Create post page with AI draft, guest draft in sessionStorage, warnings
- [ ] 6. Post detail + introductions + report
- [ ] 7. Account: My posts + Introductions
- [ ] 8. Admin: Community posts page
- [ ] 9. Mock data behind `VITE_COMMUNITY_MOCK=true` (dev only)
- [ ] 10. Final verification — **STOP for approval (4)**

## Part 3 — Community backend (`FREEBUFF_COMMUNITY_BACKEND.md`)

- [ ] 1. Read required files and the API contract
- [ ] 2. Build API + AI features, connect frontend
- [ ] 3. Ask before any real paid AI call — **STOP for approval (5)**
- [ ] 4. Tests + final check of home, `/demo`, Community, sign-in, admin

## Decisions log

- Part 1 step 2: API had no vendor dir and no MariaDB. Ran `composer install` and served a throwaway SQLite copy at `/tmp/bizlaunch-check.sqlite` on port 8000 for visual checks only. No app data or `.env` changed.
- Part 1 step 2: `cta-bg.jpg` and `footer-bg.jpg` deleted; `hero-bg.jpg` kept at 1200x630 (82 kB) because `seo.tsx` and `index.html` use it as the social image.
- Part 1 step 3: Stop labels are SVG text (SVG `aria-hidden`), with the same 7 stops in a screen-reader `<ol>`. Takeover Kit chips are real HTML text under the scene. Chosen for legibility at 360px and to keep the scene simple.
- Part 1 step 3: Hero stacks at ≤1150px so the desktop scene never shrinks below ~600px (labels stay ≥12px). Mobile scene (vertical route) shows at ≤760px.
- Verify screenshots are saved in `ui-shots/part1/` (temporary, not part of the app).
- Part 1 step 4: the box keeps its base `translate` + `scale(1.04)` for the static picture; motion uses `offset-path` with an invisible square anchor inside the box group so the bbox centre (offset anchor) stays on the box body. Timeline is 4.8 s, plays once, Replay appears only at the end.
- Part 1 step 4: per-stop captions are plain HTML in a fixed-height strip below the scene (2.7 rem), so text never shifts layout and stays ≥ 14.7 px on mobile.
