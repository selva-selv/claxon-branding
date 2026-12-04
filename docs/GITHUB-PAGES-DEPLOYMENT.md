# GitHub Pages deployment

How the Claxon Branding site is published for free at **https://selva-selv.github.io/claxon-branding/**, what the
static export can and cannot do, and the exact commands to release it.

Nothing in this file has been published yet. The site is not live until the steps in section 4 have been run and
section 6 has been ticked off against the real address.

---

## 1. Why there are two builds, not two websites

GitHub Pages serves files. It cannot run Node.js, so it cannot run the Express app that renders this site.

Rather than maintain a second website, the same page templates (`src/views.js`) are rendered twice:

| | Express app | Static export |
|---|---|---|
| Command | `npm start` | `npm run build` |
| Output | pages rendered per request | 21 HTML files in `dist-static/` |
| Routes | `/work/basil-town` | `work-basil-town.html` |
| Links | root-relative (`/work`) | relative (`work.html`) |
| Enquiry form | posts to `/api/contact` | no endpoint — WhatsApp and copy only (section 3) |
| Used for | local development, or a real host if one is ever added | GitHub Pages |

One set of templates, one set of content, one stylesheet, one script. There is no duplicate implementation to
keep in sync, and the Express app is untouched by any of this.

## 2. Why the links are relative, and the one exception

Project sites live at a sub-path (`/claxon-branding/`), not at the domain root. A link written `/work.html`
would resolve to `selva-selv.github.io/work.html` and 404.

Every exported page therefore links relatively (`work.html`, `css/site.css`). That makes the export work at the
repository sub-path, at a custom domain root, and from `file://` without rebuilding.

**`404.html` is the exception.** GitHub Pages serves it for any address it cannot match, including deep ones such
as `/claxon-branding/work/basil-town` — which is exactly the shape of an old link from the Express version. At
that depth a relative `css/site.css` would resolve to `/claxon-branding/work/css/site.css` and the page would
arrive unstyled. So `404.html` alone is built with `/claxon-branding/`-prefixed links. The test suite checks
both halves of this rule.

Canonical, Open Graph and sitemap URLs are always absolute and always include the sub-path.

## 3. The contact form limitation (important)

**Without extra setup, enquiries submitted on the GitHub Pages site are not stored anywhere, because there is no
server to store them.** Section 3.1 below wires up Web3Forms, a free service that removes that limitation by
emailing Dilli on every submission — no backend to host.

The form is never faked and never silently broken:

- All nine fields, validation and accessible error messages are exactly as on the Express site.
- **Open WhatsApp with this message** composes the full enquiry and opens WhatsApp. This always works on static
  hosting, with or without Web3Forms. Nothing is sent until you press send inside WhatsApp.
- **Copy message** puts the same text on the clipboard to paste into an email.
- The **Send through the site** button is rendered only when a submit endpoint exists (Web3Forms or
  `CONTACT_API`); otherwise it is *not rendered* and the page says so in plain words.
- Pressing Enter in a field cannot quietly post into the void: the submit handler has no endpoint unless one of
  the two below is configured, so with neither set it points the visitor at WhatsApp instead. No success message
  is ever shown for something that was not sent.

The Express API (`POST /api/contact`, validation, honeypot, rate limit, `data/messages.jsonl`, the token-protected
admin route) is fully intact and still tested, independent of either option below. It simply is not reachable from
Pages on its own.

### 3.1 Get an email the moment someone submits (Web3Forms, recommended)

[Web3Forms](https://web3forms.com) is free, has no submission limit on the free tier, needs no account — only an
email address — and forwards every submission straight to that inbox.

1. Go to **https://web3forms.com**, enter the email the enquiries should arrive at, and request an access key.
   The key arrives in that inbox immediately; no sign-up or password is created.
2. Add it to the repository as a secret so it never sits in a committed file:
   **Settings → Secrets and variables → Actions → New repository secret** → name `WEB3FORMS_ACCESS_KEY`, value
   the key from the email.
3. Push (or re-run the `Deploy to GitHub Pages` workflow). The build step already reads this secret
   (`.github/workflows/deploy.yml`) and passes it through automatically — no other change is needed.
4. To build and check it locally first: `WEB3FORMS_ACCESS_KEY=<key> npm run build`, then open
   `dist-static/contact.html` and confirm the **Send through the site** button is present.

**On the key itself:** Web3Forms access keys are designed to be used from the browser, the same way a site's own
public API key would be — the service's own spam and rate-limit protection sits in front of it, not secrecy
around the key. Anyone who reads the page's HTML can see it. Keeping it in an Actions secret rather than
hard-coding it in the workflow file is good hygiene (nothing sensitive sits in git history), not a security
boundary — do not read "it's a secret" as "it's protected the way `ADMIN_TOKEN` is."

Submissions arrive in your inbox with their own subject line ("New enquiry from the Claxon Branding website") and
every field the form collects. They are not saved anywhere else — if you want them in `data/messages.jsonl` too
(or need to see them in a browser later rather than only in email), that needs 3.2 as well, not instead.

**Known gap:** the form's own honeypot field (`website`, hidden from real visitors) is enforced only by this
project's own API — a Web3Forms submission skips that check and relies on Web3Forms' own spam filtering instead.

### 3.2 Enable real form submission through this project's own API

Host the Express app somewhere that runs Node, then rebuild with the endpoint supplied:

```bash
CONTACT_API=https://your-api.example.com/api/contact npm run build
```

That restores the submit button and wires the form to that address. The hosted API must send
`Access-Control-Allow-Origin: https://selva-selv.github.io` for the browser to accept the response. If both
`CONTACT_API` and `WEB3FORMS_ACCESS_KEY` are set, `CONTACT_API` wins. No credentials belong in the frontend either
way — `ADMIN_TOKEN` is read only by the server.

## 4. Publishing

### 4.1 One-time repository setup

GitHub Pages on a free account requires a **public** repository. `selva-selv/claxon-branding` is private at the
time of writing. Check and change it yourself — see section 5 first, it matters.

```bash
gh repo view selva-selv/claxon-branding --json visibility
```

Then: **Settings → Pages → Build and deployment → Source → "GitHub Actions"**, and save. Do not pick
"Deploy from a branch"; the workflow in this repository supplies the files.

### 4.2 Commit and push

The exact commands are in the final report and in `README.md`. `dist-static/` is in `.gitignore` on purpose —
the Actions runner builds it, so the repository never carries 19 MB of generated files.

### 4.3 What the workflow does

`.github/workflows/deploy.yml` runs on a push to `main` or `dev`, and can also be started by hand from the
Actions tab (**Run workflow**). It:

1. checks out the repository and installs with `npm ci`;
2. runs `npm test` — a failing test stops the deployment rather than publishing a broken site;
3. asks `actions/configure-pages` for the real site address and sub-path, so renaming the repository or moving it
   to another account needs no edit here;
4. builds `dist-static/`;
5. fails loudly if the export is not complete (21 HTML pages, `.nojekyll`, `sitemap.xml`, `robots.txt`);
6. uploads and deploys with the official Pages actions.

It uses no secrets. `GITHUB_TOKEN` is issued to the job by Actions, with the minimum permissions Pages requires
(`contents: read`, `pages: write`, `id-token: write`).

`.nojekyll` is written into the export so Pages does not run it through Jekyll, which silently drops files and
folders whose names begin with an underscore.

## 5. Before you make the repository public

Making it public exposes everything in it and in its history:

- the studio's phone number and email address (in `src/content.js` — these are published on the site anyway);
- the commit author email address, in every commit;
- all 104 brand mockup images and 25 client logos;
- several Cow Nest shelf mockups that show other companies' packaging in the background (`m031`, `m033`, `m107`,
  partly `m041`) — see `EXISTING-PROJECT-AUDIT.md` section 6;
- unresolved spellings flagged in the same section ("Eat,and Happy", "Cow Nest" vs "Cow next", "Trove").

None of that is a secret, and no credentials are in the repository — but a private repository is a different
decision from a public one, and it is yours to make. **Nothing in this project changes repository visibility.**

## 6. Verifying the deployment

A green workflow run is not proof the site works. After the run finishes:

1. Actions tab → the run is green, and the `deploy` job shows the page URL.
2. Open `https://selva-selv.github.io/claxon-branding/` — hero, navigation and images render.
3. Open `/work.html`, `/brands.html`, `/services.html`, `/studio.html`, `/contact.html` and one case study.
4. Refresh a case study directly, and try a deep URL such as `/claxon-branding/work/basil-town` — it must show the
   styled 404 page, not a bare one.
5. Browser console: no 404s for CSS, JS, fonts or images.
6. Check the work and brands filters, a lightbox, and the mobile menu at a phone width.
7. Confirm the contact page shows WhatsApp and Copy, and no "Send through the site" button.

Only after that is the site live.

## 7. Render

`render.yaml` is kept but dormant. The hosting decision is GitHub Pages; the blueprint is left in place so the
Express app can be deployed later without rebuilding the configuration, which is also the way to make the contact
API reachable (section 3). It costs nothing to keep and nothing uses it.
