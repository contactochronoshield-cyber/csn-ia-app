/* Chrono Lab · Cubo — interfaz que se monta sola en la pestaña Cubo y usa cubo-engine.js
 * Reemplaza (oculta) el cubo anterior que no giraba. Sin dependencias. */
(function () {
  'use strict';
  var NIVELES = [
    { t: 'Nivel 1', msg: 'SOBERANIA DIGITAL ES TENER TUS DATOS', n: 3 },
    { t: 'Nivel 2', msg: 'UNA RED MESH NO DEPENDE DE UN SOLO ROUTER', n: 5 },
    { t: 'Nivel 3', msg: 'USA MTLS: CLIENTE Y SERVIDOR SE VERIFICAN', n: 8 },
    { t: 'Nivel 4', msg: 'CIFRA TUS DATOS Y GUARDA TUS PROPIAS LLAVES', n: 12 },
    { t: 'Nivel 5', msg: 'LA SEGURIDAD NO ES UN PRODUCTO ES UN HABITO', n: 16 }
  ];
  var CARAS = ['U', 'D', 'L', 'R', 'F', 'B'];
  function mezcla(n, seed) {
    var out = [], ult = '', s = seed;
    while (out.length < n) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      var f = CARAS[s % 6]; if (f === ult) continue;
      ult = f; out.push((s >> 8) % 2 ? f + "'" : f);
    }
    return out;
  }
  var inv = function (m) { return m.length > 1 ? m[0] : m + "'"; };

  var st = { vista: 'niveles', nivel: 0, cubo: null, mez: [], ok: false, pista: '' };
  var box = null;

  function css() {
    if (document.getElementById('cubo-css')) return;
    var s = document.createElement('style'); s.id = 'cubo-css';
    s.textContent =
      '#cubo-chrono{padding:14px;color:#cbd5e1;font-family:inherit}' +
      '#cubo-chrono .cb-txt{color:#94a3b8;font-size:15px;line-height:1.4;margin:8px 0 12px}' +
      '#cubo-chrono .cb-link{background:none;border:0;color:#7dd3fc;font-size:17px;padding:4px 0;cursor:pointer}' +
      '#cubo-chrono .cb-net{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;max-width:520px;margin:0 auto 14px}' +
      '#cubo-chrono .cb-c{aspect-ratio:1;border-radius:6px;display:flex;align-items:center;justify-content:center;' +
      'font:600 clamp(11px,3.4vw,18px) monospace;color:#0f172a;transition:background .12s}' +
      '#cubo-chrono .cb-vacio{visibility:hidden}' +
      '#cubo-chrono .cb-bt{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;max-width:520px;margin:0 auto 10px}' +
      '#cubo-chrono button.cb-b{background:#1e2a4a;color:#e2e8f0;border:0;border-radius:12px;padding:14px 0;font-size:17px;touch-action:manipulation}' +
      '#cubo-chrono button.cb-b:active{background:#2b3d6b}' +
      '#cubo-chrono .cb-acc{display:flex;gap:10px;max-width:520px;margin:0 auto 10px;flex-wrap:wrap}' +
      '#cubo-chrono button.cb-pista{background:#8a3d0c;color:#fff}' +
      '#cubo-chrono .cb-niv{display:block;width:100%;max-width:520px;margin:0 auto 10px;text-align:left;padding:16px}' +
      '#cubo-chrono .cb-gana{color:#86efac;text-align:center;font-weight:600;margin:10px 0}';
    document.head.appendChild(s);
  }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, cls, fn) {
    var b = el('button', cls, txt); b.type = 'button';
    b.addEventListener('click', function (ev) { ev.preventDefault(); fn(); });
    return b;
  }

  function abrir(i) {
    var nv = NIVELES[i];
    st.nivel = i; st.mez = mezcla(nv.n, 7 + i * 31);
    st.cubo = window.CuboChrono.nuevo(nv.msg, st.mez);
    st.vista = 'juego'; st.ok = false; st.pista = '';
    pintar();
  }
  function mover(m) {
    if (st.ok) return;
    st.cubo.mover(m); st.pista = '';
    if (st.cubo.resuelto()) {
      st.ok = true;
      try { document.dispatchEvent(new CustomEvent('cubo:resuelto', { detail: { nivel: st.nivel + 1, giros: st.cubo.giros } })); } catch (e) {}
    }
    pintar();
  }
  function pistaSig() {
    var pila = [];                                   // movimientos netos aplicados (los que se cancelan, se quitan)
    st.mez.concat(st.cubo.hist).forEach(function (m) {
      if (pila.length && pila[pila.length - 1] === inv(m)) pila.pop(); else pila.push(m);
    });
    st.pista = pila.length ? inv(pila[pila.length - 1]) : '';
    pintar();
  }

  function pintar() {
    if (!box) return;
    box.textContent = '';
    if (st.vista === 'niveles') {
      box.appendChild(el('div', 'cb-txt', 'Cada color es un lado del cubo. Ordénalo y el mensaje se lee de izquierda a derecha, arriba hacia abajo.'));
      NIVELES.forEach(function (nv, i) {
        box.appendChild(btn(nv.t + ' · ' + nv.n + ' giros de mezcla', 'cb-b cb-niv', function () { abrir(i); }));
      });
      return;
    }
    box.appendChild(btn('← Niveles', 'cb-link', function () { st.vista = 'niveles'; pintar(); }));
    box.appendChild(el('div', 'cb-txt', NIVELES[st.nivel].t + ' · ordena los colores y lee el mensaje. Giros: ' + st.cubo.giros +
      (st.pista ? '   ·   Pista: ' + st.pista : '')));
    var net = el('div', 'cb-net');
    st.cubo.red().forEach(function (fila) {
      fila.forEach(function (x) {
        var c = el('div', 'cb-c' + (x ? '' : ' cb-vacio'), x ? x.ch : '');
        if (x) c.style.background = x.color;
        net.appendChild(c);
      });
    });
    box.appendChild(net);
    if (st.ok) box.appendChild(el('div', 'cb-gana', '¡Resuelto en ' + st.cubo.giros + ' giros! ' + st.cubo.mensaje().replace(/\.+$/, '')));
    var bt = el('div', 'cb-bt');
    ['U', "U'", 'D', "D'", 'L', "L'", 'R', "R'", 'F', "F'", 'B', "B'"].forEach(function (m) {
      bt.appendChild(btn(m, 'cb-b', function () { mover(m); }));
    });
    box.appendChild(bt);
    var acc = el('div', 'cb-acc');
    acc.appendChild(btn('↶ Deshacer', 'cb-b', function () { st.cubo.deshacer(); st.ok = false; st.pista = ''; pintar(); }));
    acc.appendChild(btn('💡 Pista', 'cb-b cb-pista', pistaSig));
    box.appendChild(acc);
  }

  function seccion() {
    if (window.CUBO_SEC_ID) { var forz = document.getElementById(window.CUBO_SEC_ID); if (forz) return forz; }
    var ids = ['tab-cubo', 'cubo', 'cubobox', 'tab_cubo', 'cuboTab', 'panel-cubo'];
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e) return e; }
    return document.querySelector('section[id*="cubo" i], div[id*="cubo" i]:not(#cubo-chrono)');
  }
  function montar() {
    var sec = seccion();
    if (!sec || !window.CuboChrono) return false;
    css();
    var yo = document.getElementById('cubo-chrono');
    if (!yo) { yo = el('div'); yo.id = 'cubo-chrono'; sec.appendChild(yo); }
    Array.prototype.forEach.call(sec.children, function (ch) { if (ch !== yo) ch.style.display = 'none'; });
    if (yo !== box) { box = yo; pintar(); }
    return true;
  }
  function iniciar() {
    montar();
    var sec = seccion();
    if (sec && window.MutationObserver) {
      new MutationObserver(function () { if (!document.getElementById('cubo-chrono')) { box = null; montar(); } })
        .observe(sec, { childList: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  window.CuboUI = { montar: montar };
})();
