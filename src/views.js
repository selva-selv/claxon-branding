import {
  BRANDS, WALL, SITE, CONTACT, WA_BASE, SERVICES_ON, PROJECT_TYPES, OTHER_SERVICE, AUDIENCES, PROCESS, PHILOSOPHY, FAQ, ABOUT, CTA, BUDGETS, CONTACT_METHODS,
  SECTORS, sectorLabel, FEATURED, HERO_FRAMES, TICKER, STATS, TESTIMONIALS, SOCIALS, STORY, relatedTo, findBrand, findImage, logoTone,
} from './content.js';

// ---- tiny auto-escaping template helper ----
class Raw { constructor(s) { this.s = s; } }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : v == null || v === false ? '' : esc(v));
export const html = (s, ...vals) => new Raw(s.reduce((a, x, i) => a + x + (i < vals.length ? out(vals[i]) : ''), ''));
const raw = (s) => new Raw(s);

const pad = (n) => String(n + 1).padStart(2, '0');
const WA = (text = WA_BASE) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
const MOCK_NOTE = 'Signs, packs and scenes are design mockups.';
const ARROW = raw('<svg class="arr" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>');

// URL mapper. Server mode keeps root paths. Static mode writes flat files and links to them relatively, so the
// same export works at a repository subpath (…/claxon-branding/), at a custom domain root, and from file://.
// ctx.base forces that prefix instead. Only 404.html needs it: GitHub Pages serves that one file for deep URLs
// such as /claxon-branding/work/basil-town, where a relative link would resolve a level too low.
export const staticFile = (p) => (p === '/' ? 'index.html'
  : /^\/(assets|css|js)\//.test(p) ? p.slice(1)
  : p.slice(1).replace(/\//g, '-') + '.html');
// ctx.base is always the public prefix (used for canonical and Open Graph); ctx.absLinks decides whether the
// page's own links carry it. Only 404.html sets absLinks.
const mk = (ctx) => (p) => (ctx.static ? (ctx.absLinks ? ctx.base : '') + staticFile(p) : p);
// Absolute URL for canonical, Open Graph and sitemap entries. Empty when no site address is configured
// (the artifact fragment build), because a half-formed absolute URL is worse than none.
const absUrl = (ctx, p) => (ctx.siteUrl ? ctx.siteUrl + (ctx.static ? (ctx.base || '/') + staticFile(p) : p) : '');

const NAV = [['/work', 'Work'], ['/brands', 'Brands'], ['/services', 'Services'], ['/studio', 'Studio'], ['/contact', 'Contact']];
const both = (b, c) => html`<span data-aud="b2b">${b}</span><span data-aud="b2c">${c}</span>`;

// ---- images: responsive WebP sets (see scripts/prepare-assets.py) ----
const top = (im) => im.sizes[im.sizes.length - 1];
const imgUrl = (L, im, w = top(im)) => L(`/assets/img/${im.id}-${w}.webp`);
function pic(L, im, { sizes = '100vw', alt, eager = false, cls = '' } = {}) {
  const mid = im.sizes.includes(1200) ? 1200 : top(im);
  const srcset = im.sizes.map((w) => `${imgUrl(L, im, w)} ${w}w`).join(', ');
  return html`<img${cls ? html` class="${cls}"` : ''} src="${imgUrl(L, im, mid)}" srcset="${srcset}" sizes="${sizes}" width="${im.w}" height="${im.h}" alt="${alt ?? im.caption}" ${eager ? raw('fetchpriority="high"') : raw('loading="lazy"')} decoding="async">`;
}
const logoImg = (L, o, cls = '') => html`<img${cls ? html` class="${cls}"` : ''} src="${L(`/assets/logos/${o.logo}.webp`)}" width="${o.lw}" height="${o.lh}" alt="${o.name} logo" loading="lazy" decoding="async">`;

// ---- page shell ----
function layout(ctx, { title, desc, path = '/', body, bodyClass = '', image, ldjson }) {
  const L = mk(ctx);
  const V = (p) => (ctx.ver && !ctx.static ? `${L(p)}?v=${ctx.ver}` : L(p)); // content-hashed URL for CSS/JS
  const full = title === SITE.name ? `${SITE.name} — brand identity studio` : `${title} — ${SITE.name}`;
  const self = absUrl(ctx, path), og = absUrl(ctx, image || '/assets/og/og-home.jpg');
  const cur = (h) => path === h || (h === '/work' && path.startsWith('/work'));
  const inner = html`<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav><a class="logo" href="${L('/')}" aria-label="${SITE.name} — home"><img src="${L('/assets/claxon-branding.webp')}" alt="${SITE.name}" width="1200" height="227"></a>
<nav class="nav-links" id="menu" aria-label="Main">${NAV.map(([h, l]) => html`<a href="${L(h)}"${cur(h) ? raw(' aria-current="page"') : ''}>${l}</a>`)}<a class="nav-wa wa" href="${WA()}" target="_blank" rel="noopener">WhatsApp</a>
<div class="menu-contact"><span class="sel">${CONTACT.phone}</span><span class="sel">${CONTACT.email}</span><span>${CONTACT.place}</span></div></nav>
<button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button></header>
<main id="main">${body}</main>
<footer class="foot on-ink"><div class="wrap">
<a class="foot-mark" href="${L('/')}" aria-label="${SITE.name} — home"><img src="${L('/assets/claxon-branding.webp')}" alt="${SITE.name}" width="1200" height="227" loading="lazy"></a>
<div class="foot-grid"><nav aria-label="Footer">${NAV.map(([h, l]) => html`<a href="${L(h)}">${l}</a>`)}</nav>
<div class="foot-contact"><a class="wa" href="${WA()}" target="_blank" rel="noopener">WhatsApp ${CONTACT.phone}</a><span class="sel">${CONTACT.phone}</span><span class="sel">${CONTACT.email}</span><span class="mute">${CONTACT.place}</span></div>
${SOCIALS.length ? html`<ul class="foot-social">${SOCIALS.map((s) => html`<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`)}</ul>` : ''}</div>
<p class="foot-copy mute">© ${new Date().getFullYear()} ${SITE.name}. Brand identities by ${SITE.designer}, ${CONTACT.place}.</p></div></footer>
<div class="bar" role="group" aria-label="Contact"><a class="wa" href="${WA()}" target="_blank" rel="noopener">WhatsApp</a><a href="tel:${CONTACT.tel}">Call</a><a href="mailto:${CONTACT.email}">Email</a></div>
<a class="wa-float wa" href="${WA()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">WhatsApp</a>
<div id="lb" hidden role="dialog" aria-modal="true" aria-label="Image viewer"><button class="x" aria-label="Close">×</button><button class="p" aria-label="Previous image">‹</button><figure><img alt=""><figcaption class="cap"></figcaption></figure><button class="n" aria-label="Next image">›</button></div>`;
  const head = html`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${ctx.static ? raw('<meta name="claude:viewport-fit-sides" content="cover">') : ''}
<title>${full}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#0b0a0f">
<link rel="icon" type="image/png" href="${L('/assets/favicon.png')}"><link rel="apple-touch-icon" href="${L('/assets/apple-touch-icon.png')}">
${self ? html`<link rel="canonical" href="${self}">
<meta property="og:site_name" content="${SITE.name}"><meta property="og:type" content="website"><meta property="og:url" content="${self}"><meta property="og:title" content="${full}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${full}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${og}">` : ''}
${ldjson && self ? raw(`<script type="application/ld+json">${JSON.stringify(ldjson).replace(/</g, '\\u003c')}</script>`) : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Instrument+Serif:ital@0;1&display=swap">
<link rel="stylesheet" href="${V('/css/site.css')}">
<script src="${V('/js/boot.js')}"></script>`;
  const tail = html`<script src="${V('/js/site.js')}" defer></script>`;
  const cls = `${bodyClass}${ctx.static ? ' static' : ''}`;
  if (ctx.fragment) return html`${head}<div class="site ${cls}">${inner}</div>${tail}`.s; // artifact main page: the skeleton wraps it
  return '<!doctype html>' + html`<html lang="en"><head>${head}</head><body class="${cls}">${inner}${tail}</body></html>`.s;
}

// ---- shared pieces ----
const secHead = (eyebrow, title, lead, link) => html`<header class="sec-head"><p class="eyebrow" data-reveal>${eyebrow}</p><h2 class="h2" data-split>${title}</h2>${lead ? html`<p class="sec-lead" data-reveal>${lead}</p>` : ''}${link ? html`<a class="link-arrow" href="${link[0]}" data-reveal>${link[1]} ${ARROW}</a>` : ''}</header>`;

const audSwitch = html`<div class="aud" role="group" aria-label="Who is this for?"><button type="button" data-set="business">For businesses</button><button type="button" data-set="individual">For individuals and home businesses</button></div>`;
const ctaPair = (L) => html`<div class="cta"><a class="btn" href="${L('/contact')}">${both(CTA.business.primary, CTA.individual.primary)} ${ARROW}</a><a class="btn ghost wa" href="${WA()}" target="_blank" rel="noopener">${both(CTA.business.secondary, CTA.individual.secondary)}</a></div>`;

const projCard = (L, b, variant, sizes) => {
  const im = b.images[0];
  return html`<a class="proj ${variant}" href="${L('/work/' + b.slug)}" data-reveal>
<span class="proj-media" style="--c:${im.c}" data-reveal-img>${pic(L, im, { sizes })}<span class="proj-view">View case study ${ARROW}</span></span>
<span class="proj-meta"><span class="proj-name">${b.name}</span><span class="proj-kind">${b.kind} · ${b.tags.slice(0, 3).join(', ')}</span></span></a>`;
};

const processSteps = html`<ol class="steps">${PROCESS.map(([t, d], i) => html`<li data-reveal><b>${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`)}</ol>`;

const wallGrid = (L, { filters = false } = {}) => html`<ul class="wall"${filters ? raw(' data-filter-scope') : ''}>${WALL.map((w) => html`<li data-sector="${w.sector}" data-reveal>${w.slug
  ? html`<a class="cell has" href="${L('/work/' + w.slug)}">${logoImg(L, w)}<span class="cell-name">${w.name}</span><span class="cell-more">Case study ${ARROW}</span></a>`
  : html`<div class="cell">${logoImg(L, w)}<span class="cell-name">${w.name}</span><span class="cell-more mute">Logo</span></div>`}</li>`)}</ul>`;

const filterBar = (items, total, label) => html`<div class="filters" role="group" aria-label="${label}"><button type="button" class="on" aria-pressed="true" data-f="all">All <sup>${total}</sup></button>${items.map(([id, name, n]) => html`<button type="button" aria-pressed="false" data-f="${id}">${name} <sup>${n}</sup></button>`)}</div>`;
const countBy = (list) => SECTORS.map((s) => [s.id, s.label, list.filter((x) => x.sector === s.id).length]).filter((x) => x[2]);

const contactStrip = (L, heading = html`Have a brand to build or <em>refresh?</em>`) => html`<section class="cta-band on-violet"><div class="wrap cta-grid">
<div><p class="eyebrow" data-reveal>Talk to Claxon</p><h2 class="h2" data-split>${heading}</h2><p class="sec-lead" data-reveal>Send a short note about your business and what you need. WhatsApp is the quickest way, and phone and email work too.</p></div>
<ul class="methods" data-reveal><li><span>WhatsApp</span><a class="wa" href="${WA()}" target="_blank" rel="noopener">${CONTACT.phone}</a></li><li><span>Phone</span><b class="sel">${CONTACT.phone}</b></li><li><span>Email</span><b class="sel">${CONTACT.email}</b></li><li><span>Project form</span><a href="${L('/contact')}">Describe your project ${ARROW}</a></li></ul></div></section>`;

const pageHead = (eyebrow, title, lead, extra = '') => html`<section class="page-head on-ink"><div class="wrap"><p class="eyebrow">${eyebrow}</p><h1 class="display" data-split>${title}</h1>${lead ? html`<p class="lead">${lead}</p>` : ''}${extra}</div></section>`;

// ---- HOME ----
export const home = (ctx) => {
  const L = mk(ctx);
  const frames = HERO_FRAMES.map(([slug, id, label], i) => {
    const b = findBrand(slug), im = findImage(slug, id);
    return html`<a class="frame f${i + 1}" href="${L('/work/' + slug)}" data-speed="${[0.07, 0.14, 0.04][i]}"><span class="frame-img" style="--c:${im.c}" data-reveal-img>${pic(L, im, { sizes: '(min-width: 1000px) 28vw, 60vw', eager: true })}</span><span class="frame-tag">${b.name} <i>${label}</i></span></a>`;
  });
  const wide = ['p-lg', 'p-sm', 'p-sm', 'p-lg', 'p-half', 'p-half'];
  const sizes = { 'p-lg': '(min-width: 1000px) 58vw, 100vw', 'p-sm': '(min-width: 1000px) 38vw, 100vw', 'p-half': '(min-width: 1000px) 48vw, 100vw' };
  return layout(ctx, {
    title: SITE.name, path: '/', desc: SITE.description, ldjson: {
      '@context': 'https://schema.org', '@type': 'ProfessionalService', name: SITE.name, url: ctx.siteUrl, logo: `${ctx.siteUrl}/assets/claxon-branding.png`, description: SITE.description,
      telephone: CONTACT.phone, email: CONTACT.email, address: { '@type': 'PostalAddress', addressLocality: 'Vellore', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
    },
    body: html`
<section class="hero on-ink"><div class="wrap hero-grid">
<div class="hero-copy"><p class="eyebrow">Brand identity studio · Vellore, Tamil Nadu</p>
<h1 class="display" data-split data-now>Where <em>creativity</em> meets market impact.</h1>
<p class="lead">${both('Identity, packaging and signage that stay consistent from the shopfront to the menu.', 'A clear logo and a simple brand kit for founders, home businesses and creators who are just starting out.')}</p>
<div class="hero-actions">${audSwitch}${ctaPair(L)}</div></div>
<div class="hero-visual">${frames}</div></div>
<div class="wrap"><dl class="stats">${STATS.map(([n, t]) => html`<div><dt>${n}</dt><dd>${t}</dd></div>`)}</dl></div></section>
<section class="ticker" aria-label="What Claxon designs"><div class="ticker-track">${[0, 1].map((k) => html`<ul${k ? raw(' aria-hidden="true"') : ''}>${TICKER.map((t) => html`<li>${t}</li>`)}</ul>`)}</div></section>
<section class="section on-paper" id="work"><div class="wrap">
${secHead('Selected work', html`Identities with a <em>presence.</em>`, 'Each project shows the identity where customers meet it: on the sign, the pack, the menu and the screen.', [L('/work'), `All ${BRANDS.length} case studies`])}
<div class="proj-grid">${FEATURED.map((slug, i) => projCard(L, findBrand(slug), wide[i], sizes[wide[i]]))}</div>
<p class="mock-note">${MOCK_NOTE}</p></div></section>
<section class="section on-ink"><div class="wrap">
${secHead('Services', html`What Claxon can do for <em>your business.</em>`, 'One designer for the whole brand, so the logo, the pack and the shopfront all agree.', [L('/services'), 'Explore services'])}
<ul class="svc-list">${SERVICES_ON.map((s) => html`<li data-reveal><a class="svc-row" href="${L('/services')}#${s.id}"><h3>${s.name}</h3><p>${s.text}</p>${ARROW}</a></li>`)}</ul></div></section>
<section class="section on-paper"><div class="wrap">
${secHead('Process', html`How a project <em>runs.</em>`, '', [L('/studio'), 'About the studio'])}${processSteps}</div></section>
<section class="section on-paper2"><div class="wrap">
${secHead('Brands designed', html`${WALL.length} brands, <em>one studio.</em>`, `Fourteen have full case studies. The other ${WALL.length - BRANDS.length} are shown as logos.`, [L('/brands'), 'See every brand'])}${wallGrid(L)}</div></section>
${TESTIMONIALS.length ? html`<section class="section on-ink"><div class="wrap">${secHead('Client feedback', html`In their <em>words.</em>`, '')}<div class="quotes">${TESTIMONIALS.map((t) => html`<figure data-reveal><blockquote>${t.quote}</blockquote><figcaption>${t.name}${t.role ? `, ${t.role}` : ''}</figcaption></figure>`)}</div></div></section>` : ''}
<section class="section on-ink studio-intro"><div class="wrap studio-grid">
<div><p class="eyebrow" data-reveal>The studio</p><h2 class="h2" data-split>Start with the business, <em>then design.</em></h2></div>
<div data-reveal><p class="sec-lead">${ABOUT.paras[0]}</p><a class="link-arrow" href="${L('/studio')}">Meet the studio ${ARROW}</a></div></div></section>
${contactStrip(L)}`,
  });
};

// ---- WORK ----
export const work = (ctx) => {
  const L = mk(ctx);
  const spans = ['w-7', 'w-5', 'w-5', 'w-7', 'w-6', 'w-6'];
  const cards = BRANDS.map((b, i) => {
    const im = b.images[0], alt = b.images[1];
    return html`<li class="wcard ${spans[i % spans.length]}" data-sector="${b.sector}"><a href="${L('/work/' + b.slug)}">
<span class="wcard-media" style="--c:${im.c}">${pic(L, im, { sizes: '(min-width: 1000px) 55vw, 100vw' })}${alt ? html`<img class="wcard-alt" alt="" aria-hidden="true" width="${alt.w}" height="${alt.h}" data-src="${imgUrl(L, alt, alt.sizes.includes(1200) ? 1200 : top(alt))}">` : ''}<span class="proj-view">View case study ${ARROW}</span></span>
<span class="proj-meta"><span class="idx">${pad(b.n)}</span><span class="proj-name">${b.name}</span><span class="proj-kind">${b.tagline ? b.tagline : b.kind}</span><span class="proj-tags">${b.tags.slice(0, 3).map((t) => html`<i>${t}</i>`)}<i class="sector">${sectorLabel(b.sector)}</i></span></span></a></li>`;
  });
  return layout(ctx, {
    title: 'Work', path: '/work', desc: `${BRANDS.length} brand identity case studies by ${SITE.designer} at ${SITE.name}: packaging, signage and visual identity for food, academy, retail and creative brands.`,
    body: html`${pageHead('Case studies', html`Selected <em>work</em>`, `${BRANDS.length} brand identities, each shown where customers meet it.`, filterBar(countBy(BRANDS), BRANDS.length, 'Filter case studies by sector'))}
<section class="section on-paper work-section"><div class="wrap">
<p class="filter-status" role="status" aria-live="polite" data-status>Showing all ${BRANDS.length} case studies</p>
<ul class="work-grid" data-filter-scope data-noun="case studies">${cards}</ul><p class="mock-note">${MOCK_NOTE}</p></div></section>${contactStrip(L)}`,
  });
};

// ---- CASE STUDY ----
export const caseStudy = (ctx, b) => {
  const L = mk(ctx);
  const [cover, ...rest] = b.images;
  const rel = relatedTo(b), prev = BRANDS[(b.n - 1 + BRANDS.length) % BRANDS.length], next = BRANDS[(b.n + 1) % BRANDS.length];
  const story = STORY[b.slug];
  const tone = logoTone(b.stage);
  const plateImg = b.plate ? findImage(b.slug, b.plate) : null;
  const wideAt = new Set([0, 7, 14]);
  const shots = rest.map((m, k) => html`<figure class="shot${wideAt.has(k) && m.w >= m.h ? ' wide' : ''}"><a href="${imgUrl(L, m)}" data-lb data-cap="${m.caption}" style="--c:${m.c}" data-reveal-img>${pic(L, m, { sizes: '(min-width: 1000px) 46vw, 100vw' })}</a><figcaption>${m.caption}</figcaption></figure>`);
  return layout(ctx, {
    title: b.name, path: `/work/${b.slug}`, image: `/assets/og/og-${b.slug}.jpg`, bodyClass: tone === 'dark' ? 'case nav-dark' : 'case',
    desc: `${b.name}: ${b.summary} Brand identity case study by ${SITE.designer} at ${SITE.name}.`,
    body: html`<article class="cs" style="--b-stage:${b.stage};--b-ink:${b.ink};--b-accent:${b.accent}">
<section class="cs-hero"><div class="wrap cs-hero-grid">
<div class="cs-title"><p class="eyebrow">Case study ${pad(b.n)} of ${BRANDS.length} · ${sectorLabel(b.sector)}</p>
<h1 class="display" data-split data-now>${b.name}</h1>${b.tagline ? html`<p class="lede">${b.tagline}</p>` : ''}
<ul class="cs-tags">${b.tags.map((t) => html`<li>${t}</li>`)}</ul></div>
<a class="cs-cover" href="${imgUrl(L, cover)}" data-lb data-cap="${cover.caption}" style="--c:${cover.c};--ar:${cover.w}/${cover.h}">${pic(L, cover, { sizes: '(min-width: 1000px) 52vw, 100vw', eager: true })}</a></div></section>
<section class="cs-identity on-paper"><div class="wrap cs-id-grid">
<div class="cs-overview"><p class="eyebrow" data-reveal>Project overview</p><p class="cs-summary" data-reveal>${b.summary}</p>
<h2 class="mini" data-reveal>What the project shows</h2><ul class="shows" data-reveal>${b.shows.map((s) => html`<li>${s}</li>`)}</ul></div>
<div class="cs-brand" data-reveal><p class="eyebrow">Brand identity</p>
<div class="logo-plate ${plateImg ? 'has-card' : `tone-${tone}`}"${plateImg ? html` style="background:${plateImg.c}"` : ''}>${plateImg ? pic(L, plateImg, { sizes: '(min-width: 1000px) 40vw, 100vw', alt: `${b.name} logo` }) : logoImg(L, b)}</div>
<ul class="swatches">${b.palette.map((c) => html`<li><button type="button" class="copy" data-copy="${c}" aria-label="Copy colour ${c}"><i style="background:${c}"></i><span>${c}</span></button></li>`)}</ul>
<p class="mute small">Palette picked from the artwork, so values are approximate.</p>
<dl class="facts"><div><dt>Sector</dt><dd>${sectorLabel(b.sector)}</dd></div><div><dt>Designer</dt><dd>${SITE.designer}, ${SITE.name}</dd></div><div><dt>Images</dt><dd>${b.images.length}</dd></div></dl></div></div></section>
${story && (story.challenge || story.approach) ? html`<section class="cs-story on-paper2"><div class="wrap cs-id-grid">${story.challenge ? html`<div data-reveal><p class="eyebrow">Creative challenge</p><p class="cs-summary">${story.challenge}</p></div>` : ''}${story.approach ? html`<div data-reveal><p class="eyebrow">Design approach</p><p class="cs-summary">${story.approach}</p></div>` : ''}</div></section>` : ''}
<section class="cs-gallery on-paper"><div class="wrap"><p class="eyebrow" data-reveal>Visual gallery</p><div class="g-grid">${shots}</div><p class="mock-note">${MOCK_NOTE}</p></div></section>
<section class="cs-final"><div class="wrap"><p class="eyebrow" data-reveal>Final brand presentation</p><div class="final-logo ${plateImg ? 'has-card' : `tone-${tone}`}" data-reveal>${plateImg ? html`<span style="background:${plateImg.c}">${pic(L, plateImg, { sizes: '(min-width: 1000px) 40vw, 90vw', alt: `${b.name} logo` })}</span>` : logoImg(L, b)}</div>${b.tagline ? html`<p class="lede" data-reveal>${b.tagline}</p>` : ''}
<a class="btn wa" href="${WA(`${WA_BASE} I liked the ${b.name} project.`)}" target="_blank" rel="noopener" data-reveal>Start a project like this ${ARROW}</a></div></section>
<section class="cs-related on-paper"><div class="wrap">${secHead('More work', html`Related <em>projects</em>`, '')}<div class="rel-grid">${rel.map((r) => projCard(L, r, 'p-third', '(min-width: 1000px) 30vw, 100vw'))}</div></div></section>
<nav class="pager on-ink" aria-label="More case studies"><div class="wrap pager-grid"><a href="${L('/work/' + prev.slug)}"><small>Previous</small><span>${prev.name}</span></a><a href="${L('/work/' + next.slug)}"><small>Next case study</small><span>${next.name}</span></a></div></nav></article>${contactStrip(L)}`,
  });
};

// ---- BRANDS ----
export const brands = (ctx) => {
  const L = mk(ctx);
  return layout(ctx, {
    title: 'Brands', path: '/brands', desc: `Every brand designed by ${SITE.designer} at ${SITE.name}: ${WALL.length} logos across food, hospitality, academies, retail and creative businesses.`,
    body: html`${pageHead('The full collection', html`Brands <em>designed</em>`, `All ${WALL.length} logos. ${BRANDS.length} have a full case study; the other ${WALL.length - BRANDS.length} are logos only.`, filterBar(countBy(WALL), WALL.length, 'Filter brands by sector'))}
<section class="section on-paper2 brands-section"><div class="wrap"><p class="filter-status" role="status" aria-live="polite" data-status>Showing all ${WALL.length} brands</p>${wallGrid(L, { filters: true })}
<p class="mute small">Sectors are inferred from the name on each logo.</p></div></section>${contactStrip(L)}`,
  });
};

// ---- SERVICES ----
export const services = (ctx) => {
  const L = mk(ctx);
  const chapters = SERVICES_ON.map((s) => html`<article class="chap" id="${s.id}" style="--ob:${s.b};--oc:${s.c}"><div class="wrap chap-grid">
<header><h2 class="h3" data-split>${s.name}</h2><p class="chap-text" data-reveal>${s.text}</p><ul class="does" data-reveal>${s.does.map((d) => html`<li>${d}</li>`)}</ul>
<a class="link-arrow wa" href="${WA(`${WA_BASE} I am interested in: ${s.name}.`)}" data-service="${s.name}" target="_blank" rel="noopener" data-reveal>Ask about this ${ARROW}</a></header>
<div class="seen">${s.seen.length ? html`<p class="eyebrow">Seen in</p><ul class="seen-grid">${s.seen.map(([slug, id]) => { const b = findBrand(slug), im = findImage(slug, id); return html`<li data-reveal><a href="${L('/work/' + slug)}"><span class="seen-img" style="--c:${im.c}">${pic(L, im, { sizes: '(min-width: 1000px) 22vw, 46vw' })}</span><span class="seen-cap">${b.name}</span></a></li>`; })}</ul>` : html`<blockquote class="pull" data-reveal>Every identity starts with the business: <em>who the customers are</em> and where the brand has to appear.<a class="link-arrow" href="${L('/studio')}">How a project runs ${ARROW}</a></blockquote>`}</div></div></article>`);
  return layout(ctx, {
    title: 'Services', path: '/services', desc: `Brand strategy, logo and visual identity, packaging, signage, digital and campaign design by ${SITE.designer} at ${SITE.name}.`,
    body: html`${pageHead('Services', html`What Claxon can do for <em>your business</em>`, 'One designer for the whole brand, so the logo, the pack and the shopfront all agree.', audSwitch)}
<section class="on-paper chaps-section"><div class="chaps">${chapters}</div><div class="wrap"><p class="mute small price-note">Packages and prices are agreed per project. <a class="link wa" href="${WA(`${WA_BASE} Could you send me a quote?`)}" target="_blank" rel="noopener">Ask for a quote</a></p></div></section>
<section class="section on-ink"><div class="wrap">${secHead('Process', html`How a project <em>runs.</em>`, '')}${processSteps}</div></section>${contactStrip(L)}`,
  });
};

// ---- STUDIO ----
export const studio = (ctx) => {
  const L = mk(ctx);
  return layout(ctx, {
    title: 'Studio', path: '/studio', desc: `${SITE.name} is ${SITE.designer}'s brand identity studio in Vellore, Tamil Nadu. ${SITE.tagline}`,
    body: html`${pageHead('The studio', html`Where <em>creativity</em> meets market impact`, `${SITE.name} is ${SITE.designer}'s brand identity studio. The portfolio spans logos, signage, packaging and brand mockups.`)}
<section class="section on-paper"><div class="wrap studio-grid"><div>${secHead('About', html`About <em>${SITE.designer}</em>`, '')}${ABOUT.paras.map((p) => html`<p class="sec-lead" data-reveal>${p}</p>`)}</div>
<dl class="facts big" data-reveal>${ABOUT.facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl></div></section>
<section class="section on-ink"><div class="wrap">${secHead('Design philosophy', html`Three <em>habits.</em>`, '')}<ul class="philo">${PHILOSOPHY.map(([t, d]) => html`<li data-reveal><h3>${t}</h3><p>${d}</p></li>`)}</ul></div></section>
<section class="section on-paper"><div class="wrap">${secHead('Approach', html`How a project <em>runs.</em>`, '')}${processSteps}</div></section>
<section class="section on-paper2"><div class="wrap faq-grid">${secHead('Questions', html`Before you <em>write.</em>`, '')}<div class="faq" data-reveal>${FAQ.map(([q, a]) => html`<details><summary>${q}</summary><p>${a}</p></details>`)}</div></div></section>${contactStrip(L)}`,
  });
};

// ---- CONTACT ----
export const contact = (ctx) => {
  const L = mk(ctx);
  // Where "Send through the site" posts. Server mode uses this app's own API. A static export has no
  // backend, so ctx.apiBase is '' and the whole server-send path (button, wording, script) disappears:
  // the form still composes a WhatsApp message, and nothing ever pretends an enquiry was stored.
  // ctx.formKey (set from WEB3FORMS_ACCESS_KEY at build time) points a static export at Web3Forms instead,
  // which emails Dilli on every submission with no backend to host. CONTACT_API overrides either default,
  // for a separately hosted copy of this app's own API.
  // '/api/contact' is only the right default in server mode: a static build has no such route to fall back to.
  const api = ctx.apiBase !== undefined ? ctx.apiBase
    : ctx.static ? (ctx.formKey ? 'https://api.web3forms.com/submit' : '')
    : '/api/contact';
  return layout(ctx, {
    title: 'Contact', path: '/contact', desc: `Start a brand project with ${SITE.name}. WhatsApp, phone, email or the project form.`,
    body: html`${pageHead('Contact', html`Start a <em>project</em>`, 'Tell me about your business and what you need.', audSwitch)}
<section class="section on-paper contact-section"><div class="wrap contact">
<div><ul class="methods light" data-reveal><li><span>WhatsApp</span><a class="wa" href="${WA()}" target="_blank" rel="noopener">${CONTACT.phone}</a></li>
<li><span>Phone</span><b class="sel">${CONTACT.phone}</b><button type="button" class="copy" data-copy="${CONTACT.phone}">Copy</button></li>
<li><span>Email</span><b class="sel">${CONTACT.email}</b><button type="button" class="copy" data-copy="${CONTACT.email}">Copy</button></li>
<li><span>Based in</span><b>${CONTACT.place}</b></li></ul>
<p class="mute small" data-reveal>WhatsApp opens with your message ready to send; it is not sent for you.${api ? raw(' You can also send the form through this site.') : raw(' This published copy has no server behind it, so the form prepares your message for WhatsApp or the clipboard rather than submitting it.')}</p></div>
<form id="enquiry" novalidate data-wa="${CONTACT.whatsapp}" data-base="${WA_BASE}" data-email="${CONTACT.email}"${api ? html` data-api="${api}"` : ""} data-reveal>
${ctx.formKey ? html`<input type="hidden" name="access_key" value="${ctx.formKey}"><input type="hidden" name="subject" value="New enquiry from the ${SITE.name} website"><input type="hidden" name="from_name" value="${SITE.name} website">` : ''}
<label>Your name<input id="f-name" name="name" autocomplete="name" required maxlength="100"><small class="err" data-for="name"></small></label>
<label>Phone or WhatsApp number<input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="30"><small class="err" data-for="phone"></small></label>
<label>Email (optional)<input id="f-email" name="email" type="email" autocomplete="email" maxlength="200"><small class="err" data-for="email"></small></label>
<label>I am<select id="f-aud" name="audience">${AUDIENCES.map(([v, l]) => html`<option value="${v}">${l}</option>`)}</select></label>
<label>Business name (optional)<input id="f-biz" name="business" maxlength="120"></label>
<label>Preferred contact method<select id="f-via" name="via">${CONTACT_METHODS.map((m) => html`<option>${m}</option>`)}</select></label>
<label>Budget range (optional)<select id="f-bud" name="budget"><option value="">Select…</option>${BUDGETS.map((m) => html`<option>${m}</option>`)}</select></label>
<label>Service required<select id="f-svc" name="project"><option value="">Select…</option>${PROJECT_TYPES.map((p) => html`<option>${p}</option>`)}<option>${OTHER_SERVICE}</option></select><small class="err" data-for="project"></small></label>
<label class="wide">Tell me about the project<textarea id="f-msg" name="message" rows="5" required maxlength="2000"></textarea><small class="err" data-for="message"></small></label>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="actions"><a id="wa-send" class="btn wa-go" href="${WA()}" target="_blank" rel="noopener">Open WhatsApp with this message ${ARROW}</a><button type="button" class="btn ghost" id="copy-msg">Copy message</button>${api ? html`<button class="btn ghost" type="submit">Send through the site</button>` : ''}</div>
<p class="status" role="status" aria-live="polite"></p><p class="mute small">Nothing is sent from this page until you press send in WhatsApp${api ? ', or choose “Send through the site”' : ''}.</p></form></div></section>`,
  });
};

export const notFound = (ctx) => layout(ctx, {
  title: 'Page not found', path: '/404', desc: 'This page could not be found.',
  body: html`<section class="page-head on-ink nf"><div class="wrap"><p class="eyebrow">404</p><h1 class="display" data-split>This page <em>wandered off.</em></h1><p class="lead">The page you wanted does not exist, or it moved.</p><div class="cta"><a class="btn" href="${mk(ctx)('/')}">Back home ${ARROW}</a><a class="btn ghost" href="${mk(ctx)('/work')}">See the work</a></div></div></section>`,
});
