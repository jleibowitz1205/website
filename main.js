(function () {
  window.startApp(Component);
  var el = document.getElementById('journey-lottie');
  if (!el || !window.lottie) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = window.lottie.loadAnimation({ container: el, renderer: 'svg', loop: !reduce, autoplay: !reduce, path: 'assets/convergence-journey-dark.json' });
  if (reduce) anim.addEventListener('DOMLoaded', function () { anim.goToAndStop(395, true); });
})();
