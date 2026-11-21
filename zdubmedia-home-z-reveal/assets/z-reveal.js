// Z reveal: between sections, the logo Z scrolls in as an outline, fills with
// the next section's title card, then opens out to the full screen.
//
// Markup: wrap the lead-in of a section in
//   <div class="z-card" data-z-from="navy" data-z-to="white"> ... </div>
// data-z-from is the colour of the section above, data-z-to the colour the Z
// fills with (navy, white, paper or mint).
//
// If the visitor prefers reduced motion, or the browser can't do it, this
// script does nothing and the page stays as plain stacked sections.
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.z-card'));
  if (!cards.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var can = window.CSS && CSS.supports &&
    (CSS.supports('clip-path', 'polygon(0 0, 1px 0, 0 1px)') ||
     CSS.supports('-webkit-clip-path', 'polygon(0 0, 1px 0, 0 1px)')) &&
    (CSS.supports('position', 'sticky') || CSS.supports('position', '-webkit-sticky'));
  if (reduce || !can) return;

  // The Z, traced from the logo. Points run from the top-right corner
  // anticlockwise, as fractions of the logo's own box (163 wide by 232 tall).
  var Z = [
    [1, 0], [0.19, 0], [0, 0.18], [0.472, 0.18], [0.074, 0.612],
    [0.393, 0.612], [0.196, 1], [0.94, 0.429], [0.577, 0.429]
  ];
  // Where each of those points ends up on the edge of the screen, in the same
  // order, so the Z opens outward without its edges crossing.
  var RECT = [
    [1, 0], [0, 0], [0, 0.2], [0, 0.4], [0, 0.6],
    [0, 0.8], [0, 1], [1, 1], [1, 0.5]
  ];
  var ASPECT = 163 / 232;
  var SVGNS = 'http://www.w3.org/2000/svg';

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function div(cls) { var d = document.createElement('div'); d.className = cls; return d; }

  document.documentElement.classList.add('z-on');

  var gates = cards.map(function (card) {
    var section = card.closest('section');
    var from = card.getAttribute('data-z-from') || 'navy';
    var to = card.getAttribute('data-z-to') || 'white';

    var gate = div('z-gate z-from-' + from + ' z-to-' + to);
    var stage = div('z-stage');
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'z-outline');
    svg.setAttribute('aria-hidden', 'true');
    var poly = document.createElementNS(SVGNS, 'polygon');
    poly.setAttribute('pathLength', '1');
    poly.setAttribute('stroke-dasharray', '1');
    svg.appendChild(poly);
    var win = div('z-window');
    var fill = div('z-fill');

    stage.appendChild(svg);
    win.appendChild(fill);
    stage.appendChild(win);
    gate.appendChild(stage);
    section.parentNode.insertBefore(gate, section);
    card.setAttribute('data-z-live', '');
    fill.appendChild(card);

    return {
      gate: gate, stage: stage, svg: svg, poly: poly, win: win, fill: fill, card: card,
      f: 0, o: 0, played: false, last: ''
    };
  });

  var W = 0, H = 0, T = 0, zw = 0, zh = 0, x0 = 0, y0 = 0;
  var zPts = [], rPts = [];

  function measure() {
    var g = gates[0];
    W = g.stage.clientWidth;
    H = g.stage.offsetHeight;
    T = g.gate.offsetHeight - H;
    // Half the screen wide, unless that would make it taller than ~68% of the screen.
    zw = Math.min(W * 0.5, H * 0.68 * ASPECT);
    zh = zw / ASPECT;
    x0 = (W - zw) / 2;
    y0 = (H - zh) / 2;
    zPts = Z.map(function (p) { return [x0 + p[0] * zw, y0 + p[1] * zh]; });
    rPts = RECT.map(function (p) { return [p[0] * W, p[1] * H]; });

    var outline = Z.map(function (p) {
      return (p[0] * zw).toFixed(1) + ',' + (p[1] * zh).toFixed(1);
    }).join(' ');
    gates.forEach(function (g) {
      g.svg.setAttribute('viewBox', '0 0 ' + zw.toFixed(1) + ' ' + zh.toFixed(1));
      g.svg.style.left = x0 + 'px';
      g.svg.style.top = y0 + 'px';
      g.svg.style.width = zw + 'px';
      g.svg.style.height = zh + 'px';
      g.poly.setAttribute('points', outline);
      g.last = '';
    });
  }

  function setClip(el, value) {
    el.style.webkitClipPath = value;
    el.style.clipPath = value;
  }

  // Returns true while this gate still has easing left to do.
  function render(g, snap) {
    var s = -g.gate.getBoundingClientRect().top; // px scrolled past the pin point
    if (s < -H * 1.2 && g.f === 0 && g.o === 0 && g.last) return false;

    var enter = (s + H) / H;                       // 0 as the stage enters, 1 when pinned
    var draw = clamp((enter - 0.2) / 0.5);         // outline draws itself on the way in
    var tf = clamp((s + 0.22 * H) / (0.22 * H + 0.3 * T)); // fill target
    var to = clamp((s - 0.34 * T) / (0.56 * T));           // open target

    if (snap || s >= T || s <= -H) {
      g.f = tf; g.o = to;
    } else {
      g.f += (tf - g.f) * 0.2;
      g.o += (to - g.o) * 0.16;
      if (Math.abs(tf - g.f) < 0.001) g.f = tf;
      if (Math.abs(to - g.o) < 0.001) g.o = to;
    }

    var k = ease(g.o);
    var f = g.o > 0.001 ? 1 : g.f;
    var key = draw.toFixed(3) + '|' + f.toFixed(3) + '|' + k.toFixed(4);
    if (key !== g.last) {
      g.last = key;

      g.poly.style.strokeDashoffset = (1 - draw).toFixed(3);
      g.svg.style.opacity = (1 - clamp(k * 8)).toFixed(3);

      if (k >= 0.9995) {
        setClip(g.win, 'none');
      } else {
        var pts = [];
        for (var i = 0; i < zPts.length; i++) {
          pts.push((zPts[i][0] + (rPts[i][0] - zPts[i][0]) * k).toFixed(1) + 'px ' +
                   (zPts[i][1] + (rPts[i][1] - zPts[i][1]) * k).toFixed(1) + 'px');
        }
        setClip(g.win, 'polygon(' + pts.join(',') + ')');
      }

      // The fill rises from the foot of the Z to its top.
      setClip(g.fill, f >= 0.999 ? 'none' : 'inset(' + (y0 + zh * (1 - f)).toFixed(1) + 'px 0 0 0)');
      g.win.style.visibility = f <= 0 ? 'hidden' : 'visible';

      // The card grows with the window, like the image inside the letter.
      g.card.style.transform = 'scale(' + (0.6 + 0.4 * k).toFixed(4) + ')';
    }

    if (!g.played && f > 0.55) {
      g.played = true;
      if (window.zdubMotion && window.zdubMotion.play) window.zdubMotion.play(g.card);
    }

    return g.f !== tf || g.o !== to;
  }

  var ticking = false;
  function frame() {
    ticking = false;
    var busy = false;
    for (var i = 0; i < gates.length; i++) {
      if (render(gates[i], false)) busy = true;
    }
    if (busy) request();
  }
  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  var lastW = 0, lastH = 0;
  function onResize() {
    var w = window.innerWidth, h = window.innerHeight;
    // Phones fire resize when the address bar slides away. Ignore those small
    // height changes so the Z doesn't jump mid-scroll.
    if (w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    measure();
    gates.forEach(function (g) { render(g, true); });
  }

  lastW = window.innerWidth; lastH = window.innerHeight;
  measure();
  gates.forEach(function (g) { render(g, true); });
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', function () { measure(); gates.forEach(function (g) { render(g, true); }); });
})();
