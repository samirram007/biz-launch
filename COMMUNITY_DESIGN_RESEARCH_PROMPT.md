# Research task: Brivia Club design study for the BizLaunch community page

Study https://www.thebriviaclub.com/ closely enough that a developer could build
the BizLaunch `/community` page with the same look, layout feel and motion without
opening the site. Research only: do not create or edit project files. Return the
brief in your reply.

## Read first (repo)

- `apps/web/src/routes/community.tsx` and `apps/web/src/lib/community.ts` (current page and its data hooks)
- `apps/web/src/styles.css` (existing tokens, buttons, `community-*` classes)
- `FREEBUFF_COMMUNITY_FRONTEND.md`, `FREEBUFF_COMMUNITY_SOCIAL.md` (planned features)
- `FREEBUFF_UI_MOTION.md` (motion direction)

The web app is React 19, Vite, TanStack Router/Query and lucide-react, with plain
CSS. It has no Tailwind and no animation library. If the two community specs
conflict, list the conflicts; do not choose silently.

## Study the site

Pages: `/`, `/auth.html`, `/about.html`, `/careers.html`. Do not submit forms,
create an account or download the APK.

Use a real browser if you have one, at 1440, 768 and 390 px wide, scrolling slowly
and recording hover, menu and scroll states. If you have no browser, read the raw
HTML and the linked CSS and JS files, and state that the visuals were not seen
rendered. Never guess a value from a text-only version of the page.

An earlier text-only read found these homepage sections. Verify them and correct
the order, and note which blocks are hidden screens or modals:

1. Hero: "Swipe. Match. Build.", images, "Pause scroll for more" control
2. "Where ideas begin": Discover, Swipe, Connect, Build cards
3. "Make it happen / Match": eight numbered cards, 001 to 008
4. "The Brivia matching philosophy": four numbered principles
5. "A better way to connect": Context, Conversation, Possibility
6. "Pillars": scroll-to-explore strip with a 01 / 04 counter
7. "Why Brivia feels different": Private, Curated, Respectful, Open
8. "Carry the room with you": app download
9. Footer

Also check the numbered overlay menu, the "Music on" toggle, and the
"Your kind is already here" member cards on `/auth.html`.

## Capture

1. **Design tokens:** colours (hex and where used), font families with fallbacks and
   licence, type scale, weights, letter spacing, line height, spacing, container
   widths, grid, radii, borders, shadows, textures.
2. **Each section:** purpose, layout, content hierarchy, image treatment and ratio,
   CTA, and what changes on tablet and mobile.
3. **Components:** nav, overlay menu, buttons, cards, member cards, counters, form
   fields, footer, with default, hover, focus and active states.
4. **Motion:** for each effect, the trigger, what moves, duration, easing, scroll
   behaviour (pinned, scrubbed or looped), the library used if identifiable, and
   whether it can be done in plain CSS or needs a dependency.
5. **Voice:** heading style, sentence length, labels and numbering.
6. **Weaknesses:** contrast, keyboard use, reduced motion, page weight, mobile
   problems. Say what we should not copy.

## Apply it to BizLaunch

BizLaunch helps Indian founders start and run a business, so its community is for
business owners, not a matching app. Map each Brivia pattern to a community need:

- Hero and join/post CTA
- Groups or topics
- Post feed, and post detail with comments
- Member and founder cards, and introductions
- Shared document library: search, download, upload, share from my documents
  (exists today and must keep working)
- Trust and community rules, including the investment safety text in the spec
- Guest, loading, empty and error states

For each pattern say keep, adapt or drop, with a one-line reason. Keep expressive
motion in the hero and introductory sections; the feed, search and forms must stay
fast and easy to scan. Mark anything that needs an API that does not exist yet.

Match the visual style, but do not reuse Brivia's logo, name, copy, photos,
illustrations or code. Suggest original or properly licensed replacements. Do not
invent member counts, testimonials or activity.

## Return

1. Summary: the design in five sentences, and the three things that most create its feel
2. Token table: Brivia value -> proposed BizLaunch value -> existing CSS variable or new
3. Section-by-section and component notes
4. Motion table
5. Proposed `/community` page: ordered sections, with desktop and mobile text
   wireframes, draft original copy, and the data source for each section
6. Build plan: files to change, components to add, order of work, any dependency
   with its size and reason, and checks for accessibility and performance
7. Open questions, spec conflicts and anything you could not verify

Give a source (page URL, CSS/JS file or repo file:line) for every measured value.
Label each finding Measured, Observed or Inferred. Stop after the brief and wait
for my approval before anyone builds.
