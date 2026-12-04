/* Claxon Branding: progressive enhancement. Every page is complete without this file; it adds motion and interaction.
   Nothing here runs a scroll-hijacking library, and every effect checks prefers-reduced-motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header: solid after the top, hides on scroll down, shows on scroll up ---------- */
  var nav = $('[data-nav]'), burger = $('.burger'), lastY = 0, ticking = false;
  function closeMenu() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  function onScroll() {
    ticking = false;
    var y = window.scrollY, open = nav.classList.contains('open');
    nav.classList.toggle('solid', y > 40 || open);
    nav.classList.toggle('hide', !open && y > lastY && y > 220);
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  $$('.nav-links a', nav).forEach(function (a, i) { a.style.setProperty('--k', i); a.addEventListener('click', closeMenu); });
  burger.addEventListener('click', function () {
    var o = !nav.classList.contains('open');
    nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o));
    document.body.style.overflow = o ? 'hidden' : ''; onScroll();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 860 && nav.classList.contains('open')) closeMenu(); });

  /* ---------- headings: words rise out of a mask (the full text stays in aria-label) ---------- */
  function split(el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'), wi = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true'); wi.className = 'wi'; wi.textContent = part; wi.style.setProperty('--i', i++);
            w.appendChild(wi); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }
  $$('[data-split]').forEach(split);

  /* ---------- scroll reveals ---------- */
  var revealEls = $$('[data-split],[data-reveal],[data-reveal-img]');
  function show(el) { el.classList.add('in'); }
  if (reduce || !('IntersectionObserver' in window)) revealEls.forEach(show);
  else {
    // Chrome never reports a fully clipped element as intersecting, and [data-reveal-img] starts fully clipped
    // (clip-path), so images are watched through their parent box and revealed together with it.
    var rvGroups = new Map();
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e) {
        (rvGroups.get(e.target) || []).forEach(function (el) { el.style.setProperty('--d', (Math.min(k++, 4) * 0.08) + 's'); show(el); });
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    revealEls.forEach(function (el) {
      if (el.hasAttribute('data-now')) { requestAnimationFrame(function () { requestAnimationFrame(function () { show(el); }); }); return; }
      var host = (el.hasAttribute('data-reveal-img') && el.parentElement) || el;
      if (!rvGroups.has(host)) { rvGroups.set(host, []); io.observe(host); }
      rvGroups.get(host).push(el);
    });
    // safety net that does not depend on observers or animation frames: whatever sits inside the viewport is
    // revealed after load and while scrolling, so a throttled tab or an odd layout can never leave content hidden
    // (names are prefixed rv: this file shares one function scope, and a plain onScroll once shadowed the header's)
    var rvWaiting = revealEls.slice(), rvQueued = false;
    var rvSettle = function () {
      rvQueued = false;
      rvWaiting = rvWaiting.filter(function (el) {
        if (el.classList.contains('in')) return false;
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.bottom > 0 && r.top < window.innerHeight * 0.94) { show(el); return false; }
        return true;
      });
      if (!rvWaiting.length) window.removeEventListener('scroll', rvOnScroll);
    };
    var rvOnScroll = function () { if (!rvQueued) { rvQueued = true; requestAnimationFrame(rvSettle); } };
    window.addEventListener('scroll', rvOnScroll, { passive: true });
    setTimeout(rvSettle, 2500);
  }

  /* ---------- hero frames: gentle parallax (desktop only) ---------- */
  var speeds = $$('[data-speed]');
  if (speeds.length && !reduce && window.matchMedia('(min-width: 1001px)').matches) {
    var pt = false;
    var par = function () { pt = false; var y = window.scrollY; if (y > window.innerHeight * 1.2) return; speeds.forEach(function (el) { el.style.setProperty('--py', (-y * parseFloat(el.getAttribute('data-speed'))).toFixed(1) + 'px'); }); };
    window.addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(par); } }, { passive: true });
  }

  /* ---------- filters (work and brands): fade between states with View Transitions where supported ---------- */
  var SPANS = ['w-7', 'w-5', 'w-5', 'w-7', 'w-6', 'w-6'];
  $$('.filters').forEach(function (bar) {
    var scope = $('[data-filter-scope]'); if (!scope) return;
    var items = Array.prototype.slice.call(scope.children), status = $('[data-status]'), noun = scope.getAttribute('data-noun') || 'brands';
    var buttons = $$('button', bar);
    function apply(f) {
      var shown = 0;
      items.forEach(function (it) { var on = f === 'all' || it.getAttribute('data-sector') === f; it.hidden = !on; if (on) shown++; });
      if (scope.classList.contains('work-grid')) {
        var v = 0;
        items.forEach(function (it) { SPANS.forEach(function (c) { it.classList.remove(c); }); if (!it.hidden) it.classList.add(SPANS[v++ % SPANS.length]); });
      }
      buttons.forEach(function (b) { var on = b.getAttribute('data-f') === f; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
      if (status) status.textContent = f === 'all' ? 'Showing all ' + shown + ' ' + noun : 'Showing ' + shown + ' of ' + items.length + ' ' + noun;
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        if (document.startViewTransition && !reduce && !document.hidden) {
          var done = false, run = function () { if (!done) { done = true; apply(f); } };
          var vt = document.startViewTransition(run);
          // a newer click skips the older transition; that rejects these promises on purpose, so swallow it
          ['ready', 'finished', 'updateCallbackDone'].forEach(function (k) { if (vt && vt[k] && vt[k].catch) vt[k].catch(function () {}); });
          setTimeout(run, 400); // never wait on a frame that may not come
        } else apply(f);
      });
    });
  });

  /* ---------- work cards: load the hover preview image on first hover or focus ---------- */
  $$('.wcard a').forEach(function (a) {
    var alt = $('.wcard-alt[data-src]', a); if (!alt) return;
    var load = function () { if (alt.getAttribute('data-src')) { alt.src = alt.getAttribute('data-src'); alt.removeAttribute('data-src'); } };
    a.addEventListener('mouseenter', load, { once: true }); a.addEventListener('focusin', load, { once: true });
  });

  /* ---------- lightbox: arrows, Escape, swipe, caption, focus kept inside and returned ---------- */
  (function () { // own function scope: a `var` here must never replace names the rest of the script uses (it once replaced show())
    var lb = $('#lb'), shots = $$('[data-lb]');
    if (!lb || !shots.length) return;
    var im = $('img', lb), cap = $('.cap', lb), cur = 0, from = null, btns = $$('button', lb);
    var showImage = function () {
      var s = shots[cur]; im.src = s.getAttribute('href'); im.alt = s.getAttribute('data-cap') || '';
      cap.textContent = (cur + 1) + ' / ' + shots.length + (s.getAttribute('data-cap') ? ' · ' + s.getAttribute('data-cap') : '');
      [1, -1].forEach(function (d) { var n = shots[(cur + d + shots.length) % shots.length]; if (n) (new Image()).src = n.getAttribute('href'); });
    };
    var openAt = function (i, trigger) { cur = i; from = trigger; showImage(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.x', lb).focus(); };
    var close = function () { lb.hidden = true; document.body.style.overflow = ''; if (from) from.focus(); };
    var step = function (d) { cur = (cur + d + shots.length) % shots.length; showImage(); };
    shots.forEach(function (s, i) { s.addEventListener('click', function (e) { e.preventDefault(); openAt(i, s); }); });
    $('.x', lb).addEventListener('click', close); $('.p', lb).addEventListener('click', function () { step(-1); }); $('.n', lb).addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'Tab') { var i = btns.indexOf(document.activeElement); e.preventDefault(); btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus(); }
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }, { passive: true });
  })();

  /* ---------- copy buttons (colours, phone, email) ---------- */
  function fallbackCopy(t) { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* blocked */ } document.body.removeChild(a); return ok; }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy'), label = $('span', b) || b, old = label.textContent;
      var done = function () { label.textContent = 'Copied'; b.classList.add('done'); setTimeout(function () { label.textContent = old; b.classList.remove('done'); }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { if (fallbackCopy(t)) done(); });
      else if (fallbackCopy(t)) done();
    });
  });

  /* ---------- audience switch (business / individual): URL hash + this tab's session, no cookies ---------- */
  function aud() { return root.getAttribute('data-aud') === 'b2c' ? 'individual' : 'business'; }
  var BASE = 'Hi Dilli Babu, I visited your portfolio website. I am interested in your branding and design services. Can we discuss my project?';
  function refreshWa() {
    var suffix = aud() === 'individual' ? ' It is for myself.' : ' It is for my business.';
    $$('a.wa').forEach(function (a) {
      var m = a.href.match(/^(https:\/\/wa\.me\/\d+\?text=)(.*)$/); if (!m || a.id === 'wa-send') return;
      var t = a.dataset.msg || (a.dataset.msg = decodeURIComponent(m[2]));
      a.href = m[1] + encodeURIComponent(t + suffix);
    });
  }
  function setAud(a, push) {
    root.setAttribute('data-aud', a === 'individual' ? 'b2c' : 'b2b');
    try { sessionStorage.setItem('aud', a); } catch (e) { /* storage blocked */ }
    if (push && history.replaceState) { try { history.replaceState(null, '', '#' + a); } catch (e) { /* ignore */ } }
    $$('.aud [data-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set') === a)); });
    var sel = $('#f-aud'); if (sel) sel.value = a;
    refreshWa();
  }
  $$('.aud [data-set]').forEach(function (b) { b.addEventListener('click', function () { setAud(b.getAttribute('data-set'), true); }); });
  window.addEventListener('hashchange', function () { var h = location.hash.replace('#', ''); if (h === 'individual' || h === 'business') setAud(h, false); });

  /* ---------- enquiry form: composes a WhatsApp message; "Send through the site" posts to /api/contact ---------- */
  (function () { // own function scope, like the lightbox
    var form = $('#enquiry');
    if (!form) return;
    var st = $('.status', form), go = $('#wa-send'), val = function (id) { return ($('#' + id).value || '').trim(); };
    // The select's own visible option text, lower-cased for "I am: ..." — reads whichever of business,
    // individual or other the visitor picked without hard-coding a two-way ternary for a three-way field.
    var label = function (id) { var o = $('#' + id); o = o && o.options[o.selectedIndex]; return o ? o.textContent.trim() : ''; };
    var compose = function () {
      var lines = [BASE, '', 'Name: ' + val('f-name')];
      if (val('f-phone')) lines.push('Phone: ' + val('f-phone'));
      if (val('f-email')) lines.push('Email: ' + val('f-email'));
      lines.push('I am: ' + (function (t) { return t.charAt(0).toLowerCase() + t.slice(1); })(label('f-aud')));
      if (val('f-biz')) lines.push('Business name: ' + val('f-biz'));
      if (val('f-svc')) lines.push('I need: ' + val('f-svc'));
      if (val('f-bud')) lines.push('Budget: ' + val('f-bud'));
      if (val('f-via')) lines.push('Preferred contact: ' + val('f-via'));
      lines.push('', val('f-msg'));
      return lines.join('\n');
    };
    var check = function () {
      var e = {};
      if (!val('f-name')) e.name = 'Please tell me your name.';
      if (val('f-email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('f-email'))) e.email = 'Please enter a valid email.';
      if (val('f-phone').replace(/\D/g, '').length < 7 && !val('f-email')) e.phone = 'Add a phone number or an email so I can reply.';
      if (val('f-msg').length < 10) e.message = 'Please write at least a sentence (10+ characters).';
      $$('.err', form).forEach(function (x) { x.textContent = e[x.getAttribute('data-for')] || ''; });
      return Object.keys(e).length === 0;
    };
    var upd = function () { go.href = 'https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(compose()); };
    form.addEventListener('input', upd); upd();
    $$('input,select,textarea', form).forEach(function (f) { f.addEventListener('focus', function () { document.body.classList.add('form-focus'); }); f.addEventListener('blur', function () { document.body.classList.remove('form-focus'); }); });
    go.addEventListener('click', function (e) {
      if (!check()) { e.preventDefault(); st.className = 'status bad'; st.textContent = 'Please fix the highlighted fields first.'; var first = $('.err:not(:empty)', form); if (first) first.parentNode.querySelector('input,textarea,select').focus(); return; }
      upd(); st.className = 'status ok'; st.textContent = 'WhatsApp opens in a new tab with your message. Press send there. Nothing has been sent yet.';
    });
    $('#copy-msg').addEventListener('click', function () {
      if (!check()) { st.className = 'status bad'; st.textContent = 'Please fix the highlighted fields first.'; return; }
      var t = compose(), ok = function () { st.className = 'status ok'; st.textContent = 'Message copied. Paste it into WhatsApp or an email to ' + form.getAttribute('data-email') + '.'; };
      var bad = function () { if (fallbackCopy(t)) ok(); else { st.className = 'status bad'; st.textContent = 'Copy was blocked here. Use "Open WhatsApp with this message" instead.'; } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, bad); else bad();
    });
    // data-api holds the enquiry endpoint. It is absent on a static export (GitHub Pages cannot run the
    // Express API), so there is nothing to post to. Pressing Enter in a field still fires submit even with no
    // submit button, hence the guard: point the visitor at WhatsApp rather than fire a request that cannot work.
    var endpoint = form.getAttribute('data-api');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!check()) { st.className = 'status bad'; st.textContent = 'Please fix the highlighted fields first.'; return; }
      if (!endpoint) { st.className = 'status'; st.textContent = 'This page cannot send the message itself. Use “Open WhatsApp with this message”, or “Copy message” and email it to ' + form.getAttribute('data-email') + '.'; return; }
      var btn = $('button[type=submit]', form); if (btn) btn.disabled = true;
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return [r.status, j]; }); })
        .then(function (a) {
          var s = a[0], j = a[1];
          // This app's own API answers 201 {ok:true}; Web3Forms answers 200 {success:true}. Either counts as sent.
          if ((s === 201 || s === 200) && j.success !== false) { form.reset(); setAud(aud(), false); upd(); st.className = 'status ok'; st.textContent = 'Thank you. Your message has been received.'; }
          else if (s === 422 && j.errors) { Object.keys(j.errors).forEach(function (k) { var el = $('.err[data-for="' + k + '"]', form); if (el) el.textContent = j.errors[k]; }); st.className = 'status bad'; st.textContent = 'Please fix the highlighted fields first.'; }
          else { st.className = 'status bad'; st.textContent = s === 429 ? 'Too many messages. Please try again later.' : 'The site could not save your message. Please use the WhatsApp button instead.'; }
        })
        .catch(function () { st.className = 'status bad'; st.textContent = 'Network error. Please try again, or use the WhatsApp button.'; })
        .then(function () { if (btn) btn.disabled = false; });
    });
  })();
  setAud(aud(), false);
})();
