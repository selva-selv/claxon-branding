import { BRANDS, WALL, SITE, CONTACT, WA_BASE, SERVICES, PROJECT_TYPES, PROCESS, FAQ, ABOUT, CTA, BUDGETS, CONTACT_METHODS } from './content.js';

// ---- tiny auto-escaping template helper ----
class Raw { constructor(s) { this.s = s; } }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : v == null || v === false ? '' : esc(v));
export const html = (s, ...vals) => new Raw(s.reduce((a, x, i) => a + x + (i < vals.length ? out(vals[i]) : ''), ''));

const pad = (n) => String(n + 1).padStart(2, '0');
const byName = (slug) => BRANDS.find((b) => b.slug === slug);
const FEATURED = ['dear-kozhii', 'unique-framezz', 'sanfx', 'cow-nest'].map(byName);
const WA = (text = WA_BASE) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
const MOCK_NOTE = 'Signs, packs and scenes are design mockups.';

// URL mapper: server mode keeps root paths; static mode (flat files, relative) works from any host path.
const mk = (ctx) => (p) => {
  if (!ctx.static) return p;
  if (p === '/') return 'index.html';
  if (/^\/(assets|css|js)\//.test(p)) return p.slice(1);
  return p.slice(1).replace(/\//g, '-') + '.html';
};

const NAV = [['/work', 'Work'], ['/brands', 'Brands'], ['/services', 'Services'], ['/studio', 'Studio'], ['/contact', 'Contact']];

function layout(ctx, { title, desc, path = '/', body, bodyClass = '', image }) {
  const L = mk(ctx);
  const full = title === SITE.name ? title : `${title} — ${SITE.name}`;
  const og = `${ctx.siteUrl}${image || '/assets/mockups/m064.jpg'}`;
  const cur = (h) => path === h || (h === '/work' && path.startsWith('/work'));
  const inner = html`<a class="skip" href="#main">Skip to content</a>
<header class="nav"><a class="logo" href="${L('/')}" aria-label="${SITE.name} — home"><img src="${L('/assets/claxon-branding.png')}" alt="${SITE.name}" width="1200" height="227"></a>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
<nav id="menu">${NAV.map(([h, l]) => html`<a href="${L(h)}"${cur(h) ? html` aria-current="page"` : ''}>${l}</a>`)}<a class="nav-wa wa" href="${WA()}" target="_blank" rel="noopener">WhatsApp</a></nav></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap foot-grid"><div><img class="foot-logo" src="${L('/assets/claxon-branding.png')}" alt="${SITE.name}" width="1200" height="227" loading="lazy"><p class="mute">${SITE.tagline}</p></div>
<nav aria-label="Footer">${NAV.map(([h, l]) => html`<a href="${L(h)}">${l}</a>`)}</nav>
<div class="foot-contact"><a class="wa" href="${WA()}" target="_blank" rel="noopener">WhatsApp ${CONTACT.phone}</a><span class="sel">${CONTACT.phone}</span><span class="sel">${CONTACT.email}</span><span class="mute small">${CONTACT.place}</span></div>
<p class="mute small foot-copy">© ${new Date().getFullYear()} ${SITE.name} · Designed by ${SITE.designer}</p></div></footer>
<div class="bar" role="group" aria-label="Contact"><a class="wa" href="${WA()}" target="_blank" rel="noopener">WhatsApp</a><a href="tel:${CONTACT.tel}">Call</a><a href="mailto:${CONTACT.email}">Email</a></div>
<a class="wa-float wa" href="${WA()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">WhatsApp</a>
<div id="lb" hidden role="dialog" aria-modal="true" aria-label="Image viewer"><button class="x" aria-label="Close">×</button><button class="p" aria-label="Previous">‹</button><img alt=""><button class="n" aria-label="Next">›</button><p class="cap"></p></div>`;
  const head = html`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="claude:viewport-fit-sides" content="cover">
<title>${full}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#0c0a12">
${ctx.static ? '' : html`<link rel="canonical" href="${ctx.siteUrl}${path}"><meta property="og:title" content="${full}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${og}"><meta property="og:type" content="website"><link rel="icon" href="/assets/claxon-branding.png">`}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Jost:wght@300;400;500&display=swap">
<link rel="stylesheet" href="${L('/css/site.css')}">`;
  const boot = html`<script>(function(){var d=document.documentElement;d.classList.add('js');var a='business';try{var h=location.hash.replace('#','');if(h==='individual'||h==='business')a=h;else a=sessionStorage.getItem('aud')||a}catch(e){}d.setAttribute('data-aud',a==='individual'?'b2c':'b2b')})()</script>`;
  const tail = html`<script src="${L('/js/site.js')}" defer></script>`;
  if (ctx.fragment) return html`${head}${boot}<div class="site ${bodyClass}${ctx.static ? ' static' : ''}">${inner}</div>${tail}`.s; // artifact main page: skeleton wraps it
  return '<!doctype html>' + html`<html lang="en"><head>${head}</head><body class="${bodyClass}${ctx.static ? ' static' : ''}">${boot}${inner}${tail}</body></html>`.s;
}

const card = (L, b, i) => html`<a class="feature big reveal" href="${L('/work/' + b.slug)}"><div class="feature-img"><img src="${L('/assets/mockups/' + b.images[0].src)}" width="${b.images[0].w}" height="${b.images[0].h}" alt="${b.name} brand mockup" loading="lazy"></div>
<div class="feature-meta"><span class="idx">${pad(i)}</span><h3>${b.name}</h3>${b.tagline ? html`<p class="mute">${b.tagline}</p>` : ''}<span class="more">View case study <i>→</i></span></div></a>`;

const audSwitch = html`<div class="aud reveal" role="group" aria-label="Who is this for?"><button type="button" data-set="business">For businesses</button><button type="button" data-set="individual">For individuals and home businesses</button></div>`;
const both = (b, c) => html`<span data-aud="b2b">${b}</span><span data-aud="b2c">${c}</span>`;
const ctaPair = (L) => html`<div class="cta"><a class="btn" href="${L('/contact')}">${both(CTA.business.primary, CTA.individual.primary)}</a><a class="btn ghost wa" href="${WA()}" target="_blank" rel="noopener">${both(CTA.business.secondary, CTA.individual.secondary)}</a></div>`;

const contactStrip = (L) => html`<section id="contact-strip" class="wrap strip reveal"><div><p class="eyebrow">Talk to Dilli</p><h2>Have a brand to build or <em>refresh?</em></h2><p class="mute">Send a short note about your business and what you need. I’ll reply by WhatsApp, phone or email.</p></div>
<ul class="methods"><li><span>WhatsApp</span><a class="wa" href="${WA()}" target="_blank" rel="noopener">${CONTACT.phone}</a></li><li><span>Phone</span><b class="sel">${CONTACT.phone}</b></li><li><span>Email</span><b class="sel">${CONTACT.email}</b></li><li><span>Or write it here</span><a href="${L('/contact')}">Open the project form</a></li></ul></section>`;

const serviceList = html`<div class="svcs">${SERVICES.map((s) => html`<a class="svc reveal wa" href="${WA(`${WA_BASE} I am interested in: ${s.name}.`)}" data-service="${s.name}" target="_blank" rel="noopener" style="--ob:${s.b};--oc:${s.c}"><h3>${s.name}</h3><p class="mute">${s.text}</p><span class="more">Ask about this <i>→</i></span></a>`)}</div>`;

export const home = (ctx) => { const L = mk(ctx); return layout(ctx, {
  title: SITE.name, path: '/', desc: `${SITE.name} — ${SITE.tagline} Brand identities by ${SITE.designer}: ${BRANDS.length} case studies and ${WALL.length} brands.`,
  body: html`
<section class="hero" style="--hero:url('${L('/assets/mockups/m064.jpg')}')"><div class="hero-veil"></div><div class="wrap hero-in">
<p class="eyebrow reveal">Brand identity · ${SITE.designer} · ${CONTACT.place.split(',')[0]}</p>
<h1 class="reveal">I design brands that look right on the signboard, the pack and the <em>menu.</em></h1>
<p class="lead reveal">${both('Identity, packaging and signage that stay consistent from the shopfront to the menu.', 'A clear logo and a simple brand kit for founders, home businesses and creators who are just starting out.')}</p>
${audSwitch}${ctaPair(L)}</div></section>
<section id="numbers" class="wrap numbers"><div class="reveal"><b>${BRANDS.length}</b><span>Full case studies</span></div><div class="reveal"><b>${WALL.length}</b><span>Brands designed</span></div><div class="reveal"><b>${BRANDS.reduce((a, b) => a + b.images.length, 0)}</b><span>Brand mockups</span></div></section>
<section class="wrap section"><div class="section-head reveal"><p class="eyebrow">Selected work</p><h2>Identities with a <em>presence.</em></h2><p class="mute">Each project shows the identity where customers meet it: on the sign, the pack, the menu and the screen.</p><a class="link" href="${L('/work')}">All case studies →</a></div>
<div class="features">${FEATURED.map((b) => card(L, b, BRANDS.indexOf(b)))}</div><p class="mock-note">${MOCK_NOTE}</p></section>
<section class="marquee" aria-label="Brands designed"><div class="track">${[0, 1].map(() => html`<ul>${WALL.map((w) => html`<li><img src="${L('/assets/logos/' + w.logo + '.png')}" alt="${w.name}" loading="lazy"></li>`)}</ul>`)}</div></section>
<section class="wrap section"><div class="section-head reveal"><p class="eyebrow">Services</p><h2>What I can do for <em>your business.</em></h2><p class="mute">One designer for the whole brand, so the logo, the pack and the shopfront all agree. Message me for a quote.</p></div>${serviceList}</section>
${contactStrip(L)}`,
}); };

export const work = (ctx) => { const L = mk(ctx); return layout(ctx, {
  title: 'Work', path: '/work', desc: `${BRANDS.length} brand identity case studies by ${SITE.designer} at ${SITE.name}.`,
  body: html`<section class="wrap page-head"><p class="eyebrow reveal">Case studies</p><h1 class="reveal">Selected <em>work</em></h1></section>
<section class="wrap rows">${BRANDS.map((b, i) => html`<a class="row reveal" href="${L('/work/' + b.slug)}"><span class="idx">${pad(i)}</span><span class="row-name">${b.name}</span><span class="row-tag mute">${b.tagline}</span><span class="row-count mute">${b.images.length} images</span>
<img class="row-thumb" src="${L('/assets/thumbs/' + b.images[0].src)}" width="${b.images[0].tw}" height="${b.images[0].th}" alt="" loading="lazy"></a>`)}</section>${contactStrip(L)}`,
}); };

export const caseStudy = (ctx, b) => {
  const L = mk(ctx);
  const i = BRANDS.indexOf(b); const next = BRANDS[(i + 1) % BRANDS.length]; const prev = BRANDS[(i - 1 + BRANDS.length) % BRANDS.length];
  const [cover, ...rest] = b.images;
  return layout(ctx, {
    title: b.name, path: `/work/${b.slug}`, image: `/assets/mockups/${cover.src}`, bodyClass: 'case',
    desc: `${b.name} — brand identity case study by ${SITE.designer}.${b.tagline ? ' ' + b.tagline : ''}`,
    body: html`<section class="case-hero" style="--hero:url('${L('/assets/mockups/' + cover.src)}')"><div class="hero-veil"></div><div class="wrap case-hero-in">
<p class="eyebrow reveal">Case study ${pad(i)} / ${String(BRANDS.length).padStart(2, '0')}</p><h1 class="reveal">${b.name}</h1>${b.tagline ? html`<p class="lede reveal">${b.tagline}</p>` : ''}</div></section>
<section class="wrap case-intro reveal"><div class="logo-plate"><img src="${L('/assets/logos/' + b.logo + '.png')}" alt="${b.name} logo"></div>
<dl><div><dt>Client</dt><dd>${b.name}</dd></div><div><dt>Designer</dt><dd>${SITE.designer} · ${SITE.name}</dd></div><div><dt>Images</dt><dd>${b.images.length}</dd></div></dl></section>
<section class="wrap gallery">${[cover, ...rest].map((m, k) => html`<a class="shot reveal${k === 0 ? ' wide' : ''}" href="${L('/assets/mockups/' + m.src)}"><img src="${L('/assets/' + (k === 0 ? 'mockups' : 'thumbs') + '/' + m.src)}" width="${k === 0 ? m.w : m.tw}" height="${k === 0 ? m.h : m.th}" alt="${b.name} brand mockup ${k + 1}" loading="lazy"></a>`)}</section>
<p class="wrap mock-note">${MOCK_NOTE}</p>
<nav class="wrap pager" aria-label="More case studies"><a href="${L('/work/' + prev.slug)}"><small>Previous</small><span>← ${prev.name}</span></a><a href="${L('/work/' + next.slug)}"><small>Next case study</small><span>${next.name} →</span></a></nav>
<section class="wrap strip-slim reveal"><p class="big-p">Want an identity like <em>${b.name}?</em></p><a class="btn wa" href="${WA(`${WA_BASE} I liked the ${b.name} project.`)}" target="_blank" rel="noopener">Message on WhatsApp</a></section>`,
  });
};

export const brands = (ctx) => { const L = mk(ctx); return layout(ctx, {
  title: 'Brands', path: '/brands', desc: `Every brand designed by ${SITE.designer}: ${WALL.length} logos.`,
  body: html`<section class="wrap page-head"><p class="eyebrow reveal">The full collection</p><h1 class="reveal">Brands I've <em>designed</em></h1>
<div class="filters reveal" role="group" aria-label="Filter"><button class="on" data-f="all">All ${WALL.length}</button><button data-f="case">With case study ${BRANDS.length}</button><button data-f="logo">Logo only ${WALL.length - BRANDS.length}</button></div></section>
<section class="wrap wall paper">${WALL.map((w) => w.slug
    ? html`<a class="cell has reveal" data-k="case" href="${L('/work/' + w.slug)}"><img src="${L('/assets/logos/' + w.logo + '.png')}" alt="${w.name} logo" loading="lazy"><span>${w.name}</span><em>Case study →</em></a>`
    : html`<div class="cell reveal" data-k="logo"><img src="${L('/assets/logos/' + w.logo + '.png')}" alt="${w.name} logo" loading="lazy"><span>${w.name}</span></div>`)}</section>${contactStrip(L)}`,
}); };

export const services = (ctx) => { const L = mk(ctx); return layout(ctx, {
  title: 'Services', path: '/services', desc: `Brand identity, packaging, signage and social design by ${SITE.designer}.`,
  body: html`<section class="wrap page-head"><p class="eyebrow reveal">Services</p><h1 class="reveal">What I can do for <em>your business</em></h1>${audSwitch}</section>
<section class="wrap">${serviceList}<p class="mute small">Packages and prices are agreed per project. <a class="link wa" href="${WA(`${WA_BASE} Could you send me a quote?`)}" target="_blank" rel="noopener">Ask for a quote</a></p></section>
<section class="wrap section"><div class="section-head reveal"><p class="eyebrow">Process</p><h2>How a project <em>runs.</em></h2></div>
<ol class="steps">${PROCESS.map(([t, d], i) => html`<li class="reveal"><b>${i + 1}</b><h3>${t}</h3><p class="mute">${d}</p></li>`)}</ol></section>${contactStrip(L)}`,
}); };

export const studio = (ctx) => { const L = mk(ctx); return layout(ctx, {
  title: 'Studio', path: '/studio', desc: `${SITE.name} is ${SITE.designer}'s brand identity studio. ${SITE.tagline}`,
  body: html`<section class="wrap page-head"><p class="eyebrow reveal">The studio</p><h1 class="reveal">${SITE.name}</h1></section>
<section class="wrap studio"><p class="statement reveal">${SITE.tagline}</p>
<div class="studio-grid"><div class="reveal"><h2>About ${SITE.designer}</h2>${ABOUT.paras.map((p) => html`<p class="mute">${p}</p>`)}</div>
<dl class="facts reveal">${ABOUT.facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl></div></section>
<section class="wrap section"><div class="section-head reveal"><p class="eyebrow">Questions</p><h2>Before you <em>write.</em></h2></div>
<div class="faq reveal">${FAQ.map(([q, a]) => html`<details><summary>${q}</summary><p class="mute">${a}</p></details>`)}</div></section>${contactStrip(L)}`,
}); };

export const contact = (ctx) => { const L = mk(ctx); return layout(ctx, {
  title: 'Contact', path: '/contact', desc: `Start a brand project with ${SITE.name}. WhatsApp, phone or email.`,
  body: html`<section class="wrap page-head"><p class="eyebrow reveal">Contact</p><h1 class="reveal">Start a <em>project</em></h1>${audSwitch}</section>
<section class="wrap contact"><div class="reveal"><p class="big-p">Tell me about your business and what you need.</p>
<ul class="methods"><li><span>WhatsApp</span><a class="wa" href="${WA()}" target="_blank" rel="noopener">${CONTACT.phone}</a></li><li><span>Phone</span><b class="sel">${CONTACT.phone}</b></li><li><span>Email</span><b class="sel">${CONTACT.email}</b></li><li><span>Based in</span><b>${CONTACT.place}</b></li></ul></div>
<form id="enquiry" class="reveal" novalidate data-wa="${CONTACT.whatsapp}" data-base="${WA_BASE}" data-email="${CONTACT.email}">
<label>Your name<input id="f-name" name="name" autocomplete="name" required maxlength="100"><small class="err" data-for="name"></small></label>
<label>Phone or WhatsApp number<input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="30"><small class="err" data-for="phone"></small></label>
<label>Email (optional)<input id="f-email" name="email" type="email" autocomplete="email" maxlength="200"><small class="err" data-for="email"></small></label>
<label>I am<select id="f-aud" name="audience"><option value="business">A business</option><option value="individual">An individual or home business</option></select></label>
<label>Business name (optional)<input id="f-biz" name="business" maxlength="120"></label>
<label>Preferred contact method<select id="f-via" name="via">${CONTACT_METHODS.map((m) => html`<option>${m}</option>`)}</select></label>
<label>Budget range (optional)<select id="f-bud" name="budget"><option value="">Select…</option>${BUDGETS.map((m) => html`<option>${m}</option>`)}</select></label>
<label>I need<select id="f-svc" name="project"><option value="">Select…</option>${PROJECT_TYPES.map((p) => html`<option>${p}</option>`)}</select></label>
<label>Tell me about the project<textarea id="f-msg" name="message" rows="5" required maxlength="2000"></textarea><small class="err" data-for="message"></small></label>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="actions"><a id="wa-send" class="btn wa-go" href="${WA()}" target="_blank" rel="noopener">Open WhatsApp with this message</a><button type="button" class="btn ghost" id="copy-msg">Copy message</button>${ctx.static ? '' : html`<button class="btn ghost" type="submit">Send through the site</button>`}</div>
<p class="status" role="status" aria-live="polite"></p><p class="mute small">Nothing is sent from this page until you press send in WhatsApp${ctx.static ? '' : ', or use “Send through the site”'}.</p></form></section>`,
}); };

export const notFound = (ctx) => layout(ctx, {
  title: 'Not found', path: '/404', desc: 'Page not found.',
  body: html`<section class="wrap page-head nf"><p class="eyebrow">404</p><h1>This page <em>wandered off.</em></h1><p><a class="btn" href="${mk(ctx)('/')}">Back home</a></p></section>`,
});
