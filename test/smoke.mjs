import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createApp } from '../src/app.js';
import { BRANDS, WALL } from '../src/content.js';
import * as views from '../src/views.js';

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
const good = { name: 'Asha <b>', email: 'asha@example.com', project: 'Logo and identity design', message: 'I would like a new brand identity.' };

try {
  const { get, post, dataDir } = start({ ADMIN_TOKEN: 'secret-token', SITE_URL: 'https://example.com' });

  // ---- content and pages ----
  assert.equal(BRANDS.length, 14); assert.equal(WALL.length, 25);
  assert.equal(WALL.filter((w) => !w.slug).length, 11); ok('data: 14 case studies, 25 wall, 11 logo-only');
  const html = {};
  for (const p of PAGES) {
    const r = await get(p); assert.equal(r.status, 200, p); const t = await r.text(); html[p] = t;
    assert.match(t, /<title>.+<\/title>/); assert.ok(!t.includes('undefined'), p + ' has undefined'); }
  ok(`all ${PAGES.length} pages return 200`);

  // ---- every asset a page points at is really served (img, css, js, inline hero url()) ----
  const refs = new Set();
  for (const t of Object.values(html)) {
    for (const m of t.matchAll(/(?:src|href)="(\/(?:assets|css|js)\/[^"]+)"/g)) refs.add(m[1]);
    for (const m of t.matchAll(/url\('(\/assets\/[^']+)'\)/g)) refs.add(m[1]); }
  const missing = [];
  for (const m of refs) { const r = await get(m); if (r.status !== 200 || !(await r.arrayBuffer()).byteLength) missing.push(m); }
  assert.deepEqual(missing, []); assert.ok(refs.size > 150, 'expected 150+ distinct assets, got ' + refs.size);
  ok(`${refs.size} referenced assets (images, logos, css, js, hero backgrounds) are all served`);

  // ---- Content-Security-Policy compatibility (a real browser blocks anything the policy forbids) ----
  const csp = (await get('/')).headers.get('content-security-policy');
  const dir = Object.fromEntries(csp.split(';').map((d) => d.trim().split(/\s+(.*)/s)));
  assert.equal(dir['script-src'], "'self'"); assert.ok(!/unsafe-inline/.test(dir['style-src']));
  assert.equal(dir['style-src-attr'], "'unsafe-inline'"); assert.equal(dir['object-src'], "'none'");
  for (const [p, t] of Object.entries(html)) {
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(t), p + ' has an inline <script> (blocked by CSP)');
    assert.ok(!/<style[\s>]/i.test(t), p + ' has an inline <style> block (blocked by CSP)');
    assert.ok(!/\son[a-z]+\s*=\s*["']/i.test(t), p + ' has an inline event handler (blocked by CSP)'); }
  const boot = await get('/js/boot.js'); assert.match(boot.headers.get('content-type'), /javascript/);
  assert.match(await boot.text(), /data-aud/); assert.match(html['/'], /<script src="\/js\/boot\.js"><\/script>/);
  ok('CSP: no inline script/style/handlers; boot.js is an external file; inline style attributes allowed');
  const staticHome = views.home({ static: true, fragment: true, siteUrl: '' });
  assert.match(staticHome, /src="js\/boot\.js"/); assert.ok(!/<script(?![^>]*\bsrc=)/.test(staticHome)); ok('static export uses relative boot.js');

  // ---- private files are never served ----
  for (const p of ['/.env', '/package.json', '/package-lock.json', '/server.js', '/render.yaml', '/src/app.js', '/src/data/brands.json', '/data/messages.jsonl', '/node_modules/express/package.json', '/.git/config', '/test/smoke.mjs'])
    assert.equal((await get(p)).status, 404, p + ' must not be served');
  ok('source, config, .env, data and node_modules are not downloadable');

  assert.equal((await get('/work/nope')).status, 404); assert.equal((await get('/zzz')).status, 404); ok('404s');
  const api = await (await get('/api/brands')).json(); assert.equal(api.caseStudies.length, 14); ok('GET /api/brands');
  assert.equal((await get('/api/brands/sanfx')).status, 200); assert.equal((await get('/api/brands/x')).status, 404); ok('GET /api/brands/:slug');
  assert.equal((await get('/api/health')).status, 200); assert.equal((await get('/api/nope')).status, 404); ok('health check and API 404');
  assert.match(await (await get('/sitemap.xml')).text(), /https:\/\/example\.com\/work\/sanfx/); ok('sitemap');

  // ---- enquiry API ----
  assert.equal((await post({ ...good, email: 'bad' })).status, 422);
  assert.equal((await post({ ...good, message: 'short' })).status, 422);
  assert.equal((await post({ ...good, email: '' })).status, 422);
  ok('validation 422');
  assert.equal((await post({ ...good, website: 'spam.com' })).status, 201);
  assert.ok(!fs.existsSync(path.join(dataDir, 'messages.jsonl'))); ok('honeypot silently dropped');
  assert.equal((await post(good)).status, 201); ok('valid enquiry stored');
  assert.equal((await get('/api/admin/messages')).status, 401);
  const adm = await (await get('/api/admin/messages', { headers: { authorization: 'Bearer secret-token' } })).json();
  assert.equal(adm.count, 1); assert.equal(adm.messages[0].email, 'asha@example.com'); ok('admin: 401 without token, lists with token');
  assert.equal((await get('/api/admin/messages', { headers: { authorization: 'Bearer secret-tokén' } })).status, 401); ok('admin: odd-byte token is a clean 401, not an error');
  for (let i = 0; i < 6; i++) await post(good); assert.equal((await post(good)).status, 429); ok('rate limit 429');
  const bad = await get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' }); assert.equal(bad.status, 400); ok('bad JSON 400');
  const h = (await get('/')).headers; assert.equal(h.get('x-content-type-options'), 'nosniff'); assert.equal(h.get('x-frame-options'), 'DENY'); assert.equal(h.get('x-powered-by'), null); ok('security headers');
  assert.ok(!html['/'].includes('Asha <b>'));

  // ---- Render / production behaviour ----
  {
    const off = start(); // no proxy trust: a client cannot dodge the limit by faking X-Forwarded-For
    for (let i = 0; i < 5; i++) assert.equal((await off.post(good, { 'x-forwarded-for': `9.9.9.${i}` })).status, 201);
    assert.equal((await off.post(good, { 'x-forwarded-for': '8.8.8.8' })).status, 429); ok('without a proxy, X-Forwarded-For is ignored (cannot be spoofed)');
    const prox = start({ RENDER: 'true' }); // on Render: limit applies per visitor IP, not to the proxy as a whole
    for (let i = 0; i < 5; i++) assert.equal((await prox.post(good, { 'x-forwarded-for': '1.1.1.1' })).status, 201);
    assert.equal((await prox.post(good, { 'x-forwarded-for': '1.1.1.1' })).status, 429);
    assert.equal((await prox.post(good, { 'x-forwarded-for': '2.2.2.2' })).status, 201); ok('on Render, each visitor IP has its own rate limit');
    const hop = start({ TRUST_PROXY: '1' });
    assert.equal((await hop.post(good, { 'x-forwarded-for': '6.6.6.6' })).status, 201); ok('TRUST_PROXY override is honoured');
  }
  {
    const full = start({ INBOX_MAX_BYTES: '50' });
    assert.equal((await full.post(good)).status, 201);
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
