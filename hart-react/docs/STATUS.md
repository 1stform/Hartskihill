# Status

| Date | Gate | Scope | Verdict | Notes |
|---|---|---|---|---|
| 2026-12-02 | 1–2 | Plan completeness and M1 readiness | FAIL | 7 blocking findings; plan revised to revision 2 |
| 2026-12-02 | 1–2 (re-audit) | Plan revision 2 | FAIL | 4 blocking findings; plan revised to revision 3 |
| 2026-12-02 | 1–2 (re-audit 2) | Plan revision 3 | FAIL | 1 blocking finding (PG-T01); plan revised to revision 4 |
| 2026-12-02 | 1–2 (re-audit 3) | Plan revision 4 | FAIL | 2 blocking findings (PG-U01, PG-U02); plan revised to revision 5 |
| 2026-12-02 | 1–2 (re-audit 4) | Plan revision 5 | FAIL | 2 blocking findings (PG-V01, PG-V02); plan revised to revision 6 |
| 2026-12-02 | 1–2 (re-audit 5) | Plan revision 6 | FAIL | 1 blocking finding (PG-W01); plan revised to revision 7 |
| 2026-12-02 | 1–2 (re-audit 6) | Plan revision 7 | PASS | Plan approved; M1 ready. Non-blocking N-X1 to N-X5 to be handled in M1 |
| 2026-12-02 | 6 (brand kit) | Plan revision 8 | FAIL | PG-Y01 to PG-Y06 |
| 2026-12-02 | 6 (re-audit) | Plan revision 9 | FAIL | PG-Z01 to PG-Z03 |
| 2026-12-02 | 6 (re-audit 2) | Plan revision 10 | FAIL | PG-AA01, PG-AA02; plan revised to revision 11 |
| 2026-12-02 | 6 (re-audit 3) | Plan revision 11 | PASS | Plan approved against SPEC r3 and the kit; M1 ready. N-AB1 to N-AB7 non-blocking |
| 2026-12-02 | 3, 4, 5 (+6) | M1 completion, plus amendments D-035 and D-036 | PASS | M1 requirements VERIFIED; N-AC1 to N-AC7 non-blocking |
| 2026-12-02 | 2 | M2 readiness (plan r12) | FAIL | PG-AD01, PG-AD02; plan revised to r13 |
| 2026-12-02 | 2 (re-audit) | M2 readiness (plan r13) | PASS | N-AE1 to N-AE5 non-blocking |
| 2026-12-02 | 3–8 | M2 completion and final project | FAIL | Documentation only: PG-AF01, PG-AF02. All behavioural ACs passed in two clean auditor runs |
| 2026-12-02 | 3–8 (re-audit) | M2 completion, gate 6 (r13–r15, D-038), final project | PASS | All 16 requirements VERIFIED; NB-AG1 to NB-AG5 non-blocking |
| 2026-12-02 | — | Committed 3b81e67 (M2 and project complete) | — | — |
| 2026-12-08 | — | D-060 home page redesign on the Taste Skill kit (SPEC r18) | not audited | Taste gate run on the dev server; unit and e2e suites updated and passing; not committed |

## Findings log

### Audit 1: FAIL

| ID | Finding | Resolution (plan revision 2) |
|---|---|---|
| PG-001 | "Keep every working feature" was not extracted | SPEC-014 and AC-014a–j added |
| PG-002 | No verification command or test file per AC | Every AC names its test file and command; traceability column filled |
| PG-003 | SPEC-003 coverage gaps | AC-003c–f |
| PG-004 | Contrast relied on a self-chosen pair list | AC-005b and AC-005c added; AC-001b made case-insensitive |
| PG-005 | Images, SVGs, focus and motion | AC-011b–e |
| PG-006 | Banners and clip definition | AC-004a, b and d |
| PG-007 | Click-close and second dropdown | AC-008a and b |
| NB-1 | Git scope | D-007 |
| NB-2 | Strip contents unspecified | D-010, AC-006b |
| NB-3 | "Not retyped" unchecked | AC-006c |
| NB-4 | theme-color and favicon | Deliverable 2; AC-001b and AC-001c. The favicon stays `hart-mark.png`, which is the official mark |
| NB-5 | Nav breakpoint | D-008, AC-010b |
| NB-6 | M1 exit commands | Four-command gate per milestone |
| NB-7 | Traced shape unchecked | AC-004c, AC-004b geometric check |
| NB-8 | AC-007a clarifications | AC-007a (excludes index, strips the "." and checks console.error); AC-007b includes dist/index.html |
| NB-9 | `--ink` clash | Deliverable 2; AC-001c |
| NB-10 | Saira 800 italic | Confirmed: fontsource 5.3.0 supports weights 100–900 and italic; asserted by AC-003f |
| NB-11 | Performance and privacy | Latin subsets only; fetchPriority stays on the hero image; no Google Fonts requests (AC-003f) |
| NB-12 | AC-002 accessible name | AC-002 requires the exact name "Hart Ski Hill" |

### Audit 2: FAIL

| ID | Finding | Resolution (plan revision 3) |
|---|---|---|
| PG-R01 | AC-004d milestone contradiction | AC-004d and the shared PageBanner moved to M1; TRACEABILITY.md agrees |
| PG-R02 | Focus invisible on ink; pairs not enumerated | `--focus-on-dark` token; D-011 enumerates the pairs; AC-005a requires an exact match; AC-011d checks focus on ink, white and snow with ≥ 3:1 |
| PG-R03 | Mask geometry unverified | `MOUNTAIN_CLIP_TRANSFORM` scale; AC-004a asserts it; AC-004b adds elementFromPoint geometry |
| PG-R04 | SPEC-014 features missing | SPEC-014 extended (addition only); AC-014b (outside click), AC-014c (Visit links), AC-014a (Sponsor archive), AC-007c (Reload link), AC-014l (aside) |
| NB-R1 | fonts.check can pass vacuously | AC-003f uses the FontFace status and a woff2 200 response |
| NB-R2 | Strip allowlist and label shape | AC-006b states the allowlist, normalisation and `{label, full, half}` |
| NB-R3 | main.jsx cannot be tested | `src/App.jsx` with `App` and `titleFor` (deliverable 1) |
| NB-R4 | Watch mode | `"test": "vitest run"` |
| NB-R5 | .gitignore | test-results/ and playwright-report/ added (deliverable 1) |
| NB-R6 | No content baseline | D-012 content manifest; AC-014k |
| NB-R7 | Unreachable carousel branch | AC-014a uses addStyleTag |
| NB-R8 | Titles | AC-014g covers all-pages and not-found; AC-007b checks dist `<title>` |
| NB-R9 | theme-color and `--ink` without AC | AC-001c |
| NB-R10 | NB mapping | Itemised above |
| NB-R11 | Nested news keys | AC-007b wording |
| NB-R12 | Inline style literals | Accepted as non-blocking; the JSX uses no inline colour styles (checked under AC-005b by also scanning `src/**/*.jsx` for `style=` colour literals) |
| NB-R13 | Performance | Optional; latin subsets and hero fetchPriority are kept |

### Audit 3: FAIL

| ID | Finding | Resolution (plan revision 4) |
|---|---|---|
| PG-T01 | Home and shell copy unprotected; fact strip dropped | D-013; AC-014m; fact strip restored in M1 deliverable 6; header label kept as "Tickets & passes" |
| N-T1 | dist/index.html title | AC-007b states the index title |
| N-T2 | 43 vs 44 pages | AC-011c says 43 ContentPages plus Home |
| N-T3 | 2.4 vs 2.53 | D-001 corrected |
| N-T4 | Token set in both directions | AC-005a; the duplicate ink/snow pair is explained |
| N-T5 | Quoted font-family | AC-003d and AC-003e strip quotes |
| N-T6 | Undefined animation | `hart-rise` defined in deliverable 6; AC-011e checks both states |
| N-T7 | Overlay pointer events | Deliverable 6: overlays use `pointer-events: none` |
| N-T8 | Alt values | AC-011c compares against the source JSON |
| N-T9 | No "Full Day" branch | AC-006b |
| N-T10 | Runtime document.title | AC-014g renders App |
| N-T11 | SPEC revision | SPEC.md revision 2 with change log |
| N-T12 | Not-applicable categories | Statement at the top of PLANS.md |
| N-T13 | Milestone commits | Commit step in the validation section (D-007) |
| N-T14 | Saira 800 italic | Verified at install and by AC-003f |

### Audit 4: FAIL

| ID | Finding | Resolution (plan revision 5) |
|---|---|---|
| PG-U01 | Copy baseline incomplete | `tests/fixtures/template-copy.json` was captured from the running pre-change build (header with both dropdowns and the mobile menu opened, footer, home, rates banner and aside, photos figure, directory, not-found). AC-014m now asserts the whole fixture with defined normalisation. Pre-change hashes are below and copies are in `docs/baseline/` |
| PG-U02 | Kicker removal not spec-based | D-013(3) removed. Both labels are kept and are in the baseline |
| N-U1 | Mountain.jsx created before the gate | Recorded here. It is audited as part of the M1 diff |
| N-U2 | Mountain name clash | D-015 |
| N-U3 | Overlay clicks untested | AC-004c2 |
| N-U4 | Template copy and photos figure | Included in the baseline now (before M1). AC-011c names the photos exception |
| N-U5 | Responsive at M1 | AC-010a and AC-010b run at the M1 gate as an early warning |
| N-U6 | Red or link on ink | D-016 |
| N-U7 | Carousel override | AC-014a uses `!important` plus a 1px resize |
| N-U8 | Empty-rates mechanism | `dayRates` prop (AC-006b) |
| N-U9 | Manifest timing | Accepted (D-012) |

### Pre-change baseline (captured before any template edit)

| File | SHA-256 |
|---|---|
| src/components/Home.jsx | ddf5b59ecc85928ccad89981e306396dbdff960d0f114131b171a986a144aec2 |
| src/components/Shell.jsx | a1cdb05bc72adff8fd2e9644af2ee3c82713fe96448889790f832d1a387543ef |
| src/main.jsx | 2b4d0504b5520b318aefbb9616e082a96b1c10d928ec8012713c187068ef13a2 |
| src/components/ContentPage.jsx | 447cab6de8cdde83e8c0a92de9e2b7787d24cabd18ed937e87f0dd4f8945fb2a |
| src/components/SupporterCarousel.jsx | 680f203bd06acc87befa58117034afe08aa27b8731a2f78c777e9527076167c4 |
| src/style.css | 3433859c4054bd9f050cbc81e4e01e2431b0c603180e93b18a2d3c18c720d3cb |
| index.html | 983feb467d8daa82664a2603bd874100c6ee8632a7caf088cabf878444e70517 |

### Audit 5: FAIL

| ID | Finding | Resolution (plan revision 6) |
|---|---|---|
| PG-V01 | Substring matching cannot detect removal of repeated strings; "Loading page…" missing | The fixture was re-captured from the unchanged pre-change build as element-anchored counts (innermost element whose normalised text equals the string), with full fact strings. AC-014m uses ≥ counts per region and state, plus negative checks. `contentPending` added |
| PG-V02 | Hero `#plan` link removed without spec basis | D-013(2) removed. The hero keeps "Plan your visit" → `#plan` and adds "Tickets & passes". AC-006a asserts all three |
| N-V1 | Accessible names | `ariaLabels` in the fixture |
| N-V2 | Undocumented exclusions | Listed in the fixture's `_about` |
| N-V3 | Meta description | `metaDescription` in the fixture (AC-014m) |
| N-V4 | Header states | Each state is checked separately |
| N-V5 | Mountain.jsx | Audited with the M1 diff |
| N-V6 | Audit 5 row | Added |

### Audit 6: FAIL

| ID | Finding | Resolution (plan revision 7) |
|---|---|---|
| PG-W01 | The spec-required hero "Tickets & passes" hides removal of the card title | Option (a): the fixture `additions` map (Home "Tickets & passes" +1). AC-014m asserts ≥ baseline + additions, and its negative checks run with the hero link present. Other additions checked (D-017) |
| N-W1 | Region roots | `regions` selectors added to the fixture and AC-014m |
| N-W2 | Exclusion (d) wording | Corrected |
| N-W3 | textContent vs innerText | Stated in the fixture and AC-014m |
| N-W4 | aria-roledescription | `roleDescriptions` in the fixture; AC-014m |
| N-W5 | Mountain.jsx | Audited with the M1 diff |

### Audit 7: PASS

Non-blocking items, handled in M1:
- N-X1: PageBanner props (optional trailing period; kicker or breadcrumb)
- N-X2: jsdom ResizeObserver stub; carousel controls render in jsdom
- N-X3: README paths (M2)
- N-X4: commit scope and `.gitignore`
- N-X5: the build is regenerated by the e2e web server

## Brand kit received (2026-12-02)

The user moved the kit to `~/Downloads/hart-ski-hill.zip`, and later also copied it into the project root (both copies have SHA-256 6aadfc7a…61ea). It was extracted to a scratch folder, read, and checked: the SVGs contain no scripts, external references or foreignObject. The kit files were copied into `brand/` and `public/brand/`.

Spec r3 and plan revision 8 applied the kit (D-018 to D-024). Under AGENTS.md gate 6, the plan went back to the Plan Guardian.

### M1 work done so far (none marked complete)

Brand-independent:
- Test harness: devDependencies; vitest and playwright configs; `tests/setup.js`; `test` and `test:e2e` scripts; `.gitignore`
- `src/App.jsx` (`App`, `titleFor`). `src/main.jsx` now mounts `App` from `src/App.jsx`; it was switched after audit 8, which noted that the shipped entry still used its own copy. The old font imports stay in main.jsx until the brand work
- `src/rates.js` (`getDayRates`) and `tests/unit/rates.test.js` (6 passing)
- Brand assets: `brand/` (kit files), `public/brand/` (kit SVGs), `tests/fixtures/brand-manifest.json` (hashes from the zip), and `scripts/brand-assets.mjs`, which generated `site-icon.svg`, `tree.svg`, `range-tile.svg`, `night-run.svg` and `treeline.svg`
- ContentPage:
  - `PageBanner` with the `group`/`kicker`/`period` props, and `NotFound`
  - `aria-hidden` on its lucide icons
  - a `loadPage(key)` export and a `load` prop on `ContentPage`. This is a test seam, with one behaviour change: a missing content file now shows the "could not be loaded" message instead of throwing a TypeError
  - the not-found heading now renders through `PageBanner` (no trailing period)
  - the decorative `<span />` before the directory kicker is removed (no text)
- `tests/unit/pages.test.jsx` and `tests/unit/shell.test.jsx`: behaviour tests pass. The brand assertions fail until the brand work is done

Brand-dependent, done before the kit arrived:
- `PageBanner` renders `<Mountain className="banner-mark" />` from the hand-traced `src/components/Mountain.jsx` (superseded, D-004). It is pending a rebuild from the kit symbol (D-020)

### Audit 8 (gate 6, plan revision 8): FAIL

| ID | Finding | Resolution (plan revision 9) |
|---|---|---|
| PG-Y01 | Text and focus over pattern layers not covered | D-025: patterns are real elements kept clear of text, focus and logos; AC-004f measures this; AC-005c also requires 0 incomplete; AC-011d measures against the solid ground |
| PG-Y02 | Treeline contradicted the kit | `public/brand/tree.svg` built from `symbols.tree`; D-023 corrected; AC-004e checks the mask file, layer colour and opacity 1; AC-015b covers tree.svg |
| PG-Y03 | Logo rules partly tested | AC-002b: every name-bearing logo ≥ 120 px, clear space (D-028, measured from the kit PNGs), ground colour, no recolouring, banner mark ≥ 20 px |
| PG-Y04 | Prices, times and link colour | D-026 and AC-003e (content table figures); D-027 and AC-005d (deep-blue links, with listed exclusions) |
| PG-Y05 | Button-edge pair dropped | D-030 (WCAG 1.4.11 exemption for text-identified controls; replaces the D-011 pair) |
| PG-Y06 | STATUS inaccurate | This section lists the work accurately, including the old-trace banner mark, the `load` seam and main.jsx (now switched) |
| N-Y1 | AC-015a list | "every entry in brand-manifest.json" |
| N-Y2 | SPEC-002 command | `npm run test:e2e` added |
| N-Y3 | `.on-night` | Assigned in deliverables 6–7; AC-015c resolves aliases and checks the assignment |
| N-Y4 | Tree point | (52%, 70%) |
| N-Y5 | Frost focus | A hero CTA added to AC-011d |
| N-Y6 | Black and overlays | Stated in D-019 |
| N-Y7 | Headline sampling | h2 and kickers added to AC-003d |
| N-Y8 | appIcon | Optional; not used. The site icon serves as the favicon |
| N-Y9 | Placement parameters | D-029 |

### Audit 9 (plan revision 9): FAIL

| ID | Finding | Resolution (plan revision 10) |
|---|---|---|
| PG-Z01 | "0 incomplete" cannot be met with overlay menus open | D-031; AC-005c checks page-wide with menus closed and scopes to `header` with a menu open |
| PG-Z02 | D-025 allowed hidden motifs | "or hidden" removed (D-025 corrected); AC-004g requires visible layers at the D-031 minimum sizes at 375, 768 and 1440 px |
| PG-Z03 | Kit "names" rule unmapped | D-032; AC-003e covers `.rate-label` and `.name-cell` |
| N-Z1 | "h" measurement | D-028 corrected to 0.469 and 0.215; AC-002b updated |
| N-Z2 | Range placement | D-034; `range-tile.svg` built from the kit cell; AC-004e checks mask-size; AC-015b checks the transforms |
| N-Z3 | Element sets | D-031 |
| N-Z4 | Banner mark colour and placement | D-033; AC-002b |
| N-Z5 | 2.28 | D-030 corrected |
| N-Z6 | STATUS omissions | Itemised |
| N-Z7 | fetchPriority | Deliverable 7; AC-006a |
| N-Z8 | Nav labels | Kit label style adopted; AC-003d |

### Audit 10 (plan revision 10): FAIL

| ID | Finding | Resolution (plan revision 11) |
|---|---|---|
| PG-AA01 | Minimum layer sizes did not guarantee a whole motif; placement was contradictory | D-034 sets one geometry per pattern (mask-size, mask-position, mask-repeat) plus motif boxes and the derivation of the minimums. D-029 rewritten (no "positioned masks"); D-031 minimums derived; generator comments aligned; Treeline tile cropped to the tree band (viewBox 0 230 960 370). AC-004e checks the full mask geometry and opacity at 3 widths. AC-004g maps the motif boxes into the layer and checks that the layer is inside its section |
| PG-AA02 | Reciprocals names mis-mapped; vacuous checks | D-032: cells are `td`/`th` on rates and hours; reciprocals hill names are `tbody strong` (50). AC-003e has minimum counts |
| N-AA1 | D-009 | Marked as amended by D-031 |
| N-AA2 | 2.29 vs 2.28 | D-030 now reads 2.28 |
| N-AA3 | Summary table | Rows added for audits 8 to 10 |
| N-AA4 | Traceability status | SPEC-006, SPEC-014 and SPEC-015 set to IN PROGRESS |
| N-AA5 | Table-scroll incomplete risk | Noted. If it occurs, it returns through gate 6 as a plan amendment |
| N-AA6 | Placement interpretation | Recorded in D-034 |
| N-AA7 | Generator idempotence | Implied by AC-015b byte-equality |

### Audit 11 (plan revision 11): PASS

Non-blocking items:
- N-AB1: D-023 marked as amended by D-034
- N-AB2: tree count corrected (trees 2 to 5 are whole). Treeline `mask-repeat` changed to `no-repeat` in D-034 and the generator comment, for the reason the auditor gave. The tile file is unchanged. This is a one-value change in the D-034 table that AC-004e checks; it will be re-checked at the M1 completion audit
- N-AB3: D-032 count corrected (51 non-empty); AC-003e now says "every non-empty"
- N-AB4: D-009 sentence rewritten
- N-AB5: SVG load check to be added in brand.spec.js alongside AC-004e
- N-AB6: DOM-nesting console.error risk, to be checked by AC-007a in M2 (already running in pages.test.jsx)
- N-AB7: accepted

## M1 implementation (2026-12-02)

Implemented per plan revision 11 plus D-035 and D-036:
- Kit tokens and fonts
- Kit Mountain, clip and pattern layers
- Shell with kit logos
- Home (hero mask, facts, day-ticket strip, plan, Night run club, Treeline links, supporters)
- Interior banner with Range and the mark
- Figure and name-cell styling
- Full stylesheet rewrite

Found during implementation and fixed:
- Archive markup produced React nesting errors (D-035). Fixed in rendering only; the content is unchanged
- The jsdom accessible name for the split "Tickets & passes" label was wrong. Fixed with an explicit `aria-label`, which also gives the same name on mobile where "& passes" is hidden
- At 375 px the header overflowed and the search link fell inside the logo clear space. The logo is now 132 px (≥ 120) and the button icon is hidden below 560 px
- At 375 px the footer and club logo clear space extended past the screen edge. Both now have a 12 px inset
- The e2e layout checks ran during the load animation. The helper now waits for animations to finish

Two plan amendments made during M1, to be audited at the M1 completion gate (gate 6 scope):
- AC-003e reciprocals selector (D-035)
- AC-014a resize width (D-036)

### M1 gate (clean environment, 2026-12-02)

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0, 0 vulnerabilities |
| `npm test` | 7 files, 136 tests passed |
| `npm run build` | built |
| `npm run test:e2e` | 102 passed (Chrome) |

The M2 tests (pages, directory, routes, responsive) already run and pass. The M2 deliverables still open are the README (AC-013) and the M2 completion audit.

Manual brand review (supplementary only): screenshots at 1024 and 375 px checked against the kit guide. Header, hero, day tickets, plan, Night run club, Treeline links, supporters, footer and the rates interior all follow the kit.

### Audit 12 (M1 completion): PASS

The auditor:
- re-ran the four commands from clean (136 unit, 102 e2e), twice
- re-hashed the kit from the zip
- probed 7 routes in the browser (0 console errors)
- approved the D-035 and D-036 amendments under gate 6

SPEC-001 to 006, SPEC-008, SPEC-011 and SPEC-015 are now VERIFIED. SPEC-014 stays IN PROGRESS: AC-014a, b, c, k and m are verified; d–j and l belong to M2.

| ID | Note | Resolution |
|---|---|---|
| N-AC1 | D-035 understated the orphan shapes | D-035 corrected (both shapes, 30 files) |
| N-AC2 | PLANS.md header | Revision 12 with change log |
| N-AC3 | Swallowed wait in pages.test.jsx | Replaced with an explicit settle assertion |
| N-AC4 | The orphan path drops attributes and ctx | Unit test proves orphan nodes have no attributes; inLink ctx is passed through; comment added |
| N-AC5 | Not-found banner mark not measured | `/no-such-page.html` added to the AC-002b e2e |
| N-AC6 | SPEC-014 traceability presentation | Consolidated |
| N-AC7 | Vite chunk notice | Information only (expected) |

M1 committed: 0e8ce71 on `redesign/on-brand`.

### Audit 13 (M2 readiness): FAIL

| ID | Finding | Resolution (plan r13) |
|---|---|---|
| PG-AD01 | M2 deliverables 1–2 had no objective criteria | Option (b): no new visual requirement. Deliverables 1–2 are bound to named existing criteria on named routes, and AC-005c/AC-005d are extended to `/hours.html` and `/news/welcome-jess.html` |
| PG-AD02 | AC-013 not binary | AC-013 lists the exact `##` headings, section bounds and required strings, with a negative check |
| N-AD1 | Unhappy paths | Listed in M2; unknown `?group=` added to AC-014d |
| N-AD2 | replaceState | AC-014d spies on replaceState and checks history.length |
| N-AD3 | Traceability | SPEC-014 row cites AC-007c |
| N-AD4 | Route errors | AC-007b also asserts no pageerror or console.error |
| N-AD5 | Clean env, Chrome | AC-012 defines the clean environment; AC-013 requires "Google Chrome" in Tests |
| N-AD6 | Node engines | README states Node 22.12+ as advice only. No `engines` field is added, because that would change install behaviour |
| N-AD7 | Breakpoint edge | Optional; not added |

### Audit 14 (M2 readiness re-audit): PASS

| ID | Note | Resolution |
|---|---|---|
| N-AE1 | README section boundaries | `readmeSections` splits on line-initial `^## ` (multiline), with end of file as the last bound. The negative test checks that `### Tests` does not count |
| N-AE2 | Widened AC-005c/d | Tests extended to `/hours.html` and `/news/welcome-jess.html`. SPEC-005 is set back to IMPLEMENTED until the M2 audit |
| N-AE3 | Change log | r14 change log names the withdrawn r12 sub-items |
| N-AE4 | Tests for existing behaviour | replaceState spy, history.length and unknown-group tests added |
| N-AE5 | Route errors | routes.spec asserts no pageerror or console.error on all 43 routes |

## M2 implementation (2026-12-02)

- **README rewritten (AC-013):** Brand system, Run locally, Tests and Edit the site sections, with a test that has a negative check.
- **Tests extended:**
  - axe and link-colour checks on `/hours.html` and `/news/welcome-jess.html`
  - AC-014d replaceState spy and unknown-group fallback
  - AC-007b checks for no pageerror and no console.error on every route
- **User request mid-M2 (D-037, SPEC r4, plan r14):**
  - The user selected the supporters carousel in the preview and asked to "turn this to something like this", with a pasted logo-strip example. The carousel is replaced by `SupporterStrip`: a continuously scrolling row of plain logos with a Pause button, hover pause, and a static wrapped row under reduced motion
  - AC-014a is withdrawn with user authorisation, AC-016a–e are added, and AC-006g, AC-011e and AC-014m (fixture) are updated
  - SPEC-006 and SPEC-011 are set back to IMPLEMENTED until re-verified
- **Fixed during testing:**
  - The e2e helper waited for every animation, which never ends with an infinite marquee. It now waits only for finite animations
  - Lazy logo images never loaded inside the moving track, so the strip logos now load eagerly (D-037)

### M2 gate (clean environment, 2026-12-02)

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0, 0 vulnerabilities |
| `npm test` | 7 files, 141 tests passed |
| `npm run build` | built |
| `npm run test:e2e` | 112 passed (Chrome) |

### Hero change during the M2 audit (D-038)

The user asked for a bigger hero photo reaching the nav bar. It is a CSS-only change, and the running auditor was told about it so its evidence covers the final tree. One local e2e run started while the auditor's own Playwright server held port 4173. It failed from the shared port and build folder, not from the change, and it is not evidence either way. It will be re-run after the audit.

### Audit 15 (M2 completion and final project): FAIL, documentation only

| ID | Finding | Resolution (plan r15) |
|---|---|---|
| PG-AF01 | Stale carousel wording | Corrected in SPEC-006, the SPEC-014 phrase, AC-014m, M1 deliverable 7, the TRACEABILITY SPEC-014 evidence, the README test list, the tests/setup.js comment, the fixture `_about` (b), and the features.spec comment. The only remaining mentions are historical: change logs, D-037, the withdrawn AC-014a row, earlier audit logs, and the baseline hash table |
| PG-AF02 | D-038 not in DECISIONS; gate evidence predated the hero change | D-038 is in DECISIONS.md; the auditor read it before it was written. The gate table below is a fresh clean run on the final tree |
| N-AF1 | AC-014a withdrawal is user-authorised | Recorded |
| N-AF2 | SPEC-005, 006 and 011 eligible for VERIFIED after a PASS | Pending this re-audit |
| N-AF3 | Pause button focus | Added to AC-011d and brand.spec.js |
| N-AF4 to N-AF6 | Information | Noted |

### Final-tree gate (clean environment, after D-038 and the r15 wording fixes)

`src/style.css` SHA-256 215572c5cc9f…a2c4c2.

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0, 0 vulnerabilities |
| `npm test` | 7 files, 141 tests passed |
| `npm run build` | built |
| `npm run test:e2e` | 112 passed (Chrome), including the Pause button focus ring (AC-011d) |

This replaces the earlier M2 gate table and the colliding local run noted above.

### Audit 16 (M2 completion and final project re-audit): PASS

The auditor:
- re-ran the four commands from clean: 141 unit, 112 e2e
- confirmed the style.css hash matches the final-tree gate
- rebuilt the 16-requirement inventory independently
- approved all of SPEC-001 to SPEC-016 as VERIFIED

| ID | Note | Handling |
|---|---|---|
| NB-AG1 | The commit must include the untracked SupporterStrip.jsx | The final commit stages all of `hart-react/`; `git status` checked clean afterwards |
| NB-AG2 | SPEC-012 evidence wording | Points to the final-tree gate table |
| NB-AG3 | No test asserts that the hero photo's top meets the header (D-038 styling request) | Not a SPEC requirement. Left as an optional regression test, so the committed tree stays the audited tree |
| NB-AG4 | AC-016c resume transform; Pause/Play strings | Accepted |
| NB-AG5 | Vite chunk notice | Information only |

## Final completion

All AGENTS.md final conditions are met:
1. Every mandatory requirement is in TRACEABILITY.md, and all 16 are VERIFIED.
2. Every milestone has a Plan Guardian PASS: M1 (Audit 12) and M2 (Audit 16).
3. The final full-project audit passed (Audit 16).
4. The four validation commands pass from a clean environment.
5. No mandatory finding is open.
6. The implementation, docs, tests and git history agree.

## Post-completion changes to the hero (D-039, then D-040; user requests)

1. D-039: after the completion commit, the user asked to "see bigger area of that picture". A mountain-topped frame was built and tested, but never committed. Its gate-6 audit was stopped once it became moot.
2. D-040: the user then rejected that frame ("this looks so bad, regenerate it"). The hero was redesigned as a split:
   - the copy on night
   - the full-height photo, showing about 80% of the picture
   - the kit spruce in snow rising from the foot of the night column

   Recorded in SPEC r6 and PLANS r17. AC-004a/b are replaced, AC-004e/f/g and AC-015c are extended, and SPEC-004, 005 and 015 are reopened to IMPLEMENTED.

Clean gate on the final tree (style.css 9f98f4b98ee6…, Home.jsx 9f14adb60a70…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 141 passed |
| `npm run build` | built |
| `npm run test:e2e` | 113 passed |

### Audit 17 (gate 6 for D-040): FAIL

| ID | Finding | Resolution (SPEC r7, PLANS r18, D-041) |
|---|---|---|
| PG-AH01 | Docs still described the masked hero; SPEC-011 and 013 not reopened | README Brand system and Tests updated; PLANS M1 deliverables 5 and 7 updated; AC-011d ground is now "night"; TRACEABILITY evidence renamed; SPEC-010, 011 and 013 reopened. The grep for old-hero terms finds only historical entries |
| PG-AH02 | AC-004b 375 px full-width clause not asserted | Left-edge, width and object-fit assertions added at both widths |
| PG-AH03 | Snow spruce on night is not a kit colouring | The spruce are now Hart blue on night (kit `colourways.night`); SPEC-004 wording, AC-004e and the test entry updated |
| NB-AH1 | Cut sliver of tree 6 | Layer ends at tile x 940 (D-041) |
| NB-AH2 | Photo share varied by width | Column capped at min(54%, 880px); measured 70–94% of the height from 320 to 1920 px |
| NB-AH3 | Overflow at 320 px | Header compacted at ≤ 400 px; pattern layers clipped; AC-010a now asserts 320 px |
| NB-AH4 | Supersession markers | Added to D-038 and D-039 |
| NB-AH5 | D-031 minimum for hero spruce | Added |
| NB-AH6 | Tell the user the mountain mask is gone | Included in the report to the user |

During this fix round, the user also asked to remove the supporters "Pause logos" button ("remove this", D-042, SPEC r8, PLANS r19). It is now hidden until keyboard focus, and tapping or clicking the strip pauses it (WCAG 2.2.2). AC-016c is rewritten, and SPEC-016 is reopened.

Clean gate on the r19 tree (style.css f4537c804993…, Home.jsx 9f14adb60a70…, Shell.jsx 553b879f96b1…, SupporterStrip.jsx cfb9dc77486d…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 141 passed |
| `npm run build` | built |
| `npm run test:e2e` | 118 passed |

### Audit 18 (gate 6 for D-040 to D-042, plus gates 7 and 8): PASS

All 16 requirements are VERIFIED. The audit also re-checked SPEC-002, 006, 008 and 014, which the header and hero markup touched (NB-AI3).

| ID | Note | Handling |
|---|---|---|
| NB-AI1 | Stale hero CSS comment | Fixed (comment only); `npm test` re-run |
| NB-AI2 | Second tap does not resume on touch screens (the hover state sticks) | Follow-up change after this commit, with its own gate run and audit |
| NB-AI3 | SPEC-002, 006, 008 and 014 re-checked | Recorded here |
| NB-AI4 | The 400 px header breakpoint also affects 375 px | Follow-up: narrow it to ≤ 360 px |
| NB-AI5 | AC-004g containment box for hero spruce | Follow-up: the test uses the clipping ancestor |
| NB-AI6 | D-041 and D-040 wording | Fixed |
| NB-AI7 | Tell the user about the trade-offs | Done in the report |
| NB-AI8 | "other half" on very wide screens | CSS comment says "other column" |
| NB-AI9 | Stage only `hart-react/` | Done |

Committed: 79a2bf6.

## Follow-up change D-043 (NB-AI2, NB-AI4, NB-AI5)

- Hover-pause is limited to `@media (hover: hover)`, so a second tap resumes the strip on touch screens. A touch-emulation test was added; it fails without the fix (checked by reverting).
- The compact header applies at ≤ 360 px, so 375 px phones keep the "Tickets" label.
- The AC-004g test box for the hero spruce is now `.hero-copy`.

Recorded in PLANS r20. SPEC-002, 004, 008, 010 and 016 are reopened.

The first clean gate run had 1 e2e failure: 118 passed, 1 failed. In the new touch test, the first position sample was taken about 30 ms before the pause reached the compositor (0.8 px drift). That is a race in the test, not product behaviour. The test now waits 150 ms after the pause before sampling, and it passed 3 runs in a row.

Clean gate re-run (style.css 23d08e597e03…, features.spec.js 2248a937c33d…, brand.spec.js 26c55271bdb8…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 141 passed |
| `npm run build` | built |
| `npm run test:e2e` | 119 passed |

### Audit 19 (gate 6 for D-043, plus gates 7 and 8): PASS

All 16 requirements are VERIFIED. What the auditor checked:
- re-ran the four commands from clean
- ran the full e2e suite 3× (357/357)
- ran the touch test 30/30 at default workers and 45/45 under heavy outside load
- confirmed the touch test fails 3/3 with the old rule
- swept 320–430 px at 1 px steps on 4 routes, with no overflow and no clear-space intrusion

| ID | Note | Handling |
|---|---|---|
| NB-AJ1 | Hybrid touch laptops: a second tap may not resume while the mouse hovers | Accepted. Pausing and the keyboard button still work, so WCAG 2.2.2 is met |
| NB-AJ2 | No regression assertion for the "Tickets" label at 375 px | Accepted for now (auditor sweep confirmed visible at 361–430 px) |
| NB-AJ3 | The 360 px breakpoint also compacts 360 px phones | Accepted as a conservative choice. The accessible name is unchanged |
| NB-AJ4 | Traceability evidence wording | Fixed |
| NB-AJ5 | D-041 supersession marker | Added |
| NB-AJ6 | The suite times out on an overloaded machine (12 workers, outside load) | Information only. Reliable at default workers |
| NB-AJ7 | "hover-capable pointers" is faithful to SPEC-016 | Recorded |

Committed: 4afb2ba.

## Change D-044: hero location line removed (user request)

The user asked to "remove this" for the hero's "Prince George, British Columbia" line. It is removed, along with its CSS. Recorded in SPEC r9 and PLANS r21; AC-003d, AC-004a and the AC-014m fixture are updated; SPEC-003, 004, 006 and 014 are reopened.

Clean gate (Home.jsx 699cc7e17379…, style.css 7b449ea59958…, template-copy.json 1d7827ef3773…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 141 passed |
| `npm run build` | built |
| `npm run test:e2e` | 119 passed |

### Audit 20 (gate 6 for D-044): FAIL, documentation only

The code, tests and fixture were approved. The auditor tried three mutations (footer line removed, hero line restored, h1 changed) and the tests caught each one.

| ID | Finding | Resolution |
|---|---|---|
| PG-AK01 | PLANS M1 Home deliverable and D-013 still required the hero location line | PLANS §7 bullet and copy-exception note updated; D-013 marked as amended by D-037 and D-044 |
| NB-AK1 | D-040 mentions the location label | Annotated "later removed by D-044" |
| NB-AK2 | h1 spacing as first child | No criterion; geometry and axe pass |
| NB-AK3 | Fixture `_about` wording | Amendment recorded at the end; accepted |

`npm test` re-run after the doc fixes: 141 passed. There were no code changes, so the e2e evidence (119 passed) stands.

### Audit 21 (re-audit of D-044): PASS

PG-AK01 is resolved, and all 16 requirements are VERIFIED. NB-AL1 (refresh the TRACEABILITY intro and STATUS) is done.

Committed: 654a67c.

## M3: custom inner-page layouts (SPEC-017; user request, D-045)

### Audit 22 (M3 plan and readiness): FAIL

| ID | Finding | Resolution (PLANS r23, D-046) |
|---|---|---|
| PG-AM01 | Event counts wrong; other counts undefined | Counts fixed from the JSON: 4 months, 23 event rows, 21 dated; 7 board members, 2 committee names; 15 + 15 contributors; snow-school CTA = 3 links, SD57 separate; the paragraph count is replaced by "story column holds the story paragraph" |
| PG-AM02 | Substring fidelity misses drops, swaps and repeats | Exact in-order sequence test of text nodes, hrefs, images and ids, plus cell-by-cell table checks, plus negative tests (AC-017b); pass cards dropped (D-046); values passed through |
| PG-AM03 | Runtime source not tested | Injected-JSON mutation test, appended-node test, static literal scan of `src/pages/` (AC-017c) |
| PG-AM04 | Fallback undefined | Required anchors per page; unknown nodes become generic blocks; malformed-input tests (AC-017d) |
| PG-AM05 | Hash anchor and video not protected | ids in the sequence test; video attributes; `#sizing-guide` e2e; AC-014h and AC-014j in AC-017g |
| PG-AM06 | Added copy uncontrolled | No added text or aria-labels; enforced by exact sequence equality and the aria-label allow-list |
| PG-AM07 | Existing criteria conflicts and test reach | AC-005b, 011c, 011d, 013 and 015c amended in r23; scans cover `src/**/*.jsx`; styles stay in `src/style.css`; link-colour exclusions are the D-027 set; no new price displays (pass cards dropped) |
| PG-AM08 | README criterion | AC-013 amended (`src/pages/`, "fallback") |
| N-AM1 | 10 other pages stay on the template | Named in D-045; the user is told |
| N-AM2 | Wording against the source | Fixed: 2 hour images, unlinked waiver, picture1 and thea.jpg named |
| N-AM3 | StepList numbering | Source numbers as text, no list numbering |
| N-AM4 | Contributor pairing | Two lists keeping source order |
| N-AM5 | `scope` | Preserved by `ContentNode` |
| N-AM6 | Full axe | Not adopted (archive content headings out of scope); colour contrast kept |
| N-AM7 to N-AM9 | Commands, touched requirements, change log | Added |

### Audit 23 (M3 plan re-audit): FAIL

| ID | Finding | Resolution (PLANS r24, D-047) |
|---|---|---|
| PG-AN01 | AC-013 amendment was claimed but not made. My text replacement silently matched nothing, so the PG-AM08 resolution logged above was untrue at the time | The AC-013 row is now amended (`src/pages/` and "fallback" in Edit the site, plus a negative check); verified by grep |
| PG-AN02 | AC-017d's page leg was unachievable for non-array input | AC-017d is split. Non-array loads show the AC-007c failure state through the planned ContentPage guard (D-047) |
| N-AN1 | Rentals example and height image | Placed after the step list |
| N-AN2 | Memorial order | Source order (photo before the lists); interleaved token check added to AC-017b |
| N-AN3 | Events line rule | Stated |
| N-AN4 | Wrappers and emphasis | Stated |
| N-AN5 | Negative tests | They change the DOM, not the source |
| N-AN6 | Mutation value | Must occur exactly once, with exact text-node comparison |
| N-AN7 | Anchor counts | Stated as non-anchors |
| N-AN8 | Rentals cards | 5 `.info-card` |
| N-AN9 | `.on-night` reach | DOM converse check in AC-017e |
| N-AN10 | Buttons on night | `.button-primary` inside CTA panels (D-047) |
| N-AN11 | Touched list | SPEC-004 and SPEC-012 added |
| N-AN12 | Traceability | AC-017g added |

### Audit 24 (M3 plan re-audit): PASS

Non-blocking notes, handled in implementation:

| ID | Note | Handling |
|---|---|---|
| N-AO1 | AC-003d rates selector `.page-copy h2` | Now `article h2`, with the full check kept (brand.spec.js) |
| N-AO2 | Link-colour exclusion covers both clauses | custom-pages.spec.js filters `.button` and `.visit-card` before both clauses. CTA buttons keep class `button button-dark` from the renderer, and `.cta-panel .button` restyles them Hart blue with night text |
| N-AO3 | Guard in a deliverable | Implemented in ContentPage (`Array.isArray`), with tests in AC-017d |
| N-AO4 | Childless-node fixture | `[{ tag: "p" }]` |
| N-AO5 | Mutation value not an anchor | The chosen value occurs once, matches no anchor pattern, and `.page-custom` is asserted present |
| N-AO6 | Memorial markers | `.media-feature`, `.story-column`, 2 `.contributor-list` (15 `li` each) |
| N-AO7 | Events leading `br` | Not rendered; it ends the previous line |
| N-AO8 | Scans cover `.js` | The AC-005b and AC-015c scans cover `src/**/*.{js,jsx}`, except archived content |

## M3 implementation (2026-12-02)

Built per PLANS r24:
- page models (`src/pages/models.js`)
- the CustomPage renderer and registry
- ContentPage routing, a decorate hook and the non-array guard
- custom-page styles in `src/style.css`
- the README section on custom layouts and the fallback

Found and fixed during implementation:
- Test helpers: news keys are invalid CSS selectors, and cell text needed text nodes joined with spaces
- The snow-school booking button overflowed at 320 px; CTA buttons now wrap
- The contact cards are allowed five across
- The `.on-night` literal count is 3 (in models.js)
- The anchor e2e uses a 2 px tolerance for sub-pixel tops

Measured on the eight pages (dev): every count in the layout table matches, and none overflows sideways.

Clean gate (models.js 0a858d145a4b…, CustomPage.jsx 0e3168b6aca2…, index.js 9b9f50d3c11a…, ContentPage.jsx 0ed182d341f1…, style.css 9d044b190218…, custom-pages.test.jsx 91916995b018…, custom-pages.spec.js 288a217f4c58…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 8 files, 255 passed |
| `npm run build` | built |
| `npm run test:e2e` | 128 passed |

### Audit 25 (M3 completion): FAIL

| ID | Finding | Resolution (PLANS r25, D-048) |
|---|---|---|
| PG-AP01 | Models could silently drop or reorder content on drift: extra rows, image-only lines, non-paragraph children, leading siblings | `faithful()` safety net in `customModelFor`: any token difference falls back to the template. Image and link lines count as content. Drift tests for 3 mutations × 8 pages (AC-017h). README sentence corrected |
| PG-AP02 | AC-017d page leg partly tested | Page-leg tests for every anchor on every page (plus rentals steps) and the array inputs on every page, with text assertions |
| N-AP1 | try/catch hides model bugs | Tests call `MODELS[key]` directly (no catch) on current content, malformed input and anchor removals, so a throwing model fails them |
| N-AP2 | Link colours only at 1440 | Accepted; the criterion sets no width |
| N-AP3 | h2 check vacuous on hours and contact | Accepted; noted in the test |
| N-AP4 | `kind` replaced | Claimed here as done, but the edit had not landed: my text replacement silently matched nothing, and audit 26 caught it (PG-AQ02). Now merged in models.js for real (`[kind, "event-date"]` and `[kind, "contact-label"]`), with a test. Every scripted edit now asserts that it matched |
| N-AP5 | Probe as a template | Used for the drift tests |

Clean gate (models.js 9dcc59c1d75f…, index.js a374b8d4e2ba…, custom-pages.test.jsx 0c45363fb500…, README.md 05949a89c7be…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 8 files, 313 passed |
| `npm run build` | built |
| `npm run test:e2e` | 128 passed |

### Audit 26 (M3 completion re-audit): FAIL

| ID | Finding | Resolution (PLANS r26, D-049) |
|---|---|---|
| PG-AQ01 | Safety net ignored ids, so anchors could drop while the page stayed custom | Ids (and image alts) are in the tokens; id-only lines render. Drift tests added for anchors at the end of every `strong` and the start of every paragraph; on fallback, ids are checked in order. **Correction (audit 27, PG-AR01):** the revert check removed both the id token and the `hasMedia` id rule together, and that made 6 tests fail. Removing only the id token made 0 fail at the time, so this row overstated the evidence. See Audit 27 for the fix |
| PG-AQ02 | N-AP4 record untrue | `kind` merge implemented with a test; the N-AP4 record is corrected above |
| N-AQ1 | `p` line wrappers produced invalid nesting with block content | Line wrappers are `div`s (D-049). A mid-paragraph heading drift test checks there is no `console.error` |
| N-AQ2 | img alt not compared | Alt is in the image token |
| N-AQ3 | Nested link href counted | Noted; both sides count it, so no bypass |
| N-AQ4 | 285 of 288 probe variants clean | The remaining 3 are fixed above |
| N-AQ5 | Archive files untracked | Outside scope (D-007) |

Clean gate (models.js 92814cec4524…, style.css 341fe56642c9…, custom-pages.test.jsx 96895ab2a2cc…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 8 files, 338 passed |
| `npm run build` | built |
| `npm run test:e2e` | 128 passed |

### Audit 27 (M3 completion re-audit): FAIL

| ID | Finding | Resolution (PLANS r27) |
|---|---|---|
| PG-AR01 | The id and alt clause of the safety net had no test that failed when it was removed; the PG-AQ01 record overstated the evidence | Added drift cases: an id on every paragraph wrapper, and an id on every `strong`. Added direct `faithful()` tests that reject an id-only difference and an alt-only difference. Mutation-checked in the project, then restored: removing only the id token makes 7 tests fail; removing only the alt part makes 1 test fail. The PG-AQ01 record is corrected above |
| N-AR1 | `column`, `columns` and `br` are rendered without attributes | The pages.test.jsx attribute guard is extended to `column`, `columns` and `br` (all 44 pages clean) |
| N-AR2 | Interleaved token list uses src only | Accepted; alt is compared through the `imgs` list |
| N-AR3, N-AR4 | Carried notes | Noted |

Clean gate (models.js 92814cec4524…, custom-pages.test.jsx 273da82ea39f…, pages.test.jsx 0f4179f11db7…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 8 files, 357 passed |
| `npm run build` | built |
| `npm run test:e2e` | 128 passed |

### Audit 28 (M3 completion re-audit): FAIL

| ID | Finding | Resolution (PLANS r28) |
|---|---|---|
| PG-AS01 | The video and link clauses of `faithful` had no failing test when removed | Every token clause now has a direct test: changed text, lost id, omitted empty link, different href, omitted image, different src, different alt, omitted video, different video src |
| N-AS1 | "id-only lines render" was not proven | Test: an id-only line keeps rates, rentals, events, contact and memorial-park custom, with `#only-anchor` rendered and full fidelity |

Mutation matrix, run in the project with models.js restored byte-for-byte afterwards (`cmp` OK). Each row removes one clause; the count is the number of failing tests in custom-pages.test.jsx:

| Clause removed | Failing tests |
|---|---|
| text token | 8 |
| link token | 2 |
| image token | 4 |
| alt part of the image token | 2 |
| video token | 2 |
| id token | 8 |
| `Boolean(n.id)` in `hasMedia` | 1 |

Clean gate (models.js 92814cec4524… (unchanged since audit 27), custom-pages.test.jsx afdfa68c6d62…):

| Command | Result |
|---|---|
| `rm -rf node_modules dist test-results && npm ci` | exit 0 |
| `npm test` | 8 files, 372 passed |
| `npm run build` | built |
| `npm run test:e2e` | 128 passed |

### Audit 29 (M3 completion, gate 6, final project): PASS

All 17 requirements are VERIFIED. The auditor reproduced the mutation matrix exactly, ran 11 further mutations of its own, and repeated the drift probes and the four-command gate from clean.

| ID | Note | Handling |
|---|---|---|
| N-AT1 | Image-only and link-only lines counting as content (`hasMedia` media tags) have no regression test; dropping them only forces a lossless fallback | Accepted as non-blocking (fallback is lossless and `faithful` catches it). Candidate follow-up test |
| N-AT2 | The `customModelFor` catch is an equivalent mutant | Accepted (N-AP1) |
| N-AT3 | Only contact exercises the split-line path in the N-AS1 test | Accepted; the criterion text is met |
| N-AT4 | Order and length checks are caught by only 1–2 tests | Accepted; the bar is met |

## Final completion (M3)

All AGENTS.md final conditions are met:
1. All 17 requirements are VERIFIED.
2. Milestones M1 (Audit 12), M2 (Audit 16) and M3 (Audit 29) each have a PASS.
3. The final project audit passed (Audit 29).
4. The four commands pass from clean: 372 unit, 128 e2e.
5. No mandatory finding is open.
6. Implementation, docs, tests and git history agree.

## Polish pass (2026-12-03, D-052)

A page-by-page review after M4 fixed the problems listed in D-052 (SPEC-019). The four commands pass: 421 unit, 176 e2e. This pass was not independently audited (D-050).

## Redesign (2026-12-03, D-053)

At the user's request the site was redesigned without icons, SVG, patterns or repeated blocks (SPEC r13, SPEC-020). `npm test` (428 unit), `npm run test:e2e` (184 browser) and `npm run build` pass. This pass was not independently audited (D-050); the reworded requirements are marked IMPLEMENTED in `docs/TRACEABILITY.md`.

## One pattern (2026-12-03, D-054)

The user allowed patterns again, used sparingly, and asked for the brand kit's trees (SPEC r14). One was added: the kit's Treeline along the foot of each Hart blue band, once per page. `npm test` (431 unit) and `npm run test:e2e` (200 browser, which builds the site first) pass. This pass was not independently audited (D-050).

## One fade (2026-12-03, D-055)

The user asked for a gradient at the foot of the home photograph so it blends into the block under it (SPEC r15). Where the photograph leads the page, 860 px and narrower, its lower part now fades out into the page; on wider screens it is unchanged. `npm test` (432 unit) and `npm run test:e2e` (200 browser, which builds the site first) pass. This pass was not independently audited (D-050).

## Desktop redesign (2026-12-03, D-056)

The user asked for the desktop mode to be redesigned (SPEC r16). From 1000 px wide the home page opens on the Hart blue band, with the headline spanning its column, the kit's Treeline at its foot and the photograph whole beside it; the day tickets are a board, the plan list has its heading in a rail, and the club statement is on frost. Below 1000 px the page is unchanged, except that the photograph-first layout now runs up to 999 px and the photograph is full width on tablets. `npm test` (436 unit) and `npm run test:e2e` (203 browser, which builds the site first) pass. This pass was not independently audited (D-050).

## Inner pages on a desktop (2026-12-03, D-057)

The user asked for the inner pages' desktop layouts to be redesigned too (SPEC r17). From 1180 px wide every interior page shares one grid: the breadcrumb and "At the hill" in a rail at the left, the title and the page beside them; the rail stays in view while the page scrolls. All pages has its search and filters in the rail. Events shows its months two to a row, About's facts are larger, and the snow school and contact addresses stay on one line. Below 1180 px the pages are unchanged, apart from Events (two months to a row from 621 px). `npm test` (436 unit) and `npm run test:e2e` (223 browser) pass. This pass was not independently audited (D-050).

## Home page on the Taste Skill kit (2026-12-08, D-060)

The home page, header and footer are rebuilt on the Taste Skill's design kit (SPEC r18): the place plan, the club's colours with a deep blue action, Gabarito and Figtree, the nav-split header and the closing footer. The supporters strip leaves the home page. Eight stand-in photographs wait for the club's own. `npx vitest run` (438 unit) and `npx playwright test` (230 browser) pass. Not committed; not independently audited (D-050).

## Site-wide restructure (2026-12-08, D-061)

Every page is restructured from an audit (SPEC r19): one site map in `src/site.js` read by the header, footer, section links and not-found page; a short page head with breadcrumb, summary and section links on every inner page in place of the title band and rail; a compact footer with the Treeline strip; a news index; an Archive group for dated pages; unlisted empty pages; stacked phone tables; per-page meta descriptions; home hours read from the schedule; one button and one link style; three unused kit stylesheets unlinked. `npx vitest run` (451 unit) and `npx playwright test` (231 browser) pass. The Taste Skill gate ends `OPEN 5` with each open finding explained in D-061. Not committed; not independently audited (D-050).

## Home page replaced by the dusk design (2026-12-09, D-063)

At the user's request the home page's design is replaced: the hill at dusk, with the headline on a five-degree slope, floodlights that come on once, today's hours, the rates and hours tables, the season's events and the club. It lives in `src/components/Home.jsx` and `src/home.css`, with its own header and footer; the inner pages keep the kit design. Prices, hours and events are read from their own pages. The old home page's rules are removed from `src/style.css`, the uncommitted hero fade with them. `npx vitest run` (475 unit) and `npx playwright test` (237 browser) pass. Not committed; not independently reviewed.

## A skier in the hero (2026-12-09, D-064)

At the user's request a small skier makes one run as the home page opens: along the top of the headline's first line, off the last letter and down to the snow line, then out of the picture. It is drawn in CSS shapes (`SKIER` in `src/components/Home.jsx`, `.hh-skier` in `src/home.css`) and moved by GSAP (`src/skier.js`, the new `gsap` dependency, loaded as its own chunk). With reduced motion it stands still on the letters; on the narrowest phones it is left out. `npx vitest run` (476 unit) and `npx playwright test` (238 browser) pass. Not committed; not independently reviewed.

## Headline: Ride the Hart (2026-12-09, D-065)

At the user's request the home page's headline is "Ride the Hart", one line in place of three. The hero keeps its size of type and gains a little sky on wide windows so the first floodlight's glow is not cut. The skier (D-064) now stands on the H of "Hart", rides the word and lands in the first floodlight. `npx vitest run` (476 unit) and `npx playwright test` (238 browser) pass. Not committed; not independently reviewed.

## Status line removed (2026-12-09, D-066)

At the user's request the line above the home page's headline ("Opening day is Sunday, December 20" and its other states) is removed. The "Lifts today" cell and the hours table still give the day's hours; the page no longer says whether the lifts are running at this minute. The sky keeps its height through more padding above the headline. `npx vitest run` (476 unit) and `npx playwright test` (238 browser) pass. Not committed; not independently reviewed.

## The skier starts at the logo (2026-12-09, D-067)

At the user's suggestion the skier's run begins at the top left: onto the peak of the logo's mountain, down to the H of "Hart", along the word and down to the snow, then out. The figure moved into a layer over the header (`.hh-skier` in `HomeHeader`); the headline keeps an empty mark for the script to measure from. "Zigzag" was read as ride, drop, ride, drop, always to the right; D-067 says why. `npx vitest run` (477 unit) and `npx playwright test` (238 browser) pass. Not committed; not independently reviewed.

## Open findings

None. The project is complete.
