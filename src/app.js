import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { BRANDS, WALL, findBrand } from './content.js';
import * as v from './views.js';
import { PROJECT_TYPES, BUDGETS, CONTACT_METHODS } from './content.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function createApp({ dataDir = path.join(ROOT, 'data'), env = process.env } = {}) {
  const app = express();
  app.disable('x-powered-by');
  const siteUrl = (env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const ctx = { siteUrl };

  // ---- security headers ----
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    });
    next();
  });

  app.use(express.static(path.join(ROOT, 'public'), {
    maxAge: '7d',
    setHeaders: (res, p) => { if (/\.(css|js)$/.test(p)) res.set('Cache-Control', 'public, max-age=3600'); },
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
    res.json(b);
  });

  const hits = new Map(); // ip -> [timestamps]; in-memory limiter (5 enquiries / hour / IP)
  const limited = (ip) => {
    const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
    if (arr.length >= 5) { hits.set(ip, arr); return true; }
    arr.push(now); hits.set(ip, arr); return false;
  };
  api.post('/contact', (req, res) => {
    const b = req.body || {};
    const s = (x, max) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
    if (s(b.website, 200)) return res.status(201).json({ ok: true }); // honeypot: pretend success
    const msg = { name: s(b.name, 100), phone: s(b.phone, 30), email: s(b.email, 200), audience: s(b.audience, 20) === 'individual' ? 'individual' : 'business', business: s(b.business, 120), budget: BUDGETS.includes(s(b.budget, 40)) ? s(b.budget, 40) : '', via: CONTACT_METHODS.includes(s(b.via, 20)) ? s(b.via, 20) : '', project: s(b.project, 60), message: s(b.message, 2000) };
    const errors = {};
    if (!msg.name) errors.name = 'Please tell me your name.';
    const goodEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(msg.email);
    const goodPhone = msg.phone.replace(/\D/g, '').length >= 7;
    if (msg.email && !goodEmail) errors.email = 'Please enter a valid email.';
    if (!goodEmail && !goodPhone) errors.phone = 'Add a phone number or an email so I can reply.';
    if (msg.project && !PROJECT_TYPES.includes(msg.project)) errors.project = 'Choose one of the options.';
    if (msg.message.length < 10) errors.message = 'Please write at least a sentence (10+ characters).';
    if (Object.keys(errors).length) return res.status(422).json({ error: 'validation', errors });
    if (limited(req.ip)) return res.status(429).json({ error: 'rate_limited' });
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      const row = { id: crypto.randomUUID(), at: new Date().toISOString(), ...msg };
      fs.appendFileSync(path.join(dataDir, 'messages.jsonl'), JSON.stringify(row) + '\n');
      res.status(201).json({ ok: true, id: row.id });
    } catch (e) {
      console.error('contact save failed', e);
      res.status(500).json({ error: 'server_error' });
    }
  });

  api.get('/admin/messages', (req, res) => {
    const token = env.ADMIN_TOKEN;
    const got = (req.get('authorization') || '').replace(/^Bearer /, '');
    const ok = token && got.length === token.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(token));
    if (!ok) return res.status(token ? 401 : 404).json({ error: token ? 'unauthorized' : 'not_found' });
    const file = path.join(dataDir, 'messages.jsonl');
    const rows = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    res.json({ count: rows.length, messages: rows.reverse() });
  });
  api.use((req, res) => res.status(404).json({ error: 'not_found' }));
  app.use('/api', api);
  app.use((err, req, res, next) => { // bad JSON etc.
    if (req.path.startsWith('/api')) return res.status(err.status || 400).json({ error: 'bad_request' });
    console.error(err); page(res, v.notFound(ctx), 500);
  });

  app.use((req, res) => page(res, v.notFound(ctx), 404));
  return app;
}
const summary = (b) => ({ slug: b.slug, name: b.name, tagline: b.tagline, logo: `/assets/logos/${b.logo}.png`, cover: `/assets/thumbs/${b.images[0].src}`, images: b.images.length });
