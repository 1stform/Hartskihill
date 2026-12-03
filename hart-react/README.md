# Hart Ski Hill

The Hart Ski Hill website: a Vite and React site with the 44 pages from the December 2, 2026 archive, designed on the official Hart Ski Hill brand kit. The original HTML download stays in the parent folder.

## Brand system

The brand kit is the single source of truth. Its definition, `brand/brand.json`, holds the colours, typefaces, logo rules, mountain symbol and patterns. It is stored in `brand/` with the kit's `USE.md`, `ARTWORK.md` and font licences. The kit's logo artwork is served unmodified from `public/brand/`.

- **Colours.** These are CSS custom properties in `src/style.css` `:root`, mirrored in `src/tokens.js`:
  - `--hart-blue` (#00AEEF), the logo colour
  - `--sky`
  - `--frost` and `--snow`, the light grounds
  - `--night`, for text and dark sections
  - `--deep`, for links
  - `--slate`, for muted text and control edges
  - `--line`, for dividers and the Range pattern

  Never use Hart blue or sky for text on a light ground. Text on Hart blue is night.
- **Type.** Headlines use Montserrat Bold, and labels use Montserrat Bold capitals with 0.06em tracking. Text uses Open Sans, and prices, times and names use Open Sans Bold. Both are self-hosted through `@fontsource`.
- **Logo.**
  - The header uses `public/brand/hart-ski-hill-horizontal-blue.svg`. The footer and club section use `hart-ski-hill-primary-night.svg`.
  - Never re-type the name, recolour the artwork, or show a logo with the name below 120 px wide.
  - Keep the height of the "h" clear on every side.
- **Mountain and patterns.**
  - `src/components/Mountain.jsx` holds the kit mountain path, which marks every page banner. The home hero is a split: the copy on night, the photo filling the other half, and the kit spruce in Hart blue at the foot of the night column.
  - The Range, Night run and Treeline patterns are masks of SVGs that `scripts/brand-assets.mjs` builds from `brand/brand.json`. Run `node scripts/brand-assets.mjs` after any kit change.
  - Pattern layers are real elements, and they never sit under text.

The decisions behind the design are in `docs/DECISIONS.md`. The requirements and their evidence are in `docs/SPEC.md`, `docs/PLANS.md` and `docs/TRACEABILITY.md`.

## Run locally

Use Node.js 22.12 or newer. From this folder, run:

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints. To check the production build, run `npm run build` followed by `npm run preview`.

## Tests

- `npm test` runs the unit and component tests in `tests/unit/` with Vitest and jsdom. They cover:
  - brand-kit integrity
  - colour tokens and contrast
  - fonts
  - copy preservation
  - navigation
  - the rates parser
  - every archived page
- `npm run test:e2e` builds the site, serves it with `vite preview`, and runs the browser tests in `tests/e2e/` with Playwright. It uses the installed Google Chrome, so no browser download is needed. The browser tests cover:
  - logo rules
  - type
  - the hero layout and photo area
  - pattern geometry
  - axe colour contrast
  - focus rings
  - reduced motion
  - the supporters logo strip
  - every route
  - responsive layout

A full check from a clean install:

```sh
rm -rf node_modules dist test-results && npm ci && npm test && npm run build && npm run test:e2e
```

## Edit the site

- **Home page.** The layout and copy live in `src/components/Home.jsx`. The day-ticket prices are read from the rates page by `src/rates.js`, so change prices only in the rates content.
- **Navigation and footer.** These live in `src/components/Shell.jsx`.
- **Page records.** The 44 records in `src/content/catalog.json` provide titles, categories and full-text search. Page bodies are editable JSON in `src/content/pages/`. Update the search text when you change a page body.
- **Custom page layouts.** Eight pages have their own layouts in `src/pages/`: tickets & passes, hours, rentals, snow school, events, contact, about and Memorial Park. Each layout is built at runtime from the page's JSON by its page model in `src/pages/models.js`, so edit those pages' text, prices and dates in the JSON as usual. If a page's JSON changes shape so its model can no longer read it, or the layout would drop or reorder anything, the page shows the generic template as a fallback instead of breaking, with all its content still visible.
- **Styles.** `src/style.css` contains every style. Change colours only through the tokens in `:root`, and keep `src/tokens.js` in step. The tests check both against the kit.
- **Media.** Photos, documents, sponsor logos and the Memorial Park video are in `public/media/`.
- **Production output.** The build goes to `dist/`. Serve it at the root of a static web server. It includes HTML entry points for the archived page URLs and the extensionless news URLs.

The local site uses the dates and prices in the archive. Checkout, rental bookings, contact forms, maps and other third-party services open their existing online destinations.
