// Static production export for GitHub Pages (no Node runtime there, so every page is pre-rendered).
//
//   node scripts/build-static.mjs                 → dist-static/, linked for https://selva-selv.github.io/claxon-branding/
//   SITE_URL=… BASE_PATH=/other/ node …           → a different host or repository name
//   WEB3FORMS_ACCESS_KEY=…                       → wire the enquiry form to Web3Forms (emails you on every submission)
//   CONTACT_API=https://api.example.com/contact   → point the enquiry form at a separately hosted backend instead
//   ARTIFACT=1 node …                             → index.html as a fragment, for the Claude artifact preview
//   OUT_DIR=/tmp/x node …                        → build somewhere else (the test suite uses this)
//
// Pages are flat files with relative links, so the export also works from a custom domain root or file://.
// 404.html is the exception: GitHub Pages serves it for deep URLs such as /claxon-branding/work/basil-town,
// where a relative link would resolve a level too low, so that one file uses BASE_PATH-prefixed links.
import fs from 'node:fs';
import path from 'node:path';
import * as v from '../src/views.js';
import { BRANDS } from '../src/content.js';

const root = path.resolve(import.meta.dirname, '..');
const out = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(root, 'dist-static');
const siteUrl = (process.env.SITE_URL || 'https://selva-selv.github.io').replace(/\/$/, '');
const base = `/${(process.env.BASE_PATH ?? '/claxon-branding/').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
// Left undefined when the variable is not set at all (not merely empty), so views.js can fall back to Web3Forms
// when a key is supplied, and to "no backend" (the form drops its submit path rather than posting into the
// void) when neither is. CONTACT_API='' (set but empty) is a deliberate "disable both" and must stay distinct
// from "unset" — the test suite relies on being able to force that.
const apiBase = 'CONTACT_API' in process.env ? process.env.CONTACT_API : undefined;
const formKey = process.env.WEB3FORMS_ACCESS_KEY || undefined;

const ctx = { static: true, siteUrl, base, apiBase, formKey };
const page = ctx;                      // normal pages link relatively
const deep = { ...ctx, absLinks: true }; // 404.html links from the repository root

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const pages = {
  'index.html': () => v.home(process.env.ARTIFACT ? { ...page, fragment: true } : page),
  'work.html': () => v.work(page),
  'brands.html': () => v.brands(page),
  'services.html': () => v.services(page),
  'studio.html': () => v.studio(page),
  'contact.html': () => v.contact(page),
  '404.html': () => v.notFound(deep),
};
for (const b of BRANDS) pages[`work-${b.slug}.html`] = () => v.caseStudy(page, b);
for (const [f, render] of Object.entries(pages)) fs.writeFileSync(path.join(out, f), render());

// Search engine files, written against the public address rather than the build machine's.
const urls = ['/', '/work', '/brands', '/services', '/studio', '/contact', ...BRANDS.map((b) => `/work/${b.slug}`)];
fs.writeFileSync(path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
    urls.map((u) => `<url><loc>${siteUrl}${base}${v.staticFile(u)}</loc></url>`).join('')}</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}${base}sitemap.xml\n`);

// Without this, GitHub Pages runs the output through Jekyll, which drops files and folders beginning with "_".
fs.writeFileSync(path.join(out, '.nojekyll'), '');

fs.cpSync(path.join(root, 'public'), out, { recursive: true });

const files = fs.readdirSync(out, { recursive: true }).filter((f) => fs.statSync(path.join(out, f)).isFile());
console.log(`${Object.keys(pages).length} pages, ${files.length} files → ${path.relative(root, out)}`);
console.log(`  base ${base}   site ${siteUrl}   enquiry API ${apiBase || (formKey ? 'Web3Forms' : '(none: WhatsApp and copy only)')}`);
