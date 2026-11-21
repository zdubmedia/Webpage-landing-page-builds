// Light scroll animations: fade-up reveals, count-ups, and the 92% bar.
// Content is visible by default; this only animates it once the script runs.
(function () {
  window.zdubMotion = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('js');
    return;
  }

  // Things that fade up as they scroll in. The hero is left alone so it shows instantly.
  // (Sections can sit inside the Z reveal's wrappers, so these match any depth under main.)
  var selectors = [
    'main section:not(.hero) .kicker',
    'main section:not(.hero) h2',
    'main section:not(.hero) .lede',
    '.big-stat', '.pull', '.evidence-intro', '.ev', '.evidence-close',
    '.steps li', '.qa article', '.fit > div',
    '.plan-col', '.plan-arrow', '.offer-card li', '.fine',
    'main section:not(.hero) .cta', '.cal-box',
    '.next-steps li'
  ];
  var els = document.querySelectorAll(selectors.join(','));

  // Stagger siblings in the same group so cards land one after another.
  var groups = ['.steps', '.qa', '.fit', '.evidence-grid', '.plan', '.offer-card ul', '.next-steps'];
  els.forEach(function (el) {
    el.classList.add('reveal');
    groups.forEach(function (g) {
      var parent = el.closest(g);
      if (parent && el.parentElement === parent) {
        var i = Array.prototype.indexOf.call(parent.children, el);
        el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
      }
    });
  });

  // Count-ups: the number in the HTML is the final value, so nothing breaks without JS.
  var counters = document.querySelectorAll('[data-count]');
  counters.forEach(function (c) { c.textContent = '0'; });

  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    var dur = 1300, start = null;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in');
      if (el.hasAttribute('data-count')) countUp(el);
      io.unobserve(el);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

  // Sections opened by the Z (z-reveal.js marks them data-z-live) are hidden
  // behind it at first, so their animations wait until the Z starts to fill.
  // z-reveal.js then calls zdubMotion.play(section).
  var watch = [];
  els.forEach(function (el) { watch.push(el); });
  counters.forEach(function (el) { watch.push(el); });
  document.querySelectorAll('.meter').forEach(function (el) { watch.push(el); });

  function held(el) { return !!(el.closest && el.closest('[data-z-live]:not([data-z-played])')); }
  watch.forEach(function (el) { if (!held(el)) io.observe(el); });

  window.zdubMotion = {
    play: function (section) {
      if (section.hasAttribute('data-z-played')) return;
      section.setAttribute('data-z-played', '');
      watch.forEach(function (el) { if (section.contains(el)) io.observe(el); });
    }
  };
})();
