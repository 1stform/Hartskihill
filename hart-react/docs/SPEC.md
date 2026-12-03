# Specification: Hart Ski Hill on-brand redesign

Specification revision 13 (2026-12-03). Change log:
- r13: the user asked to "remove any stock icon or any sign of AI, and come up with a better idea for how to represent this business. Avoid using SVG, those templates, and repetition along the website. Redesign it to be modern" (D-053). The site is redesigned around the hill's own photograph, the logo, the kit colours and one typeface. SPEC-002, 003, 004, 006, 011, 015, 016, 017 and 019 are reworded and SPEC-020 is added. Where r13 and the kit differ (type, motifs, logo file format), r13 wins, on the user's instruction. No page copy, price, date or media file changes.
- r12: the user asked to "fix the imperfection on this website and make it a perfect website for a ski resort" (D-052). SPEC-019 is added. SPEC-017 gains one clause: About the club opens with the club's description from the home page, outside the archived content. No copy, price, date or media file changes.
- r11: the user objected to the per-page HTML copies ("I did not ask to copy the same shell. I asked to rebuild this website with Vite React"). The site is one React app: React Router handles every route at clean paths (`/rates`), the build emits a single `index.html`, and old `.html` addresses redirect inside the app. SPEC-007 is reworded and SPEC-018 is added (D-050).
- r10: the user said "all pages are supposed to be vite react not only the home page". When asked to clarify, they chose "Redesign inner pages": custom React page layouts, on the kit, for the main pages, built from each page's current content. News and sponsor archives keep the template. This adds SPEC-017.
- r9: the user selected the hero's "Prince George, British Columbia" location line and asked to "remove this" (D-044). That one template string leaves the SPEC-014 copy baseline with the user's authorisation; all other copy is unchanged.
- r8: the user asked to remove the visible "Pause logos" button ("remove this", D-042). SPEC-016's pause mechanism is now a button hidden until keyboard focus, plus tap or click on the strip and hover. WCAG 2.2.2 still holds.
- r7: the hero spruce use the kit's Hart blue on night, not snow, to stay within kit-defined colourings (audit PG-AH03, D-041).
- r6: the user rejected the mountain-topped photo frame ("this looks so bad, regenerate it") and asked for the hero section to be regenerated (D-040). SPEC-004's hero clause now describes a split hero with the kit spruce. r5's frame was never committed.
- r5: the user asked to see a bigger area of the hero photo (D-039). SPEC-004's hero clause now describes a mountain-topped frame. The kit symbol is unchanged and keeps its proportions.
- r4: the user asked to turn the supporters carousel into a logo strip like a pasted example (a horizontal row of plain logos), quoted in D-037. SPEC-014 no longer protects the carousel controls, SPEC-016 defines the strip, and SPEC-006's last item reads "the supporters logo strip (SPEC-016)". This change is user-authorised; nothing else changes.
- r1 had SPEC-001 to SPEC-013.
- r2 added SPEC-014, which extracts the Scope clause "keeping every archived page and every working feature" (an addition only).
- r3: the user supplied the official brand kit ("use this brand kit for developing the website", 2026-12-02). SPEC-001 to SPEC-005 are restated to follow the kit, and SPEC-015 is added. The kit replaces the brand values that r1/r2 inferred from the logo PNG and posters. No requirement was removed.

Source request (user, 2026-12-02): "can you rebuild this website with a better on brand design".

Scope: redesign the existing Vite + React rebuild in `hart-react/` so that it matches
the official Hart Ski Hill brand, while keeping every archived page and every working
feature. The archived HTML in the parent folder is content source only and is not changed.

Brand authority: the Hart Ski Hill brand kit v1.0 supplied by the user
(`hart-ski-hill.zip`, SHA-256 6aadfc7a6661848d58d814cb0b04de6eee6137313226d331f1ca34565ce861ea),
stored in `hart-react/brand/` (`brand.json`, `USE.md`, `ARTWORK.md`, font notes and licences).
Its artwork is served unmodified from `public/brand/`. Where this spec and the kit
differ, the kit wins, except where r13 (D-053) says otherwise: the site uses one typeface
(Archivo) in place of the kit's two, uses none of the kit's drawn motifs or patterns, and
serves the kit's PNG logo artwork in place of its SVG artwork. Key kit rules:

- Colours (brand.json `colours`): Hart blue `#00AEEF`, Sky `#A0CDEF`, Frost `#EAF5FC`,
  Deep blue `#00719C`, Night `#0A2A3F`, Slate `#566B78`, Line `#D3E0E8`, Snow `#FFFFFF`.
  Roles: ink = night, paper = snow, primary = Hart blue, light = frost, muted = slate.
- "Hart blue is too light for reading text on snow. Set text in night, and small coloured
  type and links in deep blue." "On Hart blue, set text in night."
- Type: Montserrat Bold for headlines (tracking −0.01em); Montserrat Bold capitals with
  0.06em tracking for labels; Open Sans for text; Open Sans Bold for names, prices and times.
- Logo: one colour only (Hart blue on snow or night, snow on Hart blue, or one dark ink).
  Never outline it, fill the trees, or set the name again in a typeface. The horizontal
  logo is for website headers. Below 120 px wide, use the mountain alone. Clear space is
  the height of the "h" of hart.
- Motifs: the mountain symbol and the single tree, and the patterns Range (frost ground,
  repeated mountains in line), Night run (night ground, a large mountain crop in deep blue)
  and Treeline (Hart blue ground, snow trees). The site icon is the snow mountain on a Hart blue tile.

## Mandatory requirements

| ID | Requirement |
|---|---|
| SPEC-001 | The site's colours are exactly the kit palette, defined as CSS tokens with the kit's values. Hart blue `#00AEEF` is the primary brand colour. The old pine/lime palette (`#122e27`, `#102920`, `#def777`, `#f8f8f0`, `#102e28`) and the r1/r2 interim colours (`#0B2236`, `#C8222B`) no longer appear in the styles. |
| SPEC-002 | The header shows the kit's horizontal logo in Hart blue (`hart-ski-hill-horizontal-blue.png`) on snow, at least 120 px wide; on phones it shows the kit mark alone (`hart-ski-hill-mark-blue.png`). The footer shows the kit's primary logo in Hart blue on night (`hart-ski-hill-primary-blue.png`). Each is inside a link to `/` with the accessible name "Hart Ski Hill". The name is never re-typed as text beside the logo, the artwork is never stretched or recoloured, its clear space is kept, and the files are served byte-identical to the kit (r13: PNG, not SVG). |
| SPEC-003 | One typeface (r13, D-053): Archivo, self-hosted through `@fontsource-variable/archivo` with its width axis. Headlines (h1, h2) are wide (125%), weight 800, italic, with −0.02em tracking. Text is Archivo 400 at normal width; prices and times are 700 with tabular figures; row names are 600. Nothing is set in capitals. No other family is loaded or named (Montserrat, Open Sans, Barlow Condensed, DM Sans, Saira, Public Sans). |
| SPEC-004 | The hill itself represents the business (r13, D-053). On the home page the photograph `hart-winter.webp` is shown whole in a column on the right that stays in view, from the header to the bottom of the window, while the headline, the day tickets and the plan list scroll beside it; on phones and small tablets it comes first, full width. Interior pages open with the title in night on a full-width Hart blue band, as does the home club statement. The site has no icons, no SVG, no patterns, no background images, no gradients and no card shadows. The site icon is the kit's avatar PNG. |
| SPEC-005 | Every text and background pairing meets WCAG 2.2 AA (4.5:1 body, 3:1 large text and UI) and follows the kit colour rules: no Hart blue text on snow or frost; text on Hart blue is night; links and small coloured type on light grounds are deep blue. |
| SPEC-006 | The home page has: a hero with an h1 and links to tickets (`/rates`) and hours (`/hours`); a day-ticket price list whose prices, and whose line saying who skis free, come from the rates page content (not retyped), with a link to all rates; a plan-your-day list linking snow school, rentals, events, Memorial Park and directions; a club statement with About and Donate links; and the supporters logo strip (SPEC-016). No destination in the plan list repeats one already linked above it (r13). |
| SPEC-007 | All 44 archived pages in `src/content/catalog.json` stay reachable, and each one renders its content without error. Each page is served by the one React app at its clean path (`/<key>`, SPEC-018). |
| SPEC-008 | Header navigation: dropdowns open and close on click, close on Escape (returning focus to the trigger) and on outside click; the mobile menu toggles open and closed; the search button opens a search popover in place (live results, Enter opens the full list on All pages, Escape and outside click close it) and the tickets button is present. |
| SPEC-009 | The All pages directory still filters by search text and by category. It shows a page count and a "Clear filters" action when there are no results. |
| SPEC-010 | Responsive design: no horizontal page overflow at 375, 768 and 1440 px wide on the home, rates, reciprocals and all-pages routes. Below the nav breakpoint, the menu button replaces the inline navigation. |
| SPEC-011 | Accessibility baseline: skip link, visible focus outline on every ground (snow, Hart blue, night), `prefers-reduced-motion` respected, content images keep alt text, every home section is named by its heading, and header controls are named in words ("Search", "Menu", "Close") rather than icons. |
| SPEC-012 | `npm ci`, `npm test` (unit), `npm run test:e2e` (browser) and `npm run build` all succeed from a clean install. |
| SPEC-013 | The README documents the brand system, file locations and test commands. |
| SPEC-014 | Existing working features are preserved through the redesign (from the Scope paragraph: "keeping every archived page and every working feature"). The supporters carousel controls are replaced by SPEC-016 at the user's request (r4), and the hero location line is removed at the user's request (r9, D-044). The preserved features are: directory URL state, breadcrumbs, the not-found route, per-route titles, hash-anchor scrolling, keyboard-scrollable tables, mobile-menu Escape and outside-click close, footer Visit, contact and social links, the supporters section's Sponsor archive link, the interior "At the hill" related-links aside, the content-load-failure Reload link, and the Memorial Park video controls. Page copy, prices, dates and media files are not changed. |
| SPEC-016 | The supporters section is a continuously scrolling strip of plain supporter logos, in a row with no tiles, per the user's request (D-037). Every supporter appears once to assistive technology. Motion can be paused with a Pause button that is visually hidden until it receives keyboard focus (D-042), by tapping or clicking the strip, and on hover, and is replaced by a static, wrapping row under `prefers-reduced-motion` (WCAG 2.2.2). The "Our supporters" heading and the "Sponsor archive" link are kept. The Pause button is text, with no icon (r13). |
| SPEC-017 | The eight main inner pages each get a custom-designed React layout on the kit, like the home page: Tickets & passes (`rates`), Hill hours (`hours`), Equipment rentals (`rentals`), Snow school (`snow-school`), Events (`events`), Contact (`contact`), About the club (`about`) and Memorial Park (`memorial-park`). Each is built from its current content JSON, read at runtime, with nothing retyped: every text string, link and image (with its alt text) of the source stays on the page. If a page's content cannot be read into its layout, the generic template renders it instead. The other 35 pages keep the shared template. About the club also opens with the club's name and three facts about the hill, placed before and outside the archived content; the club's statement and description appear only on the home page, so the two pages repeat nothing (r13; all written once, in `src/components/Club.jsx`). |
| SPEC-018 | The site is a single-page Vite + React app (user request, r11). `index.html` is the only HTML file in the build; nothing is copied per page. React Router renders every route, and links to the site's own pages (including links inside page content) navigate inside the app without reloading the document. Pages live at clean paths without `.html`. Old addresses (`/<key>.html`, `/news/<key>/index.html`, trailing slashes) redirect to the clean path, keeping the query and anchor. After a page change the view starts at the top (or at the anchor) and focus moves to `main`. |
| SPEC-019 | Polish pass (user request, r12; D-052). The header is sticky and marks the page on screen (`aria-current`); using the header never moves the page, and anchors and focused controls stop below it. The eight custom pages fill the content width, with no sideways scrolling from 320 px. Logos drawn in white sit on night wherever content shows them. The footer has a copyright bar and a way back to the top. The not-found page links to the home page, the directory and the main pages. Each table region on a page has its own name, lists hold only list items, and a full axe scan of the main routes reports no violations. |
| SPEC-015 | The brand kit is the source for colour and logo. `brand/brand.json` and the kit documents are stored in the project; the token values and the logo files are checked against them, and `public/brand/` holds only kit logo artwork, so the site cannot drift from the kit on either. The departures from the kit are those listed in r13 and D-053. |
| SPEC-020 | No template signs (user request, r13; D-053). The source draws no SVG and loads no icon library. No heading carries a label above it, a trailing coloured full stop or an arrow; no text is set in capitals; page titles and section headings are plain words. Content is laid out with rules and rows, not cards. The only motion that is not a response to the visitor is one load sequence on the home page (the photograph is revealed and the headline rises) and the supporters strip. |

## Out of scope

Changing page copy, prices or dates; adding a CMS or back end; changing third-party
checkout, booking or form destinations.
