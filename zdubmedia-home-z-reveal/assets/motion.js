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
  var selectors = [
    'main > section:not(.hero) .kicker',
    'main > section:not(.hero) h2',
    'main > section:not(.hero) .lede',
    '.big-stat', '.pull', '.evidence-intro', '.ev', '.evidence-close',
    '.steps li', '.qa article', '.fit > div',
    '.plan-col', '.plan-arrow', '.offer-card li', '.fine',
    'main > section:not(.hero) .cta', '.cal-box',
    '.next-steps li'
  ];
  // Anything inside a live Z card is left alone here: z-reveal.js shows it and
  // calls zdubMotion.play() when the Z fills.
  function inCard(el) { return !!(el.closest && el.closest('[data-z-live]')); }
  var els = Array.prototype.filter.call(document.querySelectorAll(selectors.join(',')), function (el) { return !inCard(el); });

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

  els.forEach(function (el) { io.observe(el); });
  counters.forEach(function (el) { if (!inCard(el)) io.observe(el); });
  document.querySelectorAll('.meter').forEach(function (el) { if (!inCard(el)) io.observe(el); });

  // Called by z-reveal.js for the count-ups and bars inside a Z card.
  window.zdubMotion = {
    play: function (root) {
      root.querySelectorAll('[data-count]').forEach(countUp);
      root.querySelectorAll('.meter').forEach(function (el) { el.classList.add('in'); });
    }
  };
})();
