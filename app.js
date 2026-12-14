(function () {
  'use strict';

  var html = document.documentElement;
  var head = document.getElementById('site-head');
  var langBtn = document.getElementById('lang-toggle');
  var menuBtn = document.getElementById('menu-btn');
  var menu = document.getElementById('mobile-menu');
  var bar = document.getElementById('progress-bar');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a, .mobile-menu nav a'));
  var mmLangOpts = Array.prototype.slice.call(document.querySelectorAll('.mm-lang-opt'));

  /* ---------- language ---------- */
  function setLang(lang) {
    var ar = lang === 'ar';
    html.lang = ar ? 'ar' : 'en';
    html.dir = ar ? 'rtl' : 'ltr';
    var nodes = document.querySelectorAll('[data-ar]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      el.textContent = ar ? el.dataset.ar : el.dataset.en;
    }
    langBtn.textContent = ar ? 'EN' : 'ع';
    langBtn.setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل للعربية');
    for (var j = 0; j < mmLangOpts.length; j++) {
      mmLangOpts[j].setAttribute('aria-pressed', mmLangOpts[j].dataset.lang === (ar ? 'ar' : 'en') ? 'true' : 'false');
    }
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  langBtn.addEventListener('click', function () {
    setLang(html.lang === 'ar' ? 'en' : 'ar');
  });

  mmLangOpts.forEach(function (opt) {
    opt.addEventListener('click', function () {
      if (opt.dataset.lang === html.lang) return;
      setLang(opt.dataset.lang);
      if (menu && !menu.hidden) closeMenu();
    });
  });

  var param = null;
  try { param = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  if (param === 'ar' || param === 'en') setLang(param);
  else if (saved === 'ar') setLang('ar');

  /* ---------- sticky header state, progress, active section ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var ticking = false;

  function setActive(id) {
    navLinks.forEach(function (a) {
      var match = id && a.getAttribute('href') === '#' + id;
      if (match) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function activeSection() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (sections.length && max > 0 && y >= max - 2) return sections[sections.length - 1].id;
    var probe = (head ? head.offsetHeight : 60) + 28;
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) current = sections[i].id;
    }
    return current;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (head) head.classList.toggle('is-scrolled', y > 8);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
        bar.style.width = pct.toFixed(2) + '%';
      }
      setActive(activeSection());
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  function closeMenu() {
    if (!menu) return;
    menu.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }

  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      if (menu.hidden) openMenu(); else closeMenu();
    });

    menu.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== menu) {
        if (t.tagName === 'A') { closeMenu(); break; }
        t = t.parentNode;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) {
        closeMenu();
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && !menu.hidden) closeMenu();
    });
  }
})();
