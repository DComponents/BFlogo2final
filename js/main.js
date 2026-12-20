(function () {
  'use strict';

  function initHeroVideo() {
    var video = document.querySelector('.hero__video');
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    var tryPlay = function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* retry on interaction */ });
    };
    tryPlay();
    var retry = function () {
      if (!video.paused) return;
      tryPlay();
    };
    ['touchstart', 'click', 'scroll', 'keydown'].forEach(function (evt) {
      window.addEventListener(evt, retry, { once: true, passive: true });
    });
    video.addEventListener('loadeddata', tryPlay);
  }

  function initLoader() {
    var el = document.getElementById('bf-loader');
    if (!el) return;
    var done = false, start = Date.now();
    var hide = function () {
      if (done) return;
      done = true;
      el.classList.add('is-done');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 800);
    };
    var run = function () { setTimeout(hide, Math.max(0, 1400 - (Date.now() - start))); };
    window.addEventListener('load', run);
    setTimeout(run, 2800);
  }

  function initNav() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var fn = function () { nav.classList.toggle('is-scrolled', window.scrollY > 12); };
    fn();
    window.addEventListener('scroll', fn, { passive: true });
  }

  function initMobileMenu() {
    var toggle = document.getElementById('bf-toggle');
    var menu = document.getElementById('bf-menu');
    if (!toggle || !menu) return;
    var setMenu = function (open) {
      document.body.classList.toggle('menu-open', open);
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  function initStatus() {
    var SCHEDULE = { 0: null, 1: [10, 17.5], 2: [9, 18.5], 3: [9, 18.5], 4: [9, 19], 5: [9, 19], 6: [8.5, 16] };
    var DAYNAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var fmt = function (t) {
      var h = Math.floor(t), m = Math.round((t - h) * 60), ap = h >= 12 ? 'pm' : 'am', h12 = ((h + 11) % 12) + 1;
      return h12 + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ap;
    };
    var now = new Date(), day = now.getDay(), hour = now.getHours() + now.getMinutes() / 60;
    var row = document.querySelector('.hours tr[data-day="' + day + '"]');
    if (row) row.classList.add('today');
    var range = SCHEDULE[day], open = !!(range && hour >= range[0] && hour < range[1]);
    var el = document.getElementById('bf-status');
    if (!el) return;
    var label = el.querySelector('b');
    el.setAttribute('data-open', open ? 'true' : 'false');
    if (open) {
      label.textContent = 'Open now · til ' + fmt(range[1]);
    } else if (range && hour < range[0]) {
      label.textContent = 'Opens ' + fmt(range[0]) + ' today';
    } else {
      var d = day, hops = 0;
      while (hops < 8) { d = (d + 1) % 7; hops++; if (SCHEDULE[d]) break; }
      label.textContent = 'Closed · opens ' + DAYNAME[d] + ' ' + fmt(SCHEDULE[d][0]);
    }
  }

  function initReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { ro.observe(el); });

    var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['services', 'book', 'barbers', 'work', 'reviews', 'visit'].forEach(function (id) {
      var s = document.getElementById(id); if (s) spy.observe(s);
    });
  }

  function initBooking() {
    var bookWrap = document.getElementById('bf-bookWrap');
    var bookFrame = document.getElementById('bf-bookFrame');
    if (!bookFrame || !bookWrap) return;
    var loadBooking = function () {
      if (bookFrame.dataset.src && !bookFrame.getAttribute('src')) {
        bookFrame.setAttribute('src', bookFrame.dataset.src);
      }
    };
    bookFrame.addEventListener('load', function () {
      if (bookFrame.getAttribute('src')) bookWrap.classList.add('is-loaded');
    });
    if ('IntersectionObserver' in window) {
      var bio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { loadBooking(); bio.disconnect(); } });
      }, { rootMargin: '700px 0px' });
      bio.observe(bookWrap);
    } else {
      loadBooking();
    }
    setTimeout(loadBooking, 4000);
  }

  function initDock() {
    var dock = document.getElementById('bf-dock');
    if (!dock || !('IntersectionObserver' in window)) return;
    var visCount = 0;
    var zones = ['book', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { visCount += e.isIntersecting ? 1 : -1; });
      dock.classList.toggle('is-hidden', visCount > 0);
    }, { threshold: 0.05 });
    zones.forEach(function (z) { dio.observe(z); });
  }

  function initCascade() {
    var groups = [['.menu', '.menu__row'], ['.awards__grid', '.award'], ['.rev__grid', '.rev']];
    groups.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (c) {
        var kids = c.querySelectorAll(g[1]);
        for (var i = 0; i < kids.length; i++) { kids[i].style.transitionDelay = (i * 45) + 'ms'; }
      });
    });
  }

  function initYear() {
    var yr = document.getElementById('bf-yr');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  function initWorkScroll() {
    var track = document.getElementById('bf-work-track');
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Clone the strip once at runtime so the loop is seamless without
    // hand-duplicated markup in the page source.
    var clones = Array.prototype.map.call(track.children, function (fig) {
      var clone = fig.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      var img = clone.querySelector('img');
      if (img) img.removeAttribute('alt');
      return clone;
    });
    clones.forEach(function (clone) { track.appendChild(clone); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeroVideo();
    initLoader();
    initNav();
    initMobileMenu();
    initStatus();
    initReveals();
    initBooking();
    initDock();
    initCascade();
    initYear();
    initWorkScroll();
  });
})();
