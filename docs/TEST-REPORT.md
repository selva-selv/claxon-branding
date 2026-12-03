# Test report

Run on 2026-12-03, macOS, Node 24.15 (the project needs 20 or newer). Browser checks used the Chromium-based browser pane of the desktop app, at 1440×900, 1280×720, 1024×768, 768×1024 and a 375×812 phone profile, against `npm start` on localhost. Nothing here was run against a deployed site, because the site is not deployed.

## 1. Automated: `npm test`, 36 checks, all passing

| Group | What is checked |
|---|---|
| Content | 14 case studies, 25 logos (11 logo-only), 104 images; every image has a real caption; every image size, logo, share image and icon exists on disk; sector counts; every brand's stage/ink colour pair and every site colour token meets WCAG AA; 6 services shown and 4 unconfirmed ones hidden; no testimonials or social links invented |
| Pages | all 20 pages return 200 with no placeholder text; unique title and description, canonical, Open Graph, Twitter card and a share image that exists on every page; valid JSON-LD |
| Assets and links | 333 distinct referenced files (images in every size, logos, CSS, JS) are all served and non-empty; all 20 distinct internal links and 26 in-page anchors across the pages resolve |
| Security | CSP has no inline scripts, styles or handlers (JSON-LD data excepted); source, config, `.env`, data and `node_modules` cannot be downloaded; security headers; CSS/JS URLs are content-hashed and cached immutably |
| Structure | each case study: h1 equals the name, one lightbox item per image, 3 related projects, alt text on every image, mockup note; filters have the right item and button counts; the contact form has every field; static export has only relative links |
| API | health, brands, brand by slug (every logo and image URL it returns resolves), sitemap, validation, honeypot, stored enquiry with every field, admin 401 and token, rate limit, bad JSON, 404s |
| Production | proxy IP is ignored without a proxy and used per visitor on Render, `TRUST_PROXY`, inbox size cap, `DATA_DIR`, `RENDER_EXTERNAL_URL` fallback |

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
| DOM accessibility audit (home, work, brands, services, studio, contact, case study): one h1, no heading skips, alt on every image, every link and button named, every form field labelled, no duplicate ids (target size was also checked on the home page, all at least 24 px) | no issues found |

## 3. Production mode (`npm start` with Render-style variables)

Canonical URL, share image, sitemap and robots use the Render address; the enquiry limit counted visitor A (5 allowed, the 6th refused) separately from visitor B; the admin route returns 401 without the token and the stored enquiries with it; cache headers are right (`immutable` for the hashed CSS, `no-cache` for unversioned files); SIGTERM ends the process in 11 ms with exit code 0. `render.yaml` parses as YAML with the expected service. A clean copy of exactly the committable files (371 files, no `node_modules`, `.env` or `data/`) installs with `npm ci`, passes all 36 checks and starts with `npm start`.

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

## 6. Not tested, and limits

- **No Lighthouse, no axe-core scan, no screen reader.** The DOM audit and contrast checks are a partial substitute, not a score.
- **Only one browser engine** (Chromium-based). Safari and Firefox were not tried; cross-document page transitions only run in browsers that support them and are skipped elsewhere.
- **No real phone or tablet.** Phone and tablet results are emulated sizes; touch swipe in the lightbox is coded but was not exercised.
- **Scroll reveals and animations were not watched live.** The browser pane reports the page as hidden, which pauses animation frames, so screenshots used a forced revealed state. The reveal code has a 2.5 second safety net for the first screen and shows everything without JavaScript or with reduced motion, but real scrolling was not observed. `prefers-reduced-motion` was not toggled in the browser.
- **Not deployed:** nothing was run on Render, so the live address, the first-deploy build and the free plan's sleep behaviour are unverified.
- **Enquiries are only stored on the server's disk;** no email or chat delivery exists, so none was tested.
- **Third-party fonts** load from Google Fonts; offline, the system fallbacks are used.
