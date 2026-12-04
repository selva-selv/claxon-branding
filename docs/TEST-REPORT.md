# Test report

Run on 2026-12-03, macOS, Node 24.15 (the project needs 20 or newer). Layout and interaction checks used the Chromium-based browser pane of the desktop app, at 1440×900, 1280×720, 1024×768, 768×1024 and a 375×812 phone profile, against `npm start` on localhost. Scrolling, reveal and header behaviour were checked in a real desktop Chrome window (about 120 frames per second), because the pane renders about 2 frames per second without focus and cannot judge them (bugs 11 to 13 below were all found that way). Nothing here was run against a deployed site, because the site is not deployed.

**Update, 3 December 2026 (later the same day).** The hosting target changed to GitHub Pages. The suite grew from
37 to **45 checks and all 45 pass**; the eight new ones cover the static export and sub-path hosting and are listed
in section 1. The Express app was re-run on localhost in this session: all 7 page routes, a case study, `sitemap.xml`,
`robots.txt` and `/api/health` return 200, an unknown path returns 404, a valid enquiry returns 201 and an invalid one
returns 422 with per-field messages — so the backend is intact. **No new browser session was run for this update**, so
the layout, scroll-reveal and mobile results in sections 2 and 3 are the earlier ones and were not re-verified against
the changed pages. The visible markup did not change apart from the contact page's wording and its missing submit
button, but that is reasoning, not a measurement. The sub-path behaviour above was verified over real HTTP, not in a
browser: no rendering, console or layout claim is made for the exported files, and nothing has been deployed.

## 1. Automated: `npm test`, 45 checks, all passing

| Group | What is checked |
|---|---|
| Content | 14 case studies, 25 logos (11 logo-only), 104 images; every image has a real caption; every image size, logo, share image and icon exists on disk; sector counts; every brand's stage/ink colour pair and every site colour token meets WCAG AA; 6 services shown and 4 unconfirmed ones hidden; no testimonials or social links invented |
| Pages | all 20 pages return 200 with no placeholder text; unique title and description, canonical, Open Graph, Twitter card and a share image that exists on every page; valid JSON-LD |
| Assets and links | 333 distinct referenced files (images in every size, logos, CSS, JS) are all served and non-empty; all 20 distinct internal links and 26 in-page anchors across the pages resolve |
| Security | CSP has no inline scripts, styles or handlers (JSON-LD data excepted); source, config, `.env`, data and `node_modules` cannot be downloaded; security headers; CSS/JS URLs are content-hashed and cached immutably |
| Structure | each case study: h1 equals the name, one lightbox item per image, 3 related projects, alt text on every image, mockup note; filters have the right item and button counts; the contact form has every field; static export has only relative links; no `var` in `site.js` re-uses the name of one of its functions (that once replaced the reveal function and hid every case study) |
| API | health, brands, brand by slug (every logo and image URL it returns resolves), sitemap, validation, honeypot, stored enquiry with every field, admin 401 and token, rate limit, bad JSON, 404s |
| Production | proxy IP is ignored without a proxy and used per visitor on Render, `TRUST_PROXY`, inbox size cap, `DATA_DIR`, `RENDER_EXTERNAL_URL` fallback |
| Static export (added 3 Dec) | the build runs and writes 21 pages (7 + 14 case studies), `.nojekyll`, `sitemap.xml`, `robots.txt` and every asset; every page is a complete HTML document; the 20 normal pages contain no root-relative URL and `404.html` contains only base-prefixed ones; canonical, Open Graph and sitemap entries resolve under `/claxon-branding/` and the share image files exist; the contact form keeps all 9 fields with no API endpoint, no submit button and no success claim, while `CONTACT_API=…` restores both |
| Sub-path hosting (added 3 Dec) | the export is served from `/claxon-branding/` by a server that mimics GitHub Pages, and all 21 pages plus 353 distinct assets return 200 with a non-empty body; a deep URL (`/claxon-branding/work/basil-town`) returns the styled 404 page and every file that page references loads; a direct hit on `work.html` returns 200 (refresh works) |

## 2. Browser checks

| Check | Result |
|---|---|
| Console, with all 20 pages plus the 404 page visited in one sequence | only the deliberate 404 pages' own "Failed to load resource" lines remain; the skipped-transition errors this sweep found (bug 10 below) are fixed and re-checked in a fresh tab: six rapid filter clicks, no console messages, correct final state |
| Every image URL the 21 pages reference (345 distinct, all sizes, icons, share images) decodes | 0 failures |
| Hero image, boot flag, business/individual order and fonts apply under the production CSP | pass (this found the CSP bug described below) |
| Horizontal overflow at 375 (home, work, brands, services, studio, contact, case study, 404), 768 (home, work, case study, services, contact), 1024 (home, case study), 1280 (home) | none |
| First screen at 1280×720 holds the headline and both calls to action | pass |
| Work filters: food 9, retail 3, academies 2, all 14, with the live status line and pressed state | pass |
| Brands filter: academies shows FDA and Cibo, status "Showing 2 of 25 brands" | pass |
| Hover preview image loads on first hover | pass |
| Lightbox on a 23-image gallery: open, caption and count, next/previous by key, Tab stays inside, Escape closes, focus returns, scroll lock released | pass |
| Business / individual switch: call-to-action labels, lead line, service order, WhatsApp message suffix, URL hash | pass |
| Contact form: empty submit shows three inline errors; WhatsApp message carries every field; valid submit returns 201, shows the thank-you message, and the enquiry is stored with every field | pass |
| Mobile: full-screen menu covers the screen, bottom contact bar | pass (after the fix below) |
| Scroll reveals in real Chrome, scrolling to the bottom of each page on the local server | Dear Kozhii case study 30 of 30 elements revealed (10 of 10 gallery and related images), home 73 of 73, work 5 of 5, brands 30 of 30, services 56 of 56, studio 24 of 24, contact 4 of 4; nothing left hidden, no horizontal overflow. Real wheel scrolling on the case study also showed the overview, palette, wide image and image grid |
| Header in real Chrome | plain at the top, solid and hidden while scrolling down, solid and visible while scrolling up (a check that exposed bug 13 before it was committed) |
| Published private preview (artifact version 9) opened in the same Chrome and scrolled with the mouse wheel, by eye | home page (selected-work cards: Cow Nest, Dear Kozhii, Unique Framezz, SANFX, and the next row) and the SANFX case study (hero, visual gallery, image grid) all fill in as they scroll into view; this is a visual check, not a count |
| Lightbox, work filters, contact form and business/individual switch, re-run in real Chrome after the fixes | pass: lightbox opens at 1 / 8 with caption, next and previous by key, Escape closes and returns focus; food filter shows 9 of 14, then all 14; empty form shows three errors and does not navigate; composed WhatsApp text carries the fields; "individual" sets the hash and the message suffix |
| DOM accessibility audit (home, work, brands, services, studio, contact, case study): one h1, no heading skips, alt on every image, every link and button named, every form field labelled, no duplicate ids (target size was also checked on the home page, all at least 24 px) | no issues found |

## 3. Production mode (`npm start` with Render-style variables)

Canonical URL, share image, sitemap and robots use the Render address; the enquiry limit counted visitor A (5 allowed, the 6th refused) separately from visitor B; the admin route returns 401 without the token and the stored enquiries with it; cache headers are right (`immutable` for the hashed CSS, `no-cache` for unversioned files); SIGTERM ends the process in 11 ms with exit code 0. `render.yaml` parses as YAML with the expected service. A clean copy of exactly the committed files (373 files at commit `e2e575c`, no `node_modules`, `.env` or `data/`) installs with `npm ci`, passes all 37 checks and starts with `node server.js` (what `npm start` runs): the health check, the home page, a case study, the CSS and the JS all return 200.

## 4. Performance (one run each, localhost, browser cache possibly warm: compare, do not treat as a benchmark)

| Home page | Before | After |
|---|---|---|
| Requests | 38 | 11 |
| Images transferred | 30 files, 2.0 MB | 5 files, 322 KB |
| Largest contentful paint | about 1.9 s (a CSS background) | 64 ms (an `<img>` with high priority) |
| Layout shift | not measured | 0 |
| CSS / JS | 19 KB / 9 KB | 35 KB / 17 KB |

## 5. Bugs found while building and testing, all fixed

1. The production CSP blocked the inline boot script and every inline style (no hero image, wrong service order). Found only in a real browser.
2. Behind Render's proxy all visitors would have shared one rate limit.
3. CSS and JS were cached for an hour under fixed URLs, so a deploy could leave visitors with new HTML and old styles.
4. The mobile menu was trapped inside the header bar (`backdrop-filter` and a view-transition name turn the header into the containing block for fixed children).
5. Filter buttons could apply a click late when the browser had no frame to render; they now always apply within 400 ms.
6. With few results, the brands wall showed a grey block in the empty grid cells.
7. After the image rebuild, the API still returned the old image URLs, and the old tests did not fetch them.
8. The Cow Nest page showed the logo-sheet version reading "Cow next" next to artwork reading "Cow nest"; it now uses the logo card from the mockups.
9. Nav text would have been unreadable over the light sage of Basil Town (spotted from the contrast numbers, then confirmed on screen); light brand colours now switch the header to dark text.
10. Quick clicks on the filters logged `AbortError: Transition was skipped` as unhandled promise rejections (found by a console sweep of every page); the promises are now handled.
11. On every case-study page no heading or image was ever revealed: a `var show` in the lightbox code replaced the reveal function `show()`. The pushed commits `45a312c` and `e4eb236` and the first preview carried this. Not caught by the automated tests or by the browser pane; found by opening the published preview in a real Chrome window. The lightbox and the form now run in their own function scopes, and a test fails if a `var` re-uses a function name in the script (it fails on the broken version).
12. Project cards and gallery images stayed hidden on desktop however far one scrolled (home, work, brand pages, related projects). These images start fully clipped (`clip-path`), and Chrome's IntersectionObserver never reports a fully clipped element as visible. Found while verifying bug 11 in real Chrome, where a fresh observer reported `isIntersecting: false` for an image in the middle of the screen. Images are now watched through their parent box, and a scroll-based fallback reveals anything inside the viewport, so a failing observer can no longer leave content hidden.
13. My first version of the fix for bug 12 reused the name `onScroll`, which silently replaced the header's scroll handler (the header never turned solid or hid). Caught by the next real-Chrome check, before anything was committed; the names are now prefixed `rv`, and the new scope test flags the old name.

Lesson: a screenshot taken after forcing the revealed state (which I used earlier) proves the CSS, not the behaviour. Anything driven by scrolling has to be watched in a real browser while actually scrolling.

## 6. Not tested, and limits

- **No Lighthouse, no axe-core scan, no screen reader.** The DOM audit and contrast checks are a partial substitute, not a score.
- **Only one browser engine** (Chromium-based). Safari and Firefox were not tried; cross-document page transitions only run in browsers that support them and are skipped elsewhere.
- **No real phone or tablet.** Phone and tablet results are emulated sizes; touch swipe in the lightbox is coded but was not exercised.
- **Scroll reveals were watched live in one browser only:** desktop-width Chrome, by scripted scrolling plus real wheel scrolling on one case study. Not watched on a phone, Safari or Firefox, and not frame by frame (the timing and easing of the animations were not measured). The browser pane is too slow (about 2 frames per second) to judge them. `prefers-reduced-motion` was not toggled in the browser; the CSS and script show everything at once in that mode, and also without JavaScript.
- **Not deployed:** nothing was run on Render, so the live address, the first-deploy build and the free plan's sleep behaviour are unverified.
- **Enquiries are only stored on the server's disk;** no email or chat delivery exists, so none was tested.
- **Third-party fonts** load from Google Fonts; offline, the system fallbacks are used.
