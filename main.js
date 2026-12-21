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
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute('playsinline', ''); v.preload = 'metadata';
    var srcs = [LOCAL + vid, REMOTE + vid], i = 0;
    v.onerror = function () {
      i++;
      if (i < srcs.length) { v.src = srcs[i]; v.load(); } else showImg();
    };
    v.onloadeddata = function () { el.innerHTML = ''; el.appendChild(v); v.play && v.play().catch(function () {}); };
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
