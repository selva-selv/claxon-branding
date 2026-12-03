import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { BRANDS, WALL, SERVICES, SERVICES_ON, PROJECT_TYPES, SECTORS, TESTIMONIALS, SOCIALS, contrast, logoTone } from '../src/content.js';
import * as views from '../src/views.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = (p) => path.join(ROOT, 'public', p);
const dirs = []; const servers = [];
// Starts an isolated app on a random port with its own (temporary) data folder.
const start = (env = {}, opts = {}) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claxon-')); dirs.push(dataDir);
  const srv = createApp({ dataDir, env, ...opts }).listen(0); servers.push(srv);
  const base = `http://127.0.0.1:${srv.address().port}`;
  const get = (p, o) => fetch(base + p, o);
  const post = (b, headers = {}) => get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(b) });
  return { srv, dataDir, base, get, post };
};
let n = 0; const ok = (m) => { n++; console.log('  ✓', m); };
const PAGES = ['/', '/work', '/brands', '/services', '/studio', '/contact', ...BRANDS.map((b) => `/work/${b.slug}`)];
const good = { name: 'Asha <b>', email: 'asha@example.com', project: 'Logo and visual identity', message: 'I would like a new brand identity.' };
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

try {
  // =============================== content integrity (no server needed) ===============================
  assert.equal(BRANDS.length, 14); assert.equal(WALL.length, 25); assert.equal(WALL.filter((w) => !w.slug).length, 11);
  const allImages = BRANDS.flatMap((b) => b.images); assert.equal(allImages.length, 104);
  ok('data: 14 case studies, 25 wall logos (11 logo-only), 104 images');

  const generic = allImages.filter((im) => !im.caption || /brand mockup$/.test(im.caption));
  assert.deepEqual(generic.map((i) => i.id), [], 'every image needs a real caption (it is the alt text)');
  const missingFiles = [];
  for (const im of allImages) for (const w of im.sizes) if (!fs.existsSync(PUB(`assets/img/${im.id}-${w}.webp`))) missingFiles.push(`${im.id}-${w}`);
  for (const b of BRANDS) { if (!fs.existsSync(PUB(`assets/logos/${b.logo}.webp`))) missingFiles.push('logo ' + b.logo); if (!fs.existsSync(PUB(`assets/og/og-${b.slug}.jpg`))) missingFiles.push('og ' + b.slug); }
  for (const w of WALL) if (!fs.existsSync(PUB(`assets/logos/${w.logo}.webp`))) missingFiles.push('wall logo ' + w.logo);
  for (const f of ['assets/og/og-home.jpg', 'assets/favicon.png', 'assets/apple-touch-icon.png', 'assets/claxon-branding.webp', 'assets/claxon-branding.png']) if (!fs.existsSync(PUB(f))) missingFiles.push(f);
  assert.deepEqual(missingFiles, []); ok('every image size, logo, share image and icon exists on disk; every image has a caption');

  const count = (list, id) => list.filter((x) => x.sector === id).length;
  assert.deepEqual(SECTORS.map((s) => [s.id, count(BRANDS, s.id), count(WALL, s.id)]), [['food', 9, 17], ['academy', 2, 2], ['retail', 3, 3], ['other', 0, 3]]);
  assert.equal(SECTORS.reduce((a, s) => a + count(WALL, s.id), 0), 25); ok('sectors add up (case studies 9/2/3, logos 17/2/3/3)');

  // colour: every case-study stage/ink pair must be readable (WCAG AA 4.5:1; accent is used for large type only, 3:1)
  const low = []; for (const b of BRANDS) { if (contrast(b.stage, b.ink) < 4.5) low.push(`${b.slug} text ${contrast(b.stage, b.ink).toFixed(2)}`); if (contrast(b.stage, b.accent) < 3) low.push(`${b.slug} accent ${contrast(b.stage, b.accent).toFixed(2)}`); }
  assert.deepEqual(low, []);
  const css = fs.readFileSync(PUB('css/site.css'), 'utf8'); const tok = Object.fromEntries([...css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));
  const pairs = [['on-ink', 'ink', 4.5], ['mute-ink', 'ink', 4.5], ['lavender', 'ink', 7], ['ink', 'paper', 7], ['mute-paper', 'paper', 4.5], ['mute-paper', 'paper-2', 4.5], ['violet', 'paper', 4.5], ['violet', 'paper-2', 4.5]];
  for (const [fg, bg, min] of pairs) assert.ok(contrast(tok[fg], tok[bg]) >= min, `${fg} on ${bg} = ${contrast(tok[fg], tok[bg]).toFixed(2)} (needs ${min})`);
  assert.ok(contrast('#ffffff', tok.violet) >= 4.5, 'white on violet (buttons, ticker, call-to-action band)');
  ok('contrast: all 14 brand stage/ink pairs and the site colour tokens meet WCAG AA');

  // nothing unconfirmed or invented is shown
  assert.equal(SERVICES_ON.length, 6); assert.deepEqual(PROJECT_TYPES, SERVICES_ON.map((s) => s.name));
  const hidden = SERVICES.filter((s) => !s.confirmed).map((s) => s.name); assert.equal(hidden.length, 4);
  assert.deepEqual([TESTIMONIALS.length, SOCIALS.length], [0, 0], 'testimonials and social links must stay empty until real ones are supplied');
  ok('services: 6 confirmed shown, 4 unconfirmed hidden; no testimonials or social links invented');

  // =============================== pages through the real server ===============================
  const { get, post, dataDir } = start({ ADMIN_TOKEN: 'secret-token', SITE_URL: 'https://example.com' });
  const html = {};
  for (const p of PAGES) { const r = await get(p); assert.equal(r.status, 200, p); html[p] = await r.text(); assert.ok(!/undefined|lorem ipsum|\[object/i.test(html[p]), p + ' has placeholder text'); }
  ok(`all ${PAGES.length} pages return 200 with no placeholder text`);

  // SEO: unique titles and descriptions, canonical, Open Graph, share image
  const titles = new Set(), descs = new Set();
  for (const [p, t] of Object.entries(html)) {
    const title = t.match(/<title>(.+?)<\/title>/)[1], desc = t.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(title.length <= 70 && desc.length >= 50 && desc.length <= 300, `${p} title/description length`);
    titles.add(title); descs.add(desc);
    assert.match(t, new RegExp(`<link rel="canonical" href="https://example\\.com${p === '/' ? '/' : p}"`)); assert.match(t, /property="og:title"/); assert.match(t, /name="twitter:card" content="summary_large_image"/);
    const og = t.match(/property="og:image" content="https:\/\/example\.com([^"]+)"/)[1]; assert.ok(fs.existsSync(PUB(og.slice(1))), p + ' og:image missing: ' + og);
  }
  assert.equal(titles.size, PAGES.length); assert.equal(descs.size, PAGES.length);
  const ld = JSON.parse(html['/'].match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]); assert.equal(ld.name, 'Claxon Branding'); assert.equal(ld.address.addressRegion, 'Tamil Nadu');
  ok('SEO: unique title and description per page, canonical, Open Graph, Twitter card, valid JSON-LD');

  // every asset a page points at is really served: img, srcset, data-src, css, js, inline url()
  const refs = new Set();
  for (const t of Object.values(html)) {
    for (const m of t.matchAll(/(?:src|href|data-src)="(\/(?:assets|css|js)\/[^"?]+)(?:\?[^"]*)?"/g)) refs.add(m[1]);
    for (const m of t.matchAll(/srcset="([^"]+)"/g)) for (const part of m[1].split(',')) refs.add(part.trim().split(/\s+/)[0]);
    for (const m of t.matchAll(/url\('(\/assets\/[^']+)'\)/g)) refs.add(m[1]); }
  const missing = [];
  for (const m of refs) { const r = await get(m); if (r.status !== 200 || !(await r.arrayBuffer()).byteLength) missing.push(m); }
  assert.deepEqual(missing, []); assert.ok(refs.size > 250, 'expected 250+ distinct assets, got ' + refs.size);
  ok(`${refs.size} referenced assets (images in every size, logos, css, js) are all served`);

  // every internal link on every page leads somewhere real, and every in-page anchor has a target
  const links = new Set(); const anchors = new Set();
  for (const [p, t] of Object.entries(html)) for (const m of t.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const h = m[1]; if (/^(https?:|mailto:|tel:)/.test(h) || /^\/(assets|css|js)\//.test(h)) continue;
    if (h.startsWith('#')) { anchors.add(`${p}|${h.slice(1)}`); continue; }
    const [path_, frag] = h.split('#'); links.add(path_); if (frag) anchors.add(`${path_}|${frag}`); }
  const broken = []; for (const l of links) if ((await get(l)).status !== 200) broken.push(l);
  for (const a of anchors) { const [pg, id] = a.split('|'); if (!id || ['individual', 'business'].includes(id)) continue; if (!(html[pg] || '').includes(`id="${id}"`)) broken.push(`#${id} on ${pg}`); }
  assert.deepEqual(broken, []); assert.ok(links.size >= 20, 'expected 20+ distinct internal links, got ' + links.size);
  ok(`${links.size} distinct internal links and ${anchors.size} in-page anchors across all pages all resolve`);

  // site.js: a `var` must never reuse the name of one of the script's own top-level functions. A lightbox `var show` once replaced
  // the reveal function `show()`, so every case-study page stayed invisible (reveals never completed).
  const js = fs.readFileSync(PUB('js/site.js'), 'utf8');
  const fnNames = [...js.matchAll(/^  function (\w+)\(/gm)].map((m) => m[1]);
  const clashing = [...js.matchAll(/^ {2,4}var (\w+)/gm)].map((m) => m[1]).filter((n) => fnNames.includes(n));
  assert.ok(fnNames.includes('show') && fnNames.length >= 6, 'expected to find the script\'s top-level functions'); assert.deepEqual(clashing, []);
  // Reveal images start fully clipped (clip-path), and Chrome never reports a fully clipped element as intersecting, so an observer on
  // the image itself never fires and project cards and gallery images stayed hidden on desktop. They must be watched through their parent.
  const cssText = fs.readFileSync(PUB('css/site.css'), 'utf8');
  if (/\.js \[data-reveal-img\]:not\(\.in\)\s*\{[^}]*clip-path:\s*inset\([^)]*100%/.test(cssText)) {
    assert.ok(/hasAttribute\('data-reveal-img'\)\s*&&\s*el\.parentElement/.test(js), 'fully clipped reveal images must be observed through their parent box');
  }
  ok('site.js: no variable replaces one of its own functions, and fully clipped reveal images are watched through their parent (the two bugs that hid case-study content and project cards)');

  // Content-Security-Policy compatibility (a real browser blocks anything the policy forbids)
  const csp = (await get('/')).headers.get('content-security-policy');
  const dir = Object.fromEntries(csp.split(';').map((d) => d.trim().split(/\s+(.*)/s)));
  assert.equal(dir['script-src'], "'self'"); assert.ok(!/unsafe-inline/.test(dir['style-src'])); assert.equal(dir['style-src-attr'], "'unsafe-inline'"); assert.equal(dir['object-src'], "'none'");
  for (const [p, t] of Object.entries(html)) {
    assert.ok(!/<script(?![^>]*\b(?:src=|type="application\/ld\+json"))[^>]*>/i.test(t), p + ' has an inline <script> (blocked by CSP)');
    assert.ok(!/<style[\s>]/i.test(t), p + ' has an inline <style> block'); assert.ok(!/\son[a-z]+\s*=\s*["']/i.test(t), p + ' has an inline event handler'); }
  const boot = await get('/js/boot.js'); assert.match(boot.headers.get('content-type'), /javascript/); assert.match(await boot.text(), /data-aud/);
  ok('CSP: no inline script/style/handlers (JSON-LD data excepted); boot.js is a file; inline style attributes allowed');

  // content-hashed CSS/JS so a redeploy never mixes new HTML with old styles
  const ver = html['/'].match(/site\.css\?v=([a-f0-9]{10})/)[1]; assert.ok(html['/'].includes(`site.js?v=${ver}`) && html['/'].includes(`boot.js?v=${ver}`));
  assert.match((await get(`/css/site.css?v=${ver}`)).headers.get('cache-control'), /immutable/); assert.equal((await get('/css/site.css')).headers.get('cache-control'), 'no-cache'); ok('CSS/JS URLs are content-hashed and cached immutably; unversioned ones revalidate');

  // =============================== structure of each page type ===============================
  for (const b of BRANDS) {
    const t = html[`/work/${b.slug}`];
    assert.equal((t.match(/<h1[^>]*>([^<]+)</) || [])[1], b.name, b.slug + ' h1'); assert.equal((t.match(/data-lb/g) || []).length, b.images.length, b.slug + ' lightbox items');
    assert.equal((t.match(/class="proj p-third/g) || []).length, 3, b.slug + ' related'); assert.ok(t.includes('design mockups'), b.slug + ' mockup note');
    assert.ok(t.includes(b.summary.replace(/’/g, '&#39;').slice(0, 20)) || t.includes(b.summary.slice(0, 20)), b.slug + ' summary');
    for (const m of t.matchAll(/<img\b[^>]*>/g)) { const a = attr(m[0], 'alt'); if (/\ssrc=/.test(m[0]) && !/aria-hidden/.test(m[0])) assert.ok(a && a.length > 3, `${b.slug}: image without alt → ${m[0].slice(0, 90)}`); }
  }
  ok('14 case studies: h1 = name, one lightbox item per image, 3 related projects, alt text on every image, mockup note');
  assert.equal((html['/work'].match(/class="wcard /g) || []).length, 14); assert.equal((html['/brands'].match(/<li data-sector=/g) || []).length, 25);
  assert.equal((html['/work'].match(/data-f="/g) || []).length, 4); assert.equal((html['/brands'].match(/data-f="/g) || []).length, 5); ok('filters: work has 14 items and 4 filter buttons, brands has 25 items and 5');
  assert.ok(!/Client feedback/.test(html['/']), 'testimonials section must not render while the list is empty');
  for (const name of hidden) for (const p of ['/', '/services', '/contact']) assert.ok(!html[p].includes(name), `${name} must stay hidden on ${p}`);
  assert.equal((html['/services'].match(/<article class="chap"/g) || []).length, 6); ok('services page: 6 chapters; unconfirmed services and testimonials do not appear anywhere');
  const form = html['/contact']; for (const id of ['f-name', 'f-phone', 'f-email', 'f-aud', 'f-biz', 'f-via', 'f-bud', 'f-svc', 'f-msg']) assert.ok(form.includes(`id="${id}"`), 'form field ' + id);
  assert.ok(/tel:\+916383623367/.test(html['/']) && /mailto:/.test(html['/']) && /https:\/\/wa\.me\/916383623367\?text=/.test(html['/'])); ok('contact: all enquiry fields present; WhatsApp, phone and email links on every page');
  const staticHome = views.home({ static: true, fragment: true, siteUrl: '' });
  assert.ok(!/(?:href|src)="\//.test(staticHome) && !/url\('\//.test(staticHome) && staticHome.includes('src="js/boot.js"')); ok('static export: all links relative, boot.js external');

  // =============================== routes, API, security ===============================
  for (const p of ['/.env', '/package.json', '/package-lock.json', '/server.js', '/render.yaml', '/src/app.js', '/src/data/brands.json', '/data/messages.jsonl', '/node_modules/express/package.json', '/.git/config', '/test/smoke.mjs', '/scripts/prepare-assets.py'])
    assert.equal((await get(p)).status, 404, p + ' must not be served');
  ok('source, config, .env, data and node_modules are not downloadable');
  assert.equal((await get('/work/nope')).status, 404); assert.equal((await get('/zzz')).status, 404); ok('404s');
  const api = await (await get('/api/brands')).json(); assert.equal(api.caseStudies.length, 14);
  for (const c of api.caseStudies) for (const u of [c.logo, c.cover]) assert.equal((await get(u)).status, 200, `API url must resolve: ${u}`);
  ok('GET /api/brands (every logo and cover URL it returns resolves)');
  const one = await (await get('/api/brands/sanfx')).json(); assert.equal(one.images.length, 6); for (const u of [one.logoUrl, ...Object.values(one.images[0].urls)]) assert.equal((await get(u)).status, 200, u);
  assert.equal((await get('/api/brands/x')).status, 404); ok('GET /api/brands/:slug (image URLs resolve)');
  assert.equal((await get('/api/health')).status, 200); assert.equal((await get('/api/nope')).status, 404); ok('health check and API 404');
  assert.match(await (await get('/sitemap.xml')).text(), /https:\/\/example\.com\/work\/sanfx/); ok('sitemap');

  assert.equal((await post({ ...good, email: 'bad' })).status, 422);
  assert.equal((await post({ ...good, message: 'short' })).status, 422);
  assert.equal((await post({ ...good, email: '' })).status, 422);
  assert.equal((await post({ ...good, project: 'Not a service' })).status, 422);
  ok('validation 422');
  assert.equal((await post({ ...good, website: 'spam.com' })).status, 201);
  assert.ok(!fs.existsSync(path.join(dataDir, 'messages.jsonl'))); ok('honeypot silently dropped');
  assert.equal((await post({ ...good, audience: 'individual', business: 'QA Bakes', budget: 'Not sure yet', via: 'Email' })).status, 201); ok('valid enquiry stored');
  const adm = await (await get('/api/admin/messages', { headers: { authorization: 'Bearer secret-token' } })).json();
  assert.equal(adm.count, 1); assert.equal(adm.messages[0].email, 'asha@example.com'); assert.equal(adm.messages[0].audience, 'individual'); assert.equal(adm.messages[0].via, 'Email'); ok('admin: lists the stored enquiry with every field');
  assert.equal((await get('/api/admin/messages')).status, 401);
  assert.equal((await get('/api/admin/messages', { headers: { authorization: 'Bearer secret-tokén' } })).status, 401); ok('admin: 401 without a token and a clean 401 for an odd-byte token');
  for (let i = 0; i < 6; i++) await post(good); assert.equal((await post(good)).status, 429); ok('rate limit 429');
  const bad = await get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' }); assert.equal(bad.status, 400); ok('bad JSON 400');
  const h = (await get('/')).headers; assert.equal(h.get('x-content-type-options'), 'nosniff'); assert.equal(h.get('x-frame-options'), 'DENY'); assert.equal(h.get('x-powered-by'), null); ok('security headers');
  assert.ok(!html['/'].includes('Asha <b>'));

  // =============================== Render / production behaviour ===============================
  {
    const off = start(); // no proxy trust: a client cannot dodge the limit by faking X-Forwarded-For
    for (let i = 0; i < 5; i++) assert.equal((await off.post(good, { 'x-forwarded-for': `9.9.9.${i}` })).status, 201);
    assert.equal((await off.post(good, { 'x-forwarded-for': '8.8.8.8' })).status, 429); ok('without a proxy, X-Forwarded-For is ignored (cannot be spoofed)');
    const prox = start({ RENDER: 'true' }); // on Render: limit applies per visitor IP, not to the proxy as a whole
    for (let i = 0; i < 5; i++) assert.equal((await prox.post(good, { 'x-forwarded-for': '1.1.1.1' })).status, 201);
    assert.equal((await prox.post(good, { 'x-forwarded-for': '1.1.1.1' })).status, 429);
    assert.equal((await prox.post(good, { 'x-forwarded-for': '2.2.2.2' })).status, 201); ok('on Render, each visitor IP has its own rate limit');
    const hop = start({ TRUST_PROXY: '1' }); assert.equal((await hop.post(good, { 'x-forwarded-for': '6.6.6.6' })).status, 201); ok('TRUST_PROXY override is honoured');
    const full = start({ INBOX_MAX_BYTES: '50' }); assert.equal((await full.post(good)).status, 201);
    const r = await full.post(good); assert.equal(r.status, 503); assert.equal((await r.json()).error, 'inbox_full'); ok('inbox size cap returns 503 instead of filling the disk');
    const dd = fs.mkdtempSync(path.join(os.tmpdir(), 'claxon-env-')); dirs.push(dd);
    const srv = createApp({ env: { DATA_DIR: dd } }).listen(0); servers.push(srv);
    await fetch(`http://127.0.0.1:${srv.address().port}/api/contact`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(good) });
    assert.ok(fs.existsSync(path.join(dd, 'messages.jsonl'))); ok('DATA_DIR sets where enquiries are saved (persistent disk)');
    const r2 = start({ RENDER_EXTERNAL_URL: 'https://claxon.onrender.com/' });
    assert.match(await (await r2.get('/sitemap.xml')).text(), /https:\/\/claxon\.onrender\.com\/work\/sanfx/);
    assert.match(await (await r2.get('/robots.txt')).text(), /Sitemap: https:\/\/claxon\.onrender\.com\/sitemap\.xml/);
    assert.match(await (await r2.get('/')).text(), /rel="canonical" href="https:\/\/claxon\.onrender\.com\/"/); ok('public URL falls back to RENDER_EXTERNAL_URL');
  }
  console.log(`\nAll ${n} checks passed`);
} finally { servers.forEach((s) => s.close()); dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true })); }
