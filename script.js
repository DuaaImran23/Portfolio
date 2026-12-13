/* ============================================
   Duaa Imraan — Portfolio
   script.js
   1. Reveal-on-scroll animations
   2. Scroll progress bar
   3. Cursor spotlight on project cards
   4. Mobile navigation menu (toggle)
   5. Active link highlighting while scrolling (scrollspy)
   6. Screenshot gallery: filter buttons and lightbox viewer
   ============================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal, .project');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in-view'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- 2. Scroll progress bar ---------- */
  var bar = document.getElementById('scroll-progress');
  function updateProgress() {
    var h = document.documentElement;
    var scrolled = h.scrollTop || document.body.scrollTop;
    var height = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
    var pct = height > 0 ? (scrolled / height) * 100 : 0;
    if (bar) bar.style.width = pct + '%';
  }

  /* ---------- 3. Cursor spotlight on project cards ---------- */
  if (!reduceMotion) {
    document.querySelectorAll('.project').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- 4. Mobile menu ---------- */
  var header = document.querySelector('header.nav');
  var toggle = document.querySelector('.menu-toggle');
  var navLinks = document.querySelectorAll('nav.links a');

  function setMenu(open) {
    if (!header || !toggle) return;
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
  }
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- 5. Scrollspy: highlight the current section's link ---------- */
  var spy = [];
  navLinks.forEach(function (a) {
    var href = a.getAttribute('href');
    if (href && href.charAt(0) === '#') {
      var target = document.querySelector(href);
      if (target) spy.push({ link: a, el: target });
    }
  });
  function updateSpy() {
    var y = window.scrollY + 140;
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    var current = null;
    spy.forEach(function (s) {
      if (s.el.offsetTop <= y) current = s;
    });
    if (atBottom && spy.length) current = spy[spy.length - 1];
    navLinks.forEach(function (a) { a.classList.remove('active'); });
    if (current) current.link.classList.add('active');
  }

  /* ---------- 6. Screenshot gallery: filters + lightbox viewer ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var filterBtns = document.querySelectorAll('.filter-btn');
  var lightbox = document.getElementById('lightbox');

  function visibleShots() {
    return shots.filter(function (s) { return !s.parentNode.hidden; });
  }
  function applyFilter(name) {
    shots.forEach(function (s) {
      var groups = (s.getAttribute('data-group') || '').split(' ');
      s.parentNode.hidden = !(name === 'all' || groups.indexOf(name) !== -1);
    });
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === name ? 'true' : 'false');
    });
  }
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  if (lightbox && shots.length) {
    var lbImg = document.getElementById('lb-img');
    var lbCaption = document.getElementById('lb-caption');
    var lbCount = document.getElementById('lb-count');
    var current = [];
    var index = 0;
    var lastFocus = null;

    var show = function (i) {
      index = (i + current.length) % current.length;
      var s = current[index];
      lbImg.src = s.getAttribute('href');
      lbImg.alt = s.getAttribute('data-caption') || '';
      lbCaption.textContent = s.getAttribute('data-caption') || '';
      lbCount.textContent = (index + 1) + ' / ' + current.length;
      [index + 1, index - 1].forEach(function (k) {
        var n = current[(k + current.length) % current.length];
        if (n) { new Image().src = n.getAttribute('href'); }
      });
    };
    var openViewer = function (shot) {
      current = visibleShots();
      var i = current.indexOf(shot);
      if (i === -1) { applyFilter('all'); current = visibleShots(); i = current.indexOf(shot); }
      lastFocus = document.activeElement;
      lightbox.hidden = false;
      document.documentElement.classList.add('lb-open');
      show(i);
      lightbox.querySelector('.lb-close').focus();
    };
    var closeViewer = function () {
      lightbox.hidden = true;
      document.documentElement.classList.remove('lb-open');
      lbImg.removeAttribute('src');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };

    shots.forEach(function (s) {
      s.addEventListener('click', function (e) { e.preventDefault(); openViewer(s); });
    });
    // Project card picture opens the same gallery
    document.querySelectorAll('.js-open-gallery').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = a.getAttribute('data-target');
        var match = shots.filter(function (s) { return s.getAttribute('href') === target; })[0];
        if (match) openViewer(match);
      });
    });

    lightbox.querySelector('.lb-close').addEventListener('click', closeViewer);
    lightbox.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
    lightbox.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeViewer(); });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') { closeViewer(); }
      else if (e.key === 'ArrowLeft') { show(index - 1); }
      else if (e.key === 'ArrowRight') { show(index + 1); }
      else if (e.key === 'Tab') {
        var f = lightbox.querySelectorAll('button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Swipe left/right on touch screens
    var touchX = null;
    lightbox.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { show(dx < 0 ? index + 1 : index - 1); }
      touchX = null;
    }, { passive: true });
  }

  function onScroll() {
    updateProgress();
    updateSpy();
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
