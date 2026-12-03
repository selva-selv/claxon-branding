(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  // nav: solid on scroll + mobile menu
  var nav = $('.nav'), burger = $('.burger');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });
  // reveal on scroll
  var els = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  } else els.forEach(function (e) { e.classList.add('in'); });
  // lightbox (case-study gallery)
  var lb = $('#lb'), shots = $$('.gallery .shot'), cur = 0;
  if (shots.length) {
    var im = $('img', lb), cap = $('.cap', lb);
    var show = function () { im.src = shots[cur].href; im.alt = $('img', shots[cur]).alt; cap.textContent = (cur + 1) + ' / ' + shots.length; };
    var close = function () { lb.hidden = true; document.body.style.overflow = ''; };
    var step = function (d) { cur = (cur + d + shots.length) % shots.length; show(); };
    shots.forEach(function (s, i) { s.addEventListener('click', function (e) { e.preventDefault(); cur = i; show(); lb.hidden = false; document.body.style.overflow = 'hidden'; }); });
    $('.x', lb).onclick = close; $('.p', lb).onclick = function () { step(-1); }; $('.n', lb).onclick = function () { step(1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  }
  // brands filter
  var fb = $$('.filters button');
  fb.forEach(function (b) { b.addEventListener('click', function () {
    fb.forEach(function (x) { x.classList.toggle('on', x === b); });
    $$('.wall .cell').forEach(function (c) { c.hidden = b.dataset.f !== 'all' && c.dataset.k !== b.dataset.f; });
  }); });
  // audience switch (business / individual): hash + sessionStorage, no cookies
  var root = document.documentElement;
  function setAud(a, push) {
    root.setAttribute('data-aud', a === 'individual' ? 'b2c' : 'b2b');
    try { sessionStorage.setItem('aud', a); } catch (e) {}
    if (push && history.replaceState) { try { history.replaceState(null, '', '#' + a); } catch (e) {} }
    var sel = $('#f-aud'); if (sel) sel.value = a;
    refreshWa();
  }
  $$('.aud [data-set]').forEach(function (b) { b.addEventListener('click', function () { setAud(b.dataset.set, true); }); });
  window.addEventListener('hashchange', function () { var h = location.hash.replace('#', ''); if (h === 'individual' || h === 'business') setAud(h, false); });
  // WhatsApp links get the audience (and chosen service) appended to the message
  var BASE = 'Hi Dilli Babu, I visited your portfolio website. I am interested in your branding and design services. Can we discuss my project?';
  function aud() { return root.getAttribute('data-aud') === 'b2c' ? 'individual' : 'business'; }
  function refreshWa() {
    var suffix = aud() === 'individual' ? ' It is for myself.' : ' It is for my business.';
    $$('a.wa').forEach(function (a) {
      var m = a.href.match(/^(https:\/\/wa\.me\/\d+\?text=)(.*)$/); if (!m) return;
      var t = a.dataset.msg || (a.dataset.msg = decodeURIComponent(m[2]));
      a.href = m[1] + encodeURIComponent(t + suffix);
    });
  }
  // contact form: composes a WhatsApp message; nothing is sent from the page itself
  var form = $('#enquiry');
  if (form) {
    var st = $('.status', form), go = $('#wa-send'), val = function (id) { return ($('#' + id).value || '').trim(); };
    var svcSel = $('#f-svc');
    function compose() {
      var lines = [BASE, ''];
      lines.push('Name: ' + val('f-name'));
      if (val('f-phone')) lines.push('Phone: ' + val('f-phone'));
      if (val('f-email')) lines.push('Email: ' + val('f-email'));
      lines.push('I am: ' + (val('f-aud') === 'individual' ? 'an individual or home business' : 'a business'));
      if (val('f-biz')) lines.push('Business name: ' + val('f-biz'));
      if (val('f-svc')) lines.push('I need: ' + val('f-svc'));
      if (val('f-bud')) lines.push('Budget: ' + val('f-bud'));
      if (val('f-via')) lines.push('Preferred contact: ' + val('f-via'));
      lines.push('', val('f-msg'));
      return lines.join('\n');
    }
    function check() {
      var e = {};
      if (!val('f-name')) e.name = 'Please tell me your name.';
      if (val('f-email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('f-email'))) e.email = 'Please enter a valid email.';
      if (val('f-phone').replace(/\D/g, '').length < 7 && !val('f-email')) e.phone = 'Add a phone number or an email so I can reply.';
      if (val('f-msg').length < 10) e.message = 'Please write at least a sentence (10+ characters).';
      $$('.err', form).forEach(function (x) { x.textContent = e[x.dataset.for] || ''; });
      return Object.keys(e).length === 0;
    }
    function upd() { go.href = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(compose()); }
    form.addEventListener('input', upd); upd();
    $$('input,select,textarea', form).forEach(function (f) { f.addEventListener('focus', function () { document.body.classList.add('form-focus'); }); f.addEventListener('blur', function () { document.body.classList.remove('form-focus'); }); });
    go.addEventListener('click', function (e) {
      if (!check()) { e.preventDefault(); st.className = 'status bad'; st.textContent = 'Please fix the highlighted fields first.'; return; }
      upd(); st.className = 'status ok'; st.textContent = 'WhatsApp opens in a new tab with your message. Press send there. Nothing has been sent yet.';
    });
    $('#copy-msg').addEventListener('click', function () {
      if (!check()) { st.className = 'status bad'; st.textContent = 'Please fix the highlighted fields first.'; return; }
      var t = compose();
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { st.className = 'status ok'; st.textContent = 'Message copied. Paste it into WhatsApp or an email to ' + form.dataset.email + '.'; }, function () { st.className = 'status bad'; st.textContent = 'Copy was blocked here. Select the text in the message box and copy it yourself.'; });
    });
    // server mode only: POST /api/contact (the button does not exist on the static copy)
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (!check()) return;
      var btn = $('button[type=submit]', form); if (btn) btn.disabled = true;
      fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return [r.status, j]; }); })
        .then(function (a) {
          var s = a[0], j = a[1];
          if (s === 201) { form.reset(); upd(); st.className = 'status ok'; st.textContent = 'Thank you. Your message has been received.'; }
          else if (s === 422 && j.errors) { Object.keys(j.errors).forEach(function (k) { var el = $('.err[data-for="' + k + '"]', form); if (el) el.textContent = j.errors[k]; }); }
          else { st.className = 'status bad'; st.textContent = s === 429 ? 'Too many messages. Please try again later.' : 'The site could not save your message. Please use the WhatsApp button instead.'; }
        })
        .catch(function () { st.className = 'status bad'; st.textContent = 'Network error. Please try again.'; })
        .then(function () { if (btn) btn.disabled = false; });
    });
  }
  setAud(aud() === 'individual' ? 'individual' : 'business', false);
})();
