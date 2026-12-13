/* ============================================================
   循归 LOOPBACK · 页面基础引导脚本
   与三维渲染完全解耦：即使 WebGL / three.js 加载失败，
   滚动淡入与图片兜底依然生效，避免内容停留在透明状态。
   ============================================================ */
(function () {
  'use strict';

  var SHOT = /[?&]shot=1/.test(location.search);
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  /* ---------- 1. 滚动淡入 ---------- */
  function show(el) { el.classList.add('in'); }

  if (SHOT || !('IntersectionObserver' in window)) {
    reveals.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

    reveals.forEach(function (el) { io.observe(el); });

    /* 兜底检查：部分内置浏览器观察器会漏触发，滚动时直接按位置判断 */
    var timer = null;
    function check() {
      var vh = window.innerHeight || 800;
      reveals.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) show(el);
      });
    }
    window.addEventListener('scroll', function () {
      clearTimeout(timer); timer = setTimeout(check, 60);
    }, { passive: true });
    window.addEventListener('resize', check);
    setTimeout(check, 600);
    setTimeout(check, 2500);
  }

  /* ---------- 2. 图片加载失败自动重试一次 ---------- */
  var retried = [];
  function retry(img) {
    if (retried.indexOf(img) !== -1) return;
    retried.push(img);
    var src = img.currentSrc || img.src;
    var delay = 1200;
    if (!src || src.indexOf('data:') === 0) return;
    /* 若在 <picture> 内，先移除 WebP 源，强制回退到 PNG */
    if (src.indexOf('.webp') !== -1 && img.parentElement &&
        img.parentElement.tagName === 'PICTURE') {
      Array.prototype.slice.call(img.parentElement.querySelectorAll('source'))
        .forEach(function (s) { s.remove(); });
      src = img.src;
      delay = 0;
    }
    var sep = src.indexOf('?') === -1 ? '?' : '&';
    setTimeout(function () { img.src = src + sep + 'r=1'; }, delay);
  }
  function scanImages() {
    Array.prototype.forEach.call(document.images, function (img) {
      if (img.complete && img.naturalWidth === 0) retry(img);
    });
  }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') retry(e.target);
  }, true);
  window.addEventListener('load', scanImages);
  setTimeout(scanImages, 4000);

  /* ---------- 3. WebGL 不可用时给出提示 ---------- */
  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext &&
        (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (err) { return false; }
  }
  if (!webglOK()) {
    document.documentElement.classList.add('no-webgl');
  }

  /* ---------- 4. 三维加载超时提示 ---------- */
  setTimeout(function () {
    var box = document.getElementById('sceneLoader');
    if (!box || box.classList.contains('done')) return;
    box.classList.add('stalled');
    var msg = box.querySelector('p');
    if (msg) msg.textContent = '三维加载较慢，可先下滑浏览图文内容';
  }, 12000);
})();
