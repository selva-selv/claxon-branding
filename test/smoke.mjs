import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createApp } from '../src/app.js';
import { BRANDS, WALL } from '../src/content.js';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'claxon-'));
const srv = createApp({ dataDir, env: { ADMIN_TOKEN: 'secret-token', SITE_URL: 'https://example.com' } }).listen(0);
const base = `http://127.0.0.1:${srv.address().port}`;
const get = (p, o) => fetch(base + p, o);
const post = (b) => get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
let n = 0; const ok = (m) => console.log('  ✓', m, ++n && '');
try {
  assert.equal(BRANDS.length, 14); assert.equal(WALL.length, 25);
  assert.equal(WALL.filter((w) => !w.slug).length, 11); ok('data: 14 case studies, 25 wall, 11 logo-only');
  for (const p of ['/', '/work', '/brands', '/services', '/studio', '/contact', ...BRANDS.map((b) => `/work/${b.slug}`)]) {
    const r = await get(p); assert.equal(r.status, 200, p); const t = await r.text();
    assert.match(t, /<title>.+<\/title>/); assert.ok(!t.includes('undefined'), p + ' has undefined'); }
  ok('all 20 pages return 200');
  // every asset referenced by every page exists
  const missing = [];
  for (const p of ['/', '/work', '/brands', '/services', '/studio', '/contact', ...BRANDS.map((b) => `/work/${b.slug}`)]) {
    const t = await (await get(p)).text();
    for (const m of new Set([...t.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((x) => x[1]))) if ((await get(m)).status !== 200) missing.push(m); }
  assert.deepEqual(missing, []); ok('every referenced /assets file is served');
  assert.equal((await get('/work/nope')).status, 404); assert.equal((await get('/zzz')).status, 404); ok('404s');
  const api = await (await get('/api/brands')).json(); assert.equal(api.caseStudies.length, 14); ok('GET /api/brands');
  assert.equal((await get('/api/brands/sanfx')).status, 200); assert.equal((await get('/api/brands/x')).status, 404); ok('GET /api/brands/:slug');
  assert.match(await (await get('/sitemap.xml')).text(), /https:\/\/example\.com\/work\/sanfx/); ok('sitemap');
  const good = { name: 'Asha <b>', email: 'asha@example.com', project: 'Logo and identity design', message: 'I would like a new brand identity.' };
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
  for (let i = 0; i < 6; i++) await post(good); assert.equal((await post(good)).status, 429); ok('rate limit 429');
  const bad = await get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' }); assert.equal(bad.status, 400); ok('bad JSON 400');
  const h = (await get('/')).headers; assert.ok(h.get('content-security-policy')); assert.equal(h.get('x-content-type-options'), 'nosniff'); ok('security headers');
  const home = await (await get('/')).text(); assert.ok(!home.includes('Asha <b>')); 
  console.log(`\nAll ${n} checks passed`);
} finally { srv.close(); fs.rmSync(dataDir, { recursive: true, force: true }); }
