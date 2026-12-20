/* Sultan Studio — motion, cursor, chrome, language */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------------- smooth scroll ---------------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.6 });
    if (window.gsap) {
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  window.__lenis = lenis;

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);

    /* ---------------- section cross-fade ---------------- */
    if (!reduce) {
      document.querySelectorAll('.sec').forEach(function (sec) {
        gsap.timeline({
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        })
          .fromTo(sec, { opacity: 0.16 }, { opacity: 1, ease: 'none', duration: 1 })
          .to(sec, { opacity: 0.16, ease: 'none', duration: 1 });
      });
    }

    /* ---------------- reveals ---------------- */
    document.querySelectorAll('.reveal').forEach(function (el) {
      if (reduce) return;
      gsap.fromTo(el,
        { y: 26, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });

    /* ---------------- hero character parallax ---------------- */
    var char = document.getElementById('heroChar');
    var halo = document.querySelector('.halo');
    if (char && !reduce) {
      gsap.to(char, {
        y: -60, ease: 'none',
        scrollTrigger: { trigger: '.sec--hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      if (halo) gsap.to(halo, {
        y: -110, opacity: 0.4, ease: 'none',
        scrollTrigger: { trigger: '.sec--hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  /* ---------------- progress + pager + nav ---------------- */
  var bar = document.getElementById('progressBar');
  var pagerNum = document.getElementById('pagerNum');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.sec'));
  var current = '';

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) {
      if (window.innerWidth <= 860) bar.style.width = (p * 100) + '%';
      else bar.style.height = (p * 100) + '%';
    }
    var mid = window.scrollY + window.innerHeight * 0.42;
    var active = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= mid) active = sections[i];
    }
    if (active && active.id !== current) {
      current = active.id;
      if (pagerNum) pagerNum.textContent = active.getAttribute('data-sec') || '01';
      navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-nav') === current); });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------------- anchor scrolling through lenis ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.2 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------------- lagging glow cursor ---------------- */
  if (fine && !reduce) {
    var cur = document.getElementById('cursor');
    var tx = -100, ty = -100, cx = -100, cy = -100;
    document.body.classList.add('has-cursor');
    window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      if (cur) cur.style.transform = 'translate3d(' + (cx - 8) + 'px,' + (cy - 8) + 'px,0)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a,button').forEach(function (el) {
      el.addEventListener('mouseenter', function () { if (cur) cur.classList.add('is-hot'); });
      el.addEventListener('mouseleave', function () { if (cur) cur.classList.remove('is-hot'); });
    });
  }

  /* ---------------- EN / AR ---------------- */
  var AR = {
    "hero.chip": "القاهرة، مصر · متاح للفريلانس",
    "hero.bio": "مصمم لوجو وهوية بصرية لعلامات طبية وعيادات ومدرّسين.",
    "hero.cta1": "شوف الشغل",
    "hero.cta2": "كلّمني",
    "pill": "كلّمني",
    "scroll": "انزل",
    "about.k": "نبذة",
    "about.h": "طبيب بالدراسة، مصمم بالمهنة.",
    "about.p1": "درست الطب في قصر العيني، جامعة القاهرة، وتخرجت 2025. ونفس السنين راحت في بناء هويات بصرية لعلامات طبية وعيادات ومدرّسين.",
    "about.p2": "إني فاهم العيادة من جوه هو السبب إن البراند بيوصل. أنا بتكلم لغة الناس اللي بتحاول توصلهم، وبصمم الهوية اللي هيستخدموها فعلاً: على الباب، على الروشتة، وفي ستوري الساعة 11 بالليل.",
    "about.s1": "مشروع على بيهانس",
    "about.s2": "خريج قصر العيني",
    "about.s3": "هويات عربي وإنجليزي",
    "about.s4": "القاهرة · شغل ريموت",
    "svc.h": "الخدمات",
    "svc.p": "بشتغل إيه، والمشروع بيمشي إزاي",
    "svc.1.h": "تصميم لوجو",
    "svc.1.p": "علامة واحدة، معمولة صح.",
    "svc.1.a": "مكالمة بريف قصيرة: البراند بيعمل إيه وبيكلم مين",
    "svc.1.b": "3 اتجاهات تختار منهم",
    "svc.1.c": "تنقيح لحد ما تشتغل وهي صغيرة، بلون واحد، وعربي وإنجليزي",
    "svc.1.d": "الملفات النهائية بصيغ SVG وPNG وPDF، ودليل استخدام صفحة واحدة",
    "svc.2.h": "هوية بصرية",
    "svc.2.p": "السيستم كله، مش العلامة بس.",
    "svc.2.a": "عائلة اللوجو وتركيباته",
    "svc.2.b": "بالِت الألوان وتنسيق الخطوط",
    "svc.2.c": "قوالب لاي أوت وسوشيال ميديا",
    "svc.2.d": "دليل براند الفريق يقدر يمشي عليه",
    "svc.2.e": "أساسيات المطبوعات: كارت، ورق رسمي، بروفايل وغلاف",
    "svc.3.h": "تصميم سوشيال ميديا",
    "svc.3.p": "محتوى شكله من البراند.",
    "svc.3.a": "قوالب بوستات وكاروسيل",
    "svc.3.b": "فيجوالز حملات وأغلفة",
    "svc.3.c": "ثامبنايلز وأغلفة ريلز",
    "svc.3.d": "دفعات شهرية، أو لانش لمرة واحدة",
    "proc.h": "المشروع بيمشي إزاي",
    "proc.1.h": "البريف",
    "proc.1.p": "مكالمة أو شات واتساب: البراند، الجمهور، وإيه اللي مش ماشي دلوقتي.",
    "proc.2.h": "الاتجاه",
    "proc.2.p": "مراجع ومودبورد، وبعدها 3 اتجاهات تختار بينهم.",
    "proc.3.h": "التصميم",
    "proc.3.p": "الاتجاه المختار يتنفذ كامل: العلامة، الخط، اللون، والحاجات اللي البراند بيستخدمها فعلاً.",
    "proc.4.h": "التسليم",
    "proc.4.p": "ملفات نهائية بكل الصيغ، دليل قصير، والقوالب اللي محتاجها كل يوم.",
    "car.k": "المسار",
    "car.h": "مدرستين، وعين واحدة.",
    "car.1.t": "قصر العيني، جامعة القاهرة",
    "car.1.w": "بكالوريوس طب · تخرج 2025",
    "car.1.p": "الطب في أكبر مستشفى في مصر. ست سنين تشريح وباثولوجي وراوندات، وهي السبب إن براندات العيادات ليها معنى عندي.",
    "car.2.t": "طبيب امتياز، مستشفيات قصر العيني",
    "car.2.w": "الامتياز · حاليًا",
    "car.2.p": "بلف على أقسام المستشفى كطبيب امتياز سنة أولى. بشوف العيادة بتشتغل من جوه: الطابور، الاستقبال، والورق اللي المريض بياخده.",
    "car.3.t": "سلطان ستوديو",
    "car.3.w": "شغل مستقل · حاليًا",
    "car.3.p": "لوجوهات وهويات وتصميم سوشيال لعلامات طبية وعيادات ومدرّسين. 21 مشروع على بيهانس، من علامة واحدة لأنظمة هوية كاملة.",
    "car.4.t": "بشرح العملية على الملأ",
    "car.4.w": "تيك توك، إنستجرام، لينكدإن",
    "car.4.p": "شرح تصميمات وكواليس شغل العملاء، قرار ورا قرار.",
    "work.h": "أعمال مختارة",
    "work.p": "21 مشروع · هويات وحملات وأغلفة",
    "work.more": "شوف الـ21 مشروع كلهم",
    "stack.k": "الأدوات",
    "stack.h": "العدّة، وبس.",
    "stack.1": "ريتوش، كومبوزيت، كي آرت.",
    "stack.2": "علامات، تايب، أنظمة فيكتور.",
    "stack.3": "قوالب العميل يقدر يمشيها من غيري.",
    "stack.4": "ريلز ومونتاج شورت فورم.",
    "stack.note": "الملفات بتوصل بأي صيغة تحتاجها المطبعة أو المطوّر أو فريق السوشيال: SVG وPDF وPNG وAI والملف المفتوح.",
    "ct.h": "ابدأ مشروع",
    "ct.p": "ابعت البريف، أو سلّم بس.",
    "ct.wa": "كلّمني على واتساب",
    "foot.1": "عبده سلطان · سلطان ستوديو · القاهرة",
    "foot.2": "لوجو وهوية بصرية"
  };

  var EN = {};
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    EN[el.getAttribute('data-i18n')] = el.innerHTML;
  });

  var langBtn = document.getElementById('langBtn');
  function applyLang(lang) {
    var dict = lang === 'ar' ? AR : EN;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (dict[k]) el.innerHTML = dict[k];
    });
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (langBtn) {
      langBtn.setAttribute('aria-pressed', lang === 'ar' ? 'true' : 'false');
      langBtn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'Switch to Arabic');
    }
    try { localStorage.setItem('ss-lang', lang); } catch (e) {}
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  if (langBtn) {
    var saved = 'en';
    try { saved = localStorage.getItem('ss-lang') || 'en'; } catch (e) {}
    if (saved === 'ar') applyLang('ar');
    langBtn.addEventListener('click', function () {
      applyLang(document.documentElement.lang === 'ar' ? 'en' : 'ar');
    });
  }
})();
