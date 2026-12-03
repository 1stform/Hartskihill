# Specification: Hart Ski Hill on-brand redesign

Specification revision 10 (2026-12-02). Change log:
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
differ, the kit wins. Key kit rules:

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
| SPEC-002 | The header shows the kit's horizontal logo in Hart blue (`hart-ski-hill-horizontal-blue.svg`) on snow, at least 120 px wide. The footer shows the kit's primary logo for the night ground (`hart-ski-hill-primary-night.svg`). Each is inside a link to `/` with the accessible name "Hart Ski Hill". The name is never re-typed as text beside the logo, and the files are served byte-identical to the kit. |
| SPEC-003 | Headlines use Montserrat Bold (700) with −0.01em tracking. Labels use Montserrat Bold capitals with 0.06em tracking. Body text uses Open Sans 400, and prices and times use Open Sans Bold. Both families are self-hosted through `@fontsource`. The old fonts (Barlow Condensed, DM Sans) and the interim Saira and Public Sans are not used. |
| SPEC-004 | Kit motifs are used: the home hero is a split: the copy on a solid night ground, the photo filling the other half from the header to the window edge (or first and full width on phones), and the kit spruce (the Treeline tile) in Hart blue, the kit's colouring for logo pieces on night, rising from the foot of the night column (D-040, D-041); interior page banners use the Range pattern and carry the mountain mark; the home club section uses the Night run pattern; the site icon is the kit's site icon. |
| SPEC-005 | Every text and background pairing meets WCAG 2.2 AA (4.5:1 body, 3:1 large text and UI) and follows the kit colour rules: no Hart blue text on snow or frost; text on Hart blue is night; links and small coloured type on light grounds are deep blue. |
| SPEC-006 | The home page has: a hero with an h1 and links to tickets (`/rates.html`) and hours (`/hours.html`); a day-ticket price strip whose prices come from the rates page content (not retyped); plan-your-day links to rates, snow school and rentals; a club section with About and Donate links; links to events, Memorial Park and directions; and the supporters logo strip (SPEC-016). |
| SPEC-007 | All 44 archived pages in `src/content/catalog.json` stay reachable, and each one renders its content without error. The production build emits an HTML entry for every page. |
| SPEC-008 | Header navigation: dropdowns open and close on click, close on Escape (returning focus to the trigger) and on outside click; the mobile menu toggles open and closed; the search link and tickets button are present. |
| SPEC-009 | The All pages directory still filters by search text and by category. It shows a page count and a "Clear filters" action when there are no results. |
| SPEC-010 | Responsive design: no horizontal page overflow at 375, 768 and 1440 px wide on the home, rates, reciprocals and all-pages routes. Below the nav breakpoint, the menu button replaces the inline navigation. |
| SPEC-011 | Accessibility baseline: skip link, visible focus outline, `prefers-reduced-motion` respected, content images keep alt text, and decorative SVGs are `aria-hidden`. |
| SPEC-012 | `npm ci`, `npm test` (unit), `npm run test:e2e` (browser) and `npm run build` all succeed from a clean install. |
| SPEC-013 | The README documents the brand system, file locations and test commands. |
| SPEC-014 | Existing working features are preserved through the redesign (from the Scope paragraph: "keeping every archived page and every working feature"). The supporters carousel controls are replaced by SPEC-016 at the user's request (r4), and the hero location line is removed at the user's request (r9, D-044). The preserved features are: directory URL state, breadcrumbs, the not-found route, per-route titles, hash-anchor scrolling, keyboard-scrollable tables, mobile-menu Escape and outside-click close, footer Visit, contact and social links, the supporters section's Sponsor archive link, the interior "At the hill" related-links aside, the content-load-failure Reload link, and the Memorial Park video controls. Page copy, prices, dates and media files are not changed. |
| SPEC-016 | The supporters section is a continuously scrolling strip of plain supporter logos, in a row with no tiles, per the user's request (D-037). Every supporter appears once to assistive technology. Motion can be paused with a Pause button that is visually hidden until it receives keyboard focus (D-042), by tapping or clicking the strip, and on hover, and is replaced by a static, wrapping row under `prefers-reduced-motion` (WCAG 2.2.2). The "Our supporters." heading and the "Sponsor archive" link are kept. |
| SPEC-017 | The eight main inner pages each get a custom-designed React layout on the kit, like the home page: Tickets & passes (`rates`), Hill hours (`hours`), Equipment rentals (`rentals`), Snow school (`snow-school`), Events (`events`), Contact (`contact`), About the club (`about`) and Memorial Park (`memorial-park`). Each is built from its current content JSON, read at runtime, with nothing retyped: every text string, link and image (with its alt text) of the source stays on the page. If a page's content cannot be read into its layout, the generic template renders it instead. The other 35 pages keep the shared template. |
| SPEC-015 | The brand kit is the single brand source. `brand/brand.json` and the kit documents are stored in the project; the token values, the mountain path and the logo files are checked against them, so the site cannot drift from the kit. |

## Out of scope

Changing page copy, prices or dates; adding a CMS or back end; changing third-party
checkout, booking or form destinations.
