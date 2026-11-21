// Z reveal: the logo Z rises right behind the section above, fills on the way
// up, then zooms out from its centre until the next section fills the screen.
//
// Markup: add data-z-from to a <section>. Its value is the colour of the
// section above it (navy, white or paper). Optional data-z-tint="mint" fills
// the Z with the logo's mint first, for a section that is the same colour as
// the one above.
//
// If the visitor prefers reduced motion, or the browser can't do it, this
// script does nothing and the page stays as plain stacked sections.
(function () {
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[data-z-from]'));
  if (!sections.length) return;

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
  var ASPECT = 163 / 232;
  var GAP = 28;            // px between the section above and the top of the Z
  var SVGNS = 'http://www.w3.org/2000/svg';

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function div(cls) { var d = document.createElement('div'); d.className = cls; return d; }

  function inside(pts, x, y) {
    var hit = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }

  document.documentElement.classList.add('z-on');

  // The section above each Z gets a shorter bottom gap. Work these out before
  // anything is moved.
  sections.forEach(function (section) {
    var prev = section.previousElementSibling;
    if (prev && prev.tagName !== 'SECTION') {
      var inner = prev.querySelectorAll('section');
      prev = inner.length ? inner[inner.length - 1] : prev;
    }
    if (prev) prev.classList.add('z-before');
  });

  var probe = div('z-probe');
  document.body.appendChild(probe);

  var scenes = sections.map(function (section, index) {
    var scene = div('z-scene z-from-' + (section.getAttribute('data-z-from') || 'navy'));
    scene.style.zIndex = sections.length - index; // an opening Z sits above the scene after it
    var pin = div('z-pin');
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'z-outline');
    svg.setAttribute('aria-hidden', 'true');
    var poly = document.createElementNS(SVGNS, 'polygon');
    poly.setAttribute('pathLength', '1');
    poly.setAttribute('stroke-dasharray', '1');
    svg.appendChild(poly);
    var win = div('z-window');
    var fill = div('z-fill');
    var travel = div('z-travel');

    // Anything the zoom hasn't reached yet shows the section's own colour.
    var bg = getComputedStyle(section).backgroundColor;
    fill.style.background = (!bg || bg === 'transparent' || /, ?0\)$/.test(bg)) ? '#fff' : bg;

    // A section shorter than the screen can't cover it on its own. These two
    // pads carry its colour (inside the Z) and the colour above (outside it)
    // down to the bottom of the screen while the Z is opening.
    var pad = div('z-pad');
    pad.style.background = fill.style.background;
    var padBack = div('z-pad z-pad-back');

    section.parentNode.insertBefore(scene, section);
    section.setAttribute('data-z-live', '');
    fill.appendChild(section);
    fill.appendChild(pad);
    var tint = null;
    if (section.getAttribute('data-z-tint')) {
      tint = div('z-tint z-tint-' + section.getAttribute('data-z-tint'));
      fill.appendChild(tint);
    }
    win.appendChild(fill);
    pin.appendChild(padBack);
    pin.appendChild(svg);
    pin.appendChild(win);
    scene.appendChild(pin);
    scene.appendChild(travel);

    return {
      scene: scene, section: section, svg: svg, poly: poly, win: win, fill: fill,
      tint: tint, travel: travel, pad: pad, padBack: padBack,
      f: 0, o: 0, played: false, last: ''
    };
  });

  var W = 0, H = 0, T = 0, zw = 0, zh = 0, x0 = 0, y0 = 0, ox = 0, oy = 0, S = 10;
  var zPts = [];

  function measure() {
    W = scenes[0].scene.clientWidth;
    H = probe.offsetHeight || window.innerHeight;
    T = scenes[0].travel.offsetHeight;
    // Half the screen wide, unless that would make it taller than ~68% of the screen.
    zw = Math.min(W * 0.5, H * 0.68 * ASPECT);
    zh = zw / ASPECT;
    x0 = (W - zw) / 2;
    y0 = (H - zh) / 2;
    ox = W / 2;
    oy = H / 2;
    zPts = Z.map(function (p) { return [x0 + p[0] * zw, y0 + p[1] * zh]; });

    // How far the Z has to grow, from its centre, to cover all four corners.
    var corners = [[0, 0], [W, 0], [0, H], [W, H]];
    var need = 1;
    for (var s = 1; s <= 40; s += 0.1) {
      var grown = zPts.map(function (p) { return [ox + (p[0] - ox) * s, oy + (p[1] - oy) * s]; });
      for (var c = 0; c < 4; c++) {
        if (!inside(grown, corners[c][0], corners[c][1])) { need = s; break; }
      }
    }
    S = need * 1.06 + 0.2;

    var outline = Z.map(function (p) {
      return (p[0] * zw).toFixed(1) + ',' + (p[1] * zh).toFixed(1);
    }).join(' ');
    var overlap = Math.max(0, Math.round(y0 - GAP));
    scenes.forEach(function (g) {
      g.scene.style.setProperty('--z-ov', overlap + 'px');
      g.svg.setAttribute('viewBox', '0 0 ' + zw.toFixed(1) + ' ' + zh.toFixed(1));
      g.svg.style.left = x0 + 'px';
      g.svg.style.top = y0 + 'px';
      g.svg.style.width = zw + 'px';
      g.svg.style.height = zh + 'px';
      g.poly.setAttribute('points', outline);
      g.section.style.transformOrigin = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';
      var extra = Math.max(0, Math.ceil(H - g.section.offsetHeight));
      g.pad.style.height = extra + 'px';
      g.padBack.style.height = extra + 'px';
      g.last = '';
    });
  }

  function setClip(el, value) {
    el.style.webkitClipPath = value;
    el.style.clipPath = value;
  }

  // Returns true while this scene still has easing left to do.
  function render(g, snap) {
    var s = -g.scene.getBoundingClientRect().top; // px scrolled past the point where the Z is centred
    var zt = y0 - s;                              // where the top of the Z is on screen

    if (zt > H * 1.2 && g.f === 0 && g.o === 0 && g.last) return false;

    // Outline draws itself as the Z comes over the bottom edge.
    var draw = clamp((H - zt) / (H * 0.3));
    // Fill: starts once the top of the Z is 20% up the screen, done just before it is centred.
    var fillEnd = y0 + H * 0.05;
    var tf = clamp((H * 0.8 - zt) / Math.max(1, H * 0.8 - fillEnd));
    // Zoom: runs while the section is held still.
    var to = clamp(s / (T * 0.9));

    if (snap || s >= T || zt > H) {
      g.f = tf; g.o = to;
    } else {
      g.f += (tf - g.f) * 0.25;
      g.o += (to - g.o) * 0.18;
      if (Math.abs(tf - g.f) < 0.001) g.f = tf;
      if (Math.abs(to - g.o) < 0.001) g.o = to;
    }

    var k = easeInOut(g.o);
    var f = g.o > 0.001 ? 1 : g.f;
    var tail = clamp((s - T * 0.9) / (T * 0.1)); // the last tenth of the scroll room
    var key = draw.toFixed(3) + '|' + f.toFixed(3) + '|' + k.toFixed(4) + '|' + tail.toFixed(3);
    if (key !== g.last) {
      g.last = key;

      g.poly.style.strokeDashoffset = (1 - draw).toFixed(3);
      g.svg.style.opacity = (1 - clamp(k * 10)).toFixed(3);

      if (k >= 0.9995) {
        setClip(g.win, 'none');
        g.section.style.transform = 'none';
      } else {
        // Same Z, just bigger: every point moves straight out from the centre.
        var sc = Math.pow(S, k);
        var pts = [];
        for (var i = 0; i < zPts.length; i++) {
          pts.push((ox + (zPts[i][0] - ox) * sc).toFixed(1) + 'px ' +
                   (oy + (zPts[i][1] - oy) * sc).toFixed(1) + 'px');
        }
        setClip(g.win, 'polygon(' + pts.join(',') + ')');
        // The section starts a little small inside the Z and grows with it.
        var c = 0.74 + 0.26 * easeOut(clamp(k / 0.8));
        g.section.style.transform = 'scale(' + c.toFixed(4) + ')';
      }

      // The fill rises from the foot of the Z to its top.
      setClip(g.fill, f >= 0.999 ? 'none' : 'inset(' + (y0 + zh * (1 - f)).toFixed(1) + 'px 0 0 0)');
      g.win.style.visibility = f <= 0 ? 'hidden' : 'visible';

      // Once the zoom is done the outer pad goes, and the inner one fades over
      // the last of the scroll room to uncover the next Z below. By then the
      // strip under the section has taken the section's colour, so nothing of
      // the old colour shows through.
      var open = k >= 0.9995;
      g.padBack.style.display = open ? 'none' : 'block';
      g.pad.style.opacity = open ? (1 - tail).toFixed(3) : '1';
      g.pad.style.display = open && tail >= 1 ? 'none' : 'block';
      g.travel.style.background = k > 0.5 ? g.fill.style.background : '';

      if (g.tint) {
        var t = 1 - clamp((k - 0.12) / 0.55);
        g.tint.style.opacity = t.toFixed(3);
        g.tint.style.display = t <= 0 ? 'none' : 'block';
      }
    }

    // Start the section's own fade-ins and count-ups as it comes into view:
    // when the Z begins to fill, or for a solid-colour Z, once the colour has
    // mostly cleared, so they aren't over before you can see them.
    var showing = g.tint ? k > 0.4 : f > 0.03;
    if (!g.played && showing && window.zdubMotion && window.zdubMotion.play) {
      g.played = true;
      window.zdubMotion.play(g.section);
    }

    return g.f !== tf || g.o !== to;
  }

  var ticking = false;
  function frame() {
    ticking = false;
    var busy = false;
    for (var i = 0; i < scenes.length; i++) {
      if (render(scenes[i], false)) busy = true;
    }
    if (busy) request();
  }
  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  function reset() {
    measure();
    scenes.forEach(function (g) { render(g, true); });
  }

  var lastW = window.innerWidth, lastH = window.innerHeight;
  function onResize() {
    var w = window.innerWidth, h = window.innerHeight;
    // Phones fire resize when the address bar slides away. Ignore those small
    // height changes so the Z doesn't jump mid-scroll.
    if (w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    reset();
  }

  // A link to a section the Z opens (the Book buttons) lands with it already open.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    for (var i = 0; i < scenes.length; i++) {
      if (scenes[i].section === target || scenes[i].section.contains(target)) {
        e.preventDefault();
        var top = scenes[i].scene.getBoundingClientRect().top + window.pageYOffset + T + 2;
        if (target !== scenes[i].section) top += target.offsetTop;
        window.scrollTo({ top: top, behavior: 'smooth' });
        return;
      }
    }
  });

  reset();
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', reset);
})();
