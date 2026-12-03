# Plan: Hart Ski Hill on-brand redesign

Spec: `docs/SPEC.md`. Traceability: `docs/TRACEABILITY.md`. Status: `docs/STATUS.md`. Decisions: `docs/DECISIONS.md`.

Revision 29 (2026-12-03). Change log r29: the user asked for a real Vite + React rebuild with no copied page shells (SPEC-018, D-050). Route paths in all criteria drop `.html` (`/rates.html` is now `/rates`). AC-007b is reworded for a single `index.html`. AC-018a–e are added (M4).

Revision 28 (2026-12-02). Change log r28: after audit 28 (PG-AS01). AC-017h requires a direct `faithful()` test for every token clause (text, link and empty link, image src, image alt, video, element id), and a test that an id-only line keeps the page custom. Each clause is mutation-checked.

Revision 27 (2026-12-02). Change log r27: after audit 27 (PG-AR01). AC-017h adds the drift cases "an id on every paragraph wrapper" and "an id on every strong", plus direct `faithful()` tests that reject a layout differing only in an id or only in an image alt.

Revision 26 (2026-12-02). Change log r26: after audit 26 (PG-AQ01). AC-017h's token set includes element ids and image alts, and adds the id-only anchor and mid-paragraph heading drift cases.

Revision 25 (2026-12-02). Change log r25: after M3 completion audit 25 (PG-AP01, PG-AP02).
- Adds AC-017h: a content-drift criterion backed by the D-048 fidelity safety net.
- AC-017d's page-leg tests now cover every anchor on every page, and the array inputs on every page.

Change log r24: fixes after plan audit 23.
- PG-AN01: the AC-013 row is actually amended now.
- PG-AN02: AC-017d is split, and a ContentPage guard is defined (D-047).
- Layout table clarified (rentals example and image, memorial order, events line rule, wrappers, card counts, night CTA buttons).
- Anchor counts stated as non-anchors.
- Negative-test and mutation-test rules.
- Touched-requirement list extended (SPEC-004, SPEC-012).

Revision 23 (2026-12-02). Change log r23: the M3 section is rewritten after plan audit 22 (PG-AM01 to PG-AM08). Order-preserving layouts with an exact sequence-fidelity test replace the substring check. Existing criteria amended: AC-005b (scans `src/**/*.jsx`), AC-011c (custom pages keep `article` roots, so the in-order alt test applies to all 43), AC-011d (adds a night CTA-panel link and a card link), AC-013 (adds `src/pages/` and the fallback), and AC-015c (the `.on-night` set adds `.cta-panel`; the scan covers `src/**/*.jsx`).

Revision 22 (2026-12-02). Change log r22: adds Milestone M3 (SPEC-017, custom layouts for the eight main inner pages; user request).

Revision 21 (2026-12-02). Change log r21: user-requested removal of the hero location line (SPEC r9, D-044). AC-003d, AC-004a and the AC-014m fixture are updated. The M1 Home deliverable and its copy-exception note now match (audit PG-AK01).

Change log r20 (D-043):
- AC-016c adds a touch-screen clause
- the hover pause is limited to hover-capable pointers
- the compact header applies at ≤ 360 px
- AC-004g checks the hero spruce against `.hero-copy`

Change log r19: user-requested removal of the visible Pause button (SPEC r8, D-042). AC-016c is rewritten.

Change log r18: fixes after audit 17 (PG-AH01 to PG-AH03, D-041):
- the hero spruce use the kit's Hart blue on night
- the tree layer ends before the tile's cut tree
- the photo column is capped
- AC-004b also asserts full width and object-fit at 375 px
- AC-010a adds 320 px (reflow)
- the stale M1 deliverables 5 and 7 and the AC-011d ground are corrected

Change log r17: user-requested hero redesign (SPEC r6, D-040).
- AC-004a and AC-004b are replaced by split-hero criteria.
- AC-004e/f/g gain the hero spruce layer.
- AC-015c's `.on-night` set includes the hero.

r16's mountain-frame criteria are superseded, never committed.

Change log r16: user-requested larger photo area in the hero (SPEC r5, D-039). The hero clip becomes a mountain-topped frame. AC-004a and AC-004b are updated; nothing else changes.

Change log r15: wording-only follow-up to r14 after audit PG-AF01:
- the carousel wording is updated in SPEC-006, AC-014m and M1 deliverable 7
- AC-011d gains the supporters Pause button (N-AF3)
- D-038 (user-requested larger hero) is recorded

No criterion's substance changes except the additive AC-011d target.

Change log r14: user-requested supporters logo strip (SPEC r4, SPEC-016, D-037). AC-014a is withdrawn with user authorisation and replaced by AC-016a–e; AC-006g, AC-011e and AC-014m are updated to match. M2 deliverables 1–2 were reworded in r13: the r12 sub-items "Readable content column" and "Branded tables, buttons and aside" were withdrawn. They were never SPEC requirements and had no AC.

Change log r13: M2 readiness findings PG-AD01 and PG-AD02 resolved. M2 deliverables 1–2 are bound to named criteria, AC-005c/AC-005d are extended to two more interior routes, and AC-013 is made exact.

Change log r12: AC-003e reciprocals selector amended (D-035) and AC-014a resize width amended (D-036), both approved at the M1 completion audit (gate 6 PASS).

Revision 11 (2026-12-02). Revision 7 passed the Plan Guardian. Revision 8 applied the user-supplied brand kit (SPEC r3; D-018 to D-024). Revisions 9 and 10 resolve the gate-6 audit findings PG-Y01 to PG-Y06 and PG-Z01 to PG-Z03 and PG-AA01 to PG-AA02 (D-025 to D-034). Behaviour and copy criteria are unchanged.

Not applicable to this static site, which has no server: authentication, authorization, databases and migrations, uploads, OCR and training jobs, Persian/RTL, and backup and recovery. Security is limited to keeping the third-party destinations unchanged (AC-006e, AC-006f, AC-014c).

## Validation commands (run from `hart-react/`)

| Command | Layer | Purpose |
|---|---|---|
| `npm ci` | install | Clean install |
| `npm test` | unit | Vitest (jsdom) tests in `tests/unit/` |
| `npm run build` | build | Production build, including the per-page HTML entries |
| `npm run test:e2e` | browser | Playwright with the installed Google Chrome. Runs `npm run build` and then `vite preview` on port 4173 as its web server. Tests are in `tests/e2e/` |

Each milestone gate requires all four commands to exit 0, in this order: `npm ci && npm test && npm run build && npm run test:e2e`. After a Plan Guardian PASS, the milestone is committed on branch `redesign/on-brand`, staging only `hart-react/` (D-007).

## Milestone M1: Brand foundation, shell and home page

Depends on nothing. Delivers SPEC-001 to SPEC-006 (including AC-004d, because the shared PageBanner is built in M1), SPEC-008, SPEC-011, SPEC-015, the M1 part of SPEC-014, and the test harness.

Deliverables:
1. Test harness:
   - vitest + jsdom + @testing-library/react, with `tests/setup.js`
   - @playwright/test + @axe-core/playwright, with `playwright.config.js` (channel "chrome")
   - package.json scripts: `"test": "vitest run"` and `"test:e2e": "playwright test"`
   - `.gitignore` gains `test-results/` and `playwright-report/`
   - `tests/fixtures/content-manifest.json`: SHA-256 of every file under `src/content/` and `public/media/`, captured before any M1 change, so unchanged content can be proven (AC-014k)
   - `src/App.jsx` exports `App` and `titleFor(key)`, so they can be tested; `main.jsx` only mounts them
2. Brand kit in the project (SPEC-015):
   - `brand/`: `brand.json`, `USE.md`, `brandkit-pack.json`, `ARTWORK.md`, and `fonts/README.md` with both OFL licences, copied unchanged from the kit
   - `public/brand/`: the kit SVGs `hart-ski-hill-horizontal-blue.svg`, `-primary-night.svg`, `-primary-blue.svg`, `-mark-blue.svg` and `-mark-reverse.svg` (byte-identical to the kit), plus the derived files `site-icon.svg`, `tree.svg`, `range-tile.svg`, `night-run.svg` and `treeline.svg`. These are built by `scripts/brand-assets.mjs` (`buildBrandAssets(brand)`) from brand.json `symbols` and `patterns`, using the kit's own scale and positions
   - `tests/fixtures/brand-manifest.json`: SHA-256 of each kit file as extracted from the zip
3. Design tokens in `src/style.css` `:root`, named after the kit colours:
   - `--hart-blue #00AEEF`, `--sky #A0CDEF`, `--frost #EAF5FC`, `--deep #00719C`, `--night #0A2A3F`, `--slate #566B78`, `--line #D3E0E8`, `--snow #FFFFFF`
   - Role aliases that reference those tokens with `var()`: `--ink: var(--night)`, `--paper: var(--snow)`, `--muted: var(--slate)`, `--link: var(--deep)`, `--focus: var(--night)`, `--focus-on-dark: var(--hart-blue)`, `--control-edge: var(--slate)`
   - `src/tokens.js` exports `TOKENS` (the eight kit colours) and `CONTRAST_PAIRS` (exactly the D-019 list)
   - No colour literals (`#hex`, `rgb(`, `hsl(`) in `style.css` outside the `:root` block. Translucent overlays use `color-mix` on tokens. The card-theme `--ink` overrides are removed
   - `index.html`: `theme-color` `#00AEEF`, and `<link rel="icon" href="/brand/site-icon.svg" type="image/svg+xml">`
4. Fonts: `@fontsource/montserrat` latin 600, 700 and 800, and `@fontsource/open-sans` latin 400 and 700, imported in `main.jsx`. Barlow Condensed and DM Sans are removed from package.json, `src/` and `index.html`. Saira and Public Sans are not added.
5. `src/components/Mountain.jsx`, built from the kit symbol (D-020):
   - `MOUNTAIN_PATH` is the `d` of brand.json `symbol.markup`
   - `MOUNTAIN_OFFSET = "translate(-19.85 -16.32)"` and `MOUNTAIN_VIEWBOX = "0 0 297.7 143.32"`, from the kit
   - A `Mountain` component (aria-hidden unless titled)
   - (r17) The hero mountain clip (`MountainClip`) was removed with the hero redesign (D-040). The kit mountain marks the interior banners and the Night run pattern
   - `PageBanner` (ContentPage.jsx) is the one banner for ContentPage, Directory and not-found. Its props are `group` (breadcrumb), `kicker` (label) and `period` (trailing "."; false for not-found). It renders `Mountain` with class `banner-mark` (≥ 20 px tall) and uses the Range pattern (class `pattern-range`)
   - `PatternLayer` component (D-025): an aria-hidden `<span class="pattern-layer">` placed as a real element inside each pattern section. Its box never overlaps text, focusable elements or logos, and it is always rendered: never `display: none`, and at least the D-031 minimum size so that one whole motif shows. Kit placement is in D-029 and D-031
   - The banner mark: `svg.banner-mark` path filled with `fill: var(--hart-blue)` (the kit's blue colourway on a light ground), on the side of the banner away from the title and kicker (D-033)
   - Content tables:
     - ContentNode adds class `figure` to a `td` or `th` whose whole text matches a price (`^\$\d[\d,.]*$`) or a time (`^\d{1,2}:\d{2}\s?(am|pm)$`, case-insensitive)
     - It adds class `name-cell` to the first non-empty cell of each `tbody` row (the row's name: pass type, day, hill)
     - CSS sets both in Open Sans 700 (D-026, D-032). No copy changes
6. Shell:
   - Header: snow ground; the kit horizontal logo `img[src="/brand/hart-ski-hill-horizontal-blue.svg"]` (`alt=""`), with a rendered width of at least 120 px, inside a link with `aria-label="Hart Ski Hill"` and no text node
   - Header nav: two dropdowns, plus Snow school, Events and Contact links, in the kit label style (Montserrat Bold capitals, 0.06em tracking), as on the kit Type page
   - The open dropdown and the expanded mobile menu stay overlays (D-031)
   - Header actions: search link; "Tickets & passes" button (Hart blue fill, night text); mobile menu (breakpoint D-008)
   - Footer (class `on-night`): night ground with the kit primary night logo `img[src="/brand/hart-ski-hill-primary-night.svg"]` in the same kind of link; Visit links (rates, hours, rentals, all pages), address, phone, contact, Instagram and Facebook links
   - Every lucide icon gets `aria-hidden="true"`
7. Home (all existing copy is kept verbatim, except the changes listed in D-013 and the user-requested removals in D-037 (carousel controls) and D-044 (hero location line)):
   - (r17/r18, D-040/D-041) Split hero:
     - The copy is on a solid night ground (`.hero.on-night`)
     - `hart-winter.webp` (keeping `fetchPriority="high"`) fills the other column, capped at min(54%, 880px), from the header to the window edge with `object-fit: cover`. At ≤ 800 px it comes first, full width, in a 4:5 frame (max 70svh)
     - The kit spruce (Treeline tile, ending before tree 6, in Hart blue) rise from the foot of the night column, in a zone the copy reserves
     - The single load animation `hart-rise` is a fade and scale, disabled under reduced motion
   - The h1 "Ride the Hart." (the kit tagline) in Montserrat Bold and the intro "Your community ski and snowboard hill, just 15 minutes from downtown Prince George."
   - Hero links: "Tickets & passes" (`/rates`, new per SPEC-006), "Plan your visit" (`#plan`, kept) and "Hill hours" (`/hours`, kept)
   - Fact strip with the existing facts: "22+ acres of terrain", "15 minutes from downtown", "Community run"
   - Day-ticket strip (class `on-night`) from `getDayRates()` in `src/rates.js` (D-010): night ground, with labels (`.rate-label`, names) and prices (`.rate-price`) in Open Sans Bold
   - Plan-your-day list
   - Club section (classes `on-night pattern-night-run`) with the kit primary night logo `img[alt="Hart Ski Hill"]` on plain night, clear of the pattern layer
   - Local links on the Treeline pattern (class `pattern-treeline`, Hart blue ground, night text and links)
   - The supporters section, restyled. Since r14 (D-037) it is the logo strip, SPEC-016

Acceptance criteria (binary, with the verifying test):

| AC | Criterion | Test file | Command |
|---|---|---|---|
| AC-001a | `style.css` `:root` declares the eight kit colour tokens with values equal (case-insensitive) to brand.json `colours` (hart-blue = blue, sky, frost, deep, night, slate, line, snow = white) | tests/unit/brand-source.test.js | npm test |
| AC-001b | A case-insensitive search of `src/**` and `index.html` finds none of `#122e27`, `#102920`, `#def777`, `#f8f8f0`, `#102e28`, `#0b2236`, `#c8222b` | tests/unit/brand-source.test.js | npm test |
| AC-002 | Header renders a link with `href="/"` and accessible name exactly "Hart Ski Hill", containing `img[src="/brand/hart-ski-hill-horizontal-blue.svg"]` and no text node. Footer does the same with `img[src="/brand/hart-ski-hill-primary-night.svg"]` | tests/unit/shell.test.jsx | npm test |
| AC-002b | In the browser at 375 and 1440 px, for every logo image that includes the name (header horizontal, footer primary, club primary):<br>• rendered width ≥ 120 px<br>• the box, inflated on every side by the clear space, intersects no element from the D-031 element set in the same section other than the logo's own ancestors and descendants, and stays inside the section. Clear space is 0.469 × the image box height for the horizontal logo and 0.215 × for the primary logo (the "h", D-028)<br>• the nearest ancestor background-color is snow (header) or night (footer, club)<br>• computed `filter: none`, `opacity: 1`, `mix-blend-mode: normal`<br>Every `svg.banner-mark` is ≥ 20 px tall, its path computes `fill` to Hart blue, and its box is ≥ 24 px from the banner's h1 and kicker boxes | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-003a | `main.jsx` font imports all start with `@fontsource/montserrat/` or `@fontsource/open-sans/` | tests/unit/brand-source.test.js | npm test |
| AC-003b | `package.json` has no `barlow-condensed`, `dm-sans`, `saira` or `public-sans` dependency, and has `@fontsource/montserrat` and `@fontsource/open-sans` | tests/unit/brand-source.test.js | npm test |
| AC-003c | A case-insensitive search of `src/**` and `index.html` finds no "Barlow", "DM Sans", "Saira" or "Public Sans" | tests/unit/brand-source.test.js | npm test |
| AC-003d | In the browser, the h1 on `/` and on `/rates` and a sampled h2 on each (Home "Plan your day.", rates first content h2) have computed font-family starting with "Montserrat" (quotes stripped), weight 700, style normal, and letter-spacing within 0.2px of −0.01 × font-size. Label elements (the "Visitor guide" and "Hart Highlands Winter Club" kickers and the header nav "Snow school" link; the hero location line was removed in r21, D-044) have Montserrat 700, text-transform uppercase, and letter-spacing within 0.2px of 0.06 × font-size | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-003e | In the browser:<br>• a `p` inside `main` has computed font-family starting with "Open Sans" and weight 400<br>• on `/`, the strip has ≥ 5 `.rate-label` and ≥ 10 `.rate-price`, all Open Sans 700<br>• on `/rates`, every `td` or `th` whose text matches the price pattern has class `figure` (≥ 30 such cells), and the first non-empty `td`/`th` of every `tbody` row has class `name-cell` (≥ 9)<br>• on `/hours`, every `td` or `th` whose text matches the time pattern has class `figure` (≥ 20), and the first non-empty `td`/`th` of every `tbody` row has class `name-cell` (≥ 8)<br>• all `.figure` and `.name-cell` elements are Open Sans 700<br>• on `/reciprocals`, every non-empty `.orphan-tbody strong` hill name (≥ 50; rendered from the content's `tbody`, D-035) computes Open Sans 700 (D-032) | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-003f | After `document.fonts.ready` on `/`, `[...document.fonts]` contains loaded FontFaces for Montserrat 700 and Open Sans 400 and 700. Same-origin `.woff2` responses return 200, and no request goes to fonts.googleapis.com or fonts.gstatic.com | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-004a | Home renders `section.hero.on-night` containing `.hero-copy` (with `h1`, `.hero-intro` and `.hero-actions`, and no location line since r21) and `.hero-photo img` (`/media/hart-winter.webp`, outside the copy). `.hero-copy` holds an aria-hidden `.pattern-layer.hero-trees`. No `clipPath` is rendered (D-040) | tests/unit/home.test.jsx | npm test |
| AC-004c2 | In the browser at 375 and 1440 px, `document.elementFromPoint` at the centre of each hero CTA ("Tickets & passes", "Hill hours") returns that link or one of its descendants, so no overlay intercepts clicks | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-004b | In the browser:<br>• At 1440 × 900 the hero photo's top is within 2 px of the header's bottom, its right edge within 1 px of the viewport edge, and its bottom within 1 px of the hero's bottom. Computed with object-fit: cover, it shows ≥ 75% of the photo's height and ≥ 90% of its width, with `clip-path: none`<br>• At 375 px the photo's top is within 2 px of the header's bottom, its left edge within 1 px of 0, its width within 1 px of the viewport (full width), it sits above the h1, and it shows ≥ 80% of the photo's height<br>• Both widths compute `object-fit: cover` | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-004c | `MOUNTAIN_PATH` equals the `d` attribute in brand.json `symbol.markup`, `MOUNTAIN_OFFSET` equals that markup's `transform`, and `MOUNTAIN_VIEWBOX` equals brand.json `symbol.viewBox` joined by spaces | tests/unit/brand-source.test.js | npm test |
| AC-005a | `CONTRAST_PAIRS` equals the D-019 list exactly. `TOKENS` keys equal the eight kit colour custom properties in `:root` in both directions, and every role alias in `:root` is a `var()` of a kit token. Every pair meets its minimum WCAG ratio. Every `TOKENS` value equals both `style.css` `:root` and brand.json. Pattern layers carry no text (AC-004f), so their colours are not text grounds | tests/unit/contrast.test.js | npm test |
| AC-005b | `style.css` contains no `#hex`, `rgb(` or `hsl(` literals outside the `:root` block, and no `src/**/*.jsx` file (components and pages, r23) contains an inline `style` with a colour literal | tests/unit/contrast.test.js | npm test |
| AC-005c | axe-core `color-contrast` with menus closed: 0 violations and 0 incomplete results page-wide on `/`, `/rates`, `/reciprocals`, `/all-pages`, `/hours` and `/news/welcome-jess` at 375 and 1440 px. With menus open (a dropdown at 1440, the mobile menu at 375), the run is scoped to `header` (`include`), which contains the open menu: 0 violations and 0 incomplete there (D-031) | tests/e2e/a11y.spec.js | npm run test:e2e |
| AC-005d | Link colour (kit rule): on `/`, `/rates`, `/all-pages`, `/hours` and `/news/welcome-jess`, every `main a` on a light ground (nearest background snow or frost) has computed color deep, except the D-027 exclusions (`.button`, `.visit-card`). Links inside `.on-night` compute to snow or sky, and links inside `.pattern-treeline` compute to night | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-006a | Home has exactly one h1. The hero has links named "Tickets & passes" → `/rates`, "Plan your visit" → `#plan` and "Hill hours" → `/hours`. An element with `id="plan"` exists. The hero image has `fetchpriority="high"` | tests/unit/home.test.jsx | npm test |
| AC-006b | `getDayRates(nodes = rates)` returns `{label, full, half}` objects for the allowlist Adult, Student, Youth, Child and Family (labels normalised to the text before " (" ; Infant and Senior are excluded by the allowlist). It returns Adult {full:"$39", half:"$37"}, Student $36/$34, Youth $33/$31, Child $28/$26, Family $109/$99, in that order. The strip renders those values. `getDayRates([])` returns [], a table with no "Full Day" header returns [], a table with no Adult row returns [], a row with a non-`$` cell is skipped, and Home rendered with the prop `dayRates={[]}` renders no strip and does not throw (Home takes an optional `dayRates` prop that defaults to `getDayRates()`) | tests/unit/rates.test.js, tests/unit/home.test.jsx | npm test |
| AC-006c | `Home.jsx` and `rates.js` contain no `$<digit>` literal | tests/unit/brand-source.test.js | npm test |
| AC-006d | Plan links go to `/rates`, `/snow-school` and `/rentals` | tests/unit/home.test.jsx | npm test |
| AC-006e | The club section has an `/about` link and a link whose href equals `donate` from `site.js` | tests/unit/home.test.jsx | npm test |
| AC-006f | Links to `/events`, `/memorial-park` and `directions` from `site.js` are present | tests/unit/home.test.jsx | npm test |
| AC-006g | The supporters strip lists every sponsors.json entry once for assistive technology (AC-016a) | tests/unit/home.test.jsx | npm test |
| AC-008a | For each dropdown ("Plan your visit", "The hill"): a click sets aria-expanded=true and shows its links; a second click sets it to false and removes them; Escape closes it and focus returns to the trigger; a pointerdown outside the header closes it | tests/unit/shell.test.jsx | npm test |
| AC-008b | Opening one dropdown closes the other | tests/unit/shell.test.jsx | npm test |
| AC-008c | The mobile switch toggles `#main-nav` class `expanded`, and its aria-label switches between "Open menu" and "Close menu" | tests/unit/shell.test.jsx | npm test |
| AC-008d | The search link `/all-pages#search` (named "Search all pages") and the "Tickets & passes" link `/rates` exist | tests/unit/shell.test.jsx | npm test |
| AC-011a | The App skip link has href `#main`, and `main#main` exists | tests/unit/pages.test.jsx | npm test |
| AC-011b | Every `svg` without an aria-label in the rendered Header, Footer, Home, ContentPage (all pages) and Directory has aria-hidden="true" | tests/unit/shell.test.jsx, home.test.jsx, pages.test.jsx | npm test |
| AC-011c | Every `img` in Header, Footer, Home and the 43 ContentPages (every catalog entry except `index`, which is Home; the eight M3 custom pages keep an `article` root and source order, so the in-order check covers them too, r23) has an `alt` attribute. Each image rendered from page JSON has an alt equal to its source JSON `alt`. The one template image, the photos-page figure, keeps its baseline alt (AC-014m) | tests/unit/home.test.jsx, pages.test.jsx | npm test |
| AC-011d | In the browser, keyboard-focused elements have computed outline-style other than none, outline-width ≥ 2px, and an outline colour with at least 3:1 contrast against their solid ground (the nearest ancestor background-color; AC-004f keeps patterns away from focus rings). Elements checked:<br>• the header Tickets & passes link and the "Plan your visit" trigger (snow)<br>• a hero CTA (night, since r17)<br>• a footer link (night)<br>• the club-section About link (night)<br>• a plan-list link (snow)<br>• a local link (Hart blue)<br>• the supporters "Pause logos" button when keyboard-focused (snow)<br>• on `/rates`, the "I AGREE" link in the night `.cta-panel`, and on `/contact`, the email link on its card (r23) | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-011e | With `reducedMotion: 'reduce'`, the supporter rail's `animation-name` is `none` (r14; was the track's scroll-behavior), the hero photo's `animation-name` is `none` (without reduced motion it is `hart-rise`), and `.button` transition-duration is `0s` | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-014a | **Withdrawn in r14 at the user's request (D-037).** Carousel controls were replaced by the logo strip; see AC-016a–e. The "Sponsor archive" link moves to AC-016e | — | — |
| AC-016a | The strip's AT-visible list `ul#supporter-logos[aria-label="Supporter logos"]` has one `li` per sponsors.json entry, each `img` alt equal to the sponsor name. Exactly one other list exists: the visual copy, `aria-hidden="true"`, with the same number of logos and `alt=""` on every one | tests/unit/home.test.jsx | npm test |
| AC-016b | In the browser at 1440 and 375 px without reduced motion, `.supporter-rail` has `animation-name: supporter-scroll`, `animation-play-state: running`, and a duration ≥ 30s. Its transform changes between two samples 600 ms apart. The logos are plain: no tile border, and only the dark-background logo has a background (night) | tests/e2e/features.spec.js | npm run test:e2e |
| AC-016c | The Pause button (`aria-controls="supporter-logos"`) is visually hidden at rest (box width ≤ 1 px) and visible when keyboard-focused (width > 40 px). Pressing Enter on it pauses the rail (play state paused; transform unchanged over 600 ms) and relabels it "Play logos" with focus kept; Enter again resumes. Clicking the strip adds `is-paused` and pauses it; clicking again resumes. Hovering over the strip pauses it on hover-capable pointers (D-042, D-043). On a touch screen (375 px, `hasTouch`), tap 1 pauses the rail and tap 2 resumes it, with the transform moving again | tests/e2e/features.spec.js | npm run test:e2e |
| AC-016d | With `reducedMotion: 'reduce'` at 375 and 1440 px, the rail's `animation-name` is `none`, the copy list and the Pause button are not displayed, all 14 logos are visible inside the viewport width, and the page has no horizontal overflow | tests/e2e/features.spec.js | npm run test:e2e |
| AC-016e | The "Our supporters." heading and the "Sponsor archive" link (`/all-pages?group=Sponsors`) are kept, and every logo image renders between 40 and 64 px tall | tests/e2e/features.spec.js | npm run test:e2e |
| AC-014b | Mobile menu: Escape closes it and focus returns to `.mobile-switch`. A pointerdown outside the header also closes it | tests/unit/shell.test.jsx | npm test |
| AC-014c | Footer has the Visit links (`/rates`, `/hours`, `/rentals`, `/all-pages`), the Google Maps directions link (3740 Winslow Crescent), `tel:+12509628006`, `/contact`, the Instagram URL and the Facebook URL | tests/unit/shell.test.jsx | npm test |
| AC-014m | Using `tests/fixtures/template-copy.json`:<br>• for every region and state in `counts`, under the root selector in `regions`, the number of innermost elements whose normalised text (textContent with `<br>` as a space) equals each string is ≥ its baseline count plus any `additions` entry. The only addition is Home "Tickets & passes" +1, the SPEC-006 hero link, so Home must have ≥ 2. Header states are checked separately: default, each dropdown open, mobile menu open<br>• every `alts` entry exists as `img[alt]` in its region<br>• every `ariaLabels` entry exists as an `[aria-label]` on its route<br>• ContentPage shows `contentPending` while its loader is pending<br>• the directory input placeholder equals `directoryPlaceholder`<br>• `index.html` meta description equals `metaDescription`<br>• the `roleDescriptions` map is checked (empty since r14: the strip is not a carousel, D-037)<br>Negative checks in the same test file, run against the redesigned Home with the hero "Tickets & passes" link present: removing the club kicker, the "15 minutes from downtown" fact, or the "Tickets & passes" card title from the rendered tree each makes the count assertion fail. Other spec-required additions were checked: the logo image adds no text, and the day-ticket strip adds rate labels (Adult, Student, Youth, Child, Family), none of which is a baseline string | tests/unit/copy.test.jsx | npm test |
| AC-015a | Every entry in `tests/fixtures/brand-manifest.json` exists with the recorded SHA-256, which was taken from the extracted kit | tests/unit/brand-source.test.js | npm test |
| AC-015b | `buildBrandAssets(brand.json)` from `scripts/brand-assets.mjs` returns content byte-equal to each of `public/brand/site-icon.svg`, `tree.svg`, `range-tile.svg`, `night-run.svg` and `treeline.svg`. Those files contain the kit markup (`symbols.favicon.markup`, `symbols.tree.markup`, `symbol.markup`) unchanged. The tile transforms equal the brand.json `patterns` values: Range scale 0.5 in a 176 × 104 cell; Night run translate(−230 96) scale(4.8); the six Treeline placements | tests/unit/brand-source.test.js | npm test |
| AC-015c | Kit colour rules hold:<br>• after resolving `var()` aliases, no rule in `style.css` sets `color` to Hart blue or sky unless every selector in the rule is scoped under `.on-night`<br>• `.on-night` is on exactly the hero (r17), the footer, the club section, the day-ticket strip and the M3 `.cta-panel` (r23). The scan covers every className literal in `src/**/*.jsx`<br>• in the browser, text inside `.pattern-treeline` and on `.button-primary` (Hart blue ground) computes to night | tests/unit/contrast.test.js, tests/e2e/brand.spec.js | npm test; npm run test:e2e |
| AC-014k | Every file in `tests/fixtures/content-manifest.json` still exists with an identical SHA-256, so page copy, prices, dates and media are unchanged | tests/unit/brand-source.test.js | npm test |
| AC-004d | The banners of ContentPage, Directory and the not-found route each render an `svg.banner-mark` with aria-hidden="true" inside a `.page-banner.pattern-range`. The Home club section has class `pattern-night-run`, and the local links have class `pattern-treeline` | tests/unit/pages.test.jsx, tests/unit/home.test.jsx | npm test |
| AC-004e | In the browser at 375, 768 and 1440 px:<br>• `.pattern-range`, `.pattern-night-run` and `.pattern-treeline` have computed background-color frost, night and Hart blue<br>• their `.pattern-layer` has background-color line, deep and snow, and `opacity: 1`<br>• the layer's mask-image, mask-size, mask-position and mask-repeat equal the D-034 table for its pattern<br>• the hero spruce layer (`.hero .hero-trees`, r17/r18) has a night ground and a Hart blue layer (the kit's colouring on night, D-041), and uses the Treeline row of the D-034 table | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-004g | At 375, 768 and 1440 px on `/`, `/rates` and `/all-pages`, every `.pattern-layer`:<br>• computes `display` other than `none` and `visibility: visible`<br>• meets its D-031 minimum size<br>• has a box that lies inside its section's padding box (for the hero spruce, the padding box of `.hero-copy`, its clipping ancestor; r20), so it is not clipped<br>• renders a whole motif: from the layer box, the computed mask geometry and the D-034 motif boxes (read from brand.json and the tile viewBoxes), the test maps the first Range cell's mountain, the Night run summit box, or Treeline trees 2 and 3 into page coordinates, and asserts each lies inside the layer box | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-004f | At 375, 768 and 1440 px on `/`, `/rates` and `/all-pages`, no `.pattern-layer` box intersects the box of any element in the D-031 element set in the same section. Focusable elements are inflated by 6px for their focus outline | tests/e2e/brand.spec.js | npm run test:e2e |
| AC-001c | `index.html` has `<meta name="theme-color" content="#00AEEF">` (case-insensitive) and `<link rel="icon" href="/brand/site-icon.svg">`. `style.css` declares `--ink` only in `:root` | tests/unit/brand-source.test.js | npm test |

Unhappy paths in M1: missing or malformed rates (AC-006b); outside click and Escape (AC-008a, AC-014b).

## Milestone M2: Interior pages, directory, responsive and docs

Depends on M1. Delivers SPEC-007, SPEC-009, SPEC-010, SPEC-012, SPEC-013, and the M2 part of SPEC-014.

Deliverables:
1. Interior template and 2. Directory. M2 adds no visual requirement beyond SPEC-001 to SPEC-005. The M1 stylesheet already restyles the interior and the directory, and these deliverables are done exactly when these existing criteria pass on the interior and directory routes:
   - AC-003d (headings): `/rates`
   - AC-003e (figures and names): `/rates`, `/hours`, `/reciprocals`
   - AC-004d–g (banner, Range): `/rates`, `/all-pages`
   - AC-005c (axe contrast): `/rates`, `/reciprocals`, `/all-pages`, plus `/hours` and `/news/welcome-jess` (added in r13)
   - AC-005d (deep-blue links, covering content, aside, breadcrumb and directory links): `/rates`, `/all-pages`, plus `/hours` and `/news/welcome-jess` (added in r13)
   - AC-009 and AC-014d–j, l (behaviour unchanged)
3. Responsive pass at 375, 768 and 1440 px (AC-010a, AC-010b).
4. README rewritten (AC-013).

Unhappy paths in M2:
- loader rejects (AC-007c)
- no directory results, then Clear filters (AC-009c)
- unknown route key (AC-014g)
- unknown `?group=` value falls back to "All pages" (AC-014d)

| AC | Criterion | Test file | Command |
|---|---|---|---|
| AC-007a | For every catalog entry except `index`, ContentPage renders. After the content loads there is no "could not be loaded" text. The h1's text, with the trailing "." removed, equals the catalog title. `console.error` is not called | tests/unit/pages.test.jsx | npm test |
| AC-007b | (r29) The build contains exactly one HTML file, `dist/index.html`. Every non-index route served by preview at its clean path `/<key>` shows an h1 matching its title and the document title "<title> · Hart Ski Hill", with no `pageerror` and no `console.error` | tests/e2e/routes.spec.js | npm run test:e2e |
| AC-007c | If the content loader rejects, "Page content could not be loaded" is shown with a "Reload this page" link | tests/unit/pages.test.jsx | npm test |
| AC-009a | Typing "rental" in the directory search reduces the count below 44 and every result title or search text contains "rental" | tests/unit/pages.test.jsx | npm test |
| AC-009b | The "Sponsors" filter shows exactly the 8 sponsor pages | tests/unit/pages.test.jsx | npm test |
| AC-009c | The query "zzzqqq" shows "0 pages" and a "Clear filters" button; clicking it restores "44 pages" | tests/unit/pages.test.jsx | npm test |
| AC-010a | `scrollWidth <= innerWidth` at 320 (r18, WCAG reflow), 375, 768 and 1440 px on `/`, `/rates`, `/reciprocals` and `/all-pages` | tests/e2e/responsive.spec.js | npm run test:e2e |
| AC-010b | At 375 and 768 px, `.mobile-switch` is visible and `#main-nav` links are hidden until it is clicked. At 1440 px the nav links are visible and `.mobile-switch` is hidden | tests/e2e/responsive.spec.js | npm run test:e2e |
| AC-012 | From a clean environment (`rm -rf node_modules dist test-results && npm ci`), `npm test`, `npm run build` and `npm run test:e2e` all exit 0 in sequence | (command log in STATUS.md) | all four |
| AC-013 | README.md has the level-2 headings `## Brand system`, `## Run locally`, `## Tests` and `## Edit the site`. Each section runs from its heading to the next `## `.<br>• Brand system contains `brand/brand.json`, each of `--hart-blue`, `--sky`, `--frost`, `--deep`, `--night`, `--slate`, `--line`, `--snow`, plus "Montserrat", "Open Sans", `public/brand/` and `Mountain.jsx`<br>• Edit the site contains `src/style.css`, `src/tokens.js`, `src/content/`, `public/media/`, `src/pages/` (r23/r24) and the word "fallback" (r24)<br>• Tests contains `npm test`, `npm run test:e2e` and "Google Chrome"<br>A negative check in the same test confirms the section check fails when a required string is removed, including when `src/pages/` is removed from Edit the site (r24) | tests/unit/brand-source.test.js | npm test |
| AC-014d | Directory reads `?q=` and `?group=` on load (an unknown group falls back to "All pages"), and writes changes back with `history.replaceState`, never `pushState`: the replaceState spy is called and `history.length` is unchanged | tests/unit/pages.test.jsx | npm test |
| AC-014e | `/all-pages#search` autofocuses the search input | tests/unit/pages.test.jsx | npm test |
| AC-014f | The ContentPage breadcrumb links to `/` and to `/all-pages?group=<group>` | tests/unit/pages.test.jsx | npm test |
| AC-014g | An unknown key renders the "Page not found" heading and a link to `/all-pages`. `titleFor` returns "Tickets & passes · Hart Ski Hill" for rates, "Hart Ski Hill · Prince George, BC" for index, "All pages · Hart Ski Hill" for all-pages, and "Page not found · Hart Ski Hill" for an unknown key. Rendering `App` for key `rates` sets `document.title` to "Tickets & passes · Hart Ski Hill" | tests/unit/pages.test.jsx | npm test |
| AC-014h | A hash in the URL scrolls to its element after content loads (`scrollIntoView` called on `#id`) | tests/unit/pages.test.jsx | npm test |
| AC-014i | Tables are wrapped in `.table-scroll` with tabIndex 0, role region and an aria-label | tests/unit/pages.test.jsx | npm test |
| AC-014j | The Memorial Park page renders a `video` with `controls` | tests/unit/pages.test.jsx | npm test |
| AC-014l | The interior "At the hill" aside on a Visitor guide page (rates) links to hours, rentals, pre-book-equipment, snow-school, contact and `/all-pages`, and not to rates itself. On a The hill page (about), it links to events, memorial-park, news, contact and `/all-pages` | tests/unit/pages.test.jsx | npm test |

Manual-only check (documented, not a substitute for a test): visual brand review of screenshots at 375 and 1440 px against the kit (brand.json guide pages and `USE.md`). Taste cannot be asserted automatically, so this is recorded in STATUS.md as supplementary evidence only.

## Milestone M3: Custom layouts for the main inner pages (SPEC-017)

Depends on M1 and M2 (complete at 654a67c). The user asked for this ("all pages are supposed to be vite react not only the home page", then chose "Redesign inner pages"). The content JSON and media stay byte-identical (AC-014k). Validation is the four-command gate: `npm ci && npm test && npm run build && npm run test:e2e`.

### Design rule: order-preserving layouts (D-046)

- **Original nodes only.** A custom layout never re-types or edits text. It renders the page's original content nodes through the same `ContentNode` renderer, in their original order. It only wraps consecutive nodes, or consecutive children of one node, in designed containers (sections, cards, panels, lists).
- **No reordering.** Nodes are never reordered or duplicated.
- **No new copy.** The layout adds no visible text and no `aria-label`. The only aria-labels on a custom page are the renderer's existing "Scrollable table" and "Memorial Park film".
- **Values pass through.** Source values such as "12:00 am" and "1:00 am" are passed through as written and never corrected.
- **Unrecognised nodes.** Each page model is a list of blocks covering every top-level node exactly once, in order. A node the model does not recognise becomes a `generic` block, rendered by `ContentNode`, so later content edits cannot silently drop text.
- **Fallback.** A model returns `null` only when its required anchors (below) are missing or the input is not an array of nodes. `ContentPage` then renders the generic template (`.page-copy`).
- **Styles.** All M3 styles go in `src/style.css` (kit tokens only), so the existing CSS tests cover them.

### Deliverables

1. **Page models.** `src/pages/models.js` has `ratesModel`, `hoursModel`, `rentalsModel`, `snowSchoolModel`, `eventsModel`, `contactModel`, `aboutModel` and `memorialModel`. They are pure functions that never throw, and each returns `{ blocks }` or `null`.
2. **Page components.** `src/pages/CustomPage.jsx` renders a model's blocks inside `<article class="page-custom page-custom-<key>">`. `src/pages/index.js` maps the eight catalog keys to their models. `ContentPage` uses the custom page when a model exists and is not null; otherwise it renders the generic `.page-copy`.
3. **Blocks.** Section, Intro panel, CtaPanel (`.cta-panel.on-night`), Card grid (`.card-grid > .info-card`), Checklist (`.checklist li`, no list markers added), StepList (`.step-list .step`; the source's "1." numbers are shown as text, with no list numbering added), MonthCards (`.month-card` with `.event-row` and `.event-date`), Media feature, and generic.
4. **Layouts and required anchors.** "Requires" lists the anchors without which the model returns `null`.

| Page | Requires | Layout (structural markers and counts on current content) |
|---|---|---|
| rates | top-level node 0 is an `h2`; nodes 1 and 2 are `table`s, each with a `thead` and a non-empty `tbody`; a top-level `a` button whose text contains "I AGREE". The row and cell counts in the layout column describe current content and are not anchors: adding a pass type keeps the custom page | Day-pass section (h2 and both tables as `.price-table` in `.table-scroll`) · action row (`.action-row`: the safety image link and the donate link) · season-passes section (h2, then notes as `.checklist` with 8 `li`: 1 from the first paragraph and 7 from the `br`-separated lines of the second. Each `li` keeps the source emphasis, being wrapped in `strong` like its source wrapper, which is otherwise not rendered as one element; then the waiver figure) · `.cta-panel.on-night` (the agree h2 and the "I AGREE" link; button links inside a CTA panel use the Hart blue `.button-primary` style, D-047) |
| hours | node 0 is a paragraph; node 1 is a `table` with a `thead` and a non-empty `tbody` (counts in the layout column are not anchors) | Intro panel (schedule title) · `.schedule-table` in `.table-scroll` (8 rows; `.is-closed` on the row whose cells read "closed") · `.logo-strip` (the 2 images of node 2) |
| rentals | node 0 is an `h2`; a top-level `h2#sizing-guide`; the node after it is a `columns` whose first column holds the "1." / "2." / "3." steps | Intro (h2, age notice) · `.card-grid` with 5 `.info-card`, one per source column of nodes 2–3 in order (holding the safety image link, the donate link, the ski bundle figure, the waiver image, unlinked as in the source, and the board bundle figure) · sizing section (`h2#sizing-guide`, `.step-list` with 3 `.step`, then the "Example:" lines that follow step 3 in the same column, then the column's height image, then the tip, the boot and pole guides as 2 `.info-card`, the beginner note) · skier-type section · booking section (h2, `.checklist` of the source list items, then the refund paragraph in `.policy-panel` with the email link) |
| snow-school | a top-level `a` button linking `hartsnowschool.com`; a top-level `h2` | `.cta-panel.on-night` with the website link, the video link and the booking link (3 links: nodes 0–2; links on night are snow, and the button link uses `.button-primary`) · SD57 section (h2 and its form link) |
| events | node 0 `h2`; ≥ 1 top-level `columns` containing month `h2`s | Intro (h2 and lead) · `.month-grid` with 4 `.month-card`. Line rule: a new event line starts at each `br`, and also at a `strong` whose first child is a `br` (that `br` then ends the previous line). Each line is one `.event-row` (23 in all), and the 21 lines that start with a `strong` date get `.event-date` on that `strong` |
| contact | node 0 is a `columns` whose row has 2 columns; the first column's paragraph has `strong` labels | `.card-grid` with 5 `.contact-card` (Mailing address, Physical address, Telephone, Email, Facebook; each a label and its value; the paragraph wrapper itself is not rendered as one element) · `.people` panel with the board (7 members) and the fundraising committee (2 names) · `.cta-panel.on-night` with the form and map links |
| about | `h2`, a paragraph and an `a` at the top level | `.intro-panel` (the heading and the payment note) · the map link in an `.action-row` |
| memorial-park | node 0 `h2`, a top-level `video`, a top-level `a` button; a `columns` whose row has a Names column and an Assistance column | Feature (h2, the video with its `src`, `poster`, `controls` and "Memorial Park film" label, the obituary link) · story column (the picture1 image and the story paragraph) · contributors, in source order (heading paragraph, the thea.jpg photo, then 2 side-by-side lists: 15 names and 15 assistance lines) · obituary paragraph |

The other 35 pages stay on the template: the 25 news and sponsor archive pages, and 2627-rates, canfor-rates, northwood-rates, reciprocals, pre-book-equipment, photos, auction, nbc-freestyle, covid-19-safety-plan and events1 (D-045).

5. **README:** "Edit the site" names `src/pages/` and the page models, and explains the generic fallback.

### Acceptance criteria

| AC | Criterion | Test file | Command |
|---|---|---|---|
| AC-017a | Each of the eight keys renders `article.page-custom.page-custom-<key>` and no `.page-copy`. Each of the other 35 non-index keys renders `.page-copy` and no `.page-custom` | tests/unit/custom-pages.test.jsx | npm test |
| AC-017b | Sequence fidelity on each of the eight pages, scoped to `.page-custom`:<br>• the in-order list of non-empty, whitespace-collapsed DOM text nodes equals the in-order list of non-empty, whitespace-collapsed source text nodes (exact, so no drop, edit, swap, duplicate or added text)<br>• the in-order lists of `a[href]` hrefs, of `img` (src, alt) pairs, and of element `id`s equal the source's<br>• the video keeps `src`, `poster`, `controls` and its aria-label<br>• `[aria-label]` values are only "Scrollable table" and "Memorial Park film"<br>• `.price-table` and `.schedule-table` header and body cell texts equal the source table cells, row by row and column by column<br>• one interleaved in-order token list of text, link and image tokens equals the source's, so an image moved relative to text is caught<br>Negative tests, which change the rendered DOM while keeping the source unchanged, each expected to fail the check: removing one price cell, swapping two prices, dropping one "closed", moving an image, and adding a text node | tests/unit/custom-pages.test.jsx | npm test |
| AC-017c | Runtime source:<br>• For each page, `ContentPage` with a `load` that injects a modified copy of the real JSON (one value that occurs exactly once in the source, changed to a unique new string) renders the new value, and no rendered text node equals the old value<br>• Appending a top-level paragraph with unique text renders that text, as a generic block, while the page stays custom<br>• Static scan: no file in `src/pages/` contains a `$<digit>` or `<digit>:<digit><digit>` literal, or any source text string of 12 or more characters | tests/unit/custom-pages.test.jsx | npm test |
| AC-017d | Model leg: each model returns `null`, without throwing, for `[]`, `null`, `{}`, a string, `["text"]`, a node without `children`, and each listed anchor removed. Page leg for array inputs (`[]`, `["text"]`, a node without `children`, each anchor removed): `ContentPage` renders `.page-copy` containing all source text nodes, with no `console.error`. Page leg for non-array inputs (`null`, `{}`, a string): `ContentPage` shows the AC-007c failure state ("Page content could not be loaded" with the "Reload this page" link), with no `console.error` and no endless loading (D-047) | tests/unit/custom-pages.test.jsx | npm test |
| AC-017e | The structural markers and counts in deliverable 4 exist in the rendered pages. Every `.cta-panel` also has `.on-night`, and every `.on-night` element inside `.page-custom` is a `.cta-panel` (DOM converse check) | tests/unit/custom-pages.test.jsx | npm test |
| AC-017f | In the browser, on all eight routes:<br>• no horizontal overflow at 320, 375, 768 and 1440 px<br>• axe `color-contrast` gives 0 violations and 0 incomplete at 375 and 1440 px<br>• links on light grounds are deep blue, excluding the D-027 set (`.button`, `.visit-card`); links in `.on-night` are snow or sky<br>• `.page-custom h2` is Montserrat 700<br>• no `pageerror` or `console.error`<br>• `/rentals#sizing-guide` scrolls the `#sizing-guide` heading into view | tests/e2e/custom-pages.spec.js | npm run test:e2e |
| AC-017g | Existing criteria keep passing, including on these pages:<br>• AC-003e (rates and hours tables, reciprocals names)<br>• AC-004d–g (Range banner)<br>• AC-007a/b/c<br>• AC-011b/c (all 43 pages, in-order alts)<br>• AC-014f, h, i, j, l, m<br>• AC-005b and AC-015c as amended in r23<br>• AC-011d as amended (the rates "I AGREE" link on night; the contact email link on its card)<br>• AC-013 as amended | existing test files | npm test; npm run test:e2e |
| AC-017h | Content drift (D-048). For each of the eight pages, the page either renders custom and passes the full AC-017b check against the changed source, or renders `.page-copy` with every source token in order, with no `console.error`. The changes tested are: (1) a second row in every `columns` block, (2) an image-link line appended to every paragraph, (3) a leading `h3` in every column, (4) an id-only anchor at the end of every `strong`, (5) an id-only anchor at the start of every paragraph, (6) an `h3` in the middle of every paragraph, (7) an id on every paragraph wrapper, and (8) an id on every `strong` (r27). On fallback, ids are also checked in order. Direct unit tests: `faithful()` rejects a layout that differs from its source only by changed text, a lost id, an omitted empty link, a different href, an omitted image, a different image src or alt, an omitted video, or a different video src (r27/r28). An id-only line at the start of a paragraph keeps rates, rentals, events, contact and memorial-park custom with the anchor rendered (r28). Mutation bar: removing any single token clause, or the id rule in `hasMedia`, makes at least one test fail. `customModelFor` uses a model's layout only if its in-order text, link, image (src and alt), video and element-id tokens equal the source's (r26) | tests/unit/custom-pages.test.jsx | npm test |

Unhappy paths: content drift (AC-017c, AC-017d), a model returning `null` (fallback, AC-017d), and the loader rejecting (AC-007c).

Approved requirements M3 touches, re-verified at M3 completion (gate 6): SPEC-003, 004, 005, 007, 010, 011, 012, 013, 014 and 015.

Manual-only check (supplementary): screenshots of the eight pages at 375 and 1440 px reviewed against the kit.

## M4: One React app with in-app routing (SPEC-018, r29)

| ID | Acceptance criterion | Test | Command |
|---|---|---|---|
| AC-018a | `pathFor` gives clean paths (`/`, `/rates`, `/news/welcome-jess`). `keyFromPath` reads clean, `.html`, `/index.html` and trailing-slash forms as the same key. `routeFor` maps internal page links (with query and anchor) to clean paths and returns null for `/media`, `/brand`, other sites, `mailto:`, in-page anchors and unknown pages | tests/unit/routing.test.jsx | npm test |
| AC-018b | Rendering the app at `/rates.html`, `/hours/`, `/news/welcome-jess/index.html` or `/index.html` ends at the clean path with that page's h1, keeps the query and anchor, and adds no history entry | tests/unit/routing.test.jsx; tests/e2e/routes.spec.js (every old address) | npm test; npm run test:e2e |
| AC-018c | Clicking a header link, a page-content link, a breadcrumb, a directory link and the logo changes the route and h1 in the same document (one `load` event, a window marker survives), and Back returns to the previous page | tests/unit/routing.test.jsx; tests/e2e/routes.spec.js | npm test; npm run test:e2e |
| AC-018d | After an in-app page change, `main` has focus and the window is at the top, unless the URL has an anchor, which is scrolled into view once the content loads. The mobile menu and dropdowns close | tests/unit/routing.test.jsx; tests/unit/pages.test.jsx (hash scroll) | npm test |
| AC-018e | The build has one HTML file (`dist/index.html`) | tests/e2e/routes.spec.js | npm run test:e2e |

## M6: Redesign without icons, SVG or repetition (2026-12-03, SPEC r13, D-053)

The acceptance criteria above that describe the earlier look are superseded where r13 rewords their requirement: AC-002b now checks the PNG logos; AC-003a–f check Archivo; AC-004a, b and c2 check the photograph column; AC-004c to g (mountain path, banner mark, patterns) and the derived-SVG half of AC-015b are withdrawn with the artwork they covered. SPEC-020 is covered directly by the tests named in `docs/TRACEABILITY.md`.
