/* PMT Gift Certificates landing page
   Checkout links, tracking, the "who are you buying for" picker, accordions and motion.
   Settings live in config.js. Add ?debug=1 to the URL to log every tracking event
   and to see which checkout links are still missing. */
(function () {
  'use strict';

  var C = window.PMT_GIFT_CONFIG || {};
  var doc = document;
  var root = doc.documentElement;
  var qs = function (s, el) { return (el || doc).querySelector(s); };
  var qsa = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };

  var params = new URLSearchParams(location.search);
  var DEBUG = params.get('debug') === '1';
  var mm = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var REDUCED = mm('(prefers-reduced-motion: reduce)');
  var MOTION = C.motion !== false && !REDUCED;
  var HOVER = mm('(hover: hover) and (pointer: fine)');
  var HAS_IO = 'IntersectionObserver' in window;
  var VARIANT = root.classList.contains('v-parent') ? 'parent' : 'gift';

  root.classList.add('js');
  root.classList.add(MOTION ? 'motion' : 'no-motion');

  /* The 9 certificates. Keys match config.links and the buttons' data-product. */
  var PRODUCTS = {
    basic: 'Basic Course (MTC)',
    intermediate: 'Intermediate Course (IRC)',
    advanced: 'Advanced Course (ARC) Level 1',
    rider_essentials: 'Rider Essentials (Basic + Intermediate)',
    throttle_up: 'Throttle Up (Basic through Advanced L1)',
    ride_to_mastery: 'Ride to Mastery (Basic through Advanced L2)',
    control_confidence: 'Control and Confidence (Intermediate + Advanced L1)',
    elite_rider: 'Elite Rider (Intermediate through Advanced L2)',
    peak_performance: 'Peak Performance (Advanced L1 + L2)'
  };

  /* =====================================================================
     1. TRACKING
     ===================================================================== */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid'];
  var utms = (function () {
    var saved = {};
    try { saved = JSON.parse(sessionStorage.getItem('pmt_utms') || '{}') || {}; } catch (e) { saved = {}; }
    UTM_KEYS.forEach(function (k) { var v = params.get(k); if (v) saved[k] = v; });
    try { sessionStorage.setItem('pmt_utms', JSON.stringify(saved)); } catch (e) { /* storage blocked: keep in memory */ }
    return saved;
  })();

  var T = C.tracking || {};

  function loadMeta(id) {
    try {
      /* Meta Pixel base code */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, doc, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', id);
    } catch (e) { /* never break the page for tracking */ }
  }

  function loadGa(id) {
    try {
      var s = doc.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      doc.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', id, DEBUG ? { debug_mode: true } : {});
    } catch (e) { /* ignore */ }
  }

  /* spec: { meta, custom (bool), ga, params, beacon (bool), done (fn) } */
  function track(spec) {
    var p = { variant: VARIANT };
    var k;
    for (k in (spec.params || {})) p[k] = spec.params[k];
    for (k in utms) p[k] = utms[k];
    if (DEBUG && window.console) console.log('[PMT event]', { meta: spec.meta || '(none)', ga4: spec.ga || '(none)', params: p });
    try {
      if (spec.meta && window.fbq) window.fbq(spec.custom ? 'trackCustom' : 'track', spec.meta, p);
    } catch (e) { /* ignore */ }
    try {
      if (spec.ga && window.gtag) {
        var g = {};
        for (k in p) g[k] = p[k];
        if (spec.beacon) g.transport_type = 'beacon';
        if (spec.done) g.event_callback = spec.done;
        window.gtag('event', spec.ga, g);
      }
    } catch (e) { /* ignore */ }
  }

  if (T.metaPixelId) loadMeta(T.metaPixelId);
  if (T.ga4Id) loadGa(T.ga4Id);
  /* Page load: PageView + ViewContent (GA4 sends page_view on its own) */
  track({ meta: 'PageView' });
  track({ meta: 'ViewContent', params: { content_name: 'Gift Certificates LP', content_category: 'gift_certificate' } });

  function withUtms(url) {
    try {
      var u = new URL(url, location.href);
      UTM_KEYS.forEach(function (k) { if (k !== 'fbclid' && utms[k]) u.searchParams.set(k, utms[k]); });
      return u.toString();
    } catch (e) { return url; }
  }

  /* A buy button with a real checkout link (not the phone fallback) */
  function isCheckout(a) { return /^https?:/i.test(a.getAttribute('href') || ''); }

  /* One click handler for every tracked link */
  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;

    if (a.hasAttribute('data-product')) {
      var prod = a.getAttribute('data-product');
      var price = parseFloat(a.getAttribute('data-price')) || 0;
      var pos = a.getAttribute('data-position');

      /* No checkout link in config yet: the button calls the office instead */
      if (!isCheckout(a)) {
        track({ meta: 'Contact', ga: 'phone_tap', params: { position: pos, product: prod, reason: 'no_checkout_link' } });
        return;
      }

      var spec = {
        meta: 'InitiateCheckout', ga: 'begin_checkout', beacon: true,
        params: {
          content_name: PRODUCTS[prod] || prod, content_ids: [prod], content_category: 'gift_certificate',
          num_items: 1, value: price, currency: 'USD', product: prod, position: pos,
          items: [{ item_id: prod, item_name: PRODUCTS[prod] || prod, item_category: 'gift_certificate', price: price, quantity: 1 }]
        }
      };
      var plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
      var live = !!(window.fbq || window.gtag);
      if (!plain || !live || e.defaultPrevented) { track(spec); return; } /* nothing to wait for: go right away */
      /* Fire the events, then go to checkout in the same tab. Never wait more than 300ms. */
      e.preventDefault();
      var href = a.href;
      var gone = false;
      var go = function () { if (gone) return; gone = true; location.href = href; };
      spec.done = go;
      track(spec);
      setTimeout(go, 300);
      return;
    }

    if (a.hasAttribute('data-pick')) {
      var pick = a.getAttribute('data-pick');
      track({ ga: 'gift_picker', params: { pick: pick, position: a.classList.contains('pick') ? 'picker' : 'link' } });
      var hash = a.getAttribute('href') || '';
      var card = hash.charAt(0) === '#' ? qs(hash) : null;
      if (card) setTimeout(function () { flash(card); }, MOTION ? 650 : 0);
      return;
    }

    if (a.hasAttribute('data-jump')) {
      track({ ga: 'jump_click', params: { position: a.getAttribute('data-jump'), target: a.getAttribute('href') } });
      return;
    }

    var kind = a.getAttribute('data-track');
    if (kind === 'phone') track({ meta: 'Contact', ga: 'phone_tap', params: { position: a.getAttribute('data-position') } });
    else if (kind === 'email') track({ meta: 'Contact', ga: 'email_tap', params: { position: a.getAttribute('data-position') } });
  });

  /* Gold ring on the certificate the picker sent them to */
  function flash(card) {
    card.classList.remove('is-picked');
    void card.offsetWidth;
    card.classList.add('is-picked');
    clearTimeout(card._pickTimer);
    card._pickTimer = setTimeout(function () { card.classList.remove('is-picked'); }, 2600);
  }

  /* Scroll depth 50% / 90% */
  var depthSent = {};
  function checkDepth(y, vh, total) {
    var pct = total > 0 ? ((y + vh) / total) * 100 : 0;
    [50, 90].forEach(function (mark) {
      if (pct >= mark && !depthSent[mark]) {
        depthSent[mark] = true;
        track({ ga: 'scroll_depth', params: { percent: mark } });
      }
    });
  }

  /* The certificate grid came into view (top of the buying funnel) */
  function initGiftsView() {
    var grid = qs('#gifts .gift-grid');
    if (!grid || !HAS_IO) return;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      track({ ga: 'view_gift_certificates' });
    }, { threshold: 0.2 });
    io.observe(grid);
  }

  /* =====================================================================
     2. CONTENT FROM CONFIG (checkout links, phone, privacy)
     ===================================================================== */
  function applyConfig() {
    var links = C.links || {};
    var tel = 'tel:' + (C.phoneTel || '+19253734802');
    var missing = [];

    qsa('a[data-product]').forEach(function (a) {
      var key = a.getAttribute('data-product');
      var url = (links[key] || '').trim();
      if (url) {
        a.href = C.passUtmsToCheckout ? withUtms(url) : url;
      } else {
        a.href = tel; /* fallback until the checkout link is added in config.js */
        if (missing.indexOf(key) === -1) missing.push(key);
      }
    });

    if (C.phoneTel) qsa('a[data-phone]').forEach(function (a) { a.href = tel; });
    if (C.phoneDisplay) qsa('[data-phone-text]').forEach(function (el) { el.textContent = C.phoneDisplay; });
    if (C.privacyUrl) qsa('a[data-privacy]').forEach(function (a) { a.href = C.privacyUrl; });

    if (DEBUG && missing.length) {
      if (window.console) console.warn('[PMT] Checkout links missing in config.js (these buttons call the office for now):', missing.join(', '));
      var b = doc.createElement('div');
      b.setAttribute('role', 'status');
      b.style.cssText = 'position:fixed;z-index:99;left:10px;top:10px;max-width:340px;padding:8px 12px;border-radius:8px;background:#B3261E;color:#fff;font:600 12.5px/1.4 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3)';
      b.textContent = 'Debug: checkout links missing for ' + missing.join(', ') + '. Those buttons call the office until they are added in config.js.';
      doc.body.appendChild(b);
    }
  }

  /* =====================================================================
     3. ACCORDIONS AND STICKY BAR
     ===================================================================== */
  function initAccordions() {
    qsa('details.faq').forEach(function (d) {
      var sum = qs('summary', d);
      var body = qs('.acc-body', d);
      var anim = null;

      d.addEventListener('toggle', function () {
        if (!d.open) return;
        track({ ga: 'faq_open', params: { question: (qs('.faq-q', d) || sum).textContent.trim() } });
      });

      if (!MOTION || !body || !body.animate) return; /* plain open/close */

      sum.addEventListener('click', function (e) {
        e.preventDefault();
        if (anim) anim.cancel();
        var opts = { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' };
        if (!d.open || d.classList.contains('is-closing')) {
          d.classList.remove('is-closing');
          d.open = true;
          var h = body.scrollHeight;
          anim = body.animate({ height: ['0px', h + 'px'], opacity: [0, 1] }, opts);
          anim.onfinish = anim.oncancel = function () { anim = null; };
        } else {
          var from = body.offsetHeight;
          d.classList.add('is-closing');
          anim = body.animate({ height: [from + 'px', '0px'], opacity: [1, 0] }, opts);
          anim.onfinish = function () { d.open = false; d.classList.remove('is-closing'); anim = null; };
          anim.oncancel = function () { anim = null; };
        }
      });
    });
  }

  /* Sticky bar on phones: shows only when no buy or jump button is on screen.
     Gift version jumps to the certificates; parent version buys the Basic course. */
  function initSticky() {
    if (C.stickyMobileCta !== true || !HAS_IO) return;
    var bar = doc.createElement('div');
    bar.className = 'sticky-cta';
    var txt = doc.createElement('p');
    txt.className = 'sticky-txt';
    var strong = doc.createElement('strong');
    var a = doc.createElement('a');
    a.className = 'btn';
    a.innerHTML = '<span class="btn-label"><span class="btn-o"></span></span>';
    if (VARIANT === 'parent') {
      strong.textContent = 'BASIC COURSE · $425';
      txt.appendChild(strong);
      txt.appendChild(doc.createTextNode('Gift certificate, emailed as a PDF'));
      a.href = 'tel:' + (C.phoneTel || '+19253734802');
      a.setAttribute('data-product', 'basic');
      a.setAttribute('data-price', '425');
      a.setAttribute('data-position', 'sticky');
      qs('.btn-o', a).textContent = 'BUY CERTIFICATE';
    } else {
      strong.textContent = 'GIFT CERTIFICATES';
      txt.appendChild(strong);
      txt.appendChild(doc.createTextNode('Every level, from $425'));
      a.href = '#gifts';
      a.setAttribute('data-jump', 'sticky');
      qs('.btn-o', a).textContent = 'SEE OPTIONS';
    }
    txt.style.margin = '0';
    bar.appendChild(txt);
    bar.appendChild(a);
    doc.body.appendChild(bar);
    root.classList.add('has-sticky');

    var seen = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = seen.indexOf(en.target);
        if (en.isIntersecting && i === -1) seen.push(en.target);
        if (!en.isIntersecting && i !== -1) seen.splice(i, 1);
      });
      bar.classList.toggle('is-on', seen.length === 0);
    });
    qsa('main .btn-box').forEach(function (el) { io.observe(el); });
  }

  /* =====================================================================
     4. MOTION
     ===================================================================== */
  function splitWords(el) {
    var lines = qsa('.ln', el);
    if (!lines.length) lines = [el];
    var n = 0;
    lines.forEach(function (line) {
      var words = line.textContent.trim().split(/\s+/);
      line.textContent = '';
      words.forEach(function (w, i) {
        var outer = doc.createElement('span');
        outer.className = 'w';
        var inner = doc.createElement('span');
        inner.style.setProperty('--i', n++);
        inner.textContent = w;
        outer.appendChild(inner);
        line.appendChild(outer);
        if (i < words.length - 1) line.appendChild(doc.createTextNode(' '));
      });
    });
  }

  function buildSplit(host) {
    var pic = qs('picture', host);
    if (!pic) return false;
    var wrap = doc.createElement('div');
    wrap.className = 'split-wrap';
    wrap.setAttribute('aria-hidden', 'true');
    var clips = ['inset(0 66.2% 0 0)', 'inset(0 33% 0 33%)', 'inset(0 0 0 66.2%)'];
    clips.forEach(function (c, i) {
      var s = doc.createElement('div');
      s.className = 'split-slice';
      s.style.setProperty('--i', i);
      s.style.clipPath = c;
      s.style.webkitClipPath = c;
      var clone = pic.cloneNode(true);
      var img = qs('img', clone);
      if (img) { img.alt = ''; img.removeAttribute('loading'); }
      s.appendChild(clone);
      wrap.appendChild(s);
    });
    host.insertBefore(wrap, pic.nextSibling);
    return true;
  }

  var fmt = function (n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  function countUp(el, to, ms, done) {
    var start = null;
    function step(t) {
      if (start === null) start = t;
      var p = clamp((t - start) / ms, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * eased));
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = fmt(to); if (done) done(); }
    }
    requestAnimationFrame(step);
  }

  function initReveals() {
    if (!MOTION || !HAS_IO) return;
    var vh = window.innerHeight;

    function play(el, order) {
      if (el.classList.contains('rv-armed')) {
        el.style.setProperty('--d', (order * 75) + 'ms');
        el.classList.add('rv-in');
        el.classList.remove('rv-armed');
        setTimeout(function () { el.classList.remove('rv-in'); el.style.removeProperty('--d'); }, 1500 + order * 75);
      }
      if (el.classList.contains('wipe-armed')) {
        el.classList.add('wipe-in');
        el.classList.remove('wipe-armed');
        setTimeout(function () { el.classList.remove('wipe-in'); }, 1500);
      }
      if (el.classList.contains('split-armed')) {
        if (!qs('.split-wrap', el)) buildSplit(el);
        void el.offsetWidth;
        el.classList.add('split-go');
        setTimeout(function () {
          el.classList.remove('split-armed');
          el.classList.remove('split-go');
          var w = qs('.split-wrap', el);
          if (w) w.parentNode.removeChild(w);
        }, 1500);
      }
      if (el.classList.contains('words-armed')) {
        el.classList.add('words-in');
        el.classList.remove('words-armed');
      }
      if (el.classList.contains('a-armed')) {
        el.classList.add('a-in');
        el.classList.remove('a-armed');
        if (el.getAttribute('data-anim') === 'cred') {
          var count = qs('[data-count]', el);
          var rate = qs('.cred-rate', el);
          var target = parseInt(count.getAttribute('data-to'), 10) || 1250;
          /* stars fill first (5 x 120ms), then the count, then the rating */
          setTimeout(function () {
            countUp(count, target, 1400, function () { if (rate) rate.classList.add('is-in'); el.classList.add('cred-done'); });
          }, 650);
        }
      }
    }

    var io = new IntersectionObserver(function (entries) {
      var hits = entries.filter(function (en) { return en.isIntersecting; });
      var order = 0;
      hits.forEach(function (en) {
        io.unobserve(en.target);
        var stagger = en.target.hasAttribute('data-rv') && en.target.parentNode && en.target.parentNode.hasAttribute('data-rv-group');
        play(en.target, stagger ? Math.min(order++, 5) : 0);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.14 });

    var late = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        late.unobserve(en.target);
        play(en.target, 0);
      });
    }, { threshold: 0.45 });

    function below(el, frac) {
      var r = el.getBoundingClientRect();
      return r.top > vh * frac;
    }
    /* things inside the hidden version of the hero never animate */
    function shown(el) { return el.offsetParent !== null || el.getClientRects().length > 0; }

    qsa('[data-rv], .h').forEach(function (el) {
      if (!shown(el) || !below(el, 0.9)) return;
      el.classList.add('rv-armed');
      io.observe(el);
    });
    qsa('.wipe').forEach(function (el) {
      if (!shown(el) || !below(el, 0.9)) return;
      el.classList.add('wipe-armed');
      io.observe(el);
    });
    var prep = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        prep.unobserve(en.target);
        if (!qs('.split-wrap', en.target)) buildSplit(en.target);
      });
    }, { rootMargin: '500px 0px 500px 0px' });
    qsa('[data-split]').forEach(function (el) {
      if (!below(el, 0.9) || !qs('picture', el)) return;
      el.classList.add('split-armed');
      prep.observe(el);
      io.observe(el);
    });
    qsa('[data-words]').forEach(function (el) {
      if (!below(el, 0.9)) return;
      splitWords(el);
      el.classList.add('words-armed');
      io.observe(el);
    });
    qsa('[data-anim]').forEach(function (el) {
      var isCred = el.getAttribute('data-anim') === 'cred';
      if (!below(el, isCred ? 0.5 : 0.9)) return;
      el.classList.add('a-armed');
      if (isCred) {
        var c = qs('[data-count]', el);
        if (c) { c.setAttribute('data-to', c.textContent.replace(/[^\d]/g, '')); c.textContent = '0'; }
      }
      (isCred ? late : io).observe(el);
    });
  }

  /* Photos: color lifts when centered on screen (phones) */
  function initPhotoStates() {
    if (!MOTION || !HAS_IO || HOVER) return;
    var center = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-centered', en.isIntersecting); });
    }, { rootMargin: '-34% 0px -34% 0px' });
    qsa('.gift-media.duo, .riders-photo.duo').forEach(function (el) { center.observe(el); });
  }

  /* 3D tilt toward the cursor (desktop only) */
  function initTilt() {
    if (!MOTION || !HOVER) return;
    qsa('[data-tilt]').forEach(function (el) {
      var glare = doc.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);
      var raf = 0;
      el.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = el.getBoundingClientRect();
          var px = clamp((e.clientX - r.left) / r.width, 0, 1);
          var py = clamp((e.clientY - r.top) / r.height, 0, 1);
          el.classList.add('is-tilting');
          el.style.transition = 'transform .15s ease-out';
          el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 10).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg)';
          glare.style.transform = 'translate3d(' + (px * r.width).toFixed(1) + 'px,' + (py * r.height).toFixed(1) + 'px,0)';
        });
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-tilting');
        el.style.transition = '';
        el.style.transform = '';
      });
    });
  }

  /* Spotlight on the final CTA photo (desktop only) */
  function initSpotlight() {
    if (!MOTION || !HOVER) return;
    var sec = qs('.final');
    var bg = sec ? qs('.final-bg', sec) : null;
    var pic = sec ? qs('.final-photo picture', sec) : null;
    if (!sec || !bg || !pic) return;
    var spot = doc.createElement('div');
    spot.className = 'spot';
    spot.setAttribute('aria-hidden', 'true');
    var inner = doc.createElement('div');
    inner.className = 'spot-in';
    var clone = pic.cloneNode(true);
    var img = qs('img', clone);
    if (img) img.alt = '';
    inner.appendChild(clone);
    spot.appendChild(inner);
    bg.appendChild(spot);
    var raf = 0;
    sec.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = bg.getBoundingClientRect();
        var x = e.clientX - r.left;
        var y = e.clientY - r.top;
        inner.style.width = r.width + 'px';
        inner.style.height = r.height + 'px';
        spot.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        inner.style.transform = 'translate3d(' + (210 - x).toFixed(1) + 'px,' + (210 - y).toFixed(1) + 'px,0)';
        spot.classList.add('is-on');
      });
    });
    sec.addEventListener('pointerleave', function () { spot.classList.remove('is-on'); });
  }

  /* Reviews: slow marquee on desktop, swipe row with dots on phones */
  function initReviews() {
    var box = qs('[data-reviews]');
    if (!box) return;
    var trackEl = qs('.rev-track', box);
    var cards = qsa('.rev', trackEl);
    if (MOTION && HOVER && window.innerWidth >= 900) {
      cards.forEach(function (c) {
        var clone = c.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.removeAttribute('data-anim');
        trackEl.appendChild(clone);
      });
      box.classList.add('rev-marquee');
      return;
    }
    var dotsBox = qs('[data-rev-dots]', box);
    if (!dotsBox) return;
    var dots = cards.map(function () { var s = doc.createElement('span'); dotsBox.appendChild(s); return s; });
    var raf = 0;
    function update() {
      raf = 0;
      var mid = trackEl.scrollLeft + trackEl.clientWidth / 2;
      var best = 0;
      var bestD = Infinity;
      cards.forEach(function (c, i) {
        var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === best); });
    }
    trackEl.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  }

  /* Scroll-linked: progress bar, parallax, scroll cue, scroll depth */
  function initScroll() {
    var bar = qs('.progress-bar');
    var para = qs('[data-parallax]');
    var final = qs('.final');
    var scrolled = false;
    var ticking = false;

    function frame() {
      ticking = false;
      var y = window.pageYOffset;
      var vh = window.innerHeight;
      var total = root.scrollHeight;
      checkDepth(y, vh, total);
      if (!MOTION) return;

      if (bar) bar.style.transform = 'scaleX(' + clamp(y / Math.max(1, total - vh), 0, 1).toFixed(4) + ')';
      if (!scrolled && y > 24) { scrolled = true; root.classList.add('scrolled'); }

      if (para && HOVER && final) {
        var fr = final.getBoundingClientRect();
        if (fr.bottom > 0 && fr.top < vh) {
          var off = clamp((fr.top + fr.height / 2 - vh / 2) * -0.15, -fr.height * 0.085, fr.height * 0.085);
          para.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
        }
      }
    }

    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    onScroll();
  }

  /* =====================================================================
     5. START
     ===================================================================== */
  function start() {
    initSticky();   /* before applyConfig, so the sticky buy button gets its checkout link too */
    applyConfig();
    initAccordions();
    initGiftsView();
    initReviews();
    initReveals();
    initPhotoStates();
    initTilt();
    initSpotlight();
    initScroll();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
