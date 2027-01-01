/* CSN IA · Tinta Cifrada con prioridad: se pone por encima de los demas filtros del chat. */
(function (W) {
  'use strict';
  function poner() {
    if (W.__tintaPri || !W.CSNTinta || !W.CSNTinta.tomar || typeof W.localAsk !== 'function') return;
    W.__tintaPri = 1;
    var p = W.localAsk;
    W.localAsk = function (t) {
      try { if (W.CSNTinta.tomar(t)) return; } catch (e) {}
      return p.apply(this, arguments);
    };
  }
  if (document.readyState === 'complete') setTimeout(poner, 60);
  else W.addEventListener('load', function () { setTimeout(poner, 60); });
})(window);
