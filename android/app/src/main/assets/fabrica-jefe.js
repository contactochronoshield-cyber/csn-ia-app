/* CSN · Jefe gruñón para Chrono Fábrica: si no juegas, te regaña, aparece y te termina el turno. Independiente del juego. */
(function () {
  'use strict';
  var G = window, D = document;
  if (G.CSNJefe) return;
  var T = G.CSN_JEFE_T || { aviso: 6, jefe: 8, llega: 12 };
  var last = Date.now(), armed = false, down = 0, aviso = null, jefe = null, fin = null, ended = false, paused = false;

  var css = '#csn-jf-av{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:2147482000;background:#fff8d6;color:#3a2b00;border:3px solid #e0a21b;border-radius:16px;padding:10px 16px;font:700 15px sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);max-width:84%;text-align:center;animation:jfpop .25s}' +
    '#csn-jf{position:fixed;bottom:6%;left:0;z-index:2147482001;width:90px;height:140px;pointer-events:none;will-change:transform}' +
    '#csn-jf .b{animation:jfbob .35s ease-in-out infinite alternate;transform-origin:50% 100%}#csn-jf .l1{animation:jfl 0.35s ease-in-out infinite alternate;transform-origin:50% 0}#csn-jf .l2{animation:jfl 0.35s ease-in-out infinite alternate-reverse;transform-origin:50% 0}' +
    '#csn-jf-fin{position:fixed;inset:0;z-index:2147482002;background:rgba(20,4,4,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:sans-serif;text-align:center;padding:20px}' +
    '#csn-jf-fin h1{font-size:26px;margin:14px 0 6px;color:#fca5a5}#csn-jf-fin p{color:#fecaca;margin:0 0 18px}#csn-jf-fin button{background:#dc2626;color:#fff;border:0;border-radius:14px;padding:14px 26px;font:700 17px sans-serif}' +
    '@keyframes jfpop{from{transform:translateX(-50%) scale(.6);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}@keyframes jfbob{from{transform:translateY(0)}to{transform:translateY(-5px)}}@keyframes jfl{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}';

  var SVG = '<svg viewBox="0 0 90 140" width="90" height="140"><g class="l1"><rect x="30" y="92" width="12" height="40" rx="5" fill="#334155"/><rect x="28" y="128" width="18" height="8" rx="4" fill="#111827"/></g><g class="l2"><rect x="48" y="92" width="12" height="40" rx="5" fill="#334155"/><rect x="46" y="128" width="18" height="8" rx="4" fill="#111827"/></g>' +
    '<g class="b"><rect x="22" y="50" width="46" height="50" rx="14" fill="#64748b"/><rect x="22" y="78" width="46" height="8" fill="#475569"/><rect x="60" y="62" width="26" height="34" rx="3" fill="#a16207" transform="rotate(-8 73 79)"/><rect x="64" y="67" width="18" height="3" fill="#fde68a" transform="rotate(-8 73 79)"/><rect x="64" y="74" width="18" height="3" fill="#fde68a" transform="rotate(-8 73 79)"/><rect x="64" y="81" width="12" height="3" fill="#fde68a" transform="rotate(-8 73 79)"/>' +
    '<circle cx="45" cy="34" r="20" fill="#f4c58a"/><path d="M24 30 Q45 2 66 30 Z" fill="#facc15"/><rect x="20" y="28" width="50" height="6" rx="3" fill="#eab308"/>' +
    '<path d="M30 38 L40 42 M60 38 L50 42" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="43" r="2.4" fill="#111"/><circle cx="53" cy="43" r="2.4" fill="#111"/>' +
    '<path d="M32 52 Q45 44 58 52 Q52 58 45 55 Q38 58 32 52Z" fill="#3b2a1a"/><path d="M38 60 Q45 56 52 60" stroke="#7f1d1d" stroke-width="2.5" fill="none"/></g></svg>';

  function css0() { var s = D.createElement('style'); s.textContent = css; D.head.appendChild(s); }
  function activity() {
    last = Date.now(); armed = true;
    if (ended) return;
    if (aviso) { aviso.remove(); aviso = null; }
    if (jefe) { jefe.remove(); jefe = null; }
  }
  function tick() {
    if (ended || paused || !armed || D.hidden) return;
    if (down > 0) { last = Date.now(); return; }
    var idle = (Date.now() - last) / 1000;
    if (idle >= T.aviso && !aviso) { aviso = D.createElement('div'); aviso.id = 'csn-jf-av'; aviso.textContent = '¿Y esa caja se va a llevar sola? 🤨'; D.body.appendChild(aviso); }
    if (idle >= T.jefe) {
      if (!jefe) { jefe = D.createElement('div'); jefe.id = 'csn-jf'; jefe.innerHTML = SVG; D.body.appendChild(jefe); }
      var p = Math.min(1, (idle - T.jefe) / (T.llega - T.jefe)), W = G.innerWidth;
      jefe.style.transform = 'translateX(' + Math.round(-95 + p * (W / 2 + 50)) + 'px)';
    }
    if (idle >= T.llega) terminar();
  }
  function terminar() {
    if (ended) return; ended = true;
    if (aviso) { aviso.remove(); aviso = null; }
    fin = D.createElement('div'); fin.id = 'csn-jf-fin';
    fin.innerHTML = '<div style="font-size:64px">😤</div><h1>TURNO TERMINADO POR FLOJO</h1><p>El jefe te pilló de brazos cruzados.</p><button id="csn-jf-re">Volver a intentar</button>';
    D.body.appendChild(fin);
    D.getElementById('csn-jf-re').onclick = function () {
      var ok = true; try { ok = G.dispatchEvent(new CustomEvent('csn-jefe-reintentar', { cancelable: true })); } catch (e) {}
      if (ok) G.location.reload(); else { fin.remove(); fin = null; if (jefe) { jefe.remove(); jefe = null; } ended = false; last = Date.now(); }
    };
  }
  function init() {
    css0();
    ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'mousedown', 'keydown'].forEach(function (e) { G.addEventListener(e, activity, true); });
    G.addEventListener('pointerdown', function () { down++; }, true);
    ['pointerup', 'pointercancel'].forEach(function (e) { G.addEventListener(e, function () { down = Math.max(0, down - 1); }, true); });
    setInterval(tick, 100);
  }
  G.CSNJefe = { pausar: function (v) { paused = v !== false; if (!paused) last = Date.now(); }, _t: T };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
