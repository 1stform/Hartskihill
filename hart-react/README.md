# Hart Ski Hill

Hart Ski Hill uses React 19, React Router and Vite 8. It includes 44 pages from the December 2, 2026 archive plus the visitor guide, directory and credits page. React Router renders every page at a clean address such as `/rates`. `npm run build` writes each page as its own HTML file from the same app, so search engines and link previews read each page's content, title and description, and the browser then takes the page over (D-062).

## Brand system

Hart Ski Hill 2.0 comes from the [Hart folder in Brands](https://github.com/1stform/Brands/tree/9ad64970b659547ec97792a2eda3c92f2a3e4ba3/brands/hart-ski-hill). The website keeps the definition in `brand/brand.json`, the pack manifest, the artwork and font notes, the licences and the [screen guide](brand/digital/README.md). The React controls share `brand/digital/icons.json` with the pack. Print templates and installable desktop fonts ship in the private pack.

To sync a release, extract just `hart-ski-hill.zip` from the private [brand packs download](https://github.com/1stform/Brands/releases/tag/brand-packs). Run `node scripts/sync-brand.mjs /path/to/hart-ski-hill.zip` from this folder with Node and unzip installed. Run `npm run make:treeline`, review the changes including `tests/fixtures/brand-manifest.json`, then run the unit and browser tests. Each checksum comes from the ZIP. If the source logo changes, update and review the 280 px and 440 px variants separately.

Every visitor page shares the white header, search, navigation and footer in `src/components/Shell.jsx`. The homepage pairs the original hill photograph with the “Ride the Hart” headline in `src/components/Home.jsx` and `src/home.css`. The full-width treeline uses sky on white. The mobile footer keeps tickets, hours, lessons, rentals, social icons and the First Form credit.

- **Colours.** The club's own colours, as CSS custom properties in `src/style.css` `:root`, mirrored in `src/tokens.js`; the kit's tokens in `index.html` are set from them:
  - `--hart-blue` (#00AEEF), the primary colour for the logo, actions and accents
  - `--sky`
  - `--frost` and `--snow`, the light grounds
  - `--night`, for text and rules
  - `--black`, for labels and icons on filled controls
  - `--deep`, for links and selected controls on light backgrounds
  - `--slate`, for muted text and control edges
  - `--line`, for hairlines

  Never use Hart blue or sky for text on a light ground. Filled controls use black labels and icons with a deep blue edge. Other text on Hart blue uses night.
- **Type.** The homepage, page titles and visitor tools share the same condensed Archivo display face. Inner pages use Gabarito for section headings and Figtree for reading. The browser loads the Latin variable fonts from `public/fonts/faces.css`. Fontsource 5.3.1 supplied the WOFF2 files and their accompanying SIL Open Font Licenses.
- **Logo.**
  - The header and footer use the blue horizontal logo on white. Both use the 280px and 440px PNG files in `public/brand/`. The browser tab uses `hart-ski-hill-avatar-blue.png`.
  - Never re-type the name, recolour the artwork, or show a logo with the name below 120 px wide.
  - Leave at least the height of the “h” in “hart” clear on every side.
- **Artwork.** The club photograph is `public/media/hart-winter.webp`. The first-visit guide also uses the hill’s January 2018 newsletter photographs of snowmaking, night lighting and the concession.

See [Deployment and operations](docs/DEPLOYMENT.md) for release checks, live updates and optional features. Historical design decisions and specifications are preserved in `docs/`.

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
2. Use **Hours** to add daily, weekday or weekend date ranges. Enter a confirmed half-day start within operating hours. A single date can override a holiday. Shorter ranges win, followed by the last matching row for a tie.
3. Use **Prices** for tickets, passes, gear, lessons, eligibility and team information. Clear ticket fields to restore the published price list. Leave unconfirmed prices, staff introductions, family rules and the policy for five-year-olds blank. The trip calculator uses the price for the selected package.
4. Add confirmed **Events** with local times, or leave both times empty for an all-day event. The home page shows the next three. Timed events expire at their end time, all-day events at midnight.
5. Select **Publish updates**. The server checks fields and rejects conflicts if another editor saved first. A successful save atomically replaces the feed. All feed fields are public. Only enter information intended for visitors.

### Where changes appear

Local development reads `public/hill.json` by default. A static build copies that file into `dist`. With the default GitHub Pages setup, publish a new build after a local edit to update the public site.

For live updates without rebuilding, host a single instance of `npm run staff` behind HTTPS. Use a persistent, writable directory for `HILL_DATA_FILE` (an absolute path ending in `hill.json`). On first start the server seeds it from the checked-in feed. Set the private environment variable `STAFF_KEY` to a long random value of at least 24 characters. The server binds to `127.0.0.1:4174` unless `STAFF_HOST` or `STAFF_PORT` are set. Restrict access to the editor and its API to staff.

When using the main branch’s deployment workflow, set the repository Actions variable `VITE_HILL_FEED` to the public HTTPS URL ending in `/hill.json` and rebuild once. Only this read-only URL belongs in the public build. The staff key stays on the server. Staff log in at `/staff` on the service host. The public site checks for changes every minute. The Pages workflow only deploys the visitor site.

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
  - the current-page marker, the footer links, the not-found page, the About lead and the club logos (`polish.test.jsx`)
- `npm run test:e2e` builds the site, serves it with `vite preview`, and runs the browser tests in `tests/e2e/` with Playwright. It uses the installed Google Chrome, so no browser download is needed. The browser tests cover:
  - logo rules
  - type
  - the responsive hill photograph, headline contrast and reduced motion
  - phone shortcuts, day ticket estimates, the pass waiver and the rental sizing guide
  - the hill map and its keyboard-accessible landmarks
  - the full-width Treeline and compact mobile footer
  - axe colour contrast
  - focus rings
  - reduced motion
  - the sponsor archive
  - every route at its clean path, old-address redirects, and links that change pages without reloading
  - responsive layout
  - the sticky header, the inner-page layouts and their reflow from 320px (`polish.spec.js`)

A full check from a clean install:

```sh
npm ci && npm test && npm run test:e2e
```

## Edit the site

- **Home page.** Edit the photo and introduction in `src/components/Home.jsx` and `src/home.css`. The status strip, hours and calendar share the `HillProvider` in `src/components/Hill.jsx`.
- **Events.** The next three events on the homepage and the full list at `/events` come from `src/components/Calendar.jsx`. Update the staff feed or `public/hill.json` for dates, titles, times and notes. Both views use the same ordering and cutoff in Prince George time. Month links use `/events?month=YYYY-MM`. The home links target individual rows, so keep titles and times stable when sharing a link.
- **Buttons.** Use `Button` from `src/components/Button.jsx` with `to` for internal routes, `href` for external links or downloads, and `onClick` for actions. `ChoiceGroup` renders related filter buttons. `BookingAction.jsx` keeps ticket, lesson and rental destinations together. Icons live in `Icon.jsx` and control sizing lives in `src/controls.css`.
- **Trip calculator.** `src/components/TicketEstimate.jsx` keeps day, night, conveyor, rental, lesson and itinerary selections in the current tab. A missing quote leaves the estimate labelled as a subtotal. Visitors confirm coverage before the calculator recommends a family ticket. `src/components/PassComparison.jsx` and `src/planning.js` compare the same ticket and season rates.
- **Pass purchases.** `src/components/Booking.jsx` matches the five Square destinations in the 2026/27 archive to ticket types by the linked artwork’s filename. Direct arrivals review the waiver before the links become available. For a new season, verify the PDF, prices, destination IDs and filenames together. The staff service only edits the displayed prices. Square, Booqable and Hart Snow School manage their own prices and inventory.
- **First visit.** The `/plan` page lives in `src/components/Guide.jsx`. The aerial guide at `/plan#map` follows the supplied 600 × 405 [ski development proposal](https://skimap.org/skiareas/view/2204). Edit landmark coordinates, descriptions and zoom areas in `src/hillMap.js`. The drawing in `src/drawHillMap.js` and controls in `src/components/HillMap.jsx` use the same coordinate system. Keep proposed features separate from current operations and trail ratings.
- **Search.** Header search and All pages use `searchPages` in `src/site.js`. The build plugin in `scripts/catalog-plugin.js` strips full text from route metadata. `src/components/useSearch.js` loads the archive index on demand.
- **Routes and links.** `src/App.jsx` holds the routes and `src/site.js` the paths (`pathFor`). Use React Router's `<Link to="/rates">` for links to the site's own pages. Links inside page content go through `src/components/SiteLink.jsx`, which keeps them in the app. Old addresses such as `/rates.html` redirect to `/rates`.
- **Navigation and footer.** These live in `src/components/Shell.jsx`. The header is sticky, and the link (or menu) of the page on screen is marked with `aria-current`.
- **Club, rentals and lessons.** The timeline, photos and volunteer links live in `src/components/Club.jsx`. `src/components/VisitTools.jsx` holds the sizing assistant, lesson recommendations, FAQ, directions and lost-item email draft.
- **Page records.** The 44 records in `src/content/catalog.json` provide titles, categories and full-text search. Page bodies are editable JSON in `src/content/pages/`. Update the search text when you change a page body.
- **Inner pages.** `src/components/ContentPage.jsx` maps the live hours, events, club and snow school routes to their shared React components. The archive renderer uses the page models in `src/pages/` and the original JSON. When a layout model cannot represent a page’s content, the generic fallback renders the original blocks in order. The archived event copy is separate from the live feed.
- **Styles.** Use `src/style.css` for page layouts, `src/home.css` for the hill, `src/calendar.css` for both calendar views and `src/mountain.css` for shared visitor tools. Keep the brand palette in `src/tokens.js` in step with changes to brand tokens.
- **Media.** Photos, documents, sponsor logos and the Memorial Park video are in `public/media/`.
- **Production output.** The build goes to `dist/`. `npm run build` runs three steps: `vite build` (the browser's files), `vite build --ssr src/entry-server.jsx` (the same app for Node) and `scripts/prerender.mjs`, which writes one HTML file per page (`dist/rates.html`, `dist/news/welcome-jess.html`), with the page's content, title, description and share tags, and `dist/404.html`, the empty app for any other address. Serve `dist/` from a host that answers `/rates` with `rates.html` (GitHub Pages, Netlify and `npm run preview` do) and unknown paths with `404.html`. Set `SITE_URL` to the site's public address (for example `https://example.github.io/Hartskihill`) when building for the web: each page then gets a canonical link, `og:url` and a whole `og:image` address, and the build writes `sitemap.xml`.
- **Images.** Pages show the archive's images from `public/media`, unchanged. `npm run make:webp` (needs `cwebp`, `brew install webp`) writes a WebP copy of each image the pages use into `public/media-webp/` and the map `src/media-webp.json`; the page offers the WebP first and keeps the archive's file as the image's address. Run it again after content gains or changes an image, and commit its output.
- **GitHub Pages.** A push to `main` runs the tests, builds the site with its public URL and visitor service settings, deploys to Pages and checks HTTPS. See the [release steps](docs/DEPLOYMENT.md).

The local site uses the dates and prices in the archive. The contact form previews a message locally and sends nothing. The [street map](vendor/geo-toolkit/README.md) uses locally served City of Prince George data. Checkout, rental bookings, the District 57 booking form and turn-by-turn directions open their existing online destinations.
