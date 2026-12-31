/* Living XO field. Static when the reader asks for less motion. */
(function () {
  'use strict';
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('fo-still');
  var a = document.querySelector('.kt-layer-a');
  var b = document.querySelector('.kt-layer-b');
  var kisses = document.querySelector('.kt-kisses');
  var bloom = document.querySelector('.kt-bloom');
  if (!a || !b || reduce) return;
  var px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  function paint() {
    raf = 0;
    var y = window.scrollY || 0;
    px += (tx - px) * 0.08;
    py += (ty - py) * 0.08;
    a.style.transform = 'translate3d(' + (px * 0.42) + 'px,' + (y * -0.035 + py * 0.42) + 'px,0)';
    b.style.transform = 'translate3d(' + (px * -0.62) + 'px,' + (y * -0.07 + py * -0.48) + 'px,0)';
    if (kisses) kisses.style.transform = 'translate3d(' + (px * 0.28) + 'px,' + (y * -0.02 + py * 0.28) + 'px,0)';
    if (bloom) bloom.style.marginLeft = (px * 0.18) + 'px';
    if (Math.abs(tx - px) > 0.1 || Math.abs(ty - py) > 0.1) raf = requestAnimationFrame(paint);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(paint); }
  addEventListener('scroll', ask, { passive: true });
  if (matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 34;
      ty = (e.clientY / innerHeight - 0.5) * 22;
      ask();
    }, { passive: true });
  }
  ask();
})();
