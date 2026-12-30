/* NIKOM Security — static site interactions (no framework).
   Reproduces the prototype's behaviour: theme toggle, mobile menu,
   header shadow on scroll, reveal-on-scroll, count-up numbers,
   streaming event lines, process walker, FAQ accordion, project/blog
   filters + search, contact map views, gallery lightbox, mailto forms. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Theme (light/dark, remembered) ---------- */
  var SUN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
  var MOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>';
  var themeBtn = $('.theme-toggle:not(.menu-toggle)');
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    if (themeBtn) themeBtn.innerHTML = t === 'dark' ? SUN : MOON;
    try { localStorage.setItem('nikom-theme', t); } catch (e) {}
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('nikom-theme'); } catch (e) {}
  if (savedTheme === 'dark' || savedTheme === 'light') applyTheme(savedTheme);
  if (themeBtn) themeBtn.addEventListener('click', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-toggle');
  var mobileMenu = $('.mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () { mobileMenu.classList.toggle('open'); });
    $$('a', mobileMenu).forEach(function (a) {
      a.addEventListener('click', function () { mobileMenu.classList.remove('open'); });
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  var hdrWrap = $('.hdr-wrap'), hdr = $('.hdr');
  function onScroll() {
    var sc = window.scrollY > 12;
    if (hdrWrap) hdrWrap.classList.toggle('scrolled', sc);
    if (hdr) hdr.classList.toggle('scrolled', sc);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { rio.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Count-up numbers (final value is in the HTML) ---------- */
  function animateCounter(el) {
    var raw = el.textContent.trim();
    var m = raw.match(/^([^\d]*)([\d\s.,]+)(.*)$/);
    if (!m) return;
    var numStr = m[2].replace(/\s/g, '');
    var target = parseFloat(numStr.replace(',', '.'));
    if (isNaN(target)) return;
    var decimals = (numStr.split(/[.,]/)[1] || '').length;
    var prefix = m[1], suffix = m[3];
    var start = null, dur = 1600;
    function tick(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = target * eased;
      el.textContent = prefix + (decimals ? v.toFixed(decimals) : String(Math.round(v))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    }
    requestAnimationFrame(tick);
  }
  var counters = $$('.counter');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -10% 0px' });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Streaming event lines (integration demo) ---------- */
  $$('.streaming').forEach(function (box) {
    var lines = $$('.stream-line', box);
    if (lines.length < 2) return;
    var i = 0;
    setInterval(function () {
      lines[i].classList.remove('active');
      i = (i + 1) % lines.length;
      lines[i].classList.add('active');
    }, 1800);
  });

  /* ---------- SOC cards: live clock + rotating log rows ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  var socTimes = $$('.soc-time');
  if (socTimes.length) {
    var updClock = function () {
      var d = new Date();
      var s = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      socTimes.forEach(function (el) { el.textContent = s; });
    };
    updClock();
    setInterval(updClock, 1000);
  }
  $$('.soc-card').forEach(function (card, ci) {
    var rows = $$('.soc-row', card);
    if (rows.length < 2) return;
    var tick = 0;
    setInterval(function () {
      tick++;
      rows.forEach(function (row, i) {
        row.classList.toggle('on', i === tick % rows.length);
        row.style.opacity = 1 - ((i - tick % rows.length + rows.length) % rows.length) * 0.32;
        var ts = $('.soc-ts', row);
        if (ts) ts.textContent = pad(((tick + i) * 7 + ci * 11) % 60) + 's';
      });
    }, 2200 + (ci % 4) * 230);
  });

  /* ---------- Process walker ---------- */
  $$('.proc-timeline').forEach(function (tl) {
    var steps = $$('.proc-step', tl);
    var status = $('.proc-status .meta', tl);
    if (!steps.length) return;
    var active = -1, timer = null;
    function render() {
      var completed = active === -2 ? steps.length - 1 : Math.max(active, -1);
      tl.style.setProperty('--progress', (active === -2 ? 100 : (completed + 1) / steps.length * 100) + '%');
      steps.forEach(function (s, i) {
        var state = active === -2 ? 'done' : active === i ? 'active' : i < active ? 'done' : 'idle';
        s.className = s.className.replace(/state-\w+/, 'state-' + state);
      });
      if (status) {
        if (active === -2) status.textContent = 'Цикъл завършен · стандартен work-flow';
        else if (active === -1) status.textContent = 'Готов за изпълнение';
        else {
          var n = $('.proc-n', steps[active]), t = $('.proc-t', steps[active]);
          status.textContent = 'Активна стъпка: ' + (n ? n.textContent : '') + ' · ' + (t ? t.textContent : '');
        }
      }
    }
    function begin() {
      if (timer) return;
      var i = 0; active = 0; render();
      timer = setInterval(function () {
        i = (i + 1) % (steps.length + 2);
        active = i >= steps.length ? -2 : i;
        if (i === steps.length + 1) i = -1;
        render();
      }, 1300);
    }
    if ('IntersectionObserver' in window) {
      var pio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { begin(); pio.disconnect(); }
      }, { threshold: 0.2 });
      pio.observe(tl);
    } else begin();
  });

  /* ---------- FAQ accordion ---------- */
  $$('.faq-item').forEach(function (item) {
    item.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      $$('.faq-item').forEach(function (i) { i.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- Projects filter ---------- */
  var SECTORS = {
    'Всички': 'all', 'Здравеопазване': 'healthcare', 'Хотели': 'hotel',
    'Ритейл': 'retail', 'Складове': 'industrial', 'Държавни': 'government', 'Жилищни': 'residential'
  };
  var prjCards = $$('.prj-card');
  if (prjCards.length) {
    $$('.prj-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.prj-filter-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var label = btn.querySelector('span') ? btn.querySelector('span').textContent.trim() : '';
        var sector = SECTORS[label] || 'all';
        prjCards.forEach(function (card) {
          card.style.display = (sector === 'all' || card.classList.contains('sector-' + sector)) ? '' : 'none';
        });
      });
    });
  }

  /* ---------- Blog filter / search / tags ---------- */
  var blCards = $$('.bl-card');
  if (blCards.length) {
    var blFilter = 'Всички', blTag = null, blQuery = '';
    function applyBlog() {
      blCards.forEach(function (card) {
        var cat = $('.bl-card-cat', card);
        var okCat = blFilter === 'Всички' || (cat && cat.textContent.trim() === blFilter);
        var text = card.textContent.toLowerCase();
        var okTag = !blTag || text.indexOf(blTag.toLowerCase()) !== -1;
        var okQ = !blQuery || text.indexOf(blQuery) !== -1;
        card.style.display = (okCat && okTag && okQ) ? '' : 'none';
      });
    }
    $$('.bl-filter-bar .prj-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.bl-filter-bar .prj-filter-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        blFilter = btn.querySelector('span') ? btn.querySelector('span').textContent.trim() : 'Всички';
        applyBlog();
      });
    });
    var search = $('.bl-search-input');
    if (search) search.addEventListener('input', function () {
      blQuery = search.value.trim().toLowerCase();
      applyBlog();
    });
    $$('.bl-tags-cloud .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var tag = chip.textContent.trim().replace(/^#/, '');
        var was = chip.classList.contains('solid');
        $$('.bl-tags-cloud .chip').forEach(function (c) { c.classList.remove('solid'); });
        blTag = was ? null : tag;
        if (!was) chip.classList.add('solid');
        applyBlog();
      });
    });
  }

  /* ---------- Contact map views ---------- */
  var mapViews = $$('.ctc-map-view');
  if (mapViews.length) {
    var viewIds = ['city', 'blueprint', 'gmaps'];
    $$('.ctc-map-toggle button').forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        $$('.ctc-map-toggle button').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        mapViews.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== viewIds[i]; });
      });
    });
  }

  /* ---------- Contact inquiry type pills ---------- */
  $$('.ctc-type-row .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('.ctc-type-row .chip').forEach(function (c) { c.classList.remove('solid'); });
      chip.classList.add('solid');
    });
  });

  /* ---------- Forms -> mailto ---------- */
  function formToMailto(form, subject) {
    var lines = [];
    $$('.field, .ctc-field', form).forEach(function (f) {
      var label = $('label', f);
      var input = $('input, textarea, select', f);
      if (label && input && input.value.trim()) {
        lines.push(label.textContent.replace(/\*/g, '').replace(/опционално/g, '').trim() + ': ' + input.value.trim());
      }
    });
    if (!lines.length) {
      $$('input, textarea, select', form).forEach(function (input) {
        if (input.value.trim()) lines.push(input.value.trim());
      });
    }
    var typeChip = $('.ctc-type-row .chip.solid');
    if (typeChip) lines.unshift('Тип на запитване: ' + typeChip.textContent.trim());
    var href = 'mailto:office@nikom-security.com'
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(lines.join('\n'));
    window.location.href = href;
  }
  function inquirySubject(form) {
    var tip = $('select[name="tip-obekt"]', form);
    var subject = 'Запитване за безплатен оглед';
    if (tip && tip.value.trim()) subject += ' — ' + tip.value.trim();
    return subject;
  }
  var homeForm = $('.contact-form');
  if (homeForm) homeForm.addEventListener('submit', function (e) {
    e.preventDefault();
    formToMailto(homeForm, inquirySubject(homeForm));
  });
  var ctcForm = $('.ctc-form');
  if (ctcForm) ctcForm.addEventListener('submit', function (e) {
    e.preventDefault();
    formToMailto(ctcForm, inquirySubject(ctcForm));
  });
  var nlForm = $('.bl-nl-form');
  if (nlForm) nlForm.addEventListener('submit', function (e) {
    e.preventDefault();
    formToMailto(nlForm, 'Записване за нюзлетър — NIKOM Security');
  });

  /* ---------- Project gallery lightbox ---------- */
  var tiles = $$('.sg-tile');
  if (tiles.length) {
    var images = tiles.map(function (t) {
      var img = $('img', t);
      return { src: img ? img.getAttribute('src') : '', caption: img ? img.getAttribute('alt') : '' };
    });
    var overlay = null, idx = 0;
    function pad2(n) { return String(n).padStart(2, '0'); }
    function build() {
      overlay = document.createElement('div');
      overlay.className = 'lb-overlay';
      overlay.innerHTML =
        '<div class="lb-topbar"><div class="lb-counter meta"><span class="status-dot"></span><span class="lb-count"></span></div>'
        + '<button class="lb-close" aria-label="Затвори"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'
        + '<button class="lb-nav lb-prev" aria-label="Предишен"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>'
        + '<button class="lb-nav lb-next" aria-label="Следващ"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>'
        + '<div class="lb-stage"><div class="lb-image-wrap lb-dir-next"><img class="lb-image" alt=""/></div></div>'
        + '<div class="lb-bottom"><div class="lb-caption"><span class="meta lb-kadr"></span><span class="lb-cap-text"></span></div>'
        + '<div class="lb-thumbs">'
        + images.map(function (im, i) {
            return '<button class="lb-thumb" aria-label="Кадър ' + (i + 1) + '"><img src="' + im.src + '" alt=""/></button>';
          }).join('')
        + '</div></div>';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
      $('.lb-close', overlay).addEventListener('click', close);
      $('.lb-prev', overlay).addEventListener('click', function () { go(-1); });
      $('.lb-next', overlay).addEventListener('click', function () { go(1); });
      $$('.lb-thumb', overlay).forEach(function (th, i) {
        th.addEventListener('click', function () { idx = i; show(); });
      });
      document.addEventListener('keydown', function (e) {
        if (!overlay || overlay.style.display === 'none') return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      });
    }
    function show() {
      var cur = images[idx];
      $('.lb-image', overlay).src = cur.src;
      $('.lb-image', overlay).alt = cur.caption;
      $('.lb-count', overlay).textContent = pad2(idx + 1) + ' / ' + pad2(images.length);
      $('.lb-kadr', overlay).textContent = 'KADR-' + String(idx + 1).padStart(3, '0');
      $('.lb-cap-text', overlay).textContent = cur.caption;
      $$('.lb-thumb', overlay).forEach(function (th, i) { th.classList.toggle('active', i === idx); });
    }
    function go(d) { idx = (idx + d + images.length) % images.length; show(); }
    function open(i) {
      if (!overlay) build();
      idx = i;
      overlay.style.display = '';
      document.body.style.overflow = 'hidden';
      show();
    }
    function close() {
      if (overlay) overlay.style.display = 'none';
      document.body.style.overflow = '';
    }
    tiles.forEach(function (t, i) { t.addEventListener('click', function () { open(i); }); });
  }

  /* ---------- Article TOC anchors (prototype links to #h-N) ---------- */
  $$('.post-h2').forEach(function (h, i) { if (!h.id) h.id = 'h-' + i; });

  /* ---------- Mobile call / Viber bar ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mobile-callbar{display:none}'
    + '@media (max-width:768px){.mobile-callbar{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:60;gap:10px}'
    + '.mobile-callbar a{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:14px 10px;border-radius:14px;'
    + 'font-family:Geologica,system-ui,sans-serif;font-size:15px;font-weight:600;text-decoration:none;box-shadow:0 12px 32px -12px rgba(11,13,16,.45)}'
    + '.mobile-callbar .mc-call{background:var(--accent,#F7D724);color:var(--accent-ink,#1A1300)}'
    + '.mobile-callbar .mc-viber{background:#7360F2;color:#fff}'
    + 'body{padding-bottom:76px}}';
  document.head.appendChild(style);
  var bar = document.createElement('div');
  bar.className = 'mobile-callbar';
  bar.innerHTML =
    '<a class="mc-call" href="tel:+359894523970">Обади се</a>'
    + '<a class="mc-viber" href="viber://chat?number=%2B359894523970">Viber</a>';
  document.body.appendChild(bar);
})();
