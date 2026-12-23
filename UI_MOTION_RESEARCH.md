# UI Motion Research — BizLaunch visual design and the travelling box

> Task: `FREEBUFF_UI_MOTION.md`. Phase 1 = research only, no code changes.
> Or how this was run: this session has no agent-spawn tool, so the `research` playbook (`.agents/research.ts`) was followed directly: repo audit, web research with official docs / MDN / caniuse / vendor pages read on **22 Dec 2026**. The `frontend-design` skill file exists at `~/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md` (checked, not read for Phase 1; it is loaded before Phase 2 coding).

## Status

| Step | State | Notes |
|---|---|---|
| 0. Read required files | DONE | `knowledge.md`, `idea.md`, `UI_RESEARCH.md`, `UI_TASKS.md`, `apps/web/src/styles.css`, `apps/web/src/routes/index.tsx` |
| 1. Current visual audit | DONE | §1 |
| 2. Visual references (8+) | DONE | §2 — 12 references |
| 3. Travelling-box techniques | DONE | §3 — checked 22 Dec 2026 |
| 4. Motion rules | DONE | §4 |
| 5. Visual direction (2, one recommended) | DONE | §5 |
| 6. Storyboard | DONE | §6 |
| 7. Motion map | DONE | §7 |
| 8. Image plan | DONE | §8 |
| 9. Build plan | DONE | §9 |
| **Awaiting** | **USER APPROVAL of Phase 2** | No code changed. No files other than this one. |

---

## 0. Answer in short

- **Keep the idea.** The route `Idea → Registration → GST & MSME → Bank → Website → Launch → Owner` explains "they build it, I receive it" faster than any paragraph. The stops match the 8 demo steps when two pairs are merged (table in §1.4). `idea.md` and the demo already use the Zomato-style tracker as the product metaphor, so the home animation is the product feature shown, not decoration.
- **Recommended visual direction:** **"Warm Dispatch"** — warm paper background, deep indigo ink, marigold accent, teal for "done", coral parcel box. Keeps the trust of the current navy, adds the warmth the audience brief asks for, and removes the dark photo hero.
- **Recommended technique:** **CSS `offset-path` + `transform` + `opacity`, played once in CSS keyframes, with `IntersectionObserver` / `visibilitychange` to pause, and no animation library.** No new dependency.
- **Main moment:** home hero box journey, 4.8 s, plays once, rests on the opened Takeover Kit. **Three supporting moments:** Build → Operate → Transfer state change, demo Timeline Tracker marker, Effort Meter bar. Everything else is static.
- **Biggest risk found:** the hero, CTA and footer JPG backgrounds total **3.7 MB**, and the business/product photos total **~34 MB**. Replacing the three backgrounds with CSS and re-encoding photos with the already-installed `cwebp`/`avifenc` cuts the most weight of any single step.
- **New dependency:** none.

---

## 1. Current visual audit

Scope: `/` (`routes/index.tsx`), `/packages`, `/demo`, `/roadmap`, `/how-we-work`, `/businesses`, plus the shared hero and card styles. The M1–M7 usability pass is done and is not repeated here.

### 1.1 What looks generic, repetitive or flat

| # | Finding | Evidence (file:line) |
|---|---|---|
| V1 | **The hero is a dark stock-photo panel with a fake "live" dashboard.** The hero is a 1.1 MB JPG under a navy gradient, and the right side is a glass card that mimics a live product. Nothing on it is the actual product, and it shows a fixed "Step 5 of 8 — 50%" that looks like real client progress. | `routes/index.tsx:147–218`; `styles.css:342–356` (`url('/images/hero-bg.jpg')`), `409–418` (`.hero-panel` with `backdrop-filter: blur(18px)` — costly on low-end Android), `3670–3679` (mobile hero photo) |
| V2 | **Five sections in a row use the same pattern: eyebrow → h2 → white card grid.** "How it works" (4 cards), "The model" (3 cards), "Package logic" (3 cards), "Explore the platform" (7 dark cards), "Browse every section" (15 cards). The page has no visual rhythm and no single focal point after the hero. | `index.tsx:221–243` (`.how-grid`), `245–259` (`.stage-grid`), `261–273` (`.effort-grid`), `316–342` (`.quick-grid`), `344–383` (`.idea-grid`); `styles.css:637` `.stage-card`, `678` `.effort-card`, `740` `.quick-card`, `785` `.idea-card`, `6048` `.how-card` — all share `background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow-sm)` |
| V3 | **The last section is internal concept notes.** The home page ends with the 15-section idea index (an internal planning document) and its link to `/ideas`. That competes with the product story and pushes a real CTA one section up. | `index.tsx:344–383` |
| V4 | **The page has no illustration at all.** Every graphic is an emoji (`section.emoji` at `index.tsx:371`), a lucide icon in a circle (`.quick-emoji`, `index.tsx:333`), a stock JPG, or a gradient card (`.quick-card`, `styles.css:741`). "Build → Operate → Transfer" and "Takeover Kit" exist only as text. | `index.tsx`; `styles.css:741–756` |
| V5 | **Copy switches between customer voice and internal voice on the same page.** The hero speaks to the owner ("You give about 3 hours"), then "Package logic" / "Sell effort levels, not just services" speaks to the team. The hero panel says "Live promise to the owner" — the site talking about the owner in third person. | `index.tsx:263` (`<h2>Sell effort levels, not just services</h2>`), `193` ("Live promise to the owner"), `84` ("Flipkart-style listings — price, delivery time, inclusions, seller rating and reviews" — a business model note, not a customer promise; also claims seller ratings/reviews that do not exist yet) |
| V6 | **The motion is only hover lifts and skeletons.** Every card has the same `translateY(-3px/-4px)` hover. There is no motion that explains anything. | `styles.css:646–649`, `752–755`, `798–802`; reduced-motion block `115–131` only shortens durations |
| V7 | **Other pages repeat the same white-card vocabulary.** `/packages` (3 package cards → PlanBuilder → quiz → 3 effort cards), `/how-we-work` (`tp-board` grid, `rhythm-card`, `research-card`, `map-card`), `/roadmap` (phase list + panel), `/businesses` (200 identical product cards with a 1392×752 photo each). `/demo` has the best raw material (a real tracker) but draws it as a plain list and three text metric boxes. | `routes/packages.tsx:167, 254, 370, 380`; `routes/how-we-work.tsx:115, 202, 227, 292`; `routes/roadmap.tsx:3182–3273` CSS; `routes/businesses.tsx:423–427`; `routes/demo.tsx:328–364`, `styles.css:2051–2070` (`.demo-metrics`, `.demo-metric`) |
| V8 | **Every top-level page opens the same way**: a colour-washed `PageHero` (`.page-hero` gradient) with facts. It is clean but interchangeable between pages. | `components/PageHero.tsx:10–25`; `styles.css:2690–2770` |
| V9 | **Heavy images on every content page.** Hero 1.1 MB, CTA 1.0 MB, footer 1.6 MB (on every page, used as a background behind a 94% opaque gradient), 9 business photos 1.2–1.9 MB, 1 product photo 1.6 MB. All 1392×752 or 1568×672. | `styles.css:353, 542, 3643, 3675`; `apps/web/public/images/` (measured with `ls -lh` / `sips`, 22 Dec 2026) |

### 1.2 Copy that sounds written for the team, not the customer

| Where | Current text | Problem |
|---|---|---|
| `index.tsx:263` | "Sell effort levels, not just services" | Internal pricing strategy; "sell" is the company's verb |
| `index.tsx:193` | "Live promise to the owner" | Third-person internal label |
| `index.tsx:258` | eyebrow "Package logic" | Internal jargon |
| `index.tsx:84` | "Flipkart-style listings — price, delivery time, inclusions, seller rating and reviews" | Model comparison note; also promises seller ratings and reviews that are not shipped (rule: no invented reviews) |
| `index.tsx:321` | "More than a concept — see how it works" | Tells the visitor the site is a concept |
| `index.tsx:350` | eyebrow "The idea in detail" / "Browse every section" | Planning document navigation |
| `__root.tsx` footer | (covered in M-phase) | Keep the new version; do not regress |

Replacement voice for the four home headings (used in §5 wireframe): "How we build and hand over your business" / "Zero effort, or a little help — you choose" / "Take over any time — everything is yours" / "See what you get".

### 1.3 What is already good and must stay

- The promise line (`index.tsx:155–158`) and the trust list (`178–182`).
- The owner-minutes per step idea (`howItWorks`, `index.tsx:40–66`).
- The demo Timeline Tracker and Effort Meter data model (`catalog.ts:347–470`, 8 steps, `ownerMinutes`, `checklist`, `nudge`).
- Design tokens (`styles.css:1–90`), focus rings, 44 px targets, reduced-motion base rule.
- `lucide-react` icon set; `CategoryPill`; `PageHero`/`HeroFact`.

### 1.4 Should the route change? Consistency check

The proposed route is sound. One change is needed so the home story, `idea.md` and the demo tell the same story:

| Route stop (proposed) | Demo step(s) in `catalog.ts` | `idea.md` stage | Verdict |
|---|---|---|---|
| 1. Idea | `idea-to-structure` (30 min) | 1. Idea to Structure | Keep |
| 2. Registration | `registration` (45 min) | 2. Registration | Keep |
| 3. GST | `gst-msme` (20 min) | 2. Registration (GST, MSME) | Keep, label "GST + MSME" |
| 4. Bank account | `bank-payments` (20 min) | 3. Setup | Keep |
| 5. Website | `brand-website` (30 min) **+** `crm` (20 min) | 3. Setup | Keep, label "Website + CRM" so no demo step is hidden |
| 6. Launch | `accounting` (20 min) **+** `launch` (25 min, "Launch & Handover") | 4. Launch | Keep, label "Launch" — accounting is shown as a small "Accounts ready" chip |
| 7. Owner | handover part of `launch` | 5. Takeover / Continue + Takeover Kit | Keep. Ending: the box opens and shows the **Takeover Kit** (documents, logins, SOP book, training, 30-day support) |

The old home "4 steps" (Find plan → Free launch call → Share KYC → We build and run) is a different axis (the *customer's* steps before signing). It stays as a smaller section below the hero, reworded to the owner's minutes. The route is what *we* do after sign-up. Do not mix the two.

**One label rule:** every progress value on the home page gets the word "example" nearby (e.g. "Example: coaching institute, 21 days"). No rupee prices, no review counts, no client numbers.

---

## 2. Visual references

Checked 22 Dec 2026. None of their artwork, logos or copy is to be copied.

### Delivery and order tracking

| # | Reference | What it does well | What we can borrow | What would not suit our audience |
|---|---|---|---|---|
| 1 | **Zomato order tracker** — [case study](https://www.tushardebnath.com/work/zomato) | Simple tracker with friendly, conversational copy beat a detailed transparency view: 27% fewer support contacts and 16% fewer cancellations in an A/B test. | One current stage, one plain sentence for the next thing. Use it for stop captions ("GST certificate ready") and the demo. | Not the bouncy physics or confetti the app uses elsewhere. |
| 2 | **Swiggy live activity / Dynamic Island** — [Swiggy design blog](https://medium.com/swiggydesign/designing-with-constraints-live-activity-and-dynamic-island-71271c454bcb); [Zepto live activity](https://medium.com/@uiscoop/designing-live-activities-for-a-quick-commerce-app-zepto-896b4d7d1d4e) | Six clear stages, each one sentence. Swiggy found a progress bar alone makes people anxious, so **illustration** carries the status too. | A small illustration per stop + a route that always shows where you are. Keep stage names to six or seven. | Dynamic Island / lock-screen patterns; too many stages in 10 minutes. |
| 3 | **Blinkit map expand / Zomato bike icon** — [60fps.design](https://60fps.design/shots/blinkit-map-expand), [60fps.design](https://60fps.design/shots/zomato-delivery-bike-icon-animation) | The route map expands in place; a tiny rider loop signals "on the way" without text. | The idea of a route line with a moving marker and no text inside the graphic. | Looping motion (needs a pause control, and attracts attention forever). |

### Business setup and fintech (including Indian products)

| # | Reference | What it does well | What we can borrow | What would not suit |
|---|---|---|---|---|
| 4 | **IndiaFilings** — [indiafilings.com](https://www.indiafilings.com/), [pricing](https://www.indiafilings.com/company-registration/pricing) | Services grouped by job ("Start", "Manage", "Grow") and a simple plan table with "Most popular". | Group services by the same verbs as the route. Use plain plan labels, no pricing on our pages. | Dense mega-menu and walls of links; "AI-powered" claims. |
| 5 | **Vakilsearch** — [vakilsearch.com](https://vakilsearch.com/), [company registration](https://vakilsearch.com/company-registration) | A four-phase trackable flow ("choose service → share details → we file → track") and package cards with "Choose this if" labels. | "Choose this if…" line on each effort mode. The four-phase flow is very close to our route. | Huge trust-number badges (we have no numbers to show — do not invent them). |
| 6 | **ClearTax** — [cleartax.in](https://cleartax.in/), [NetBramha case study](https://www.netbramha.com/work/cleartax-design-case-study) | Reduces a scary process to a few steps; plain language; one clear next action per screen. | "What happens next" phrasing in each stop's caption. | The dense multi-product promo grids. |
| 7 | **Zerodha** — [zerodha.com](https://zerodha.com/), [redesign case study](https://www.abin.me/zerodha.html) | Trust built with direct tone and a short sign-up ("three fields"). Calm, text-first, no gimmicks. | Calm, confident copy. "No spam, no gimmicks" energy. | It is text-heavy and has almost no illustration — we need the box for first-time founders. |
| 8 | **Groww** — [groww.in](https://groww.in/), [home design analysis](https://refto.one/groww/home/2026-02-20), [onboarding case study](https://joeyshiner.com/work/transforming-growws-onboarding-to-turn-new-users-into-confident-investors) | Friendly mint/navy palette, an approachable isometric scene, plain onboarding; shows account status ("verifying → verified → invested") front and centre. | Warm, friendly illustration colour (mint = done). Status shown as a visible state change, not a spinner. | The market ticker and trading density. |

### Product sites that explain a process through motion

| # | Reference | What it does well | What we can borrow | What would not suit |
|---|---|---|---|---|
| 9 | **Stripe (incl. Connect page)** — [Stripe Connect motion analysis](https://frontenddesignbasics.vercel.app/docs/cases/stripe-connect) | Motion stays behind/next to stable copy; every effect uses the cheapest tool (CSS, Web Animations API ~5 KB), only `transform`/`opacity`, starts on scroll-into-view, off under reduced motion, pauses off-screen. | This is exactly our budget: CSS + WAAPI, play when visible, pause off-screen. | WebGL ribbons and 2 MB+ pages. |
| 10 | **Linear** — [animation examples](https://simplexdigital.agency/blog/website-animation-examples) | Shows one product workflow in place; a short sequence that ends in a clear result; there is always a static explanation. | A single in-place scene that shows the workflow end to end, with scrolled-away text as the static version. | Dark, abstract, feature-dense pages with many simultaneous animations. |
| 11 | **Wise motion system** — [docs.wise.design](https://docs.wise.design/foundations/motion-system) | Three rules: snappy, fluid, human. "Not hyperactive, erratic or rushed." | Timing language: quick hops with a short settle, no bounce loops. | Match-cut transitions between whole screens (too much for our hero). |
| 12 | **Monzo** — [magic moments](https://monzo.com/blog/2022/11/04/how-we-design-magic-moments-at-monzo), [reimagining monzo.com](https://monzo.com/blog/reimagining-monzo-com-building-a-modular-high-fidelity-web-design-system-that-scales) | Friendly illustrated moments at meaningful steps; "show, don't tell" the product; subtle motion guides attention. | A single "moment of delight" at the end of the journey (box opens), not scattered through the page. | Lottie-heavy campaigns and confetti. |

**What the references add up to:** show the workflow as one short, in-place scene with an illustration that changes state at each step; friendly palette and plain sentence per step; motion ends; static picture for everyone else; no numbers we cannot back.

---

## 3. Travelling-box techniques (checked 22 Dec 2026)

| Technique | Browser support (22 Dec 2026) | Added gzip size | Low-end Android | Responsive path | Reduced motion | Pause control | React 19 fit | Licence | Maintenance |
|---|---|---|---|---|---|---|---|---|---|
| **CSS `offset-path` + `offset-distance`** | Baseline widely available since Mar 2022. Chrome 55+, Firefox 72+, Safari 16+ (caniuse `css-motion-paths`, checked 22 Dec 2026). Safari 27.3 (16 Dec 2026) now also runs `offset` animations off the main thread ([WebKit](https://webkit.org/blog/18684/threaded-animations-in-safari-27-3/)). | 0 KB | Good. Path interpolation is on the compositor in current Chrome/Safari 27.3; can be main-thread on older Safari/WebView, so keep one moving element. | Pass a different `path()` per breakpoint (CSS custom property / media query). SVG path in the element's coordinate space. | Media query; base style = final state. Gate the animation behind `@supports (offset-path: path("M0 0"))`. | `animation-play-state: paused` via a class; JS only toggles classes. | Plain CSS class + React state; no API. | W3C spec; no library. | Low |
| **CSS transforms + keyframes** | Everywhere. | 0 KB | Best. `translate`/`scale`/`rotate` composite. | Manual keyframe percentages per breakpoint, or `translate` between stop positions calculated in CSS (`calc()`). Good for simple paths and "hops". | Same as above. | `animation-play-state`. | Same. | — | Low |
| **Inline SVG (incl. SMIL)** | SVG everywhere. SMIL: `<animate>`, `<animateTransform>`, `<animateMotion>` in Chrome 2/19+, Firefox 4+, Safari 3.1/6+; MDN BCD marks them `deprecated: false` (Chrome withdrew its 2015 deprecation notice) ([Motion — SMIL vs CSS](https://motion.dev/docs/svg-animation), [BCD note](https://getsvg.app/guides/animate-an-svg)). | 0 KB (markup only) | SVG is fine, but **SMIL runs only on the main thread** and stutters when JS is busy. Prefer CSS for the moving box. | `viewBox` + preserveAspectRatio scales; two compositions for desktop/phone is easier. | SMIL ignores media queries and needs JS. CSS on SVG elements works. | Weak in SMIL (`pauseAnimations` only). | Static SVG is great in JSX; SMIL needs no JS. | — | Medium (SMIL), low (static SVG) |
| **Web Animations API (WAAPI)** | Baseline widely available; 97.2% global (caniuse `web-animation`). Chrome 84+, Firefox 75+, Safari 13.1+. | 0 KB | Good — same engine as CSS animations, compositor-friendly for `transform`/`opacity`. | Set `offsetPath` + animate `offsetDistance` in JS; recompute on resize if needed. | `matchMedia('(prefers-reduced-motion: reduce)')` → do not start; base style = final state. | `animation.pause()` / `.play()` — the cleanest pause. `document.hidden` and IntersectionObserver call the same methods. | Small `useEffect` hook; no dependency. | W3C. | Low–medium |
| **CSS scroll-driven animations** (`animation-timeline`, `view()`) | Chrome/Edge 115+, Safari 26+, Firefox 159+ → Baseline **newly available** 27 Oct 2026 ([web-features](https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations)). Many older Android Chrome (<115) and iOS Safari (<26) still in use. | 0 KB | Runs on compositor in Chrome. | Same as CSS. | `@media` works, but fallback must be the finished picture inside `@supports`. | Hard to pause (it follows scroll). Ties the story to scroll position — the task forbids hijacking scroll, and scrolling past would rush the story. | Plain CSS. | W3C. | Medium (fallback extra) |
| **Motion (formerly Framer Motion)** — `motion` | React only, modern browsers. | Core `motion` ≈ 3.1 KB gzip min; full `framer-motion` ≈ 80 KB gzip ([motion.dev comparison](https://motion.dev/docs/gsap-vs-motion), [benchmark](https://www.exodeui.com/learn/animation-runtime-bundle-size-benchmark)). | Good, but the core downloads for one hero animation. | Path via `offsetPath` string per breakpoint. | `useReducedMotion()`. | Built-in controls. | Excellent. | MIT. | Low, but a new dependency for no needed feature. |
| **GSAP + MotionPathPlugin + ScrollTrigger** | Modern browsers. | Core ≈ 27 KB gzip min; +ScrollTrigger ≈ 34 KB gzip; sample app ≈ 71 KB gzip. | Good. ScrollTrigger adds scroll listeners (INP/main-thread risk on low-end phones). | MotionPath handles responsive paths well. | `matchMedia` override. | Timeline `pause()`. | Needs `@gsap/react` for best fit. | Free under the [GSAP Standard licence](https://gsap.com/standard-license) (owned by Webflow; closed source; restrictions only on building animation-builder tools). | Medium |
| **Lottie / Rive** | Web players everywhere. | lottie-web full ≈ 76 KB gzip (light 46 KB); dotLottie WASM ≈ 433 KB brotli + JS; Rive canvas-lite ≈ 222–339 KB, canvas ≈ 567 KB–1 MB brotli ([Charmotion](https://charmotion.app/guides/rive-vs-lottie-performance), [Rive docs](https://rive.app/docs/runtimes/runtime-sizes)). | Lottie SVG/Canvas is CPU-heavy on low-end phones; Rive is WASM + canvas, better but heavier to load. | Artwork is baked at fixed aspect ratios; needs separate desktop/mobile files. | Must be scripted (`pause()`). | Player API, needs a custom button. | Wrapper components. | Lottie MIT; Rive runtime licence. | High (design tool, separate asset pipeline) |

**Recommendation: CSS `offset-path` / `offset-distance` + `transform` + `opacity` in CSS keyframes, with a ~30-line React hook (IntersectionObserver + `visibilitychange`) toggling a `data-state` attribute.** Reasons:

1. It is the only requirement of the box (move along a path) and the browser does it natively at 0 KB.
2. The route shape is simple (7 stops, gentle arcs). Two CSS paths (horizontal desktop, vertical phone) handle responsiveness; no JS path maths.
3. Base styles are the finished picture (box at stop 7, lid open, all ticks on). Unsupported browsers (`@supports (offset-path: path("M0 0"))` fails) and reduced-motion users get that picture with zero extra code.
4. No library needed: Motion/GSAP would add 3–70 KB and a dependency to do the same thing. Scroll-driven CSS is too new on older Android and ties the story to scroll. Lottie/Rive are far too heavy for a low-end Android audience.
5. WAAPI is not needed for the hero; the supporting moments (demo tracker, Effort Meter) can use the same CSS transitions. Keep WAAPI as a fallback only if the pause-on-offscreen hook needs precise mid-play control (CSS `animation-play-state` covers it).

---

## 4. Motion rules (sources, checked 22 Dec 2026)

| Rule | Requirement | How the build meets it |
|---|---|---|
| **WCAG 2.2.2 Pause, Stop, Hide** (Level A) | Content that moves automatically, lasts **more than 5 s** and runs beside other content needs a mechanism to pause, stop or hide it. ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide), [quickref](https://www.w3.org/WAI/WCAG22/quickref)) | The hero journey runs **4.8 s once** and stops. Nothing else on the site loops. No pause button is required; add a keyboard-accessible **Replay** button that only works after the first run (user-initiated, so 2.2.2 does not apply). If the final timing creeps over 5 s, add a visible Pause/Play toggle instead — check this in Phase 2 step 4. |
| **WCAG 2.3.3 Animation from Interactions** (Level AAA) | Motion started by an interaction (scroll, hover, tap) can be disabled unless it is essential. ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions)) | All decorative motion is off under `prefers-reduced-motion: reduce`. Supporting moments are small state changes (marker moves to next stop) and can be reduced to an instant change. |
| **`prefers-reduced-motion`** | Do not just set `animation: none`; design the base state as the finished picture. Prefer `@media (prefers-reduced-motion: no-preference)` to add motion. ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion), [web.dev](https://web.dev/articles/prefers-reduced-motion), [WCAG C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39), [Chrome Motion guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion)) | The route component renders the **complete final frame** as its plain markup. The animation is applied only inside `@media (prefers-reduced-motion: no-preference)` and `@supports (offset-path: path("M0 0"))`. The existing global rule in `styles.css` (shortening all `animation-duration` to 0.01 ms) then does no harm, because the base styles are already the finished picture. |
| **Compositor-friendly properties** | Animate only `transform` and `opacity` (plus the task's `offset-distance` and one small progress bar). Never animate `top/left/width/height`. Avoid `backdrop-filter` on animated areas. ([web.dev animations guide](https://web.dev/articles/animations-guide), [Lighthouse non-composited animations](https://developer.chrome.com/docs/lighthouse/performance/non-composited-animations)) | Only `offset-distance`, `transform` (`translateY`, `scale`) and `opacity`. The existing `.hero-panel` `backdrop-filter: blur(18px)` is removed with the photo hero. |
| **LCP ≤ 2.5 s** (75th percentile) | LCP element must load fast; move it off lazy loading and off huge images. ([web.dev LCP](https://web.dev/articles/optimize-lcp), [vitals](https://web.dev/articles/vitals)) | LCP element becomes the `<h1>` text (system/Inter, `font-display: swap`, no photo behind it). The hero background is a CSS gradient + inline SVG: no image request before first paint. The 1.1 MB JPG is no longer a background at all. |
| **INP ≤ 200 ms** | Keep the main thread free; avoid scroll listeners and long JS tasks. ([web.dev INP](https://web.dev/articles/optimize-inp)) | One IntersectionObserver, one `visibilitychange` listener, no scroll listeners, no `requestAnimationFrame` loop. Animation is CSS-only. |
| **CLS ≤ 0.1** | Animate only compositor properties; reserve space; images need width/height. ([web.dev CLS](https://web.dev/articles/cls), [top CWV](https://web.dev/articles/top-cwv)) | The hero scene is an inline SVG with a fixed aspect ratio (`aspect-ratio` + fixed height per breakpoint), so it reserves its exact box. All images get `width`/`height`. No banner slides in. |
| **No hijacked scroll** | Task rule | The journey plays once when the hero enters the viewport; scrolling is never intercepted or mapped to animation. |
| **Screen-reader behaviour** | Task rule | Decorative SVG is `aria-hidden="true"`; no `aria-live` around the scene, so moves are not announced. The same stops are an `<ol>` in the DOM (visible on mobile as the route list, visually hidden or shown below the scene on desktop). |
| **Pause off-screen / hidden tab** | Task rule | `IntersectionObserver` (threshold ~0.25) and `visibilitychange` add/remove a `is-paused` class on the scene wrapper → `animation-play-state: paused`. Before the first play the scene is in its start frame; after the first end it stays on the final frame and is never restarted automatically. |

---

## 5. Visual direction

Both directions keep: plain CSS tokens, Inter + Plus Jakarta Sans (already in the project), `lucide-react`, AA contrast, the trust list, the owner-minutes idea. Both drop the dark photo hero and the repeated white card grids.

### Direction A (recommended) — "Warm Dispatch"

**Idea:** a well-packed parcel on a paper desk. Warm paper background, deep indigo ink, marigold as the "action / stamp" colour, teal as "done", coral for the box. It feels like a trustworthy Indian courier receipt — warm, human, ordered — and not like a bank or a SaaS dashboard.

Contrast measured 22 Dec 2026 (WCAG formula, sRGB):

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--paper` | `#fbf7ef` | Page background | — |
| `--surface` | `#ffffff` | Cards that must exist (fewer of them) | — |
| `--ink` | `#15203b` | Headings, body | **15.10:1** on paper, 16.13:1 on white |
| `--ink-soft` | `#46526b` | Secondary text | **7.33:1** on paper |
| `--ink-faint` | `#5f6b82` | Meta text | **5.02:1** on paper, 5.37:1 on white, 4.87:1 on amber-soft |
| `--indigo` | `#1f3a8a` | Brand, primary buttons (white text) | white on indigo **10.34:1**; indigo on paper 9.68:1 |
| `--indigo-soft` | `#e8eefc` | Chips, calm fills | ink on it **13.88:1** |
| `--marigold` (dark) | `#b45309` | Eyebrow text, links on light | **5.02:1** on white, 4.55:1 on amber-soft, 5.12:1 on paper (as `#0f766e` is teal) |
| `--marigold-bright` | `#f59e0b` | Fills, route dots, stamps — **never text with white on it** (2.15:1) | ink on it 7.51:1; bright on deep navy 7.88:1 |
| `--amber-soft` | `#fff3d6` | "Start here" fills | ink 15:1+; dark marigold 4.55:1 |
| `--teal` | `#0f766e` | Done stops, success text | **5.47:1** on white; teal on paper 5.12:1 |
| `--teal-soft` | `#e0f5f0` | Done fills | ink **14.20:1**; teal 4.82:1 (use ink text on teal-soft) |
| `--coral` | `#c2410c` | Box colour, highlight | **5.18:1** on white, 4.70:1 on amber-soft |
| `--deep` | `#101c36` | Dark band (CTA) | paper on deep **15.83:1**; `#c9d2e8` on deep 11.17:1; `#ffd27a` on deep 11.88:1 |

Type:

- Display: **Plus Jakarta Sans** 700/800 (existing). Headings do not go above 800 (thin strokes fade on low-end screens in sunlight).
- Body: **Inter** 400/500/600 (existing). Body ≥ 16 px; meta ≥ 12 px (existing tokens).
- Hindi: **Noto Sans Devanagari** (SIL OFL, variable 400–700/800) as the fallback after Inter and Plus Jakarta Sans; add only in Phase 2 step 2 with `unicode-range` for Devanagari and `size-adjust: ~106%` so it matches Inter. Inter has no Devanagari glyphs ([Hinglish font guide](https://capsai.co/blogs/hinglish-font), [Noto docs](https://notofonts.github.io/noto-docs/website/use)). Self-host later (P3-2); no new npm dependency.
- Number/status strips use `font-variant-numeric: tabular-nums`.

Illustration style ("the box and stops"):

- Flat geometric **2.5D parcel box** (three faces, rounded corners, 2 px ink stroke, coral fill `#e8613a`-tone using coral/amber tints), kraft-tape stripe, a white **delivery label** on the front that shows a small icon that changes as the box fills.
- Each stop is a **round badge** (36 px desktop / 32 px phone) with one lucide-style glyph: lightbulb (Idea), file-check (Registration), receipt (GST + MSME), banknote/card (Bank), globe/monitor (Website + CRM), rocket-ish flag (Launch), key (Owner). Done = teal fill + check; current = marigold ring; upcoming = white with ink-soft stroke and dashed ring.
- Route: a **dashed ink line** with gentle arcs; done part is a solid teal line (opacity switch, not a stroke-length animation).
- At the last stop the box **opens**: the lid tilts back, and five small chips fan out: Document, Logins, SOP Book, Training, 30-day support. A white label reads "For: you".
- No text baked into SVGs. All captions are real HTML for translation and screen readers.
- Palette only: paper, ink, indigo, marigold, teal, coral + white. No gradients inside the illustration (flat fills only, cheaper to paint).

Layout idea:

- Hero: copy left (h1, lead, two buttons, trust list), **route scene right** as a large inline SVG panel on `--deep` or paper with the scene at a fixed aspect ratio (`1180×520` desktop, `640×860` phone). The scene is the product story.
- The rest of the home page alternates: full-width illustrated story band (Build → Operate → Transfer) → effort-mode comparison as a 3-column "who carries what" strip (not three identical cards) → demo/takeover two-column band → one dark CTA band with the box → compact links. No 4-up/7-up/15-up card grids.

ASCII wireframe — hero at **360 px** (scene below copy; vertical route):

```
┌────────────────────────────────┐
│ ☰  BizLaunch          [Menu]   │ 64 px sticky
├────────────────────────────────┤
│ Business setup in India        │ eyebrow (marigold)
│ We set up and run your         │ h1 32–36 px, 3 lines
│ business.                      │
│ You take over any time.        │ (gold span)
│                                │
│ Registration, GST, bank,       │ lead 16 px
│ website, CRM — one team.       │
│ You give about 3 hours.        │
│                                │
│ ┌────────────────────────────┐ │
│ │  Find my package  (primary)│ │ 48 px
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │  See the live demo         │ │
│ └────────────────────────────┘ │
│ ✓ You own every account  ✓ …   │ 2×2 trust list
│                                │
│ ┌────────────────────────────┐ │
│ │  [scene: fixed 320×430]    │ │ vertical route
│ │   (1) 💡 Idea       ✓      │ │
│ │    │                       │ │
│ │   (2) 📄 Registration ✓    │ │
│ │    │                       │ │
│ │   (3) 🧾 GST + MSME  ✓     │ │
│ │    │                       │ │
│ │   (4) 🏦 Bank        ✓     │ │
│ │    │                       │ │
│ │   (5) 🌐 Website+CRM ✓     │ │
│ │    │                       │ │
│ │   (6) 🚀 Launch      ✓     │ │
│ │    │                       │ │
│ │   (7) 🔑 Owner   [box open]│ │
│ │   Example: coaching        │ │
│ │   institute · 21 days      │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

ASCII wireframe — hero at **1440 px** (copy left, horizontal route right):

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  BizLaunch     Plans  Products  Businesses  Demo  Answers   [Sign in]  More  │ 72 px
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Business setup in India                       ┌───────────────────────────┐ │
│  We set up and run your business.              │  ①──②──③──④──⑤──⑥──⑦    │ │
│  You take over any time.                       │ Idea Reg GST Bank Web Lnch│ │
│                                                │  💡  📄  🧾  🏦  🌐  🚀 🔑 │ │
│  Registration, GST, bank account, website,     │        ╭──box──╮          │ │
│  CRM and accounting — one team.                │        │ label │→ opens   │ │
│  You give about 3 hours.                       │        ╰───────╯          │ │
│                                                │  [Docs][Logins][SOP][Train]│ │
│  [ Find my package ]  [ See the live demo ]    │  For: you                 │ │
│  ✓ You own every account   ✓ One consultant    │  Example: coaching        │ │
│  ✓ Takeover any time       ✓ No hidden charges │  institute · 21 days      │ │
│  Built for coaching institutes, kirana …       └───────────────────────────┘ │
│                                                (1180×520 scene box, resvd)  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Direction B (alternative) — "Route Map Modern"

**Idea:** keep trust-navy as the anchor, lighten everything around it, and go "modern logistics dashboard": sky-blue background, white bento panel with the route as a map, mint for done, navy text. Closer to the current site (less rework), but it is the same fintech-blue look the audience already sees on every other Indian services site.

| Token | Hex | Contrast |
|---|---|---|
| `--bg` | `#f3f7fd` | — |
| `--ink` | `#0f1b33` | **15.95:1** on bg |
| `--ink-soft` | `#47536b` | 7.19:1 |
| `--ink-faint` | `#5b667d` | 5.36:1 (existing) |
| `--navy` | `#16336b` | 12.21:1 on white |
| `--blue` | `#1d4ed8` | white on blue 6.70:1 |
| `--navy-deep` | `#0d2149` | on-dark `#eef3ff` 14.20:1; soft `#bfd0ee` 10.12:1; sky `#7dd3fc` 9.46:1 |
| `--mint` (text) | `#0a7a5c` | **5.31:1** on white; `#0b8f6a` is only 4.08:1 → do not use for text |
| `--mint-bright` | `#34d399` | 8.21:1 on navy-deep (graphics only) |
| `--sky` | `#7dd3fc` | 9.46:1 on navy-deep |

Type: same as A. Illustration: isometric thin-line map with numbered pins and a navy/blue package with mint tape; more "dashboard", less "handmade". Layout: a bento hero — one large white map card (7 pins) plus two small stat chips ("Your time: ~3 hours", "Example: 21 days"); cards in later sections get bento sizes instead of equal columns.

**Why A is recommended:** the brief asks for warm, trustworthy and clear for students, graduates, housewives and first-time founders; B is colder and nearly the same as the current site and its competitors (IndiaFilings, Vakalsearch, ClearTax all use blue/white). A gives the box a natural home and makes "box delivered to you" mean something visually. The extra work over B is small (it is mostly token values + one hero layout).

---

## 6. Storyboard — the travelling box

**Story:** one parcel travels the route once. At each stop something real goes inside (shown as a small chip that appears above the box and drops into the label). At the last stop the box is handed to the owner and opens as the Takeover Kit. Total **4.8 s**, plays once, rests on the final frame. Captions are plain HTML beside/below the scene; the SVG is `aria-hidden`.

### Desktop (≥ 1024 px), horizontal route

| Frame | Time | What moves | What the visitor learns | Motion + easing |
|---|---|---|---|---|
| 0 | 0.0–0.3 s | Scene fades in as part of the page (no extra motion); route dashes, 7 stop badges and their labels are visible at full opacity; box sits closed on stop 1 | "There is a route with 7 steps" | `opacity` 0→1 on the box label only, 0.3 s `ease-out` |
| 1 | 0.3–0.9 s | Box hops stop 1 → stop 2; stop-1 badge flips to teal + tick (scale 0.85→1, opacity); chip "Structure chosen" appears above box, shrinks into the box label | 1 = Idea (you answer 5 questions) | `offset-distance` 0%→~16% 0.45 s `cubic-bezier(.25,.8,.25,1)`; chip `translateY(6px)→0` + `opacity`, 0.25 s; tick `scale`, 0.2 s |
| 2 | 0.9–1.5 s | Box arrives stop 2 (Registration); badge done; chip "Name + PAN + DIN" drops in | 2 = Registration | same |
| 3 | 1.5–2.1 s | Box → stop 3 (GST + MSME); badge done; chip "GST + Udyam certificate" | 3 = GST + MSME | same |
| 4 | 2.1–2.7 s | Box → stop 4 (Bank); badge done; chip "Bank + payments" | 4 = Bank account | same |
| 5 | 2.7–3.3 s | Box → stop 5 (Website + CRM); badge done; chip "Website + CRM" | 5 = Website + CRM | same |
| 6 | 3.3–3.9 s | Box → stop 6 (Launch); badge done; chip "Accounts + calendar" then drop | 6 = Launch | same |
| 7 | 3.9–4.5 s | Box → stop 7 (Owner); badge done; box turns 90% (rotate/scale 1→1.04); **lid opens** (lid group rotates back ~-35° around its hinge); five chips fan out and settle: Documents, Logins, SOP Book, Training, 30-day support; label chip "For: you" appears | 7 = You receive a ready business + Takeover Kit | Box `offset-distance` over 0.4 s; lid `rotate` 0.35 s `ease-out`; chips `translateY(10px)→0` + `opacity` staggered 60 ms, 0.3 s |
| 8 | 4.5–4.8 s | Held final frame. Static "Your business, your accounts, everything in one place." caption; **Replay** button appears (keyboard reachable) | The result | none |

Total automatic movement: **4.8 s** (< 5 s WCAG 2.2.2 threshold). If the final build time goes above 5 s, add a visible Pause/Play button instead of Replay-only (see §4).

### Mobile (≤ 767 px), vertical route

Same 7 stops in a vertical column **inside the same scene, with the same timing (4.8 s)**. Do not shrink the desktop scene.

- Scene height fixed at ~440 px (`aspect-ratio` free; explicit height reserves space), full container width.
- Stop badges sit on a vertical dashed line at left; labels to the right; the box is ~56 px wide and travels **down** the line with `offset-path: path("M 24 24 L 24 400")` (plus gentle side sway via `offset-rotate`/path curve).
- Chips appear to the right of the box and drop in; at the last stop the lid opens and the 5 Takeover Kit chips appear in a compact 2-column list below the box.
- The stop labels are a real `<ol>` **below the scene as well** (visible text list, no `aria-hidden`) so a screen reader and a reduced-motion user read the same 7 stops; on desktop this `<ol>` is visually hidden (`sr-only`).
- If the animated scene is taller than ~70% of a small phone viewport, use 3 compact visible labels and show all 7 in the `<ol>` (decide from screenshots in Phase 2 step 3).

### Reduced motion / unsupported browser (both widths)

Render exactly frame 8: all 7 badges teal with ticks, dotted route with solid done line, box open at stop 7, five Takeover Kit chips and "For: you" visible, caption visible. No Replay button (or a disabled/omitted control). Nothing moves. This is the base markup/CSS; the animation only exists inside `@media (prefers-reduced-motion: no-preference)` and `@supports (offset-path: path("M0 0"))`.

### End behaviour

Stop on frame 8. No loop. Restart only if the user clicks **Replay**. If the hero scrolls out of view mid-play, pause; when it comes back, resume once from where it paused (do not restart). If the tab is hidden, pause; resume on return. After the first complete play, never auto-restart (so scrolling back up shows the finished picture).

### Supporting captions (static, beside the scene)

- Heading: "From idea to a business you own" (desktop: left column; mobile: above the scene).
- One line: "We do the running around. You answer a few questions and approve the result."
- Small note: "Example: coaching institute · 21 days · about 3.5 hours of your time."

---

## 7. Motion map

One main moment; at most three supporting moments. Forms, login, documents, account, admin: **no decorative motion** (existing micro-feedback only).

| Place | Possible motion | Decision | Reason |
|---|---|---|---|
| **Home hero** | The box journey along the route | **KEEP — main moment** | It shows "we build it, you receive it" in ~5 s; it is the product's own Timeline Tracker metaphor. |
| **Build → Operate → Transfer** (home) | Box changes state between stages | **CHANGE — supporting #1** | Replace the three identical cards with one connected illustration: closed box (Build) → box on a conveyor/desk with small "we run it" gear chips (Operate) → open box with Takeover Kit (Transfer / Continue). On desktop the three become selectable tabs (real `<button>`s, `aria-pressed`); the box state changes with a 250 ms cross-fade/scale on **user** choice only — never auto-cycles. On mobile, show all three states stacked and static. Off under reduced motion (all three shown static). |
| **Demo Timeline Tracker** (`/demo`) | Box moves to the next stop when a step is completed | **CHANGE — supporting #2** | This is what the demo exists to show. Add a thin route bar above the step list with a small box marker that moves via `offset-distance`/`translateX` to the next dot when the user marks a step complete (and back on Undo). It is user-triggered (not autoplay), so no pause control is needed. Duration 300 ms `ease-out`. Reduced motion: marker jumps instantly. Keep the existing `aria-live` headline; do not announce the movement. |
| **Effort Meter** (`/demo`, `/roadmap`) | The bar moves when the value changes | **KEEP — supporting #3** | The one allowed non-compositor exception (small progress bar). Make it a real segmented bar ("You gave 1.2 of 3.5 hrs · 2.3 hrs left") with a 300 ms width transition on value change; label is text so colour is not the only cue. Reduced motion: instant. |
| **Packages** | Shows how much of the work we carry in each effort mode | **DROP the motion; keep the comparison as a static strip** | A 3-row static "who carries what" strip (You / Us, simple dots or a small bar) explains it without animation. Animating three bars on a long pricing page adds noise and work for little gain. Optional later: bars fill once on scroll into view, ≤ 0.8 s, reduced-motion safe — only if the static strip reads poorly in screenshots. |
| **Takeover Kit** (home section) | The box opens to show documents, logins, SOPs, training | **CHANGE — fold into the hero ending** | The open-box takeaway is already the final frame of the hero. On the home Takeover Kit section show the **static opened box** with the five items as a checklist, not a second animation. The `/how-we-work` "map-card" Build/Operate/Takeover chips stay static. |
| Header / menu, cards | Hover lift, drawer open | **KEEP existing, reduce** | Keep the drawer transition and button press feedback (M2/M6 already done). Remove the per-card `translateY` lift on static content cards where the home redesign removes the card grid; keep focus rings. |
| Forms, login, account, documents, share, admin | — | **NONE** | Trust and task speed; the task rule. |

---

## 8. Image plan

Measured 22 Dec 2026 from `apps/web/public/images` (sizes with `ls -lh`, pixel sizes with `sips`). `cwebp` and `avifenc` are already installed on this machine (`/opt/homebrew/bin/`), so **no npm dependency is needed**.

| File | Now | Action | Target |
|---|---|---|---|
| `public/images/hero-bg.jpg` | 1.1 MB, 1392×752 | **Remove from the hero** (CSS gradient + inline SVG instead). Keep one small JPEG only as social share image. | Resize to 1200×630, JPEG q70 → ≤ 120 KB (or 1200×630 AVIF/WebP if `seo.tsx` accepts; keep `.jpg` path to avoid breaking `index.html` / `seo.tsx` OG tags). |
| `public/images/cta-bg.jpg` | 1.0 MB, 1568×672 | **Replace with CSS** (deep navy gradient + subtle SVG pattern). Delete the file. | 0 KB |
| `public/images/footer-bg.jpg` | 1.6 MB, 1568×672 | **Replace with CSS** (solid `--deep` + top border pattern). The photo is already 94–97% covered by the gradient. Delete. | 0 KB |
| `public/images/businesses/*.jpg` (9 files, 1.2–1.9 MB each) | ~15 MB total | **Keep the photos** (real-world places help recognition) and resize. Encode AVIF + WebP; keep JPG as fallback for old browsers. Render with `<picture>` and `width`/`height` attrs. | 720×390 (2× of a ~350 px card, also fine for the detail hero at 720 CSS px). AVIF q50 ≤ 45 KB each, WebP q72 ≤ 70 KB each; JPG fallback ≤ 90 KB each. Total AVIF ≈ 0.4 MB. |
| `public/images/products/product-setup.jpg` | 1.6 MB, 1392×752 | Same as businesses. | 720×390, AVIF ≤ 45 KB, WebP ≤ 70 KB |
| New illustrations | — | Inline SVG only (route scene, box states, stop badges). No new image files. | 0 KB extra request |

Expected effect: media on `public/images` goes from **~41 MB to under 1.5 MB total**; the home page first load fetches **no photo** before the hero text paints (the OG image is not loaded by the page). Larger photos stay lazy-loaded where they already are (`businesses.tsx:433`, `products/index.tsx:252`, `routes/businesses_.$businessId.tsx:405`, `products/$productId.tsx:235`) and gain `width`/`height` to keep CLS at 0.

Build note: add a small Node script under `apps/web/scripts/` (no dependencies; calls `cwebp`/`avifenc`) or run the commands manually; record the exact commands in `UI_MOTION_TASKS.md`. If `cwebp`/`avifenc` are missing on another machine, fall back to resized JPG only — the build must not require them.

---

## 9. Build plan (Phase 2, after approval)

Order matches the task. Effort: S < ½ day, M ≈ 1 day, L > 1 day.

| # | Step | Files | Effort | Risk | Verify |
|---|---|---|---|---|---|
| 0 | **Record baseline** (before any edit): `pnpm typecheck`, `pnpm build:web`, `pnpm build:admin`, gzip size of built JS/CSS, Lighthouse mobile for `/` (performance, LCP, CLS, INP/TBT). Note the API dependency for home idea sections; measure with a local API or note the effect. Save numbers in `UI_MOTION_TASKS.md`. | `UI_MOTION_TASKS.md` (new) | S | Low: the local API/DB may be down (as in `UI_TASKS.md`); if `/` cannot load idea data, measure the rendered shell and say so. | Numbers recorded before any code change |
| 1 | **Tokens + images**: update colour tokens in `styles.css` to Direction A (keep old names mapped), remove `backdrop-filter` from hero, replace the 3 background photos with CSS, optimise the 10 content photos (AVIF/WebP/resized JPG) and switch `<img>` to `<picture>` with `width`/`height`. | `apps/web/src/styles.css`, `apps/web/public/images/*`, `apps/web/src/routes/businesses.tsx`, `routes/businesses_.$businessId.tsx`, `routes/products/index.tsx`, `routes/products/$productId.tsx`, `components/ProductCard` if present, `apps/web/scripts/optimize-images.mjs` (optional) | M | Medium: many routes use the images; check the OG image path stays valid; check file sizes after. | `pnpm typecheck`, `pnpm build:web`; list `public/images` sizes; load `/` and `/businesses` and check images render |
| 2 | **Static box + route components**: `components/RouteScene.tsx` (SVG box, 7 stops, chips, open state) and reusable `BoxIcon` / stop glyphs. Desktop horizontal and mobile vertical SVG. **Static final frame first.** Include the accessible `<ol>` text version. Add tokens for illustration colours. | `apps/web/src/components/RouteScene.tsx`, new CSS block in `styles.css` | M | Medium: SVG layout at 360 and 1440 must not overflow; fixed aspect ratio / reserved height. | Screenshots at 360 and 1440 (start/final static state), typecheck, build |
| 3 | **Animate the hero** in CSS (`offset-path` + `offset-distance`, transforms, opacity) behind `@media (prefers-reduced-motion: no-preference)` and `@supports (offset-path: path("M0 0"))`; add the `useEffect` hook for IntersectionObserver + `visibilitychange` + Replay; replace the current hero photo panel in `index.tsx`; keep headline/CTA first in DOM and visible immediately. **Show start / middle / end screenshots to the user.** | `routes/index.tsx`, `styles.css`, `RouteScene.tsx` | M | High: timing, reduced-motion base state, no layout shift, no CLS, animation length ≤ 5 s. | Screenshots of start/middle/end at 1440 and 360; reduced-motion emulation screenshot; performance trace with 4× CPU throttle; Lighthouse mobile |
| 4 | **Restyle the rest of the home page** (P2-5): reorder to hero → how-it-works (owner minutes) → Build/Operate/Transfer illustration → effort modes strip → Takeover Kit static → demo link → dark CTA → compact links. Remove the 15-section idea grid from home (keep `/ideas`). Rewrite the internal-sounding copy (§1.2). No repeated equal card grids. | `routes/index.tsx`, `styles.css` | L | Medium: keep anchors/headings and all links; ensure no horizontal scroll at 320–1440. | Screenshots 360/1440; check all links; typecheck + build |
| 5 | **Supporting #1** — Build → Operate → Transfer state change (tabs/buttons, static on mobile, no autoplay). | `routes/index.tsx`, `styles.css`, maybe `RouteScene.tsx` | S | Low | Keyboard use, `aria-pressed`, reduced motion |
| 6 | **Supporting #2** — Demo Timeline Tracker route bar + moving box marker on step complete/undo. | `routes/demo.tsx`, `styles.css` | S–M | Low–medium: keep storage key, checklist, `aria-live` behaviour, URL/hooks. | `/demo` at 360/1440, complete and undo a step, reduced motion, keyboard |
| 7 | **Supporting #3** — Effort Meter bar transitions and clearer bar layout (demo + roadmap if sharing the component). | `components/EffortMeter.tsx`, `routes/demo.tsx`, `styles.css` | S | Low | Values change on checklist ticks; text labels present; reduced motion |
| 8 | **Final verification** (testing-agent playbook): `pnpm typecheck`, `pnpm build:web`, `pnpm build:admin`; 320/360/768/1024/1440 check for horizontal scroll and console errors; Lighthouse mobile on `/` vs baseline; 4× CPU throttled trace; reduced motion; keyboard; contrast; screenshot review; remove any effect that does not help. | `UI_MOTION_TASKS.md` | M | — | Report before/after screenshots, files changed, measured numbers, unverified items |

**Rules kept in every step:** no rupee prices; no invented reviews/clients/logos/stats; sample values labelled "example"; all routes, search params, hooks and storage keys untouched; `routeTree.gen.ts` never edited; admin app untouched; no new dependency; no commit/push/deploy.

---

## Open questions / risks for the user

1. **Hero photo:** Direction A removes the photo hero completely. Confirm that is acceptable (the illustration + CSS gradient replaces it). If you want a photo kept behind the scene, it becomes a small WebP/AVIF ≤ 90 KB.
2. **Timing vs pause control:** planned run is 4.8 s (no pause button needed, only Replay). If you want a longer, slower storyboard (6–7 s), a Pause/Play button is required — say if you prefer that.
3. **Home idea grid removal:** P2-5 proposes moving the 15 idea sections off the home page (they stay at `/ideas`). Confirm.
4. **Hindi font:** adding Noto Sans Devanagari as a fallback is preparation only (no Hindi text yet, P3-5 is open). It adds ~0 bytes until Hindi text exists. Confirm you want it in step 1.
5. **Demo route marker:** adds a new small visual to `/demo`. It uses the existing step data; no storage or hook changes. Confirm.
