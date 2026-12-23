# UI Motion Build — task progress

Part 1 of `FREEBUFF_MASTER.md` (`FREEBUFF_UI_MOTION_BUILD.md`). Research is in `UI_MOTION_RESEARCH.md`.

## Step status

| # | Step | State | Notes |
|---|---|---|---|
| 1 | Baseline | DONE | See below |
| 2 | Tokens + images | DONE | See below |
| 3 | Static hero scene | DONE | Approved (stop 1) |
| 4 | Animate hero | DONE | **Waiting for user approval (2)** |
| 5 | Restyle rest of home | PENDING | |
| 6 | Supporting moments | PENDING | |
| 7 | Final verification | PENDING | STOP for approval (3) |

## Step 1 — Baseline (recorded 22 Dec 2026, before any edit)

Environment: dev server on `http://localhost:5173`; API `localhost:8000` is down (no MariaDB on 3307), so the home idea-sections list shows its existing error state. The hero, nav and static sections render.

| Check | Before |
|---|---|
| `pnpm typecheck` | PASS |
| `pnpm build:web` | PASS — `index-*.js` 156.47 kB gzip (493.87 kB raw), `index-*.css` 4.91 kB gzip (20.26 kB raw); all JS+CSS assets 225,150 bytes gzip |
| `pnpm build:admin` | PASS — JS 160.84 kB gzip, CSS 4.91 kB gzip |
| Lighthouse mobile `/` (performance only) | score **0.74**; FCP 1.5 s; LCP **52.9 s** (LCP element = `<section class="hero">`, 1.1 MB JPG background); CLS 0.014; TBT 80 ms |
| Before screenshots | `/tmp/bl-shots/before-1440.png`, `/tmp/bl-shots/before-360.png` |

Note: the headless `--window-size=360,800` screenshot clamps to a wider layout on macOS, so screen-size checks use a CDP-driven viewport instead (helper at `/tmp/cdp-shot.mjs`, not in the repo).

## Step 2 — Tokens + images (DONE)

- `styles.css` `:root`: Direction A "Warm Dispatch" tokens (paper `#fbf7ef`, ink `#15203b`, indigo `#1f3a8a`, marigold `#b45309`/`#f59e0b`, teal `#0f766e`, coral `#c2410c`/`#e8613a`, deep `#101c36`); old token names kept and mapped to the new colours so every page picks them up.
- Header: solid paper background, no `backdrop-filter`. Brand mark and primary buttons use solid indigo instead of blue gradients.
- `.eyebrow` = marigold dark (`4.70:1` on paper); on deep bands = `#ffd27a` (`11.88:1`).
- Hero, CTA band and footer photos removed: CSS gradients + deep tokens. `cta-bg.jpg` and `footer-bg.jpg` deleted. `hero-bg.jpg` resized to 1200x630, 82 kB (still the OG image path).
- 10 content photos: 720x390, AVIF (8.3–37 kB) + WebP (18–64 kB) + JPG fallback (40–89 kB). New `components/ContentImage.tsx` renders `<picture>` with `width`/`height`; used in `businesses.tsx`, `businesses_.$businessId.tsx`, `products/index.tsx`, `products/$productId.tsx`. `public/images` is now 1.4 MB (was 20 MB).
- Commands used (bash, from `apps/web/public/images`): `sips -z 390 720` → `cwebp -q 64` → `avifenc -q 40 -s 6`; `hero-bg.jpg`: `sips -z 630 1200 -s formatOptions 70`; `local-shop.jpg` at JPEG 50 to stay under 90 kB.
- Contrast re-checked with the WCAG formula: ink/paper 15.10, ink-soft/paper 7.33, ink-faint/paper 5.02, marigold/paper 4.70, white/indigo 10.34, teal/white 5.47, amber-on-deep/deep 11.88, footer muted 7.73.
- `pnpm typecheck` PASS; `pnpm build:web` PASS (main JS 156.50 kB gzip).
- Local API for checks: `apps/api/vendor` was incomplete, so I ran `composer install` (vendor is gitignored; lock file unchanged) and served a throwaway SQLite copy at `/tmp/bizlaunch-check.sqlite` (`php artisan migrate --seed`, not `migrate:fresh`, on that temp file only) on port 8000. No repo data touched.

## Step 3 — Static hero scene (DONE, awaiting approval 1)

- New `components/RouteScene.tsx`: inline SVG (desktop `580x440`, two-row S route; mobile `320x400`, vertical), 7 stop badges with custom SVG glyphs (no emoji), dashed route + solid teal done segments, coral parcel box with open lid at the Owner stop, "For: you" tag, real-text Takeover Kit chips (HTML) and example note. Decorative SVG is `aria-hidden`; the 7 stops are a real `<ol class="sr-only">`; no `aria-live` on the scene.
- Hero copy replaced with the approved new text (eyebrow, new h1 + highlighted line, new paragraph); both buttons, trust list and "Built for" line kept. Right panel removed.
- CSS base style = finished frame (all 7 badges teal with ticks, box open at Owner, kit chips visible). No motion added yet.
- Labels 14px in SVG units (desktop scene max 600px wide → ≥13.8px; mobile 13.5px × 1.025 ≈ 13.8px).
- Checked: 360x800 (main button at y≈433, visible without scrolling; scene below fold), 768 (stacked, desktop scene), 1440. No horizontal overflow (`scrollWidth == clientWidth`).
- Screenshots: `ui-shots/part1/hero-static-1440.png`, `ui-shots/part1/hero-static-360.png`, `ui-shots/part1/hero-static-360-scene.png`.
- `pnpm typecheck` PASS, `pnpm build:web` PASS.

## Step 4 — Animate the hero (DONE, awaiting approval 2)

- `RouteScene.tsx` state machine: `final` (reduced motion / no offset-path) → `ready` (start frame) → `playing` → `paused` (off-screen or tab hidden) → `done` (finished + Replay). Data attributes `data-state`, `data-motion`, `data-paused`; CSS does all motion. Initial state is computed during render (`useState` initializer) so the finished picture never flashes before the start frame. `IntersectionObserver` (threshold 0.25) starts the run when the scene is visible; if `IntersectionObserver` is missing it falls back to the finished picture.
- Timeline 4.8 s once, CSS keyframes with `offset-distance` in px on `offset-path: path(...)` (desktop 923 px route; curve 183.04 px; mobile 336 px straight track), `offset-rotate: 0deg`, `transform: scale()` (1 → 1.04 at the end), `opacity`, lid rotation 0 → -34°. No rotation of the box. Only `transform`, `opacity`, `offset-distance` are animated.
- Hidden square anchor (`rs-anchor`) in the box group keeps the offset anchor on the box body while the lid opens (measured: box centre lands on the stop dot within 0.5 px).
- Stops flip from waiting (dashed ring + icon) to done (teal + tick) at 0.30, 1.32, 1.92, 2.52, 3.12, 3.72, 4.32 s. Route segments fade in during each move. Six plain captions in a reserved 2.7 rem strip (no layout shift), then the final caption at 4.32 s. Kit chips stagger in 4.20–4.76 s.
- Replay button lives in the scene header and always reserves its space (hidden until `done`). It is a real `<button>`, min-height 44 px. Reduced-motion users never see it.
- Gated by `@media (prefers-reduced-motion: no-preference)` and `@supports (offset-path: path("M0 0"))`. Base CSS is still the finished frame.
- Checks run: auto play → `done` at ~5 s with Replay visible; Replay click → `playing` → `done`; scroll away mid-run → `paused`, back → `playing`; after done, scrolling away/back stays `done`; reduced motion → `state=final`, `data-motion=off`, 0 animations, Replay hidden. Frames captured by seeking `document.getAnimations()`: start (0.2 s and 0.6 s), middle (2.35 s), end (4.8 s).
- `pnpm typecheck` PASS; `pnpm build:web` PASS (main JS 156.50 kB gzip).
- Screenshots in `ui-shots/part1/`: `hero-anim-1440-{start,mid,end,reduced}.png`, `hero-anim-360-{start,mid,end,reduced}.png`.

**Next:** step 5 — restyle the rest of the home page once the hero animation is approved.
