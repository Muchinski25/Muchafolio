(function () {
  var REMOTE = 'https://framerusercontent.com/assets/';
  var LOCAL = 'img/';

  function placeholder(el, label) {
    el.innerHTML = '';
    el.classList.add('ph');
    el.textContent = label || 'imagem';
  }

  function tryImg(el, id, alt, done) {
    var srcs = [LOCAL + id, REMOTE + id], i = 0;
    var img = new Image();
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.onerror = function () {
      i++;
      if (i < srcs.length) img.src = srcs[i]; else done(null);
    };
    img.onload = function () { done(img); };
    img.src = srcs[0];
  }

  function initMedia(el) {
    var vid = el.getAttribute('data-video');
    var imgId = el.getAttribute('data-img');
    var alt = el.getAttribute('data-alt') || '';
    function showImg() {
      if (!imgId) return placeholder(el, alt);
      tryImg(el, imgId, alt, function (img) {
        if (img) { el.innerHTML = ''; el.appendChild(img); } else placeholder(el, alt);
      });
    }
    if (!vid) return showImg();
    var v = document.createElement('video');
    var card = el.closest('.card'), onHover = !!card;   /* capas dos cases: parada, só anima no hover */
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = !onHover;
    v.setAttribute('playsinline', ''); v.preload = 'metadata';
    var frag = onHover ? '#t=0.1' : '';
    var srcs = [LOCAL + vid + frag, REMOTE + vid + frag], i = 0;
    if (onHover) {
      var go = function () { v.play && v.play().catch(function () {}); }, stop = function () { v.pause(); try { v.currentTime = 0.1; } catch (e) {} };
      card.addEventListener('mouseenter', go); card.addEventListener('focusin', go);
      card.addEventListener('mouseleave', stop); card.addEventListener('focusout', stop);
    }
    v.onerror = function () {
      i++;
      if (i < srcs.length) { v.src = srcs[i]; v.load(); } else showImg();
    };
    v.onloadeddata = function () { el.innerHTML = ''; el.appendChild(v); if (!onHover) v.play && v.play().catch(function () {}); };
    v.src = srcs[0];
  }

  document.querySelectorAll('.media[data-img],.media[data-video]').forEach(initMedia);

  /* expander */
  var full = document.getElementById('full');
  var btn = document.getElementById('expand-btn');
  function openFull() {
    if (!full) return;
    full.hidden = false;
    if (btn) { btn.setAttribute('aria-expanded', 'true'); btn.firstChild.nodeValue = 'Recolher estudo de caso '; btn.lastChild.textContent = '−'; }
  }
  function closeFull() {
    if (!full) return;
    full.hidden = true;
    btn.setAttribute('aria-expanded', 'false'); btn.firstChild.nodeValue = 'Explorar estudo de caso completo '; btn.lastChild.textContent = '+';
  }
  if (btn) btn.addEventListener('click', function () { full.hidden ? openFull() : closeFull(); });

  /* in-page nav */
  var links = document.querySelectorAll('.nav a[href^="#"]');
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var t = document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      if (id !== 'visao-geral-top' && full && full.hidden && full.contains(t)) openFull();
      requestAnimationFrame(function () { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    });
  });
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('on'); });
          map[en.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var t = document.getElementById(id); if (t) io.observe(t); });
  }
})();

/* ===== movimento ===== */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* transição de saída (navegadores sem View Transitions entre páginas) */
  document.addEventListener('click', function (e) {
    if (reduce || document.documentElement.classList.contains('vt')) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 220);
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });

  /* revelar ao rolar */
  var sels = '.hero h1,.hero .sub,.hero .btns,.highlights>div,.grid>.card,.chead>*,.cover,.meta>div,.sum>div,.expand,' +
    '.sec-block .kicker,.sec-block h2,.prose>*,.statrow>.stat,.tbl>.r,.steps>li,.features>li,.gallery>.media,.panels>.panel,.ba>.item,' +
    '.related h2,.lab-intro>*,.about .photo,.about-r>*,.awards,.tl h2,.tl-axis,.tl-row .tl-bar,.skl h2,.pills span,.tool,' +
    '.ft h2,.ft-list>li,.hl h2,.hl-tile,.hl-sub,.hl-row,.hl-more';
  var els = Array.prototype.slice.call(document.querySelectorAll(sels));
  if (reduce || !('IntersectionObserver' in window)) return initExtras();
  var groups = new Map();
  els.forEach(function (el) {
    if (el.closest('#full[hidden]') && false) return;
    var p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1);
    el.setAttribute('data-rv', ''); el.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) { io.observe(el); });
  setTimeout(function () { els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }); }, 1500);

  /* expandir o case com animação */
  var full = document.getElementById('full'), btn = document.getElementById('expand-btn');
  if (btn && full) btn.addEventListener('click', function () {
    if (!full.hidden) { full.classList.remove('opening'); void full.offsetWidth; full.classList.add('opening'); }
  });
  initExtras();

  function initExtras() {
    var nav = document.querySelector('.nav');
    var cover = document.querySelector('.cover .media');
    var prog = null;
    if (document.getElementById('full')) { prog = document.createElement('div'); prog.className = 'rprog'; document.body.appendChild(prog); }
    var tick = false;
    function onScroll() {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || 0;
        if (nav) nav.classList.toggle('scrolled', y > 20);
        if (prog) { var h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')'; }
        if (cover && !reduce && y < innerHeight * 1.2) cover.style.transform = 'translateY(' + (y * 0.06).toFixed(1) + 'px) scale(1.06)';
        tick = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();

/* ===== composição em mosaico (animada de leve) + estados do hero ===== */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAL = {
    a: ['#5E0B1B', '#C4161C', '#FF5A1F', '#D6FF1F', '#F4F3EC'],
    b: ['#3A0711', '#7A0F1E', '#E5262B', '#FF7A1A', '#F4F3EC'],
    zov: ['#1B4DB0', '#2F73DA', '#E0334A', '#D6F000', '#E3F0FF'],
    hero: ['#12072B', '#7A1020', '#FF6A2B', '#4B1FA8', '#3D6BFF', '#B79CFF', '#F5A8FF', '#FF7AE0'],
    jac: ['#1F5E2A', '#3E8E3F', '#7DBE48', '#C5DD6E', '#F3E7C0']
  };
  var CFG = {
    comp: { cell: 8, pal: 'hero', seed: 0, speed: 1, vx: 0.035 },
    strip: { cell: 6, pal: 'hero', seed: 3, speed: 1.4, vx: 0.05 },
    'tile-a': { cell: 6, pal: 'zov', seed: 7, speed: 1, vx: 0.09, hover: true },
    'tile-b': { cell: 6, pal: 'jac', seed: 11, speed: 1, vx: 0.09, hover: true }
  };
  function hash(x, y, s) { var h = x * 374761393 + y * 668265263 + s * 2147483647; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }
  var PAUSE = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" fill="currentColor"/><rect x="7" y="1" width="3" height="10" fill="currentColor"/></svg>';
  var PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1 10.5 6 2.5 11z" fill="currentColor"/></svg>';
  function addPause(host, cls, get, set) {
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pausebtn ' + cls;
    var sync = function () { var p = get(); btn.innerHTML = p ? PLAY : PAUSE; btn.setAttribute('aria-label', p ? 'Retomar animação' : 'Pausar animação'); btn.setAttribute('aria-pressed', p ? 'true' : 'false'); };
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); set(!get()); sync(); });
    sync(); host.appendChild(btn);
  }
  var items = [];
  Array.prototype.forEach.call(document.querySelectorAll('canvas[data-mosaic]'), function (cv) {
    var cfg = CFG[cv.getAttribute('data-mosaic')] || CFG.comp;
    var it = { cv: cv, cfg: cfg, ctx: cv.getContext('2d'), vis: true, w: 0, h: 0, paused: reduce, tt: 0, sx: 0, hov: false };
    items.push(it); size(it);
    if (cfg.hover) { var tile = cv.closest('.hl-tile'); if (tile) { ['mouseenter', 'focus'].forEach(function (ev) { tile.addEventListener(ev, function () { it.hov = true; }); }); ['mouseleave', 'blur'].forEach(function (ev) { tile.addEventListener(ev, function () { it.hov = false; }); }); } }
    var host = cv.parentElement, kind = cv.getAttribute('data-mosaic');
    addPause(host, kind.indexOf('tile') === 0 ? 'tl' : kind === 'strip' ? 'st' : 'br', function () { return it.paused; }, function (v) { it.paused = v; });
  });
  function size(it) {
    var r = it.cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    it.w = Math.max(1, Math.round(r.width)); it.h = Math.max(1, Math.round(r.height));
    it.cv.width = it.w * dpr; it.cv.height = it.h * dpr; it.dpr = dpr;
  }
  var LUT = {};
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function lut(name, n) {
    var key = name + n; if (LUT[key]) return LUT[key];
    var st = PAL[name].map(hex), out = [];
    for (var q = 0; q < n; q++) {
      var p = q / (n - 1) * (st.length - 1), a = Math.min(st.length - 2, Math.floor(p)), f = p - a, A = st[a], B = st[a + 1];
      out.push('rgb(' + Math.round(A[0] + (B[0] - A[0]) * f) + ',' + Math.round(A[1] + (B[1] - A[1]) * f) + ',' + Math.round(A[2] + (B[2] - A[2]) * f) + ')');
    }
    return (LUT[key] = out);
  }
  /* colunas de faixas horizontais em degradê, com dither nas bordas */
  function draw(it) {
    var c = it.ctx, cfg = it.cfg, s = cfg.cell, dpr = it.dpr, N = 18, cl = lut(cfg.pal, N);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = Math.ceil(it.w / s), rows = Math.ceil(it.h / s), sd = cfg.seed, NC = it.w < 520 ? 4 : 7, cw = it.w / NC;
    var tt = it.tt, shiftCells = Math.floor(it.sx / s), ph = [], sp = [], fq = [], q;
    var P = NC * 3; /* padrões distintos; as colunas deslizam para a direita e reciclam */
    for (q = 0; q < P; q++) { ph.push(hash(q, 1, sd) * 6.283); sp.push((0.5 + hash(q, 2, sd)) * (q % 2 ? 1 : -1)); fq.push(0.8 + 0.5 * hash(q, 3, sd)); }
    var cwc = Math.max(1, Math.round(cw / s));
    for (var i = 0; i < cols; i++) {
      var ci = (((Math.floor((i - shiftCells) / cwc)) % P) + P) % P;
      for (var j = 0; j < rows; j++) {
        var yy = j + tt * sp[ci], f = fq[ci];
        var v = 0.5 + 0.5 * (0.5 * Math.sin(yy * 0.22 * f + ph[ci]) + 0.32 * Math.sin(yy * 0.51 * f + ph[ci] * 1.7) + 0.18 * Math.sin(yy * 0.09 + ph[ci] * 0.6 + ci));
        var lv = Math.floor(v * N + (hash(i - shiftCells, j, sd) - 0.5) * 0.75);
        lv = lv < 0 ? 0 : lv > N - 1 ? N - 1 : lv;
        c.fillStyle = cl[lv]; c.fillRect(i * s, j * s, s + 0.5, s + 0.5);
      }
    }
  }
  if (!items.length) return;
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { for (var n = 0; n < items.length; n++) if (items[n].cv === e.target) items[n].vis = e.isIntersecting; });
  }) : null;
  items.forEach(function (it) { if (io) io.observe(it.cv); });
  window.addEventListener('resize', function () { items.forEach(function (it) { size(it); draw(it); }); });
  items.forEach(function (it) { draw(it); });
  if (!reduce) {
    var last = 0;
    (function loop(now) {
      var dt = now - last;
      if (dt > 33) {
        last = now;
        if (dt > 200) dt = 33;
        if (!document.hidden) items.forEach(function (it) {
          if (!it.vis || it.paused) return;
          if (it.cfg.hover && !it.hov) return;
          it.tt += dt * 0.0022 * it.cfg.speed; it.sx += dt * (it.cfg.vx || 0);
          draw(it);
        });
      }
      requestAnimationFrame(loop);
    })(0);
  }

  /* hero: tabs abaixo do título; ao rolar, a MESMA nav sobe para o meio do topo */
  var slot = document.querySelector('.hnav-slot');
  if (slot) {
    var nav = slot.querySelector('.nav'), ul = nav.querySelector('ul'), docked = false;
    var check = function () {
      var want = slot.getBoundingClientRect().bottom < 24;
      if (want === docked) return; docked = want;
      var f = ul.getBoundingClientRect();
      nav.classList.toggle('docked', docked);
      if (reduce || !ul.animate) return;
      var l = ul.getBoundingClientRect();
      ul.animate([{ transform: 'translate(' + (f.left - l.left) + 'px,' + (f.top - l.top) + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
    };
    window.addEventListener('scroll', check, { passive: true }); check();
  }

  /* footer: cavalo quadriculado galopando */
  var fcv = document.querySelector('canvas[data-foot]');
  if (fcv) {
    var hpaused = reduce, fc = fcv.getContext('2d'), S = 8, fvis = true, dprf = 1, fw = 0, fh = 0, frames = [];
    var HORSE = { w: 58, h: 33, f: ["AAAAAAAAAAAAAAAABgAAAAAAAAHgAAAAAAAA/gAAAAAAAH/gAAAAAAA//AAAAAAAP/+AAAAAAA//4AAADgAP+AAAAH//P/4AAAD/////gAAB/////8AADP/////wAAP+f///+AAAfx////4AAB8D////AAAAAP///8AAAAP////gAAAA/8f/+AAAAD/gP/4AAAAPwAA+AAAAAzAADgAAAADOAAMAAAAAccBBwAAAADgwPGAAAAAODAf4AAAAAAEAPgAAAAAAAAMAAAAAAAAAwAAAAAAAADgAAAAAAAAHAAAAAAAAAOAAAAAAAAAAAAAA", "AAAAAAAQAAAAAAAAHwAAAAAAAA/wAAAAAAAD/gAAAAAAAf/gAAAAAAD//AAAAAAAf/8AAAAwAD/hwAAAH///8AAAAB////wAAAA/////AAAA/////4AAAP3////gAAf+P///8AAB/w////wAAD8D////AAAPAH///4AAAAAP///gAAAAA/n/8AAAAAP8B/wAAAAA9wB/AAAAAB/AHeAAAAAB+A4cAAAAAD+D3wAAAAAHef+AAAAAAZ/gAAAAAABv8AAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAADgAAAAAAAAfgAAAAAAAB/gAAAAAAAf/AAAAAAAB/+AAAAAAA//8AAAAAAD/nwAAAH/Af+CAAAA////wAAAAP////AAAAf////4AAAH/////gAAA/////8AAA/kf///wAAD4B////AAAPAD///8AAAAAD///gAAAAAH///AAAAAAfj/+AAAAADsB/8AAAAAe4DgwAAAAA/wMDAAAAAAPwz4AAAAAAP/fAAAAAAAD8AAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAAA/gAAAAAAAH/AAAAAAAA//AAAAAAAH/+AAAAAAA//8AAAB4AH//wAAAf///8GAAAH////gAAAf////8AAAP/////wAAB//////AAAP2f///8AAB8B////gAAfAD///+AAB4AH////gADAAP////AAAAAf///8AAAAA+H/wwAAAAB8APhAAAAAH+DOEAAAAAf/P4wAAAAAweeDAAAAADgYAMAAAAAHgAAAAAAAAOAAAAAAAAAeAAAAAAAAAcAAAAAAAAA4AAAAAAAABwAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAfwAAAAAAAD/gAAAAAAAf/AAAAAAAH/+AAAAAAA//8AAABwAH/34AAAf///8HAAAH////gAAD/////+AAAf/////wAAD/P////AAB/A////8AAH4D////wAAPAP////AAA4Af////wAHAB/////AAAAD////+AAAAHOAeD8AAAA8cAAMcAAADhwABg4AAAeDwAcBgAABwDwBgDAAAHAD4AAAAAAcADwAAAAAAwAAAAAAAADAAAAAAAAAGAAAAAAAAAfAAAAAAAAA8AAAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAH4AAAAAAAB/wAAAAAAAP/gAAAAAAB/+AAAAAAAf/8AAAAAAD//4AAAH4Af+HwAAD/+P/wGAB//////AAAf/////4AAP//////gAA/A////8AADwD////4AAcAP////gABwA/////4AGAD/////wAQAP+f///AAAB/wH8D8AAAPngAADwAAB4OAAAHAAAPA4AAAPAAAwDgAABnAAGAOAAACPgAYAYAAAAEADgAwAAAAAAMABgAAAAAAwAHAAAAAADgAOAAAAAAHAAcAAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAP4AAAAAAAB/wAAAAAAAP/gAAAAAAB/+AAAAAAAf/8AAAAAAH//4AAAOAP/+PwAAf////wOAA//////AAA//////4AAP+f////AAD/B////8AA/gH////wABgAf////AAAAD/////AAAAP/////gAAB/Af///gAAf8AH88PAAH/AAAB4HAA54AAADgOAHHAAAAHAcA44AAAAMA4ODAAAAAYAHwMAAAAAwAcAwAAAABgAADAAAAAGAAAOAAAAAOAAA8AAAAAcAAA4AAAAA4AAAAAAAAAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI4AAAAAAAB/wAAAAAAAH/gAAAAAAB/+AAAAAAAf/8AAAAAAH//4AAAeAB///wAB//x//4fAAf/////gYH/3////8AD/+f////gAP/h////+AAf4P////4AAAA/////gAAAD////+AAAAf9///8AAAf+A///8AAD/gAf//4AAf8AAAHD4APvAAAAcD4H44AAABwB/eDAAAADAB8AYAAAAMAAADAAAAAwAAAcAAAADAAAHgAAAAMAAAcAAAAA4AAAAAAAAB4AAAAAAAAHwAAAAAAAADAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAP4AAAAAAAB/wAAAAAAAP/gAAAAAAH//AAAAAAA//+AAAAAAf//8AAP/gP//HwAD/////4HDA//////AAP/n////8AAf8/////gAA/D////8AABwP////wAAAA/////AAAA/////8AAAH/4///wAAAf/A///gAAD/gAf//AAAfgAADwcAAH4AAAOA4AB+AAABwBwAPwAAAGADgAcAAAA4ADAAAAAADAAGAAAAAAYAAeAAAAABgAA+AAAAAOAAA4AAAAAcAAAAAAAAA4AAAAAAAADgAAAA", "AAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAPgAAAAAAAB/AAAAAAAAf+AAAAAAAD/8AAAAAAA//4AAAAAAP//wAAH/4D/8eAAD/////gABx/////+AAH//////wAAP+f////AAA/h////4AAB4H////AAAAAf///8AAAAf////wAAAB/8//+AAAAP/g//4AAABmAAH/AAAAGIAAH4AAAAwwAAfgAAAfDAADmAAAAgMAAMYAAAAAgABxgAAAAAAP+GAAAAAAA/gYAAAAAAAABgAAAAAAAACAAAAAAAAAMAAAAAAAAA8AAAAAAAAAAAAA"] };
    HORSE.f.forEach(function (b64) {
      var bin = atob(b64), bits = [];
      for (var i = 0; i < HORSE.w * HORSE.h; i++) bits.push((bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1);
      frames.push(bits);
    });
    var fsize = function () {
      var r = fcv.getBoundingClientRect(); dprf = Math.min(2, window.devicePixelRatio || 1);
      fw = Math.max(1, r.width); fh = Math.max(1, r.height); fcv.width = fw * dprf; fcv.height = fh * dprf;
      S = Math.max(4, Math.floor(fw / (HORSE.w + 4)));
    };
    var HN = 18, hcl = lut('hero', HN), HNC = 7, hph = [], hsp = [], hfq = [];
    for (var hq = 0; hq < HNC; hq++) { hph.push(hash(hq, 1, 5) * 6.283); hsp.push((0.5 + hash(hq, 2, 5)) * (hq % 2 ? 1 : -1)); hfq.push(0.8 + 0.5 * hash(hq, 3, 5)); }
    var fdraw = function (t) {
      var tt = t * 0.0022;
      fc.setTransform(dprf, 0, 0, dprf, 0, 0); fc.clearRect(0, 0, fw, fh);
      var bits = frames[Math.floor(t / 80) % frames.length], ox = Math.round((fw - HORSE.w * S) / 2), oy = Math.round((fh - (HORSE.h + 3) * S) / 2);
      var g = S + 0.5;
      for (var y = 0; y < HORSE.h; y++) for (var x = 0; x < HORSE.w; x++) {
        if (bits[y * HORSE.w + x]) {
          var ci = Math.min(HNC - 1, Math.floor(x / (HORSE.w / HNC))), yy = y + tt * hsp[ci], f = hfq[ci];
          var v = 0.5 + 0.5 * (0.5 * Math.sin(yy * 0.22 * f + hph[ci]) + 0.32 * Math.sin(yy * 0.51 * f + hph[ci] * 1.7) + 0.18 * Math.sin(yy * 0.09 + hph[ci] * 0.6 + ci));
          v = 0.28 + 0.72 * v;
          var lv = Math.floor(v * HN + (hash(x, y, 4) - 0.5) * 0.75);
          fc.fillStyle = hcl[lv < 0 ? 0 : lv > HN - 1 ? HN - 1 : lv]; fc.fillRect(ox + x * S, oy + y * S, g, g);
        }
      }
    };
    fsize(); fdraw(0);
    addPause(fcv.parentElement, 'br', function () { return hpaused; }, function (v) { hpaused = v; });
    window.addEventListener('resize', function () { fsize(); fdraw(performance.now()); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { fvis = es[0].isIntersecting; }).observe(fcv);
    if (!reduce) { var fl0 = 0; (function f2(now) { if (now - fl0 > 40) { fl0 = now; if (fvis && !hpaused && !document.hidden) fdraw(now); } requestAnimationFrame(f2); })(0); }
  }
})();

/* ===== highlights colapsável + links flutuantes do footer ===== */
(function () {
  var hb = document.querySelector('.hlx-btn'), body = document.querySelector('.hlx-body');
  if (hb && body) hb.addEventListener('click', function () {
    var open = body.hidden;
    body.hidden = !open;
    hb.setAttribute('aria-expanded', open ? 'true' : 'false');
    hb.firstChild.textContent = open ? 'Ver menos' : 'Ver todos os highlights';
  });
  var art = document.querySelector('.ft-art'), links = document.querySelector('.ft-links');
})();


/* ===== lab: faixas horizontais com pausa ===== */
(function () {
  var rows = document.querySelector('.mq-rows'); if (!rows) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pausebtn tr lab-pause';
  var paused = reduce;
  var PA = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" fill="currentColor"/><rect x="7" y="1" width="3" height="10" fill="currentColor"/></svg>';
  var PL = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1 10.5 6 2.5 11z" fill="currentColor"/></svg>';
  var sync = function () { rows.classList.toggle('paused', paused); btn.innerHTML = paused ? PL : PA; btn.setAttribute('aria-label', paused ? 'Retomar animação' : 'Pausar animação'); btn.setAttribute('aria-pressed', paused ? 'true' : 'false'); };
  btn.addEventListener('click', function () { paused = !paused; sync(); });
  rows.appendChild(btn); sync();
})();

/* ===== foto do currículo: de vez em quando vira quadradinhos que correm da esquerda para a direita ===== */
(function () {
  var cv = document.querySelector('canvas[data-photo]'); if (!cv) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = cv.getContext('2d'), img = new Image(), host = cv.parentElement;
  var lum = null, HP = ['#12072B', '#7A1020', '#FF6A2B', '#4B1FA8', '#3D6BFF', '#B79CFF', '#F5A8FF', '#FF7AE0'], HN = 18, hl = [], w = 0, h = 0, dpr = 1, S = 18, cols = 0, rows = 0, base = null, grid = null, vis = true, paused = reduce;
  var IDLE = 4200, SWEEP = 1700, HOLD = 1100;            /* normal → vira quadrados → segura → volta → normal */
  var T = IDLE + SWEEP + HOLD + SWEEP;
  (function () { var st = HP.map(function (c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; });
    for (var q = 0; q < HN; q++) { var u = q / (HN - 1) * (st.length - 1), a = Math.min(st.length - 2, Math.floor(u)), f = u - a, A = st[a], B = st[a + 1]; hl.push('rgb(' + Math.round(A[0] + (B[0] - A[0]) * f) + ',' + Math.round(A[1] + (B[1] - A[1]) * f) + ',' + Math.round(A[2] + (B[2] - A[2]) * f) + ')'); } })();
  function hash(x, y) { var k = x * 374761393 + y * 668265263; k = (k ^ (k >> 13)) * 1274126177; return ((k ^ (k >> 16)) >>> 0) / 4294967295; }
  function layout() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    cv.width = w * dpr; cv.height = h * dpr;
    S = w < 520 ? 12 : 18; cols = Math.ceil(w / S); rows = Math.ceil(h / S);
    base = document.createElement('canvas'); base.width = w * dpr; base.height = h * dpr;
    var b = base.getContext('2d'), iw = img.naturalWidth, ih = img.naturalHeight, sc = Math.max(w / iw, h / ih);
    var dw = iw * sc, dh = ih * sc; b.drawImage(img, (w - dw) / 2 * dpr, (h - dh) * 0.5 * dpr, dw * dpr, dh * dpr);
    var g = document.createElement('canvas'); g.width = cols; g.height = rows;
    var gc = g.getContext('2d'); gc.imageSmoothingQuality = 'high'; gc.drawImage(base, 0, 0, cols, rows);
    grid = g; lum = null;
    try { var d = gc.getImageData(0, 0, cols, rows).data; lum = new Float32Array(cols * rows); for (var q = 0; q < cols * rows; q++) lum[q] = (0.299 * d[q * 4] + 0.587 * d[q * 4 + 1] + 0.114 * d[q * 4 + 2]) / 255; } catch (e) { lum = null; }
    frame(performance.now(), true);
  }
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
  function frame(now, force) {
    if (!base) return;
    ctx.imageSmoothingEnabled = false;
    var ph = now % T, front = -1, mode = 0;                 /* front: posição (0..1) da frente da onda */
    if (ph >= IDLE && ph < IDLE + SWEEP) { mode = 1; front = (ph - IDLE) / SWEEP; }
    else if (ph >= IDLE + SWEEP && ph < IDLE + SWEEP + HOLD) { mode = 2; front = 2; }
    else if (ph >= IDLE + SWEEP + HOLD) { mode = 3; front = (ph - IDLE - SWEEP - HOLD) / SWEEP; }
    if (mode === 0 && !force) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0);
    if (mode === 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var band = 0.22, shift = Math.floor(now / 70);
    for (var i = 0; i < cols; i++) {
      var x = Math.abs((i + 0.5) / cols - 0.5) * 2;
      /* t: quanto o bloco já virou quadrado (1 = quadrado) */
      var t;
      if (mode === 1) t = (front * (1 + band) - x) / band;
      else if (mode === 2) t = 1;
      else t = 1 - (front * (1 + band) - x) / band;
      for (var j = 0; j < rows; j++) {
        var tt = t + (hash(i, j) - 0.5) * 0.5;
        if (tt <= 0.5) continue;
        var si = ((i + (i < cols / 2 ? shift : -shift)) % cols + cols) % cols;
        if (lum) {
          var wv = 0.5 + 0.5 * Math.sin(i * 0.33 + j * 0.21 + now * 0.003), lv = Math.floor((Math.pow(lum[j * cols + si], 0.75) * 0.92 + 0.08 * wv) * HN);
          ctx.fillStyle = hl[lv < 0 ? 0 : lv > HN - 1 ? HN - 1 : lv]; ctx.fillRect(i * S, j * S, S + 0.5, S + 0.5); continue;
        }
        ctx.drawImage(grid, si, j, 1, 1, i * S, j * S, S + 0.5, S + 0.5);
      }
    }
  }
  img.onload = function () { layout(); };
  img.src = 'mucha.jpg';
  window.addEventListener('resize', function () { if (img.naturalWidth) layout(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(cv);
  var PA = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" fill="currentColor"/><rect x="7" y="1" width="3" height="10" fill="currentColor"/></svg>';
  var PL = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1 10.5 6 2.5 11z" fill="currentColor"/></svg>';
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pausebtn br';
  var sync = function () { btn.innerHTML = paused ? PL : PA; btn.setAttribute('aria-label', paused ? 'Retomar animação' : 'Pausar animação'); btn.setAttribute('aria-pressed', paused ? 'true' : 'false'); };
  btn.addEventListener('click', function () { paused = !paused; sync(); if (paused) frame(0, true); });
  sync(); host.appendChild(btn);
  if (!reduce) (function loop(now) { if (vis && !paused && !document.hidden) frame(now, false); requestAnimationFrame(loop); })(0);
})();
