# Claxon Branding — creative branding studio website

Multi-page portfolio for **Claxon Branding**, Dilli's brand identity studio in Vellore, Tamil Nadu: *Where creativity meets market impact.*
Node.js + Express, server-rendered pages, plain CSS and JavaScript. One runtime dependency (`express`). Needs Node 20 or newer.

## Run locally

```bash
npm install
npm start      # http://localhost:3000   (the PORT variable changes the port)
npm test       # 45 automated checks; they start their own temporary servers
npm run build  # static export for GitHub Pages → dist-static/ (21 pages)
npm run dev    # same site, restarts when server code changes
```

Everything has a default, so no `.env` file is needed. `cp .env.example .env` only if you want to change a setting.

## Pages

| Route | What it is |
|---|---|
| `/` | Hero with three framed projects, business / individual switch, ticker, selected work, services, process, 25-logo wall, studio intro, contact band |
| `/work` | All 14 case studies, sector filters, hover previews |
| `/work/:slug` | Case study in the brand's own colour: overview, identity (logo, palette, facts), captioned gallery with lightbox, final presentation, related work, previous and next |
| `/brands` | All 25 logos with sector filters |
| `/services` | Six services, each with the real work it is seen in; order changes for businesses and individuals |
| `/studio` | About, three habits, process, FAQ |
| `/contact` | WhatsApp, phone, email and the project form |

## API

- `GET /api/health`
- `GET /api/brands`, `GET /api/brands/:slug`
- `POST /api/contact` with `{ name, phone or email, message, audience?, business?, project?, budget?, via? }`: validated, honeypot, 5 per hour per visitor, saved to `messages.jsonl` in the data folder
- `GET /api/admin/messages`: needs the `ADMIN_TOKEN` variable and the header `Authorization: Bearer <token>`; switched off (404) when no token is set

The form works two ways: **WhatsApp** (opens WhatsApp with the message ready; nothing is sent until you press send there) and **Send through the site** (posts to `/api/contact`). The page says which one it did.

## Environment variables

| Name | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Render sets this itself |
| `SITE_URL` | `RENDER_EXTERNAL_URL`, else `http://localhost:PORT` | Address used in canonical links, share images and the sitemap |
| `DATA_DIR` | `./data` | Where enquiries are saved (`messages.jsonl`) |
| `ADMIN_TOKEN` | unset | Switches on `/api/admin/messages` |
| `TRUST_PROXY` | `1` on Render, off elsewhere | Proxy hops to trust for the visitor's IP (the enquiry limit is per visitor) |
| `INBOX_MAX_BYTES` | `5000000` | Stop saving enquiries when the file reaches this size |

No secret is ever sent to the browser. `.env` and `data/` are git-ignored.

## Deploy on GitHub Pages

The site is published free at **https://selva-selv.github.io/claxon-branding/**. GitHub Pages cannot run Node, so
`npm run build` pre-renders every page into `dist-static/` from the same templates the Express app uses — one
website, two builds, no duplicate implementation. `dist-static/` is generated and not committed; the Actions
runner builds it.

1. Make the repository **public** (GitHub Pages is free only for public repositories on a free account).
   Read `docs/GITHUB-PAGES-DEPLOYMENT.md` section 5 first — it lists what becomes visible.
2. **Settings → Pages → Build and deployment → Source → "GitHub Actions"**. Do not pick "Deploy from a branch".
3. Push to `dev` or `main` (commands below). `.github/workflows/deploy.yml` runs the tests, builds the export,
   checks it is complete and deploys it. You can also start it by hand from the Actions tab.
4. Verify the live address against the checklist in `docs/GITHUB-PAGES-DEPLOYMENT.md` section 6.

**Without extra setup, the enquiry form cannot submit on GitHub Pages**, because `POST /api/contact` needs a
running server. The form keeps all its fields and validation and composes a WhatsApp message instead; the "Send
through the site" button is not rendered and no success is ever claimed unless one of these is set up:

- **Get an email per submission (recommended, free, no server):** get a free access key at
  [web3forms.com](https://web3forms.com) and add it as the repository secret `WEB3FORMS_ACCESS_KEY`
  (Settings → Secrets and variables → Actions). The next deploy wires the form to it automatically.
- **Use this project's own API:** host `server.js` somewhere that runs Node, then rebuild with
  `CONTACT_API=https://…/api/contact npm run build` to point the form at it.

Details and trade-offs: `docs/GITHUB-PAGES-DEPLOYMENT.md` section 3.

## Deploy the Express app (optional, not currently used)

Only needed if you want the contact API reachable. `render.yaml` describes the service, so Render needs no manual settings: runtime Node, build `npm install`, start `npm start`, health check `/api/health`, `NODE_VERSION` 22, and a generated `ADMIN_TOKEN`.

1. Push the code to GitHub (commands below).
2. In the Render dashboard, connect your GitHub account. A private repository must be shared with Render's GitHub app; a public one can be deployed without that.
3. **New → Blueprint**, choose `selva-selv/claxon-branding`, choose the branch (`dev` today, or `main` after you merge), **Apply**.
   Without the Blueprint: **New → Web Service**, same repository, runtime **Node**, build command `npm install`, start command `npm start`, instance type Free, health check path `/api/health`, environment variable `NODE_VERSION` = `22`.
4. Wait for the first deploy. Render runs the build, starts the app and waits for `/api/health`.
5. Open the `https://….onrender.com` address on the service page and check `/`, `/work`, `/work/cow-nest`, `/contact` and `/api/health`.
6. Optional: add a custom domain under **Settings → Custom Domains**, then set `SITE_URL` to it.

Things to know about the free plan: the service sleeps after a period without traffic and takes a short while to wake (check Render's current plan details), and its disk is not kept across deploys, so **enquiries saved on the server are lost on redeploy**. WhatsApp is the primary channel for that reason. To keep saved enquiries, attach a persistent disk (a paid feature) and set `DATA_DIR` to its mount path, for example `/var/data`.

## Git

```bash
cd ~/Desktop/claudecode/claxon-luxury
git status
git add -A
git commit -m "Publish the site on GitHub Pages: sub-path-safe static export, deploy workflow, 45 tests"
git push origin dev          # never force-push
```

The repository currently has only `dev` (GitHub made it the default branch when it was first pushed). To keep `main` as the stable production branch, create it from `dev` on GitHub (Branches, New branch), make it the default under Settings, then merge `dev` into `main` with pull requests.

## Editing content

- Copy, sectors, summaries, palettes, services and FAQ: `src/content.js`. Services with `confirmed: false`, `TESTIMONIALS`, `SOCIALS` and `STORY` (per-project challenge and approach) stay hidden until they hold real content.
- Image descriptions (alt text and captions): `src/data/captions.json`.
- Images and logos: `python3 scripts/prepare-assets.py` rebuilds every web image from the raw files in `../dilli` (not committed); add `--json-only` to only re-order images. The committed outputs are already included.
- A copy for hosts without Node: `node scripts/build-static.mjs` writes flat files to `dist-static/`.

## Before going live: confirm with Dilli

- Spellings: "Eat,and Happy" (one mockup reads "Eat 'en' Happy"), "Cow Nest" vs "Cow next", "Trove".
- Contact details, the budget ranges in the form, and which of the hidden services are really offered.
- Several Cow Nest mockups show other companies' packaging in the background; see `docs/EXISTING-PROJECT-AUDIT.md`.
- Left out on purpose: four Unique Framezz screenshots with invented reviews, the Claxon direction board, the video.

## Documents

`docs/REFERENCE-WEBSITE-ANALYSIS.md` (the two reference sites), `docs/EXISTING-PROJECT-AUDIT.md` (the project before the redesign), `docs/CLAXON-DESIGN-SYSTEM.md`, `docs/FIGMA-DESIGN-SYSTEM.md` (specification only, no Figma file exists), `docs/DEVELOPMENT-PLAN.md`, `docs/GITHUB-PAGES-DEPLOYMENT.md` (hosting, the contact form limitation and the release steps), `docs/TEST-REPORT.md`.
