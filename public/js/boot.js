// Runs in <head> before first paint. It is a file (not an inline script) so the Content-Security-Policy can stay strict.
// Sets the "js" flag and the audience (business / individual) from the URL hash or this tab's session.
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  var a = 'business';
  try {
    var h = location.hash.replace('#', '');
    if (h === 'individual' || h === 'business') a = h;
    else a = sessionStorage.getItem('aud') || a;
  } catch (e) { /* storage blocked: default to business */ }
  d.setAttribute('data-aud', a === 'individual' ? 'b2c' : 'b2b');
})();
