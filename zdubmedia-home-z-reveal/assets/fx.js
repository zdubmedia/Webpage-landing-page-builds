// Extra effects, in the style of the reference site. See fx.css for the list.
// Loads before z-reveal.js and motion.js. Does nothing with reduced motion.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.documentElement.classList.add('fx-on');

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  // 1. Headline words rise ----------------------------------------------------
  // Each word gets its own mask so it can slide up into place. Words still wrap
  // naturally, so nothing needs re-measuring on resize. The hero plays on load;
  // section headlines play when motion.js marks them as scrolled in.
  function splitWords(el) {
    var i = 0;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { walk(n); return; }
        if (n.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var mask = document.createElement('span');
          var word = document.createElement('span');
          mask.className = 'fx-w';
          word.className = 'fx-w-in';
          word.style.setProperty('--i', i++);
          word.textContent = part;
          mask.appendChild(word);
          frag.appendChild(mask);
        });
        node.replaceChild(frag, n);
      });
    })(el);
    el.classList.add('fx-words');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.hero h1, main section:not(.hero) h2'), splitWords);

  // 2. Scrolling section labels ------------------------------------------------
  // Same speed across the screen for every label, whatever its length or size:
  // about 1.4 full-size letter-heights a second. A label can be shrunk with
  // --fx-scale and nudged faster with data-speed (1.15 = 15% faster).
  // The track is two identical halves and loops after one half.
  var MARQUEE_SPEED = 1.39; // in full-size ems per second, the pace of the first version
  function paceMarquees() {
    Array.prototype.forEach.call(document.querySelectorAll('.fx-marquee-track'), function (track) {
      var first = track.firstElementChild;
      if (!first) return;
      var box = track.parentNode;
      var scale = parseFloat(getComputedStyle(box).getPropertyValue('--fx-scale')) || 1;
      var boost = parseFloat(box.getAttribute('data-speed')) || 1;
      var em = (parseFloat(getComputedStyle(first).fontSize) || 100) / scale;
      var half = track.scrollWidth / 2;
      track.style.animationDuration = (half / (em * MARQUEE_SPEED * boost)).toFixed(2) + 's';
    });
  }
  paceMarquees();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paceMarquees);
  window.addEventListener('load', paceMarquees);

  // 3. The offer grows ----------------------------------------------------------
  // The section comes in as a rounded card, narrower than the page, and widens
  // to full width as it rises.
  var grows = Array.prototype.map.call(document.querySelectorAll('section[data-fx="grow"]'), function (section) {
    var wrap = document.createElement('div');
    wrap.className = 'fx-grow-wrap fx-from-' + (section.getAttribute('data-fx-from') || 'white');
    section.parentNode.insertBefore(wrap, section);
    wrap.appendChild(section);
    return { el: section, p: -1, last: '' };
  });

  // 4. Question list --------------------------------------------------------------
  // The question nearest the middle of the screen is lit; the rest are dimmed.
  var lists = Array.prototype.map.call(document.querySelectorAll('[data-fx="focus"]'), function (list) {
    list.classList.add('fx-focus');
    return { el: list, items: Array.prototype.slice.call(list.children), on: null };
  });

  function setClip(el, value) {
    el.style.webkitClipPath = value;
    el.style.clipPath = value;
  }

  function frame() {
    ticking = false;
    var H = window.innerHeight, W = window.innerWidth;
    var busy = false;

    grows.forEach(function (g) {
      var top = g.el.getBoundingClientRect().top;
      var target = clamp((H - top) / (H * 0.72));   // 0 as it enters, 1 when its top is 28% down
      if (g.p < 0) g.p = target;
      g.p += (target - g.p) * 0.2;
      if (Math.abs(target - g.p) < 0.001) g.p = target; else busy = true;
      var k = easeOut(g.p);
      var value = 'none';
      if (k < 0.999) {
        var side = (1 - k) * Math.max(14, W * 0.11);
        var topInset = (1 - k) * 36;
        var radius = (1 - k) * 44 + 0.01;
        value = 'inset(' + topInset.toFixed(1) + 'px ' + side.toFixed(1) + 'px 0 ' + side.toFixed(1) + 'px round ' +
          radius.toFixed(1) + 'px ' + radius.toFixed(1) + 'px 0 0)';
      }
      if (value !== g.last) { g.last = value; setClip(g.el, value); }
    });

    lists.forEach(function (l) {
      var r = l.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      var line = H * 0.46, best = null, bestD = Infinity;
      l.items.forEach(function (item) {
        var b = item.getBoundingClientRect();
        var d = line < b.top ? b.top - line : line > b.bottom ? line - b.bottom : 0;
        if (d < bestD) { bestD = d; best = item; }
      });
      if (best !== l.on) {
        if (l.on) l.on.classList.remove('is-on');
        if (best) best.classList.add('is-on');
        l.on = best;
      }
    });

    if (busy) request();
  }

  var ticking = false;
  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  if (grows.length || lists.length) {
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    request();
  }
})();
