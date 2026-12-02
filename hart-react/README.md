# Hart Ski Hill

A local Vite and React site using the 44 pages from the December 2, 2026 archive. The original HTML download remains in the parent folder.

## Run locally

Use Node.js 22.12 or newer. From this folder, run:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. To check the production build, run `npm run build` followed by `npm run preview`.

## Edit the site

- The homepage layout and copy live in `src/components/Home.jsx`. Shared navigation and contact details live in `src/components/Shell.jsx`.
- The 44 page records in `src/content/catalog.json` provide titles, categories, and full-text search. Page bodies are editable JSON in `src/content/pages/`. Update the search text when changing a page body.
- `src/style.css` contains the responsive design. Photos, documents, sponsor logos, and the Memorial Park video are in `public/media/`.
- The production output is `dist/`. Serve it at the root of a static web server. It includes HTML entry points for the archived page URLs and extensionless news URLs.

The local site uses the dates and prices in the archive. Checkout, rental bookings, contact forms, maps, and other third-party services open their existing online destinations.
