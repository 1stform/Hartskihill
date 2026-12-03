# Decisions

- D-001 **Superseded by D-018 (brand kit, 2026-12-02).** (2026-12-02): Brand colour taken from the logo pixels (`#00AEEF`, measured from `hart-ski-hill-blue-logo.png`). White text on cyan is 2.53:1, which fails AA, so cyan is used for fills and marks; text on cyan is ink `#0B2236`. Links on white use deep cyan `#00709E`.
- D-002: **Superseded by D-018 (brand kit, 2026-12-02).**  Accent red `#C8222B` comes from the red "2026/27" season-year type on the 2026/27 pass posters. It is used only for the primary ticket action, with white text.
- D-003: **Superseded by D-018 (brand kit, 2026-12-02).**  Typeface: Saira (heavy italic, lowercase) is the closest open-licence match to the squared, italic wordmark. Public Sans is used for body legibility.
- D-004: **Superseded by D-018 (brand kit, 2026-12-02).**  The mountain silhouette is a vector traced from the logo PNG (contour trace plus Ramer–Douglas–Peucker simplification at 0.8 px), stored in `src/components/Mountain.jsx`, so it stays crisp at hero size.
- D-005: Browser tests use Playwright with the installed Google Chrome (`channel: "chrome"`), so no browser download is needed.
- D-006: AGENTS.md requires a `plan_guardian` subagent (defined in `~/.codex/agents/plan_guardian.toml`). Claude Code has no such named agent, so each audit runs as an independent general-purpose subagent given those exact auditor instructions. It runs read-only and does not edit files.
- D-007: Git scope. The repository root is the parent `Hartskihill/` folder, which also holds the 291 MB raw archive. Milestone commits stage only `hart-react/` (excluding `node_modules`, `dist`, `test-results`, `playwright-report` via `hart-react/.gitignore`), on a branch `redesign/on-brand`. No secrets or local settings are committed.
- D-008: Nav breakpoint 1000px. At 1000px and wider the inline nav shows; below it (including 768px), the menu button shows.
- D-009: **Amended by D-031:** the axe scan runs page-wide with menus closed and header-scoped with a menu open. Contrast completeness uses two layers. The unit test checks the token pairs and confirms there are no colour literals outside `:root`. The e2e test runs an axe-core `color-contrast` scan, page-wide with menus closed and header-scoped with a menu open.
- D-010: Day-ticket strip shows rows Adult, Student, Youth, Child and Family, with columns Full Day and Half Day/Night, parsed from the first table in rates.json. If the table has no "Full Day" header, or there is no Adult row, `getDayRates` returns [] and the strip is not rendered. Rows whose cells are not `$<digits>` are skipped.
- D-011: **Superseded by D-018 (brand kit, 2026-12-02).**  Enumerated `CONTRAST_PAIRS` (foreground on background, minimum ratio):
  - Text: ink/snow 4.5, ink/frost 4.5, ink-soft/snow 4.5, ink-soft/frost 4.5, link/snow 4.5, link/frost 4.5, ink/hart-cyan 4.5, snow/ink 4.5, hart-cyan/ink 4.5 (cyan text on ink), frost/ink 4.5, snow/season-red 4.5.
  - Focus: focus/snow 3, focus/frost 3, focus/hart-cyan 3, focus-on-dark/ink 3.
  - UI: control-edge/snow 3, control-edge/frost 3, season-red/snow 3 (button edge on white), ink/snow 3 (the dark button fill; already covered by the 4.5 text pair, kept as a UI pair).
  - `--line` and cyan-on-white are decorative only. They are never used for text, a control boundary or focus, and AC-005c (axe) plus code review guard this.
- D-012: Content immutability is proven by a SHA-256 manifest captured before M1 (`tests/fixtures/content-manifest.json`), not by a git baseline commit, because the repository has no commits and the user has not asked for one.
- D-013 (**amended by D-037** for the carousel controls and **by D-044**, which removes the hero location line at the user's request): Home, shell and template copy is kept verbatim against the pre-change baseline `tests/fixtures/template-copy.json` (AC-014m). The only allowed exceptions (old → new), each required by the spec:
  - (1) SPEC-002: the text wordmark span "HART SKI HILL" in the header and footer → the kit logo artwork (decorative `alt=""`). The kit forbids setting the name again in a typeface. The brand link's aria-label "Hart Ski Hill home" → "Hart Ski Hill" (AC-002 requires the exact name).
  - (2) There is no other exception. The hero keeps "Plan your visit" (`#plan`) and "Hill hours", and SPEC-006 adds a "Tickets & passes" (`/rates.html`) link beside them.
  - Everything else is kept, including the "Visitor guide" and "Hart Highlands Winter Club" labels (restyled in sentence case, not as all-caps eyebrows) and the trailing "." on headings.
- D-014: Copy baseline evidence. The SHA-256 of the pre-change templates is recorded in STATUS.md, and copies are kept in `docs/baseline/` so the diff can be audited (there is no git baseline).
- D-015: The brand component is imported as `Mountain` from `./Mountain`. The lucide icon of the same name is imported as `MountainIcon`.
- D-016: **Superseded by D-018 (brand kit, 2026-12-02).**  Day-ticket red (`--season-red`) is used only on light surfaces. `--link` is never used on `.on-ink` surfaces, where links use snow or frost text. AC-005c (axe) guards text contrast.
- D-017: Copy additions required by the spec are declared in the fixture's `additions` (Home "Tickets & passes" +1, from SPEC-006). The day-ticket strip labels and prices do not collide with any baseline string. The strip heading is "Day tickets", which is not a baseline string.
- D-018 (2026-12-02): The user supplied the official brand kit and asked for it to be used. The kit (`brand/`) is the brand authority and supersedes D-001 to D-004, D-011 and D-016, which were inferred from the logo PNG and the season-pass posters before the kit was available. Spec r3 restates SPEC-001 to SPEC-005 and adds SPEC-015.
- D-019: Enumerated `CONTRAST_PAIRS` (foreground on background, minimum ratio; kit colour names; computed ratio in brackets):
  - Text (4.5): night/snow (14.83), night/frost (13.39), night/hart-blue (5.86), slate/snow (5.57), slate/frost (5.03), deep/snow (5.47), deep/frost (4.94), snow/night (14.83), frost/night (13.39), sky/night (8.81), hart-blue/night (5.86).
  - Focus (3): night/snow, night/frost, night/hart-blue, hart-blue/night.
  - UI (3): slate/snow and slate/frost for control edges; hart-blue/night for a primary button on night.
  - Kit black `#000000` is not a web token: the one-dark-ink colourway uses night on screen. Translucent `color-mix` shadows and overlays built from tokens are allowed, but are never text grounds.
  - Not used for text: snow on Hart blue (2.53). It fails AA even for large text, so snow lettering on Hart blue is limited to the kit logo artwork. Hart blue and sky are never text colours on light grounds (kit rule; AC-015c).
- D-020: The mountain motif uses the kit's `symbol` path, not the earlier hand trace. `src/components/Mountain.jsx` is rebuilt from brand.json. AC-004b points were recomputed against the kit outline by point-in-polygon.
- D-021: Fonts are Montserrat and Open Sans, self-hosted through `@fontsource` (latin woff2). They are the same Google Fonts upstream as the kit's static TTF instances, and they keep the payload small. The kit TTFs stay in the kit and are not shipped.
- D-022: Logo use follows the kit: the horizontal Hart blue logo in the header (≥ 120 px wide), the primary night logo in the footer and club section on night, and the site icon as favicon. Kit SVGs are served byte-identical (AC-015a).
- D-023 (corrected after audit PG-Y02; **mask files and geometry amended by D-034**: Range uses `range-tile.svg`, Night run `night-run.svg`, Treeline `treeline.svg`): Patterns are drawn with CSS masks of the kit SVGs, coloured with token backgrounds, so no colour literal enters `style.css`. Range is the mark (`hart-ski-hill-mark-blue.svg` as a mask) in `--line` on `--frost`. Night run is a large crop of the mark in `--deep` on `--night`. Treeline is the kit tree (`tree.svg`, from `symbols.tree`) in `--snow` at full opacity on `--hart-blue`.
- D-024: Labels follow the kit: Montserrat Bold capitals with 0.06em tracking, through CSS `text-transform` only. DOM text stays as in the copy baseline, so AC-014m is unaffected. The kit's brand rule takes precedence over generic advice against capital labels.
- D-025 (PG-Y01): Pattern layers never sit under text. Each pattern is a real `span.pattern-layer` element (not `::before`), so its box can be measured, and it is placed in a zone with no text, focusable element or logo: a band or corner beside the content. At narrow widths the layer moves to a band above or below the content, and it is never hidden (corrected after audit PG-Z02; AC-004g). AC-004f enforces the no-overlap rule at 375, 768 and 1440 px. Every text and focus ground is therefore a solid token colour, which D-019 covers, and axe can evaluate it, so AC-005c also requires 0 incomplete results.
- D-026 (PG-Y04, prices and times): "Prices and times use Open Sans Bold" applies to the home day-ticket strip (`.rate-price`) and to content table cells whose whole text is a price or a time (class `figure`, added at render, with no copy change). Prices inside running prose paragraphs keep regular body weight. Bolding words inside archived prose would change the content markup, which SPEC-014 forbids, so prose is out of scope.
- D-027 (PG-Y04, link colour): Links on light grounds are deep blue. Exclusions: buttons (`.button`, with their own fills) and `.visit-card` block links, whose titles are night headings and whose whole card is the target. The header nav and the dropdowns are outside `main` and use night text. That is the kit's text colour, and those are navigation labels rather than inline links.
- D-028 (PG-Y03, corrected per N-Z1): The logo clear space is the height of the "h" of hart, measured from the kit's own PNG renders. It is 205/437 = 0.469 of the horizontal logo's image box height and 273/1269 = 0.215 of the primary logo's. The first measurement (208 and 278) took the tallest letter, the "l". The PNG aspect ratios match the SVG viewBoxes, so the fractions carry over. Logos that include the name are never shown below 120 px wide. The banner mountain mark is ≥ 20 px tall.
- D-029 (PG-Y01, N-Y9; **rewritten after audit PG-AA01, see D-034 for the exact CSS geometry**): Kit placement parameters (brand.json `patterns`):
  - Range: the mark at scale 0.5, repeating every 176 × 104
  - Night run: one mark at translate(−230 96) scale(4.8) on a 960 × 600 tile
  - Treeline: six trees at the listed translate and scale on a 960 × 600 tile
  
  All three are rendered as a single mask image each (no positioned masks).
- D-030 (PG-Y05): The Hart blue "Tickets & passes" button has no 3:1 fill boundary against snow (2.53) or frost (2.28). WCAG 2.2 SC 1.4.11 does not require one when the control is identified by its text label: the label (night on Hart blue, 5.86) identifies it. This replaces the D-011 "season-red/snow button edge" pair, which existed only because the superseded design used a red button. The button's focus ring is night (3:1 on every ground, AC-011d).
- D-031 (PG-Z01, PG-Z02 and N-Z3):
  - Menus: the dropdown and the mobile menu stay overlays, which is the conventional pattern. When one is open, it covers page text, and axe reports that covered text as "incomplete" (bgOverlap). AC-005c therefore scans page-wide with menus closed, and scans only `header` with a menu open.
  - Element set for the overlap checks (AC-004f, AC-002b): elements with a direct non-whitespace text-node child (axe's definition), focusable elements, and `img`. A pattern layer's and a logo's own ancestors and descendants are excluded.
  - Minimum pattern-layer sizes, so that the D-034 motif boxes fit (derived in D-034):
    - Range ≥ 176 × 104
    - Night run ≥ 240 × 160, with width ≥ 1.17 × height
    - Treeline height ≥ 96, with width ≥ max(320, 1.69 × height)
- D-032 (PG-Z03; corrected after PG-AA02): "Names" for the kit rule "Open Sans Bold for names, prices and times" are:
  - the day-ticket strip labels (`.rate-label`)
  - on rates and hours: the first non-empty `td` or `th` of each `tbody` row (`.name-cell`), meaning pass types (rates: 9 rows) and days (hours: 8 rows). "Cell" means `td`/`th` only
  - on reciprocals, which has no table cells (its `tbody > tr` rows hold two `column` blocks per hill): every non-empty `strong` hill name inside `tbody`. There are 51 non-empty names, plus 2 empty `strong` elements. The content already marks them `strong`; CSS sets them in Open Sans 700 with no markup change
  
  Names inside archived prose (people and venues in news posts) are out of scope, as D-026 explains: bolding them would change archived content markup, which SPEC-014 forbids.
- D-033 (N-Z4): The banner mark is the kit mountain in Hart blue (the blue colourway, allowed on light grounds), set through the SVG `fill` property, not the text `color`. It sits on the far side of the banner from the kicker and h1, with ≥ 24 px between them, so it never reads as a re-typed lockup next to "Hart Ski Hill".
- D-034 (N-Z2, PG-AA01, N-AA6): Exact pattern geometry. The kit ships no rendered pattern images, only brand.json `patterns`, so each placement {x, y, scale} is interpreted as `translate(x y) scale(scale)` applied to the origin-normalised symbol (the symbol's own markup, including its translate). `scripts/brand-assets.mjs` builds the tiles. CSS (per layer):

  | Pattern | Mask image | mask-size | mask-position | mask-repeat |
  |---|---|---|---|---|
  | Range | `range-tile.svg` (cell 176 × 104, mark at the cell origin, scale 0.5) | `176px 104px` | `0px 0px` | `repeat` |
  | Night run | `night-run.svg` (kit 960 × 600 tile) | `auto 100%` | `left top` (0% 0%) | `no-repeat` |
  | Treeline | `treeline.svg` (kit tile cropped to y 230–600: viewBox `0 230 960 370`) | `auto 100%` | `left bottom` (0% 100%) | `no-repeat` (the kit tile is not seamless; per N-AB2, repeating would put cut trees at every seam) |

  The Range lattice starts at the layer origin, not the kit's (−60, −22). The kit offset only crops its 960 × 600 sample, and starting at the origin keeps a whole mountain in the first cell.

  Motif boxes in tile units, used by AC-004g to prove a whole motif renders:
  - Range: the mountain at (0.2, 0.5)–(148.6, 71.7) inside each 176 × 104 cell, so a layer ≥ 176 × 104 holds the first cell whole
  - Night run: the summit box (380, 90)–(700, 300), which contains the peak at about (392.8, 101.2) and the shoulder at about (682.7, 291.3). At scale k = H/600 this needs W ≥ 700k = 1.17H and H ≥ 300k (always true)
  - Treeline: tree i spans x_i to x_i + 62.1·s_i, and y_i to the tile bottom (600; the kit trims each tree about 4 units). At scale k = H/370, bottom-aligned, trees 2 and 3 are whole when W ≥ 623.9k = 1.69H. At 320 × 96, trees 2 to 5 are whole. Tree 6 always crosses the tile's right edge (x 940–1182), so it is cut
- D-035 (found during M1 implementation; affects AC-003e and AC-007a): The archive has invalid structures that React reports as HTML nesting errors (`console.error`, which AC-007a forbids). This is the N-AB6 risk.
  - Orphan table parts, corrected per audit N-AC1. They come in two shapes:
    - `columns > tbody > tr` in 17 content files (16 rendered; `index.json` is not rendered as a ContentPage)
    - a top-level orphan `td` (the news "Up Next.." sidebar) in 17 news files

    That makes 30 files in all. There is no `<table>` in either shape; both are the old site builder's layout scaffolding. The rendering fix is generic and covers both.
  - A link nested inside another link with the same `mailto:` (4 news pages).

  The fix is in rendering only. SPEC-014 forbids changing content, and the content JSON is unchanged (AC-014k).
  - Table parts outside a `<table>` render as `div.orphan-<tag>` and are laid out like columns.
  - A nested link renders as its text inside the outer link, which has the same destination.

  The three real tables (rates ×2, hours) are unaffected. Consequence for AC-003e: the reciprocals hill names are now selected as `.orphan-tbody strong` (the same 51 non-empty `strong` elements that `tbody strong` matched).
- D-036: The AC-014a hide-controls check runs at 1200 → 1199 px. At 1440 px the track is capped at 1240 px, so a 1 px viewport change does not resize the track or fire its ResizeObserver.
- D-037 (2026-12-02, user request): While M2 was in progress, the user selected the supporters carousel in the preview and asked: "can you turn this to something like this". They pasted the markup of a Webflow logo strip: a horizontal flex row of plain logo images inside a translated container, the usual auto-scrolling logo marquee. Changes:
  - The boxed-tile carousel with Previous and Next buttons and the "x–y of N" status is replaced by `SupporterStrip` (`src/components/SupporterStrip.jsx`): a seamless CSS marquee of plain logos with edge fade masks
  - The Prince George Community Foundation logo (white artwork) sits on a night chip so it stays visible
  - Accessibility: the first list (`#supporter-logos`, "Supporter logos") is what assistive technology reads; the duplicate list that makes the loop seamless is `aria-hidden` with empty alts. A visible "Pause logos" / "Play logos" button satisfies WCAG 2.2.2. Motion also pauses on hover. Under `prefers-reduced-motion`, there is no animation, the duplicate and the button are hidden, and the logos wrap in a static row
  - `aria-roledescription="carousel"` is removed because the strip is not a carousel
  - Strip logos load eagerly, not lazily. Inside a moving horizontal track, lazy images entering from the edge can pop in late, and found during M2 testing, never loaded while off-screen. The 14 logos are small

  Consequences:
  - SPEC-014 no longer protects the carousel controls (AC-014a is replaced by AC-016a–e)
  - The copy fixture's `ariaLabels.home` drops "Previous supporters" and "Next supporters", and `roleDescriptions.home` drops the carousel entry. These changes are user-authorised, not silent
  - AC-006g now targets the strip, and AC-011e checks the strip's animation instead of the track's scroll-behavior
- D-038 (2026-12-02, user request; **hero layout superseded by D-040**): After selecting the hero photo, the user asked: "Maybe make the part that shows the ski resort bigger, all the way to the nav bar". Changes are in `src/style.css` only:
  - The hero has no top padding, so the masked photo's peak meets the header
  - The photo column widens (0.8fr/1.2fr) and bleeds to the window's right edge; `.hero` has `overflow-x: clip`, so the page never scrolls sideways
  - At ≤ 800 px the photo moves above the copy, full width
  
  No markup, copy or criterion changes. AC-004b/c2, AC-004f/g and AC-010a cover the result.
- D-039 (2026-12-02, user request; **superseded by D-040**, never committed): After the hero was enlarged (D-038), the user selected the hero photo and asked: "I want to see bigger area of that picture". The kit mountain is 2.08:1 and the photo is portrait, so the mountain-only mask could never show more than about a third of the photo's height.
  - The hero clip is now the kit mountain path, unchanged and at its true proportions (scale 1/297.7 both ways in kit units), forming the top of a 297.7 × 250 frame. A rectangle from y = 128 (just above the tree bases at about 129.8) to the bottom completes the frame.
  - The three spruce remain cut out, as in the logo.
  - The photo is anchored to its bottom (`object-position: 50% 100%`), so the mountain fills with dark spruce and the frame shows the lift line and skiers. That is about 63% of the photo's height, up from about 36%.

  Criteria updated: AC-004a (the transform keeps the kit aspect; the rect geometry) and AC-004b (new inside and outside points, recomputed by point-in-polygon on the kit path plus the rect). SPEC-004 is reworded in r5. No other criterion changes.
- D-040 (2026-12-02, user request; supersedes the hero parts of D-038 and D-039): The user selected the hero with the mountain-topped frame and said: "this looks so bad, regenerate it". The hero is redesigned:
  - **Split layout.** The copy (location label, later removed by D-044; h1, intro, the three links) sits on a solid night ground, `.hero.on-night`, so its contrast is fixed and never depends on the photo. The photo fills the other column from the header to the window's right edge and the hero's foot, with `object-fit: cover`. At 1440 × 900 it shows about 80% of the picture's height and the full width: the sky, trees, lift line and skiers, with no crop by a mask. On phones the photo comes first, in a 4:5 frame at full width, above the copy.
  - **Brand motif** (colouring **superseded by D-041**: Hart blue, not snow). The kit spruce rise from the bottom-left of the night column into the snow fact strip below. This is a PatternLayer using the kit Treeline tile, in snow, with the D-034 Treeline mask geometry. The copy reserves the tree zone in its bottom padding, so the trees never sit under text or controls (D-025). The trees stay off the photo, where they would hide the skiers.
  - The Range band, the mountain clip (`MountainClip`, `MOUNTAIN_CLIP_TRANSFORM`, the frame constants) and the `#hart-mountain-clip` CSS are removed. The kit mountain still marks every interior banner (Range) and the club section (Night run).
  - "Plan your visit" becomes a ghost button (snow text, sky inset outline) so it reads on night. The load animation `hart-rise` is a gentle fade and scale.

  Criteria: AC-004a and AC-004b are replaced by the hero criteria in PLANS r17. AC-004e/f/g also cover the hero spruce. AC-015c's `.on-night` set gains the hero.
- D-041 (2026-12-02, after audit 17): Hero refinements.
  - **Colouring (PG-AH03).** The kit defines Treeline as snow trees on Hart blue. On the night ground it colours logo pieces Hart blue (`colourways.night`, `logoPolicy`), and it also uses deep blue for its Night run pattern. The hero spruce sit on night, so they are Hart blue, not snow. No colouring outside the kit is used.
  - **Cut tree (NB-AH1).** The kit tile cuts tree 6 at x 960, so the layer ends at x 940 of the tile (`aspect-ratio: 940/370`). Tree 6 is left out, with no hard-edged sliver. The minimum height is 126 px, so the width stays ≥ 320 px (D-031).
  - **Photo share (NB-AH2).** The photo column is capped at min(54%, 880px), so very wide screens still show most of the picture's height. Measured shares of the photo's height: about 70% at 1920, 79% at 1440, 94% at 1024 and 375, and 71% at 768.
  - **Reflow (NB-AH3; breakpoint amended to ≤ 360 px by D-043).** At ≤ 400 px the header logo is 120 px (the kit minimum), and the ticket button shows its icon with the text visually hidden; its `aria-label` stays "Tickets & passes". `.hero-copy` and `.local` clip their pattern layers. There is no horizontal overflow at 320 px, and AC-010a now asserts it.
- D-042 (2026-12-02, user request): The user selected the supporters "Pause logos" button and said "remove this". The strip moves automatically for more than five seconds, so WCAG 2.2.2 still requires a way to pause it. The button is therefore removed visually but not functionally:
  - it is hidden until it receives keyboard focus, like the skip link, so keyboard and screen-reader users can still pause
  - tapping or clicking the strip toggles pause, for touch and mouse users
  - hover still pauses
  - reduced motion still shows a static row

  The user was told about this trade-off, and that the control can be removed entirely if they accept the accessibility gap.
- D-043 (2026-12-02, after Audit 18, NB-AI2/4/5):
  - **Touch resume.** On touch screens a tap leaves a sticky `:hover`, so `.supporter-marquee:hover` kept the strip paused after a second tap. Hover-pause now applies only under `@media (hover: hover)`. A Playwright touch-emulation test (`hasTouch`, `isMobile`, 375 px) asserts that tap 1 pauses and tap 2 resumes, with the transform moving again. With the old rule the test fails; this was checked by reverting the fix.
  - **375 px header.** The compact header (120 px logo, icon-only ticket button) applies at ≤ 360 px, which covers the 320 px reflow width, instead of ≤ 400 px. 375 px phones keep the "Tickets" label, as before D-041.
  - **Test box.** The AC-004g containment check for the hero spruce now uses `.hero-copy`, the layer's clipping ancestor.
- D-044 (2026-12-02, user request): The user selected the hero's location line ("Prince George, British Columbia", with a map-pin icon, above "Ride the Hart.") and said "remove this". Changes:
  - The line is removed from `Home.jsx`, together with its now-unused `.on-night .location` rule
  - The copy fixture drops `counts.home["Prince George, British Columbia"]`, recorded in its `_about`
  - The footer line "Hart Highlands Winter Club / Prince George, British Columbia" is unchanged, so the location still appears on every page
  - AC-003d no longer samples the hero location label. It still checks the two kickers and the nav label
  - AC-004a no longer lists `.location.label` in the hero copy, and the unit test asserts the line is gone
- D-045 (2026-12-02, user request): The user said "all pages are supposed to be vite react not only the home page". All 44 pages already rendered in the React app, so I explained this and asked what they wanted. They chose "Redesign inner pages (Recommended)": custom React layouts for the eight main pages, built from current content, with the news and sponsor archives on the template. This is M3 (SPEC-017).
  - **Single source.** Models read the existing content JSON at runtime, so nothing is retyped and SPEC-014 (unchanged copy) holds. AC-017b proves that no text, link or image is lost.
  - **Fallback.** If content changes shape and a model returns `null`, the page falls back to the generic template instead of breaking.
  - **Kept as real tables.** Rates and hours stay real `<table>`s, the right semantics for prices and times, inside custom layouts.
  - **Pages that stay on the template.** Besides the 25 news and sponsor archive pages, these 10 stay on the template: 2627-rates, canfor-rates, northwood-rates, reciprocals, pre-book-equipment, photos, auction, nbc-freestyle, covid-19-safety-plan and events1. They are outside the eight pages the user chose; the user is told and offered more.
- D-046 (plan audit 22, PG-AM02 to PG-AM06): M3 layouts are order-preserving projections of the source content. They render the original nodes, in order, through `ContentNode`, and only wrap them. They add no text and no aria-labels, and unknown nodes render generically in place. This makes an exact sequence test possible: the rendered text nodes, links, images and ids must equal the source's. That catches drops, edits, swaps and additions ("$39" inside "$399", repeated "closed"), which a substring test could not. Pass cards that would have repeated the price table are dropped, because duplicating prices adds risk without adding information.
- D-047 (plan audit 23, PG-AN02 and N-AN10):
  - **ContentPage guard.** The generic page treats a load that resolves to anything other than an array as a failure. It shows the existing AC-007c state ("Page content could not be loaded" with "Reload this page") instead of loading forever (`null`) or throwing during render (`{}`, a string). This is new hardening of the approved generic template. AC-007a and AC-014m are unaffected, because every real page loads an array.
  - **Night CTA buttons.** Inside a night `.cta-panel`, button links (archive `kind: button`) use the Hart blue `.button-primary` style with night text (5.86:1), so they stand out on night.
- D-048 (M3 completion audit 25, PG-AP01; tokens extended by audit 26, PG-AQ01): **Fidelity safety net.** After a model builds a layout, `customModelFor` compares the layout's in-order text, link, image (src and alt), video and element-id tokens with the source's (`faithful()` in `src/pages/models.js`). On any difference, such as a drop or a reorder, the page uses the generic template. This makes "never silently lose or reorder content" hold for any future content shape, not only for the shapes each model anticipates. Image-only and link-only lines also count as content now, so they render in place.

  Measured on the drift tests:
  - all eight pages stay custom with an added image-link line
  - an extra columns row falls back on rentals, events, contact and memorial-park
  - a leading heading in a column falls back on rentals, contact and memorial-park
  - current content is custom on all eight pages
- D-049 (audit 26, PG-AQ01 and N-AQ1):
  - **Ids are content.** Element ids are hash-link targets, such as `#comments` in the news pages and `#sizing-guide`, so they count as content. They are part of the safety-net tokens, and an id-only line is not blank, so it renders in place.
  - **Line wrappers are `div`s.** Custom-layout line wrappers (event rows, contact values, people headings, contributor labels, example lines) are `div`s, not `p`s, so block content inside a line, such as a heading, never produces invalid HTML.
