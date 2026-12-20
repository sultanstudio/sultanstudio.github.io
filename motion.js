/* Sultan Studio - motion layer: split text, camera moves, character life, magnetic cursor */
(function () {
  'use strict';
  var gsap = window.gsap, ST = window.ScrollTrigger, Lenis = window.Lenis;
  if (!gsap || !ST) return;
  gsap.registerPlugin(ST);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer:fine)').matches;
  var isRTL = function () { return document.documentElement.dir === 'rtl'; };

  /* ---------- 1. split headings into masked words ---------- */
  function split(el) {
    if (el.dataset.split === '1') return;
    var text = el.textContent.trim();
    if (!text) return;
    el.textContent = '';
    var frag = document.createDocumentFragment();
    text.split(/\s+/).forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'w';
      var inner = document.createElement('span');
      inner.className = 'wi';
      inner.textContent = w;
      outer.appendChild(inner);
      frag.appendChild(outer);
      if (i < text.split(/\s+/).length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.appendChild(frag);
    el.dataset.split = '1';
  }

  var heads = document.querySelectorAll('.statement, .hero__name');
  heads.forEach(split);

  if (!reduce) {
    heads.forEach(function (h) {
      var words = h.querySelectorAll('.wi');
      gsap.fromTo(words, { yPercent: 118, rotate: 3 }, {
        yPercent: 0, rotate: 0, duration: 1.05, ease: 'power4.out', stagger: 0.045,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true }
      });
    });
  }

  /* re-split when the language toggle rewrites the text */
  var obs = new MutationObserver(function (list) {
    list.forEach(function (m) {
      var el = m.target;
      if (el.dataset.split === '1' && el.children.length === 0) {
        el.dataset.split = '0';
        split(el);
        el.querySelectorAll('.wi').forEach(function (w) { w.style.transform = 'none'; });
      }
    });
  });
  heads.forEach(function (h) { obs.observe(h, { childList: true }); });

  /* ---------- 2. section camera moves ---------- */
  if (!reduce) {
    document.querySelectorAll('.sec').forEach(function (sec) {
      var wrap = sec.querySelector('.wrap') || sec;
      var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 72%', once: true } });
      tl.fromTo(wrap, { scale: 0.972, y: 40, opacity: 0.45 },
        { scale: 1, y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' });
      var glow = sec.querySelector('.sec__glow');
      if (glow) tl.fromTo(glow, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0);
    });
  }

  /* ---------- 3. work tiles assemble ---------- */
  var tiles = document.querySelectorAll('.tile');
  if (!reduce && tiles.length) {
    gsap.fromTo(tiles, { clipPath: 'inset(0 0 100% 0)', y: 34, opacity: 0 }, {
      clipPath: 'inset(0 0 0% 0)', y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.07,
      scrollTrigger: { trigger: '.grid', start: 'top 82%', once: true }
    });
    gsap.fromTo('.tile img', { scale: 1.22 }, {
      scale: 1, duration: 1.6, ease: 'power3.out', stagger: 0.07,
      scrollTrigger: { trigger: '.grid', start: 'top 82%', once: true }
    });
  }

  /* ---------- 4. cards, steps, timeline build ---------- */
  if (!reduce) {
    [['.cards .card', 0.08], ['.steps .step', 0.07], ['.tl li', 0.08], ['.stack .card', 0.07]].forEach(function (p) {
      var els = document.querySelectorAll(p[0]);
      if (!els.length) return;
      gsap.fromTo(els, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: p[1],
        scrollTrigger: { trigger: els[0].parentNode, start: 'top 84%', once: true }
      });
    });
  }

  /* ---------- 5. character: breath, pointer tilt, scroll dolly ---------- */
  var ch = document.querySelector('.hero__char');
  var halo = document.querySelector('.halo');
  if (ch && !reduce) {
    gsap.to(ch, { y: -10, scale: 1.006, duration: 4.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(ch, { rotate: 0.5, duration: 7.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    if (fine) {
      var rx = 0, ry = 0, tx = 0, ty = 0;
      window.addEventListener('pointermove', function (e) {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      gsap.ticker.add(function () {
        rx += (ty - rx) * 0.06; ry += (tx - ry) * 0.06;
        gsap.set(ch, { rotateY: ry * 9, rotateX: -rx * 6, transformPerspective: 1200, transformOrigin: '50% 40%' });
        if (halo) gsap.set(halo, { x: ry * -22, y: rx * -14 });
      });
    }

    gsap.to(ch, {
      scale: 1.14, y: -70, opacity: 0.25, ease: 'none',
      scrollTrigger: { trigger: '.sec--hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
    });
    if (halo) gsap.to(halo, { scale: 1.35, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '.sec--hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    var scan = document.querySelector('.scan');
    if (scan) gsap.fromTo(scan, { yPercent: -30 }, { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.sec--hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  }

  /* ---------- 6. magnetic cursor + hover weight ---------- */
  var cur = document.querySelector('.cursor');
  if (cur && fine) {
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2, mx = cx, my = cy, snap = null;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      var t = e.target.closest ? e.target.closest('a,button,.tile,.card') : null;
      snap = t ? t.getBoundingClientRect() : null;
    }, { passive: true });
    gsap.ticker.add(function () {
      var dx = mx, dy = my;
      if (snap) { dx = snap.left + snap.width / 2; dy = snap.top + snap.height / 2; }
      cx += (dx - cx) * (snap ? 0.18 : 0.16);
      cy += (dy - cy) * (snap ? 0.18 : 0.16);
      gsap.set(cur, { x: cx, y: cy, scale: snap ? 1.9 : 1 });
    });
    document.querySelectorAll('.tile').forEach(function (t) {
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(t, { rotateY: px * 9, rotateX: -py * 9, transformPerspective: 900, duration: 0.4, ease: 'power2.out' });
      });
      t.addEventListener('pointerleave', function () {
        gsap.to(t, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power3.out' });
      });
    });
  }

  /* ---------- 7. background drift ---------- */
  if (!reduce) {
    gsap.to('.bg-grid', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
  }

  ST.refresh();
  setTimeout(function () { ST.refresh(); }, 700);
})();
