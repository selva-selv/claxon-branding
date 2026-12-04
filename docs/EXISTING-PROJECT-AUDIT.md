# Existing project audit

Audit of the repository **before** the premium redesign: branch `dev` at `2f9fb0e` ("Resize home hero…"), re-checked at `e6356ba` ("Prepare for Render…"). Everything below was measured or read from the code, not assumed. Where a number comes from a browser run it is one run on localhost, so use it to compare, not as a benchmark.

## 1. Snapshot

| Item | State |
|---|---|
| Stack | Node.js + Express 4 (one dependency), server-rendered pages from template functions, plain CSS and JS |
| Size | `src/app.js` 150 lines, `src/views.js` 157, `public/css/site.css` 131 (19 KB), `public/js/site.js` 110 (8 KB), `test/smoke.mjs` 112 |
| Content | 14 case studies, 25 logos (11 logo-only), 104 mockup images, taken from `../dilli` (not committed) |
| Git | branch `dev` (6 commits), `origin` = `selva-selv/claxon-branding`, `main` does not exist yet, CI workflow runs `npm ci` and `npm test` |
| Tests | 14 checks (pages, API, validation, rate limit, headers); 25 after the Render preparation |

## 2. Routes and API (all kept)

Pages: `/`, `/work`, `/work/:slug` (14), `/brands`, `/services`, `/studio`, `/contact`, 404, `sitemap.xml`, `robots.txt`.
API: `GET /api/health`, `GET /api/brands`, `GET /api/brands/:slug`, `POST /api/contact` (validation, honeypot, 5/hour/IP limit, saved to `data/messages.jsonl`), `GET /api/admin/messages` (bearer token, off unless `ADMIN_TOKEN` is set).

## 3. Features that existed and are preserved

- B2B / B2C switch (URL hash + tab session), per-audience copy, service order and WhatsApp message.
- WhatsApp-first contact: header button, floating button, mobile bar, per-service links, form that composes the message (nothing is sent automatically) and an optional "send through the site" API path.
- Lightbox with keyboard support, brands filter, mockup note, reduced-motion support, static export for the private preview link.

## 4. Measured baseline (home page, desktop, localhost)

38 requests, 30 images = **2.0 MB**, CSS 19 KB, JS 9 KB, fonts 118 KB. Largest contentful paint about **1.9 s**, and the element was the hero's CSS background image (found late, not prioritised). Featured cards loaded 1600 px JPEGs (169 KB average) even where 700 px was enough.

## 5. Issues found and what happened to them

| # | Severity | Issue | Status |
|---|---|---|---|
| 1 | High | The production Content-Security-Policy blocked the inline boot script and every inline `style=` attribute. Result: no hero image, B2C service order ignored, `js` flag never set. Invisible in tests; found in a real browser. | Fixed (`e6356ba`): boot script is a file, inline style attributes allowed, nothing else relaxed. Test added. |
| 2 | High | Behind Render's proxy every visitor shares one IP, so the enquiry limit (5/hour) would have applied to all visitors together. | Fixed: `trust proxy` on Render (`RENDER=true`) or via `TRUST_PROXY`; tested, including spoofing without a proxy. |
| 3 | High | CSS/JS were cached for an hour under unversioned URLs, so after a deploy visitors could get new HTML with old styles. | Fixed: URLs carry a content hash (`?v=`), cached immutably; unversioned requests revalidate. Tested. |
| 4 | Medium | Hero as CSS background, 2 MB of images on the home page. | Fixed: responsive WebP sets (640 / 1200 / 1920 px, never upscaled), `<img fetchpriority="high">` for the hero, lazy loading below the fold. |
| 5 | Medium | Enquiries are stored on local disk, which Render's free plan does not keep across deploys. | Documented; `DATA_DIR` lets a persistent disk be used. WhatsApp stays the primary channel. |
| 6 | Medium | In-memory limiter map never shrank; inbox file unbounded; admin token compare could throw on odd bytes. | Fixed: pruning, 5 MB inbox cap (503), byte-safe compare. Tested. |
| 7 | Medium | After the image rebuild, the API still returned the old `.png` and thumbnail URLs. Tests only counted items and never fetched them. | Fixed; the test now fetches every URL the API returns. |
| 8 | Low | Alt text was "Name brand mockup 3". | Fixed: a plain description for all 104 images (`src/data/captions.json`). The 75 captions that came from your seed data were matched to files by name prefix and cross-checked against my own brand grouping: 0 disagreements. |
| 9 | Low | 1200 px PNG used as favicon, one generic share image, no structured data. | Fixed: favicon and touch icon from the wordmark's "c", a 1200×630 share image per page type, JSON-LD for the studio. |

## 6. Content risks (decisions for the owner, nothing was changed silently)

- **Other companies' brands in mockups.** Several Cow Nest shelf images show real third-party packaging in the background: `m033` (Nandini, Arokya), `m031` (more, Nilgiris, Reliance Fresh, aavin, Hatsun, Heritage), `m107` (Cavins, MTR, Tata Tea), partly `m041`. They are still in the galleries, never used as a cover or share image. Consider replacing or retouching them before a public launch.
- **Spellings.** "Eat,and Happy" (the `m003` mockup reads "Eat 'en' Happy"); "Cow Nest" vs "Cow next" (every mockup says *nest*, the logo sheet says *next*; the Cow Nest page uses the mockup logo card for that reason); "Trove".
- **Text printed on artwork.** `m001` (Cam-brush) shows "EST. 2023" inside the mockup; the site makes no claim about it.
- **Left out on purpose.** Four Unique Framezz screenshots with invented Google reviews, the Claxon direction board, the video file.
- **Public details.** The phone number, email and the commit author email are in the repository. Fine while it is private; review before making it public.

## 7. Gaps against the new brief, and where each was addressed

Hero composition and first-screen message; sector filters on Work and Brands; hover previews; case studies with overview, identity, palette, applications, final presentation, related and previous/next; services with evidence; Studio philosophy, process and FAQ; testimonials slot; B2B/B2C call-to-action wording; structured data; image optimisation; page transitions; Render deployment. All are in the redesign (see `CLAXON-DESIGN-SYSTEM.md` and the README).

## 8. Preserved vs replaced

- **Preserved:** all 14 case studies, 25 logos, 104 images, every route and API, the enquiry flows, the audience switch, the tests (extended to 37).
- **Replaced, on purpose:** the visual design (CSS, templates, client script) and the derived image files (`mockups/`, `thumbs/`, PNG logos) with WebP sets. The originals in `../dilli` were never touched, and `scripts/prepare-assets.py` rebuilds everything from them.
- **Not invented:** case-study "challenge" and "approach" text, testimonials, social links and four of the services in the brief stay hidden until real content exists (flags in `src/content.js`).

---

## 9. Second audit: hosting moved to GitHub Pages (3 December 2026)

The brief changed from Render to **GitHub Pages only**. The repository was re-inspected against that target at
`b3355e8`. The architecture needed no replacement — the Express app and the static export already shared one set
of templates — but five things would have broken on Pages. All were measured, not assumed.

| # | Severity | Issue | Fix |
|---|---|---|---|
| 1 | **Blocker** | `index.html` was exported as an HTML *fragment* (no `<!doctype>`, `<html>`, `<head>` or `<body>`). It was built that way for the Claude artifact preview, which supplies its own skeleton. Served by a static host, the home page would have arrived unstyled and headless. | Full documents are now the default; `ARTIFACT=1 npm run build` still produces the fragment for the preview. Every exported page is checked for a complete document. |
| 2 | **Blocker** | The export had no `canonical`, Open Graph, Twitter or JSON-LD tags at all — that whole block was behind an `if (!static)`. Shared links would have had no title, description or image. | Those tags now render in both modes, as absolute URLs including the sub-path. Only the artifact fragment (no address configured) omits them. |
| 3 | High | The enquiry form's submit handler posted to a hard-coded `/api/contact`. On Pages that resolves to `selva-selv.github.io/api/contact`, off the project path entirely. With no submit button rendered, pressing Enter in a field still triggers it — a form with no submit button still submits implicitly. | The endpoint comes from a `data-api` attribute. A static build has none, so the handler stops and points at WhatsApp. No request, no fake success. `CONTACT_API=…` wires it to a hosted backend. |
| 4 | Medium | No `sitemap.xml`, `robots.txt` or `.nojekyll` in the export (the first two were Express routes). Without `.nojekyll`, Pages runs the output through Jekyll, which drops files beginning with an underscore. | All three are written by the build, against the public address. |
| 5 | Medium | `404.html` used relative links. Pages serves it for deep URLs such as `/claxon-branding/work/basil-town` — the shape of every old Express-style link — where `css/site.css` resolves a level too low and the page arrives unstyled. | `404.html` alone is built with `/claxon-branding/`-prefixed links. Both halves of the rule are tested. |

Also added: `apple-touch-icon` was missing from the export, the build takes `SITE_URL` / `BASE_PATH` / `OUT_DIR`,
and `npm run build` now exists. Nothing was deleted: all 14 case studies, 25 logos, 104 images, every route and
the whole API are unchanged, and `render.yaml` is kept dormant rather than removed.

**Deployment limitation that cannot be fixed on Pages:** `POST /api/contact` needs a Node process. On Pages the
form prepares a WhatsApp message instead, and says so. See `GITHUB-PAGES-DEPLOYMENT.md` section 3.

**Still open, unchanged by this work:** the content decisions in section 6 above (third-party packaging visible in
some Cow Nest mockups, the three unresolved spellings, the four unconfirmed services) and repository visibility,
which GitHub Pages on a free account requires to be public.
