> Superseded by `EXISTING-PROJECT-AUDIT.md` (audit before the redesign). Kept for history.

# Project audit

Audited: `claxon-luxury/` (this repo). Earlier standalone prototype `site/` (static, no backend) is superseded and not included.

## Existing features
- Express 4 backend (`src/app.js`), one dependency. Server-rendered pages from `src/views.js` (auto-escaping templates).
- 20 routes: Home, Work, 14 case studies, Brands (25-logo wall, filters), Services, Studio (about + FAQ), Contact, 404; `sitemap.xml`, `robots.txt`.
- API: `GET /api/health`, `/api/brands`, `/api/brands/:slug`; `POST /api/contact` (validation, honeypot, 5/hour/IP limit, JSONL storage); `GET /api/admin/messages` (bearer token, off unless `ADMIN_TOKEN` set).
- Security headers (CSP, nosniff, frame deny, referrer policy).
- B2B / B2C switch (hash + sessionStorage), per-audience copy, service order and WhatsApp message.
- WhatsApp-first contact: nav button, desktop floating button, mobile bottom bar, per-service links, form that composes a WhatsApp message (nothing sent automatically).
- Lightbox, filters, scroll reveals (visible at rest), reduced-motion support.
- Static export (`scripts/build-static.mjs`) used for the private preview link.
- 14 smoke tests (`npm test`) covering pages, assets, API, validation, rate limit, headers.

## Assets
- 104 mockup images used (of 109 photos), 25 logos cropped from the logo sheet, Claxon wordmark (resized, transparent).
- Left out on purpose: four Unique Framezz screenshots showing invented Google reviews; the Claxon identity-directions board; one video.

## Missing / not done
- No browser-based visual QA, Lighthouse or axe run yet (preview server could not be started in the authoring environment).
- No Figma file (see `FIGMA-DESIGN-SYSTEM.md`: specification only).
- Case-study narrative sections (background, challenge, direction) are NOT written: no verified text exists, and results/claims must not be invented. Layout for them is a TODO once Dilli supplies text.
- Social links: none supplied, so none shown.
- Budget ranges in the form are placeholders: confirm with Dilli.

## Technical risks / recommendations
- Rate limiter is in-memory (resets on restart; behind a proxy set `trust proxy`).
- Messages are stored on local disk only; add email/Slack delivery for production.
- Add Playwright + axe tests and a Lighthouse pass before launch.
- Images are served from the app with 7-day cache; put a CDN in front for production.
- Spelling to confirm: "Eat,and Happy", "Cow Nest" vs "Cow Next", "Trove".
- Brand colour: the logo samples as `#5a508f`; the brief suggests `#7546D8`. The site uses the logo's colour for fidelity. Decide whether to move to the brighter violet.
