(function () {
  var ptr = document.getElementById('ptr');
  if (!ptr) return;
  var startY = 0, pulling = false, dist = 0, busy = false;
  var LIMIT = 110;

  document.addEventListener('touchstart', function (e) {
    if (busy || e.touches.length !== 1 || window.scrollY > 0) return;
    startY = e.touches[0].clientY;
    pulling = true;
    dist = 0;
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    if (!pulling || busy || e.touches.length !== 1) return;
    var dy = e.touches[0].clientY - startY;
    if (dy <= 0) {
      dist = 0;
      ptr.style.setProperty('--p', '0');
      return;
    }
    if (e.cancelable) e.preventDefault();
    dist = Math.min(LIMIT * 1.25, dy * 0.55);
    var p = Math.min(1, dist / LIMIT);
    ptr.style.setProperty('--p', p.toFixed(3));
    ptr.classList.add('visible');
    ptr.style.transform = 'translate(-50%, ' + (dist - 44).toFixed(1) + 'px) rotate(' + (p * 200).toFixed(0) + 'deg)';
  }, { passive: false });

  function release() {
    if (!pulling) return;
    pulling = false;
    var p = dist / LIMIT;
    if (p >= 1) {
      busy = true;
      ptr.classList.add('spin');
      ptr.style.transform = 'translate(-50%, 46px)';
      setTimeout(function () { location.reload(); }, 420);
    } else {
      ptr.classList.remove('visible');
      ptr.style.transform = 'translate(-50%, -44px) rotate(0deg)';
      dist = 0;
    }
  }

  document.addEventListener('touchend', release, { passive: true });
  document.addEventListener('touchcancel', release, { passive: true });
})();
