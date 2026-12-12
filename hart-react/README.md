# Hart Ski Hill

The Hart Ski Hill website: a Vite + React app with the 44 pages from the December 2, 2026 archive, designed on the official Hart Ski Hill brand kit. React Router renders every page at a clean address such as `/rates`. `npm run build` writes each page as its own HTML file from the same app, so search engines and link previews read each page's content, title and description, and the browser then takes the page over (D-062).

## Brand system

The brand kit supplies the colours and the logo. Its definition, `brand/brand.json`, is stored in `brand/` with the kit's `USE.md`, `ARTWORK.md` and font licences. The kit's logo artwork is served unmodified from `public/brand/`.

The header, footer and inner pages are built on the Taste Skill's design kit, copied into `public/assets` and loaded as plain files (D-060). The home page has its own design, the hill at dusk, with its own header and footer, in `src/components/Home.jsx` and `src/home.css` (D-063). The kit is not edited: page rules go in `src/style.css`. The site has no icons; the only SVG is the kit's own menu bars and chevrons inside their buttons. It has one pattern, the kit's Treeline (the tree from the logo, in snow, on Hart blue), on the strip that opens the footer of every page (D-054, D-061). The site's map (its two groups of pages) is kept once in `src/site.js` › `sections`; the header, the footer, the section links under each inner page's title and the not-found page all read it (D-061). The artwork is `public/pattern/hart-treeline-snow.png`, drawn from `brand/brand.json` by `npm run make:treeline`.

- **Colours.** The club's own colours, as CSS custom properties in `src/style.css` `:root`, mirrored in `src/tokens.js`; the kit's tokens in `index.html` are set from them:
  - `--hart-blue` (#00AEEF), the logo colour, used for the Treeline strip
  - `--sky`
  - `--frost` and `--snow`, the light grounds
  - `--night`, for text and rules
  - `--deep`, for the main action and links on inner pages (white on Hart blue fails contrast)
  - `--slate`, for muted text and control edges
  - `--line`, for hairlines

  Never use Hart blue or sky for text on a light ground. Text on Hart blue is night.
- **Type.** The homepage, page titles and visitor tools share the same condensed Archivo display face. Inner pages use Gabarito for section headings and Figtree for reading. The browser loads the Latin variable fonts from `public/fonts/faces.css`. Fontsource 5.3.1 supplied the WOFF2 files and their accompanying SIL Open Font Licenses.
- **Logo.**
  - The homepage uses the reverse logo. The other pages use the kit's horizontal blue logo, served as `public/brand/hart-ski-hill-horizontal-blue-280.png` and `-440.png` (scaled from the kit's `.png` artwork). The browser tab uses `hart-ski-hill-avatar-blue.png`.
  - Never re-type the name, recolour the artwork, or show a logo with the name below 120 px wide.
  - Keep a quarter of the logo's height clear on every side.
- **Artwork.** `src/components/WinterSky.jsx` paints a still mountain scene behind the homepage title. The foreground lights and skier are styled in `src/home.css`. The club photograph is `public/media/hart-winter.webp`. The first-visit guide also uses the hill’s January 2018 newsletter photographs of snowmaking, night lighting and the concession.

The decisions behind the design are in `docs/DECISIONS.md`. The requirements and their evidence are in `docs/SPEC.md`, `docs/PLANS.md` and `docs/TRACEABILITY.md`.

## Run locally

Use Node.js 22.12 or newer. From this folder, run:

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints. To check the production build, run `npm run build` followed by `npm run preview`.

## Staff dashboard

Run `npm run staff` from this folder in a separate terminal. Visit [the staff dashboard](http://127.0.0.1:4174/staff) on the server machine. On a local run the terminal prints a random sign-in key for that session. Keep the key private. Sign out after use.

1. Enter observations under **Conditions**. Use **Closed** or **Delayed** and a short notice when operations change. Select **Confirm these conditions again for today** only after rechecking an unchanged report. A scheduled closure takes precedence over an open report. Reports expire at midnight in Prince George.
2. Use **Hours** to add daily, weekday or weekend date ranges. For a holiday exception, add a single date as both endpoints. Shorter ranges win, followed by the last matching row for a tie.
3. Use **Prices** for ticket and season pass amounts. Clear a field to restore its archived rate. The optional rental and lesson price fields prefill the trip calculator. Leave these blank until quotes have been confirmed.
4. Add confirmed **Events** with local start and end times, or leave both empty for an all-day event. Visitors can save an event as an iCalendar file. Events disappear from the upcoming list after their date.
5. Select **Publish updates**. The server checks fields and rejects conflicts if another editor saved first. A successful save atomically replaces the feed. All feed fields are public. Only enter information intended for visitors.

### Where changes appear

Local development reads `public/hill.json` by default. A static build copies that file into `dist`. With the default GitHub Pages setup, publish a new build after a local edit to update the public site.

For live updates without rebuilding, host a single instance of `npm run staff` behind HTTPS. Use a persistent, writable directory for `HILL_DATA_FILE` (an absolute path ending in `hill.json`). On first start the server seeds it from the checked-in feed. Set the private environment variable `STAFF_KEY` to a long random value of at least 24 characters. The server binds to `127.0.0.1:4174` unless `STAFF_HOST` or `STAFF_PORT` are set. Restrict access to the editor and its API to staff.

Set the repository Actions variable `VITE_HILL_FEED` to the public HTTPS URL ending in `/hill.json` and rebuild once. Only this read-only URL belongs in the public build. The staff key stays on the server. Staff log in at `/staff` on the service host. The public site checks for changes every minute. The Pages workflow only deploys the visitor site.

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
  - the hillside illustration, headline contrast, reduced motion and the club photo
  - phone shortcuts, day ticket estimates, the pass waiver and the rental sizing guide
  - no SVG, background image, mask or card shadow on any page
  - the Treeline pattern: one per page, on the strip above the footer, clear of the text
  - axe colour contrast
  - focus rings
  - reduced motion
  - the sponsor archive
  - every route at its clean path, old-address redirects, and links that change pages without reloading
  - responsive layout
  - the sticky header, the inner-page layouts and their reflow from 320px (`polish.spec.js`)

A full check from a clean install:

```sh
rm -rf node_modules dist test-results && npm ci && npm test && npm run build && npm run test:e2e
```

## Edit the site

- **Home page.** Edit the layout in `src/components/Home.jsx` and styles in `src/home.css`. The browser checks the hill feed after mounting, on returning to the tab and once per minute while visible. The old schedule and event posters are archived for reference. The homepage checks the season in Prince George before treating any archived hours as current.
- **Trip calculator.** `src/components/TicketEstimate.jsx` reads full-day, half-day/night and conveyor rates. Visitors select family tickets explicitly and can enter prices for rental and lesson bookings. An unpriced selection leaves the amount labelled as a subtotal. The optional published prices are editable estimates in Canadian dollars.
- **Pass purchases.** `src/components/Booking.jsx` matches the five Square destinations in the 2026/27 archive to ticket types by the linked artwork’s filename. Direct arrivals review the waiver before the links become available. For a new season, verify the PDF, prices, destination IDs and filenames together. The staff service only edits the displayed prices. Square, Booqable and Hart Snow School manage their own prices and inventory.
- **First visit.** The `/plan` page lives in `src/components/Guide.jsx`. Its illustrated area guide in `HillMap.jsx` is schematic. Only use club-confirmed data for trail locations, run ratings or open lifts.
- **Search.** Header search and All pages use `searchPages` in `src/site.js`. Add common visitor terms to `searchWords` there.
- **Routes and links.** `src/App.jsx` holds the routes and `src/site.js` the paths (`pathFor`). Use React Router's `<Link to="/rates">` for links to the site's own pages. Links inside page content go through `src/components/SiteLink.jsx`, which keeps them in the app. Old addresses such as `/rates.html` redirect to `/rates`.
- **Navigation and footer.** These live in `src/components/Shell.jsx`. The header is sticky, and the link (or menu) of the page on screen is marked with `aria-current`.
- **The club's description.** The "A hill built by a community." copy and the three facts are written once in `src/components/Club.jsx`. The top of About the club reads them from there.
- **Page records.** The 44 records in `src/content/catalog.json` provide titles, categories and full-text search. Page bodies are editable JSON in `src/content/pages/`. Update the search text when you change a page body.
- **Custom page layouts.** Eight pages have their own layouts in `src/pages/`: tickets & passes, hours, rentals, snow school, events, contact, about and Memorial Park. Each layout is built at runtime from the page's JSON by its page model in `src/pages/models.js`, so edit those pages' text, prices and dates in the JSON as usual. If a page's JSON changes shape so its model can no longer read it, or the layout would drop or reorder anything, the page shows the generic template as a fallback instead of breaking, with all its content still visible.
- **Inner pages.** `src/components/ContentPage.jsx` renders the page heading, section navigation and archive content. Booking pages use dedicated instructions and controls. The hours and event pages keep old content in labelled disclosures beneath the latest report and calendar.
- **Styles.** Inner pages use `src/style.css`. The shared hill colours and display lettering live in `src/home.css`. Keep the brand palette in `src/tokens.js` in step with changes to the brand tokens.
- **Media.** Photos, documents, sponsor logos and the Memorial Park video are in `public/media/`.
- **Production output.** The build goes to `dist/`. `npm run build` runs three steps: `vite build` (the browser's files), `vite build --ssr src/entry-server.jsx` (the same app for Node) and `scripts/prerender.mjs`, which writes one HTML file per page (`dist/rates.html`, `dist/news/welcome-jess.html`), with the page's content, title, description and share tags, and `dist/404.html`, the empty app for any other address. Serve `dist/` from a host that answers `/rates` with `rates.html` (GitHub Pages, Netlify and `npm run preview` do) and unknown paths with `404.html`. Set `SITE_URL` to the site's public address (for example `https://example.github.io/Hartskihill`) when building for the web: each page then gets a canonical link, `og:url` and a whole `og:image` address, and the build writes `sitemap.xml`.
- **Images.** Pages show the archive's images from `public/media`, unchanged. `npm run make:webp` (needs `cwebp`, `brew install webp`) writes a WebP copy of each image the pages use into `public/media-webp/` and the map `src/media-webp.json`; the page offers the WebP first and keeps the archive's file as the image's address. Run it again after content gains or changes an image, and commit its output.
- **GitHub Pages.** `.github/workflows/pages.yml` (at the repository root) tests and builds the site on every push to `main` and publishes it to `https://<owner>.github.io/<repo>/`. The build gets that sub-path through `BASE_PATH`; content keeps root paths such as `/media/x.png`, and `asset()` in `src/site.js` adds the base when it renders them. The build's `SITE_URL` is the address `actions/configure-pages` reports, so canonical links and the sitemap follow the domain Pages serves. In the repository's settings, set Pages → Source to **GitHub Actions** once.

The local site uses the dates and prices in the archive. Checkout, rental bookings, contact forms, maps and other third-party services open their existing online destinations.
