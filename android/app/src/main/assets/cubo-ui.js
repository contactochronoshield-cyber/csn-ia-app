/* Chrono Lab · Cubo 3D — interfaz que se monta sola en la pestaña Cubo y usa cubo-engine.js
 * Arrastra el fondo para girar el cubo; desliza sobre una casilla para girar una capa.
 * Mantiene la API anterior: window.CuboUI.montar y el evento 'cubo:resuelto'. Sin dependencias. */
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
  var K = { U: [0, 1, 0], D: [0, -1, 0], L: [-1, 0, 0], R: [1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
  // Orientación de cada casilla en su cara de origen: X = hacia la derecha de la red, Y = hacia abajo
  var HOME = {
    '0,1,0': [[1, 0, 0], [0, 0, 1]],  '0,-1,0': [[1, 0, 0], [0, 0, -1]],
    '0,0,1': [[1, 0, 0], [0, -1, 0]], '0,0,-1': [[-1, 0, 0], [0, -1, 0]],
    '1,0,0': [[0, 0, -1], [0, -1, 0]], '-1,0,0': [[0, 0, 1], [0, -1, 0]]
  };
  var S = 58;                 // tamaño de un cubito en px
  var GAP = 5;                // separación entre casillas
  var DUR = 230, DUR_RAPIDO = 110;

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

  // ---------- álgebra 3D ----------
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function rot(v, k, phi) {            // Rodrigues: giro de phi alrededor del eje unitario k
    var c = Math.cos(phi), s = Math.sin(phi), x = cross(k, v), d = dot(k, v) * (1 - c);
    return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
  }
  function esPrima(m) { return m.length > 1 && m[1] === "'"; }
  function signo(m) { return esPrima(m) ? 1 : -1; }   // igual que cubo-engine: s=-1 horario, s=+1 antihorario

  // El motor guarda solo posición y normal; aquí seguimos también la orientación (X, Y) de cada casilla.
  var Motor = null;
  function asegurar(cb) {
    cb.st.forEach(function (t) {
      if (!t.X) { var h = HOME[t.n.join(',')]; t.X = h[0].slice(); t.Y = h[1].slice(); }
    });
  }
  function parchear() {
    Motor = window.CuboChrono;
    if (!Motor || Motor.__giro3d) return;
    var orig = Motor.prototype.mover;
    Motor.prototype.mover = function (m, sinHist) {
      asegurar(this);
      var f = m[0]; if (!K[f]) return false;
      var k = K[f], s = signo(m), capa = [];
      this.st.forEach(function (t) { if (dot(t.p, k) === 1) capa.push(t); });
      var r = orig.call(this, m, sinHist);
      capa.forEach(function (t) {
        var a = cross(k, t.X), b = cross(k, t.Y), dx = dot(k, t.X), dy = dot(k, t.Y);
        t.X = [s * a[0] + k[0] * dx, s * a[1] + k[1] * dx, s * a[2] + k[2] * dx];
        t.Y = [s * b[0] + k[0] * dy, s * b[1] + k[1] * dy, s * b[2] + k[2] * dy];
      });
      return r;
    };
    Motor.__giro3d = true;
  }

  // ---------- estado ----------
  var st = { vista: 'niveles', nivel: 0, cubo: null, mez: [], ok: false, pista: '', mapa: false, bloqueo: false, mezclando: false };
  var vista3d = { rx: -26, ry: -38 };
  var box = null, els = null, anim = null, cola = [];

  function css() {
    if (document.getElementById('cubo-css')) document.getElementById('cubo-css').remove();
    var s = document.createElement('style'); s.id = 'cubo-css';
    s.textContent =
      '#cubo-chrono{padding:14px;color:#cbd5e1;font-family:inherit}' +
      '#cubo-chrono .cb-txt{color:#94a3b8;font-size:14.5px;line-height:1.4;margin:6px 0 8px}' +
      '#cubo-chrono .cb-link{background:none;border:0;color:#7dd3fc;font-size:17px;padding:4px 0;cursor:pointer}' +
      '#cubo-chrono .cb-escena{position:relative;height:300px;max-width:520px;margin:0 auto 8px;perspective:760px;perspective-origin:50% 45%;' +
      'touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;border-radius:16px;background:radial-gradient(circle at 50% 40%,#16233f,#0b1220 70%);cursor:grab}' +
      '#cubo-chrono .cb-cubo{position:absolute;left:50%;top:52%;width:0;height:0;transform-style:preserve-3d}' +
      '#cubo-chrono .cb-s{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:9px;font:700 22px monospace;color:#0f172a;' +
      'backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 0 2px rgba(0,0,0,.18)}' +
      '#cubo-chrono .cb-d{position:absolute;border-radius:9px;background:#0a0f1c;backface-visibility:hidden;-webkit-backface-visibility:hidden}' +
      '#cubo-chrono .cb-guia{color:#64748b;font-size:12.5px;text-align:center;margin:0 0 8px}' +
      '#cubo-chrono .cb-net{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;max-width:420px;margin:0 auto 12px}' +
      '#cubo-chrono .cb-c{aspect-ratio:1;border-radius:5px;display:flex;align-items:center;justify-content:center;font:600 clamp(10px,3vw,16px) monospace;color:#0f172a}' +
      '#cubo-chrono .cb-vacio{visibility:hidden}' +
      '#cubo-chrono .cb-bt{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;max-width:520px;margin:0 auto 10px}' +
      '#cubo-chrono button.cb-b{background:#1e2a4a;color:#e2e8f0;border:0;border-radius:12px;padding:13px 0;font-size:17px;touch-action:manipulation}' +
      '#cubo-chrono button.cb-b:active{background:#2b3d6b}' +
      '#cubo-chrono .cb-acc{display:flex;gap:10px;max-width:520px;margin:0 auto 10px;flex-wrap:wrap}' +
      '#cubo-chrono button.cb-pista{background:#8a3d0c;color:#fff}' +
      '#cubo-chrono .cb-niv{display:block;width:100%;max-width:520px;margin:0 auto 10px;text-align:left;padding:16px}' +
      '#cubo-chrono .cb-gana{color:#86efac;text-align:center;font-weight:600;margin:10px 0}' +
      '#cubo-chrono .cb-llave{color:#94a3b8;font-size:13.5px;text-align:center;margin:0 0 10px;line-height:1.45}';
    document.head.appendChild(s);
  }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, cls, fn) {
    var b = el('button', cls, txt); b.type = 'button';
    b.addEventListener('click', function (ev) { ev.preventDefault(); fn(); });
    return b;
  }

  // ---------- 3D ----------
  function m3(v) { return [v[0], -v[1], v[2]]; }   // mundo (y arriba) -> CSS (y abajo)
  function matriz(c, X, Y, extra) {                // c, X, Y en mundo; extra = desplazamiento local en z
    var cx = m3(c), x = m3(X), y = m3(Y), z = cross(x, y);
    var tx = cx[0] * S + z[0] * extra, ty = cx[1] * S + z[1] * extra, tz = cx[2] * S + z[2] * extra;
    return 'matrix3d(' + [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, tx, ty, tz, 1].map(function (n) { return +n.toFixed(4); }).join(',') + ')';
  }
  function construir(escena) {
    var cubo = el('div', 'cb-cubo'); escena.appendChild(cubo);
    var w = S - GAP, front = [], back = [];
    for (var i = 0; i < 54; i++) {
      var f = el('div', 'cb-s'); f.style.width = w + 'px'; f.style.height = w + 'px';
      f.style.left = (-w / 2) + 'px'; f.style.top = (-w / 2) + 'px'; f.dataset.i = i;
      var d = el('div', 'cb-d'); d.style.width = w + 'px'; d.style.height = w + 'px';
      d.style.left = (-w / 2) + 'px'; d.style.top = (-w / 2) + 'px';
      cubo.appendChild(d); cubo.appendChild(f); front.push(f); back.push(d);
    }
    return { cubo: cubo, f: front, d: back };
  }
  function girarVista() {
    if (els) els.cubo.style.transform = 'rotateX(' + vista3d.rx + 'deg) rotateY(' + vista3d.ry + 'deg)';
  }
  // phi = giro extra de la capa k durante la animación
  function dibujar(k, phi, capaSet) {
    var cb = st.cubo; if (!cb || !els) return;
    asegurar(cb);
    for (var i = 0; i < cb.st.length; i++) {
      var t = cb.st[i], c = [t.p[0] + t.n[0] * 0.5, t.p[1] + t.n[1] * 0.5, t.p[2] + t.n[2] * 0.5], X = t.X, Y = t.Y;
      if (k && capaSet[i]) { c = rot(c, k, phi); X = rot(X, k, phi); Y = rot(Y, k, phi); }
      var f = els.f[i], d = els.d[i];
      f.style.transform = matriz(c, X, Y, 0.6);
      // el reverso oscuro mira hacia adentro: gira 180° sobre el eje Y de la casilla
      d.style.transform = matriz(c, [-X[0], -X[1], -X[2]], Y, 0.6);
      if (f._ch !== t.ch) { f.textContent = t.ch === ' ' ? '' : t.ch; f._ch = t.ch; }
      if (f._col !== t.color) { f.style.background = t.color; f._col = t.color; }
    }
  }
  function capaDe(k) {
    var set = {}; st.cubo.st.forEach(function (t, i) { if (dot(t.p, k) === 1) set[i] = true; }); return set;
  }
  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  // Ejecuta un giro animado. alTerminar() se llama cuando el motor ya aplicó el movimiento.
  function animar(m, opts, alTerminar) {
    var k = K[m[0]], s = signo(m), set = capaDe(k), t0 = null, dur = opts.rapido ? DUR_RAPIDO : DUR;
    anim = true;
    function paso(ts) {
      if (t0 === null) t0 = ts;
      var u = Math.min(1, (ts - t0) / dur);
      dibujar(k, s * Math.PI / 2 * ease(u), set);
      if (u < 1) { requestAnimationFrame(paso); return; }
      if (opts.deshacer) st.cubo.deshacer(); else st.cubo.mover(m, opts.sinHist);
      dibujar(null);
      anim = null;
      if (alTerminar) alTerminar();
    }
    requestAnimationFrame(paso);
  }
  function sinAnimar(m, opts) {                      // por si el navegador no anima (pruebas, ahorro)
    if (opts.deshacer) st.cubo.deshacer(); else st.cubo.mover(m, opts.sinHist);
    dibujar(null);
  }

  // ---------- juego ----------
  function abrir(i) {
    var nv = NIVELES[i];
    st.nivel = i; st.mez = mezcla(nv.n, 7 + i * 31);
    st.cubo = window.CuboChrono.nuevo(nv.msg, []);
    st.vista = 'juego'; st.ok = false; st.pista = ''; st.mezclando = true; cola = []; anim = null;
    pintar();
    var lista = st.mez.slice();
    (function sig() {
      if (!lista.length || !els) { st.mezclando = false; actualizar(); return; }
      animar(lista.shift(), { rapido: true, sinHist: true }, sig);
    })();
  }
  function ejecutar(m, opts) {
    opts = opts || {};
    if (st.ok && !opts.deshacer) return;
    if (st.mezclando) return;
    if (anim) { if (cola.length < 4) cola.push([m, opts]); return; }
    st.pista = '';
    animar(m, opts, function () {
      if (opts.deshacer) st.ok = false;
      else if (!st.ok && st.cubo.resuelto()) {
        st.ok = true;
        try { document.dispatchEvent(new CustomEvent('cubo:resuelto', { detail: { nivel: st.nivel + 1, giros: st.cubo.giros } })); } catch (e) {}
      }
      actualizar();
      if (cola.length) { var q = cola.shift(); ejecutar(q[0], q[1]); }
    });
    actualizar();
  }
  function mover(m) { ejecutar(m, {}); }
  function deshacer() {
    var h = st.cubo.hist; if (!h.length || anim || st.mezclando) return;
    ejecutar(inv(h[h.length - 1]), { deshacer: true, rapido: true });
  }
  function pistaSig() {
    var pila = [];
    st.mez.concat(st.cubo.hist).forEach(function (m) {
      if (pila.length && pila[pila.length - 1] === inv(m)) pila.pop(); else pila.push(m);
    });
    st.pista = pila.length ? inv(pila[pila.length - 1]) : '';
    actualizar();
  }

  // ---------- gestos ----------
  function proy(v) {                                 // posición en pantalla (sin perspectiva), para decidir hacia dónde se arrastra
    var p = m3(v), a = vista3d.ry * Math.PI / 180, b = vista3d.rx * Math.PI / 180;
    var x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a), z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    var y2 = p[1] * Math.cos(b) - z1 * Math.sin(b);
    return [x1, y2];
  }
  function elegirGiro(i, dx, dy) {
    var t = st.cubo.st[i], c0 = [t.p[0] + t.n[0] * 0.5, t.p[1] + t.n[1] * 0.5, t.p[2] + t.n[2] * 0.5];
    var p0 = proy(c0), mag = Math.hypot(dx, dy), best = null, bs = 0.3;
    CARAS.forEach(function (f) {
      var k = K[f]; if (dot(t.p, k) !== 1) return;
      [f, f + "'"].forEach(function (m) {
        var c1 = rot(c0, k, signo(m) * Math.PI / 2), p1 = proy(c1);
        var ex = (p1[0] - p0[0]) * S, ey = (p1[1] - p0[1]) * S, em = Math.hypot(ex, ey);
        if (em < 4) return;
        var sc = ((ex * dx + ey * dy) / (em * mag)) * Math.min(1, em / 22);
        if (sc > bs) { bs = sc; best = m; }
      });
    });
    return best;
  }
  function gestos(escena) {
    var g = null;
    escena.addEventListener('pointerdown', function (ev) {
      var tg = ev.target && ev.target.closest ? ev.target.closest('.cb-s') : null;
      g = { x: ev.clientX, y: ev.clientY, i: tg ? +tg.dataset.i : -1, hecho: false, rx: vista3d.rx, ry: vista3d.ry };
      try { escena.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault();
    });
    escena.addEventListener('pointermove', function (ev) {
      if (!g || g.hecho) return;
      var dx = ev.clientX - g.x, dy = ev.clientY - g.y;
      if (g.i < 0) {
        vista3d.ry = g.ry + dx * 0.55;
        vista3d.rx = Math.max(-88, Math.min(88, g.rx - dy * 0.55));
        girarVista(); return;
      }
      if (Math.hypot(dx, dy) < 16) return;
      g.hecho = true;
      var m = elegirGiro(g.i, dx, dy);
      if (m) mover(m);
    });
    function fin() { g = null; }
    escena.addEventListener('pointerup', fin);
    escena.addEventListener('pointercancel', fin);
  }

  // ---------- pantalla ----------
  function pintar() {
    if (!box) return;
    box.textContent = ''; els = null;
    if (st.vista === 'niveles') {
      box.appendChild(el('div', 'cb-txt', 'Cada color es un lado del cubo. Ordénalo y el mensaje se lee de izquierda a derecha, arriba hacia abajo. La mezcla es la llave: resolver el cubo es descifrar.'));
      NIVELES.forEach(function (nv, i) {
        box.appendChild(btn(nv.t + ' · ' + nv.n + ' giros de mezcla', 'cb-b cb-niv', function () { abrir(i); }));
      });
      return;
    }
    box.appendChild(btn('← Niveles', 'cb-link', function () { st.vista = 'niveles'; anim = null; cola = []; pintar(); }));
    var info = el('div', 'cb-txt'); info.id = 'cb-info'; box.appendChild(info);
    var escena = el('div', 'cb-escena'); escena.id = 'cb-escena';
    els = construir(escena); box.appendChild(escena);
    gestos(escena);
    box.appendChild(el('div', 'cb-guia', 'Arrastra el fondo para girar el cubo · desliza sobre una casilla para girar esa capa'));
    var cont = el('div'); cont.id = 'cb-dinamico'; box.appendChild(cont);
    var bt = el('div', 'cb-bt');
    ['U', "U'", 'D', "D'", 'L', "L'", 'R', "R'", 'F', "F'", 'B', "B'"].forEach(function (m) {
      bt.appendChild(btn(m, 'cb-b', function () { mover(m); }));
    });
    box.appendChild(bt);
    var acc = el('div', 'cb-acc');
    acc.appendChild(btn('↶ Deshacer', 'cb-b', deshacer));
    acc.appendChild(btn('💡 Pista', 'cb-b cb-pista', pistaSig));
    acc.appendChild(btn(st.mapa ? '🧊 Ocultar mapa' : '🗺 Ver mapa', 'cb-b', function () { st.mapa = !st.mapa; pintar(); }));
    box.appendChild(acc);
    girarVista(); actualizar();
  }
  function actualizar() {
    if (!box || st.vista !== 'juego' || !els) return;
    var info = document.getElementById('cb-info');
    if (info) info.textContent = NIVELES[st.nivel].t + (st.mezclando ? ' · mezclando…' : ' · ordena los colores y lee el mensaje. Giros: ' + st.cubo.giros) +
      (st.pista ? '   ·   Pista: ' + st.pista : '');
    if (!anim) dibujar(null);
    var cont = document.getElementById('cb-dinamico'); if (!cont) return;
    cont.textContent = '';
    if (st.mapa) {
      var net = el('div', 'cb-net');
      st.cubo.red().forEach(function (fila) {
        fila.forEach(function (x) {
          var c = el('div', 'cb-c' + (x ? '' : ' cb-vacio'), x ? x.ch : '');
          if (x) c.style.background = x.color;
          net.appendChild(c);
        });
      });
      cont.appendChild(net);
    }
    if (st.ok) {
      cont.appendChild(el('div', 'cb-gana', '¡Resuelto en ' + st.cubo.giros + ' giros! ' + st.cubo.mensaje().replace(/\.+$/, '')));
      cont.appendChild(el('div', 'cb-llave', 'La llave de este nivel era: ' + st.mez.join(' ') + '. Quien conoce la llave deshace la mezcla; sin ella hay que probar combinaciones (con ' + st.mez.length + ' giros hay 12^' + st.mez.length + ' posibles).'));
    }
  }

  function seccion() {
    if (window.CUBO_SEC_ID) { var forz = document.getElementById(window.CUBO_SEC_ID); if (forz) return forz; }
    var ids = ['t-cubo', 'tab-cubo', 'cubo', 'cubobox', 'tab_cubo', 'cuboTab', 'panel-cubo'];
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e) return e; }
    return document.querySelector('section[id*="cubo" i], div[id*="cubo" i]:not(#cubo-chrono)');
  }
  function montar() {
    var sec = seccion();
    if (!sec || !window.CuboChrono) return false;
    parchear(); css();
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
  window.CuboUI = { montar: montar, _estado: function () { return { st: st, vista: vista3d, anim: !!anim }; }, _mover: mover, _elegir: elegirGiro };
})();
