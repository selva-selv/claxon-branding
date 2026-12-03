// Static copy for hosts without Node (flat files, relative links). Output: dist-static/
//   node scripts/build-static.mjs
import fs from 'node:fs'; import path from 'node:path';
import * as v from '../src/views.js';
import { BRANDS } from '../src/content.js';
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'dist-static');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const ctx = { static: true, siteUrl: '' };
const pages = { 'index.html': () => v.home({ ...ctx, fragment: true }), 'work.html': () => v.work(ctx), 'brands.html': () => v.brands(ctx),
  'services.html': () => v.services(ctx), 'studio.html': () => v.studio(ctx), 'contact.html': () => v.contact(ctx), '404.html': () => v.notFound(ctx) };
for (const b of BRANDS) pages[`work-${b.slug}.html`] = () => v.caseStudy(ctx, b);
for (const [f, r] of Object.entries(pages)) fs.writeFileSync(path.join(out, f), r());
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
console.log(Object.keys(pages).length, 'pages →', out);
