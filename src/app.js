import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { BRANDS, WALL, findBrand, PROJECT_TYPES, OTHER_SERVICE, AUDIENCES, BUDGETS, CONTACT_METHODS } from './content.js';
import * as v from './views.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Content-Security-Policy: scripts and stylesheets must be files served by this site (no inline <script> or <style>).
// style-src-attr only allows inline style="..." attributes (hero images, service order); attributes cannot run code.
const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "style-src 'self' https://fonts.googleapis.com",
  "style-src-attr 'unsafe-inline'",
  'font-src https://fonts.gstatic.com',
  "script-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const parseTrust = (x) => (x === 'true' ? true : x === 'false' ? false : /^\d+$/.test(x) ? Number(x) : x);

export function createApp({ env = process.env, dataDir = env.DATA_DIR || path.join(ROOT, 'data') } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Behind Render's proxy the visitor's IP arrives in X-Forwarded-For. Trust it only when told to
  // (Render sets RENDER=true); otherwise it could be spoofed. Without it the rate limiter would
  // see every visitor as the proxy's single IP on Render.
  app.set('trust proxy', env.TRUST_PROXY ? parseTrust(env.TRUST_PROXY) : env.RENDER ? 1 : false);
  const siteUrl = (env.SITE_URL || env.RENDER_EXTERNAL_URL || `http://localhost:${env.PORT || 3000}`).replace(/\/$/, '');
  // CSS/JS URLs carry a content hash (?v=…), so a redeploy can never leave visitors with new HTML and old styles.
  const assetFiles = ['css/site.css', 'js/site.js', 'js/boot.js'].map((f) => path.join(ROOT, 'public', f));
  let verKey = '', verVal = '';
  const assetVersion = () => { // recomputed only when a file's modified time changes
    const key = assetFiles.map((f) => fs.statSync(f).mtimeMs).join();
    if (key !== verKey) { verKey = key; verVal = crypto.createHash('sha1').update(Buffer.concat(assetFiles.map((f) => fs.readFileSync(f)))).digest('hex').slice(0, 10); }
    return verVal;
  };
  const ctx = { siteUrl, get ver() { return assetVersion(); } };
  const inboxFile = path.join(dataDir, 'messages.jsonl');
  const inboxMaxBytes = Number(env.INBOX_MAX_BYTES) || 5_000_000;

  // ---- security headers ----
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': CSP,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    });
    next();
  });

  app.use(express.static(path.join(ROOT, 'public'), {
    maxAge: '7d',
    // versioned CSS/JS never change under the same URL, so cache them for a year; unversioned ones must revalidate
    setHeaders: (res, p) => { if (/\.(css|js)$/.test(p)) res.set('Cache-Control', res.req.query.v ? 'public, max-age=31536000, immutable' : 'no-cache'); },
  }));

  // ---- pages ----
  const page = (res, html, status = 200) => res.status(status).type('html').send(html);
  app.get('/', (req, res) => page(res, v.home(ctx)));
  app.get('/work', (req, res) => page(res, v.work(ctx)));
  app.get('/work/:slug', (req, res) => {
    const b = findBrand(req.params.slug);
    if (!b) return page(res, v.notFound(ctx), 404);
    page(res, v.caseStudy(ctx, b));
  });
  app.get('/brands', (req, res) => page(res, v.brands(ctx)));
  app.get('/services', (req, res) => page(res, v.services(ctx)));
  app.get('/studio', (req, res) => page(res, v.studio(ctx)));
  app.get('/contact', (req, res) => page(res, v.contact(ctx)));

  app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`));
  app.get('/sitemap.xml', (req, res) => {
    const urls = ['/', '/work', '/brands', '/services', '/studio', '/contact', ...BRANDS.map((b) => `/work/${b.slug}`)];
    res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${siteUrl}${u}</loc></url>`).join('')}</urlset>`);
  });

  // ---- API ----
  const api = express.Router();
  api.use(express.json({ limit: '10kb' }));
  api.get('/health', (req, res) => res.json({ ok: true }));
  api.get('/brands', (req, res) => res.json({ caseStudies: BRANDS.map(summary), wall: WALL }));
  api.get('/brands/:slug', (req, res) => {
    const b = findBrand(req.params.slug);
    if (!b) return res.status(404).json({ error: 'not_found' });
    res.json(detail(b));
  });

  const WINDOW_MS = 3600e3;
  const hits = new Map(); // ip -> request times. In-memory limiter: 5 enquiries per hour per IP.
  const limited = (ip) => {
    const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
    if (arr.length >= 5) { hits.set(ip, arr); return true; }
    arr.push(now); hits.set(ip, arr); return false;
  };
  setInterval(() => { // forget IPs that have been quiet for an hour, so the map cannot grow forever
    const now = Date.now();
    for (const [ip, arr] of hits) if (!arr.some((t) => now - t < WINDOW_MS)) hits.delete(ip);
  }, 600e3).unref();

  api.post('/contact', (req, res) => {
    const b = req.body || {};
    const s = (x, max) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
    if (s(b.website, 200)) return res.status(201).json({ ok: true }); // honeypot: pretend success
    const msg = { name: s(b.name, 100), phone: s(b.phone, 30), email: s(b.email, 200), audience: AUDIENCES.some(([v]) => v === s(b.audience, 20)) ? s(b.audience, 20) : 'business', business: s(b.business, 120), budget: BUDGETS.includes(s(b.budget, 40)) ? s(b.budget, 40) : '', via: CONTACT_METHODS.includes(s(b.via, 20)) ? s(b.via, 20) : '', project: s(b.project, 60), message: s(b.message, 2000) };
    const errors = {};
    if (!msg.name) errors.name = 'Please tell me your name.';
    const goodEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(msg.email);
    const goodPhone = msg.phone.replace(/\D/g, '').length >= 7;
    if (msg.email && !goodEmail) errors.email = 'Please enter a valid email.';
    if (!goodEmail && !goodPhone) errors.phone = 'Add a phone number or an email so I can reply.';
    if (msg.project && msg.project !== OTHER_SERVICE && !PROJECT_TYPES.includes(msg.project)) errors.project = 'Choose one of the options.';
    if (msg.message.length < 10) errors.message = 'Please write at least a sentence (10+ characters).';
    if (Object.keys(errors).length) return res.status(422).json({ error: 'validation', errors });
    if (limited(req.ip)) return res.status(429).json({ error: 'rate_limited' });
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      // Safety cap so a flood of enquiries cannot fill the disk. The WhatsApp route keeps working.
      if (fs.existsSync(inboxFile) && fs.statSync(inboxFile).size > inboxMaxBytes) return res.status(503).json({ error: 'inbox_full' });
      const row = { id: crypto.randomUUID(), at: new Date().toISOString(), ...msg };
      fs.appendFileSync(inboxFile, JSON.stringify(row) + '\n');
      res.status(201).json({ ok: true, id: row.id });
    } catch (e) {
      console.error('contact save failed', e);
      res.status(500).json({ error: 'server_error' });
    }
  });

  api.get('/admin/messages', (req, res) => {
    const token = env.ADMIN_TOKEN;
    if (!token) return res.status(404).json({ error: 'not_found' }); // admin route is off unless a token is configured
    const got = Buffer.from((req.get('authorization') || '').replace(/^Bearer /, ''));
    const want = Buffer.from(token);
    if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return res.status(401).json({ error: 'unauthorized' });
    const rows = fs.existsSync(inboxFile) ? fs.readFileSync(inboxFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    res.json({ count: rows.length, messages: rows.reverse() });
  });
  api.use((req, res) => res.status(404).json({ error: 'not_found' }));
  app.use('/api', api);
  app.use((err, req, res, next) => { // bad JSON, oversized body, unexpected errors
    const status = err.status && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    if (req.path.startsWith('/api')) return res.status(status).json({ error: status === 500 ? 'server_error' : 'bad_request' });
    page(res, v.notFound(ctx), status);
  });

  app.use((req, res) => page(res, v.notFound(ctx), 404));
  return app;
}
const imgUrls = (im) => Object.fromEntries(im.sizes.map((w) => [w, `/assets/img/${im.id}-${w}.webp`]));
const summary = (b) => ({ slug: b.slug, name: b.name, tagline: b.tagline, sector: b.sector, summary: b.summary, logo: `/assets/logos/${b.logo}.webp`, cover: imgUrls(b.images[0])[640] || Object.values(imgUrls(b.images[0]))[0], images: b.images.length });
const detail = (b) => ({ ...b, logoUrl: `/assets/logos/${b.logo}.webp`, images: b.images.map((im) => ({ ...im, urls: imgUrls(im) })) });
