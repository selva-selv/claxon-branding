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

**Enquiries submitted on the GitHub Pages site are not stored anywhere, because there is no server to store them.**

The form is not faked and not broken:

- All nine fields, validation and accessible error messages are exactly as on the Express site.
- **Open WhatsApp with this message** composes the full enquiry and opens WhatsApp. This is the primary route and
  it works on static hosting. Nothing is sent until you press send inside WhatsApp.
- **Copy message** puts the same text on the clipboard to paste into an email.
- The **Send through the site** button is *not rendered* on the static build, and the page says so in plain words.
- Pressing Enter in a field cannot quietly post into the void: the submit handler has no endpoint, so it points
  the visitor at WhatsApp instead. No success message is ever shown for something that was not sent.

The Express API (`POST /api/contact`, validation, honeypot, rate limit, `data/messages.jsonl`, the token-protected
admin route) is fully intact and still tested. It simply is not reachable from Pages.

**To enable real form submission later**, host the Express app somewhere that runs Node and rebuild with the
endpoint supplied:

```bash
CONTACT_API=https://your-api.example.com/api/contact npm run build
```

That restores the submit button and wires the form to that address. The hosted API must send
`Access-Control-Allow-Origin: https://selva-selv.github.io` for the browser to accept the response.
A third-party form service would work the same way. No credentials belong in the frontend either way —
`ADMIN_TOKEN` is read only by the server.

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
