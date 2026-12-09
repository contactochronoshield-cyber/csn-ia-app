/* Chrono Lab · Cubo — motor de giros real (sin dependencias)
 * Cada sticker lleva color + letra y se mueve junto (permutación 3D, no tablas a mano).
 * Layout de la red (igual al de la app): U arriba, L-F-R-B en el medio, D abajo.
 */
(function (root) {
  'use strict';
  var FACES = {
    U: { k: [0, 1, 0],  off: [0, 3] }, L: { k: [-1, 0, 0], off: [3, 0] },
    F: { k: [0, 0, 1],  off: [3, 3] }, R: { k: [1, 0, 0],  off: [3, 6] },
    B: { k: [0, 0, -1], off: [3, 9] }, D: { k: [0, -1, 0], off: [6, 3] }
  };
  var COLORES = { U: '#f8fafc', L: '#fb923c', F: '#22c55e', R: '#ef4444', B: '#3b82f6', D: '#facc15' };

  // (cara, fila r, col c) -> posición 3D
  function aPos(f, r, c) {
    switch (f) {
      case 'U': return [c - 1, 1, r - 1];
      case 'F': return [c - 1, 1 - r, 1];
      case 'R': return [1, 1 - r, 1 - c];
      case 'B': return [1 - c, 1 - r, -1];
      case 'L': return [-1, 1 - r, c - 1];
      case 'D': return [c - 1, -1, 1 - r];
    }
  }
  // (posición, normal) -> {cara, r, c}
  function aCelda(p, n) {
    var f, r, c;
    if (n[1] === 1)       { f = 'U'; r = p[2] + 1; c = p[0] + 1; }
    else if (n[1] === -1) { f = 'D'; r = 1 - p[2]; c = p[0] + 1; }
    else if (n[2] === 1)  { f = 'F'; r = 1 - p[1]; c = p[0] + 1; }
    else if (n[2] === -1) { f = 'B'; r = 1 - p[1]; c = 1 - p[0]; }
    else if (n[0] === 1)  { f = 'R'; r = 1 - p[1]; c = 1 - p[2]; }
    else                  { f = 'L'; r = 1 - p[1]; c = p[2] + 1; }
    return { f: f, r: r, c: c };
  }
  var dot = function (a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; };
  var cross = function (a, b) {
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  };
  // giro de 90° alrededor de k: v' = s·(k×v) + k(k·v)   (s=-1 horario visto desde la cara)
  function rotar(v, k, s) {
    var x = cross(k, v), d = dot(k, v);
    return [s*x[0] + k[0]*d, s*x[1] + k[1]*d, s*x[2] + k[2]*d];
  }

  function Cubo(celdas) {
    // celdas: { U:[9 {color,ch}], L:[..], F:[..], R:[..], B:[..], D:[..] } (fila a fila)
    this.st = [];
    this.giros = 0;
    this.hist = [];
    for (var f in FACES) for (var i = 0; i < 9; i++) {
      var r = Math.floor(i / 3), c = i % 3, d = celdas[f][i];
      this.st.push({ p: aPos(f, r, c), n: FACES[f].k.slice(), color: d.color, ch: d.ch });
    }
  }
  Cubo.prototype.mover = function (m, sinHistorial) {
    var f = m[0], prima = m.length > 1 && m[1] === "'";
    if (!FACES[f]) return false;
    var k = FACES[f].k, s = prima ? 1 : -1;
    for (var i = 0; i < this.st.length; i++) {
      var t = this.st[i];
      if (dot(t.p, k) === 1) { t.p = rotar(t.p, k, s); t.n = rotar(t.n, k, s); }
    }
    if (!sinHistorial) { this.hist.push(m); this.giros++; }
    return true;
  };
  Cubo.prototype.deshacer = function () {
    var m = this.hist.pop();
    if (!m) return false;
    this.mover(m.length > 1 ? m[0] : m + "'", true);
    this.giros = Math.max(0, this.giros - 1);
    return true;
  };
  // matriz 9x12 con {color,ch} o null (para dibujar la red)
  Cubo.prototype.red = function () {
    var g = []; for (var r = 0; r < 9; r++) g.push(new Array(12).fill(null));
    this.st.forEach(function (t) {
      var q = aCelda(t.p, t.n), o = FACES[q.f].off;
      g[o[0] + q.r][o[1] + q.c] = { color: t.color, ch: t.ch };
    });
    return g;
  };
  Cubo.prototype.mensaje = function () {
    var s = ''; this.red().forEach(function (fila) { fila.forEach(function (x) { if (x) s += x.ch; }); });
    return s;
  };
  Cubo.prototype.resuelto = function () {
    var g = this.red(), ok = true;
    for (var f in FACES) {
      var o = FACES[f].off, col = g[o[0]][o[1]].color;
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++)
        if (g[o[0]+r][o[1]+c].color !== col) ok = false;
    }
    return ok;
  };

  // Nivel: mensaje de 54 letras (orden de lectura de la red) + giros de mezcla (siempre resoluble)
  Cubo.nuevo = function (mensaje, mezcla) {
    var celdas = {}, i = 0, chars = Array.from(mensaje.toUpperCase().padEnd(54, '.'));
    var orden = [];
    for (var r = 0; r < 9; r++) for (var c = 0; c < 12; c++)
      for (var f in FACES) { var o = FACES[f].off;
        if (r >= o[0] && r < o[0]+3 && c >= o[1] && c < o[1]+3) orden.push([f, r-o[0], c-o[1]]); }
    for (var f2 in FACES) celdas[f2] = new Array(9);
    orden.forEach(function (q) { celdas[q[0]][q[1]*3+q[2]] = { color: COLORES[q[0]], ch: chars[i++] }; });
    var cb = new Cubo(celdas);
    (mezcla || []).forEach(function (m) { cb.mover(m, true); });
    return cb;
  };
  Cubo.COLORES = COLORES;
  root.CuboChrono = Cubo;
  if (typeof module !== 'undefined') module.exports = Cubo;
})(typeof window !== 'undefined' ? window : globalThis);
