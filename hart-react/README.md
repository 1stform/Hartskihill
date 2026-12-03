# Hart Ski Hill

The Hart Ski Hill website: a single-page Vite + React app with the 44 pages from the December 2, 2026 archive, designed on the official Hart Ski Hill brand kit. `index.html` is the only HTML page; React Router renders every page at a clean address such as `/rates`.

## Brand system

The brand kit supplies the colours and the logo. Its definition, `brand/brand.json`, is stored in `brand/` with the kit's `USE.md`, `ARTWORK.md` and font licences. The kit's logo artwork is served unmodified from `public/brand/`.

The site has no icons (D-053). It is built from the hill's own photograph, the logo, the kit colours and one typeface. It has one pattern, the kit's Treeline (the tree from the logo, in snow, on Hart blue), used once per page: a row of trees along the foot of the Hart blue band (D-054). The artwork is `public/pattern/hart-treeline-snow.png`, drawn from the tree and the placements in `brand/brand.json` by `npm run make:treeline` (`scripts/treeline.mjs`).

- **Colours.** These are CSS custom properties in `src/style.css` `:root`, mirrored in `src/tokens.js`:
  - `--hart-blue` (#00AEEF), the logo colour, used as a full field behind every page title and the club statement
  - `--sky`
  - `--frost` and `--snow`, the light grounds
  - `--night`, for text, heavy rules and the footer
  - `--deep`, for links
  - `--slate`, for muted text and control edges
  - `--line`, for hairlines

  Never use Hart blue or sky for text on a light ground. Text on Hart blue is night.
- **Type.** One family, Archivo, self-hosted through `@fontsource-variable/archivo` with its width axis. Headlines are wide (125%), heavy and italic, like the lettering on a ski. Text, prices and times use the normal width. The kit names Montserrat and Open Sans; D-053 records why the site departs from it and how to go back.
- **Logo.**
  - The header uses `public/brand/hart-ski-hill-horizontal-blue.png`, and the mark alone (`hart-ski-hill-mark-blue.png`) on phones. The footer uses `hart-ski-hill-primary-blue.png`. The browser tab uses `hart-ski-hill-avatar-blue.png`.
  - Never re-type the name, recolour the artwork, or show a logo with the name below 120 px wide.
  - Keep the height of the "h" clear on every side.
- **Photograph.** The home page shows `public/media/hart-winter.webp` whole, in a column that stays in view while the rest of the page scrolls beside it. Replace that one file to change the picture.
- **Rules.** A heavy night rule opens a block and hairlines separate its rows. There are no cards, shadows or rounded panels.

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
  - routing: clean paths, old `.html` redirects, in-app links
  - the rates parser
  - every archived page
  - the current-page marker, the footer bar, the not-found page, the About lead and white logos (`polish.test.jsx`)
- `npm run test:e2e` builds the site, serves it with `vite preview`, and runs the browser tests in `tests/e2e/` with Playwright. It uses the installed Google Chrome, so no browser download is needed. The browser tests cover:
  - logo rules
  - type
  - the home photograph: shown whole, and staying in view while the page scrolls
  - no SVG, background image, mask or card shadow on any page
  - the Treeline pattern: one per page, at the foot of the Hart blue band, clear of the text
  - axe colour contrast
  - focus rings
  - reduced motion
  - the supporters logo strip
  - every route at its clean path, old-address redirects, and links that change pages without reloading
  - responsive layout
  - the sticky header, the inner-page layouts and their reflow from 320px (`polish.spec.js`)

A full check from a clean install:

```sh
rm -rf node_modules dist test-results && npm ci && npm test && npm run build && npm run test:e2e
```

## Edit the site

- **Home page.** The layout and copy live in `src/components/Home.jsx`. The day-ticket prices are read from the rates page by `src/rates.js`, so change prices only in the rates content.
- **Routes and links.** `src/App.jsx` holds the routes and `src/site.js` the paths (`pathFor`). Use React Router's `<Link to="/rates">` for links to the site's own pages. Links inside page content go through `src/components/SiteLink.jsx`, which keeps them in the app. Old addresses such as `/rates.html` redirect to `/rates`.
- **Navigation and footer.** These live in `src/components/Shell.jsx`. The header is sticky, and the link (or menu) of the page on screen is marked with `aria-current`.
- **The club's description.** The "A hill built by a community." copy and the three facts are written once in `src/components/Club.jsx`. The home page and the top of About the club both read them from there.
- **Page records.** The 44 records in `src/content/catalog.json` provide titles, categories and full-text search. Page bodies are editable JSON in `src/content/pages/`. Update the search text when you change a page body.
- **Custom page layouts.** Eight pages have their own layouts in `src/pages/`: tickets & passes, hours, rentals, snow school, events, contact, about and Memorial Park. Each layout is built at runtime from the page's JSON by its page model in `src/pages/models.js`, so edit those pages' text, prices and dates in the JSON as usual. If a page's JSON changes shape so its model can no longer read it, or the layout would drop or reorder anything, the page shows the generic template as a fallback instead of breaking, with all its content still visible.
- **Styles.** `src/style.css` contains every style. Change colours only through the tokens in `:root`, and keep `src/tokens.js` in step. The tests check both against the kit.
- **Media.** Photos, documents, sponsor logos and the Memorial Park video are in `public/media/`.
- **Production output.** The build goes to `dist/`, with one HTML file, `dist/index.html`. Serve it at the root of a web server that answers every path with `/index.html` (one rewrite rule, for example `/* /index.html 200` on Netlify or a `rewrites` entry on Vercel), so a visit straight to `/rates` loads the app. `npm run dev` and `npm run preview` already do this.
- **GitHub Pages.** `.github/workflows/pages.yml` (at the repository root) tests and builds the site on every push to `main` and publishes it to `https://<owner>.github.io/<repo>/`. The build gets that sub-path through `BASE_PATH`; content keeps root paths such as `/media/x.png`, and `asset()` in `src/site.js` adds the base when it renders them. A copy of `index.html` saved as `404.html` lets a visit straight to `/<repo>/rates` load the app. In the repository's settings, set Pages → Source to **GitHub Actions** once.

The local site uses the dates and prices in the archive. Checkout, rental bookings, contact forms, maps and other third-party services open their existing online destinations.
