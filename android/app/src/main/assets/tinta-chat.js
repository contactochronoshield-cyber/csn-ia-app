/* CSN IA · Tinta Cifrada en el chat — "Circuito": tu frase se convierte en un tatuaje estilo placa de circuito.
 * Todo ocurre en el teléfono: la frase nunca se envía. Mismo texto = mismo diseño (SHA-256 → semilla).
 * Va después de csn-cerebro.js y antes de escudo-mensajes.js. es · en · pt */
(function (W) {
  'use strict';
  if (typeof W.localAsk !== 'function' || typeof W.add !== 'function') return;

  /* ---------- SHA-256 (sin depender de crypto.subtle, que no existe en todos los WebView) ---------- */
  function sha256(str) {
    var b = Array.prototype.slice.call(new TextEncoder().encode(String(str)));
    var P = [], c, i, p, ok;
    for (c = 2; P.length < 64; c++) { ok = true; for (i = 0; i < P.length; i++) { p = P[i]; if (p * p > c) break; if (c % p === 0) { ok = false; break; } } if (ok) P.push(c); }
    var fr = function (x) { return Math.floor((x - Math.floor(x)) * 4294967296); };
    var K = P.map(function (q) { return fr(Math.cbrt(q)); });
    var H = P.slice(0, 8).map(function (q) { return fr(Math.sqrt(q)); });
    var l = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    var hi = Math.floor(l / 4294967296), lo = l >>> 0;
    b.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var w = new Array(64), t;
    var rotr = function (x, n) { return (x >>> n) | (x << (32 - n)); };
    for (i = 0; i < b.length; i += 64) {
      for (t = 0; t < 16; t++) w[t] = (b[i + 4 * t] << 24) | (b[i + 4 * t + 1] << 16) | (b[i + 4 * t + 2] << 8) | b[i + 4 * t + 3];
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3), s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), mj = (a & bb) ^ (a & cc) ^ (bb & cc), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = bb; bb = a; a = (t1 + t2) | 0;
      }
      H = [(H[0] + a) | 0, (H[1] + bb) | 0, (H[2] + cc) | 0, (H[3] + d) | 0, (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }

  /* ---------- generador pseudoaleatorio determinista ---------- */
  function rng(hex) {
    var s = [0, 1, 2, 3].map(function (i) { return parseInt(hex.substr(i * 8, 8), 16) >>> 0; });
    var a = s[0], b = s[1], c = s[2], d = s[3];
    return function () { // sfc32
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      var t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    };
  }

  /* ---------- diseño: placa de circuito ---------- */
  var DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var G = 16;                                   // tamaño de celda
  var LAYOUTS = { brazo: [34, 62], emblema: [48, 48], mano: [56, 36] };

  function offsetPoly(pts, k) {                 // desplaza una polilínea k unidades con esquinas en inglete
    var out = [], n = pts.length, i;
    function nor(p, q) { var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; }
    for (i = 0; i < n; i++) {
      var n1 = i > 0 ? nor(pts[i - 1], pts[i]) : null, n2 = i < n - 1 ? nor(pts[i], pts[i + 1]) : null;
      var nx, ny;
      if (n1 && n2) { var mx = n1[0] + n2[0], my = n1[1] + n2[1], dd = mx * n1[0] + my * n1[1]; if (Math.abs(dd) < 0.3) { mx = n2[0]; my = n2[1]; dd = 1; } nx = mx / dd; ny = my / dd; }
      else { var q = n1 || n2; nx = q[0]; ny = q[1]; }
      out.push([pts[i][0] + nx * k, pts[i][1] + ny * k]);
    }
    return out;
  }

  function disenar(frase, variante, layout) {
    var hex = sha256(String(frase).trim() + '|csn-tinta-circuito|' + (variante || 0) + '|' + layout);
    var R = rng(hex);
    var dim = LAYOUTS[layout] || LAYOUTS.brazo, GW = dim[0], GH = dim[1];
    var cx = Math.floor(GW / 2), cy = Math.floor(GH / 2);
    var espejo = parseInt(hex.charAt(40), 16) % 3 !== 0;          // simetría vertical (2 de cada 3)
    var chipW = 5 + 2 * Math.floor(R() * 3), chipH = 5 + 2 * Math.floor(R() * 3);
    var ocupado = {}, trazos = [], vias = [], pads = [], rings = [], cajas = [];
    function key(x, y) { return Math.round(x) + ',' + Math.round(y); }
    function marca(x, y, id, r) { for (var i = -r; i <= r; i++) for (var j = -r; j <= r; j++) { var k = key(x + i, y + j); if (ocupado[k] === undefined) ocupado[k] = id; } }
    function libre(x, y, id, r) {
      if (x < 2 || y < 2 || x > GW - 2 || y > GH - 2) return false;
      if (espejo && x > cx - 1) return false;
      for (var i = -r; i <= r; i++) for (var j = -r; j <= r; j++) { var o = ocupado[key(x + i, y + j)]; if (o !== undefined && o !== id && !(o === 'chip' && (i !== 0 || j !== 0))) return false; }
      return true;
    }
    // chip central
    var x0 = cx - (chipW >> 1), y0 = cy - (chipH >> 1);
    cajas.push([x0, y0, chipW, chipH]);
    for (var i = x0; i <= x0 + chipW; i++) for (var j = y0; j <= y0 + chipH; j++) ocupado[key(i, j)] = 'chip';
    // pines → grupos de 2..4 trazos paralelos
    var lados = [{ d: 4, n: chipH, ax: x0, ay: function (t) { return y0 + t; } }, { d: 6, n: chipW, ax: function (t) { return x0 + t; }, ay: y0 }, { d: 2, n: chipW, ax: function (t) { return x0 + t; }, ay: y0 + chipH }];
    if (!espejo) lados.push({ d: 0, n: chipH, ax: x0 + chipW, ay: function (t) { return y0 + t; } });
    var maestros = [];
    function trazar(px, py, d, id, tam, seg, lmax) {
      var pts = [[px, py]], x = px, y = py, ancho = Math.ceil(tam / 2) + 1, rr = ancho > 2 ? 2 : 1;
      for (var s = 0; s < seg; s++) {
        var len = 2 + Math.floor(R() * (lmax + 1)), ok = 0, vec = DIRS[d];
        for (var st = 1; st <= len; st++) { if (!libre(x + vec[0] * st, y + vec[1] * st, id, rr)) break; ok = st; }
        if (ok < 1) break;
        for (var st2 = 1; st2 <= ok; st2++) marca(x + vec[0] * st2, y + vec[1] * st2, id, rr);
        x += vec[0] * ok; y += vec[1] * ok; pts.push([x, y]);
        var cand = [(d + 1) % 8, (d + 7) % 8]; if (R() < 0.12) cand.push((d + 2) % 8, (d + 6) % 8);
        var buenos = cand.filter(function (nd) { var v = DIRS[nd]; return v[0] * (x - cx) + v[1] * (y - cy) > -0.5; });
        if (!buenos.length) break;
        d = buenos[Math.floor(R() * buenos.length)];
      }
      return pts;
    }
    function agregar(pts, tam) {
      var tipo = R();
      for (var k = 0; k < tam; k++) {
        var poly = offsetPoly(pts, (k - (tam - 1) / 2));
        trazos.push(poly);
        var fin = poly[poly.length - 1];
        if (tipo < 0.55) vias.push(fin); else if (tipo < 0.8) pads.push(fin);
        else if (k === Math.floor(tam / 2) && R() < 0.6) rings.push(fin);
      }
    }
    var gid = 0;
    lados.forEach(function (L) {
      var t = 0;
      while (t <= L.n) {
        var tam = Math.min(2 + Math.floor(R() * 3), L.n - t + 1);
        if (R() < 0.1) { t += 1; continue; }                         // hueco
        var id = 'g' + (gid++);
        var px = typeof L.ax === 'function' ? L.ax(t + (tam - 1) / 2) : L.ax;
        var py = typeof L.ay === 'function' ? L.ay(t + (tam - 1) / 2) : L.ay;
        var pts = trazar(px, py, L.d, id, tam, 5 + Math.floor(R() * 6), 6);
        if (pts.length > 1) { agregar(pts, tam); maestros.push({ pts: pts, id: id }); }
        t += tam;
      }
    });
    // ramas: nuevos buses que nacen de vértices de las pistas principales
    for (var q = 0; q < 40 && maestros.length; q++) {
      var m = maestros[Math.floor(R() * maestros.length)]; if (m.pts.length < 3) continue;
      var vi = 1 + Math.floor(R() * (m.pts.length - 2)), v0 = m.pts[vi], v1 = m.pts[vi + 1];
      var dx = Math.sign(v1[0] - v0[0]), dy = Math.sign(v1[1] - v0[1]), dd = 0;
      for (var z = 0; z < 8; z++) if (DIRS[z][0] === dx && DIRS[z][1] === dy) dd = z;
      var nd = (dd + (R() < 0.5 ? 2 : 6)) % 8, tm = 1 + Math.floor(R() * 2);
      var pr = trazar(v0[0], v0[1], nd, m.id, tm, 2 + Math.floor(R() * 4), 4);
      if (pr.length > 1) { agregar(pr, tm); maestros.push({ pts: pr, id: m.id }); }
    }
    // espejo
    function esp(p) { return [2 * cx - p[0], p[1]]; }
    if (espejo) {
      var T2 = trazos.map(function (tr) { return tr.map(esp); }); trazos = trazos.concat(T2);
      vias = vias.concat(vias.map(esp)); pads = pads.concat(pads.map(esp)); rings = rings.concat(rings.map(esp));
    }
    // dibujo
    var W_ = GW * G, H_ = GH * G, SW = 5;
    var f = function (p) { return (p[0] * G).toFixed(1) + ' ' + (p[1] * G).toFixed(1); };
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W_ + ' ' + H_ + '" width="' + W_ + '" height="' + H_ + '"><title>Tinta Cifrada · Circuito</title>';
    s += '<rect width="100%" height="100%" fill="#ffffff"/><g fill="none" stroke="#111111" stroke-width="' + SW + '" stroke-linecap="round" stroke-linejoin="round">';
    trazos.forEach(function (tr) { s += '<path d="M' + tr.map(f).join('L') + '"/>'; });
    var cb = function (b) { return [b[0] * G, b[1] * G, b[2] * G, b[3] * G]; };
    cajas.forEach(function (b) {
      var r = cb(b);
      if (espejo) { /* el chip está centrado sobre el eje */ }
      s += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="3"/>';
      s += '<rect x="' + (r[0] + 12) + '" y="' + (r[1] + 12) + '" width="' + (r[2] - 24) + '" height="' + (r[3] - 24) + '" stroke-width="3"/>';
    });
    function todos(a) { return a; }
    todos(vias).forEach(function (p) { s += '<circle cx="' + (p[0] * G).toFixed(1) + '" cy="' + (p[1] * G).toFixed(1) + '" r="7" fill="#ffffff"/>'; });
    todos(rings).forEach(function (p) { var X = (p[0] * G).toFixed(1), Y = (p[1] * G).toFixed(1); s += '<circle cx="' + X + '" cy="' + Y + '" r="13" fill="#ffffff"/><circle cx="' + X + '" cy="' + Y + '" r="6" stroke-width="3"/><circle cx="' + X + '" cy="' + Y + '" r="1.5" fill="#111111"/>'; });
    s += '</g><g fill="#111111">';
    todos(pads).forEach(function (p) { s += '<rect x="' + (p[0] * G - 7).toFixed(1) + '" y="' + (p[1] * G - 7).toFixed(1) + '" width="14" height="14" rx="2"/>'; });
    s += '</g></svg>';
    return { svg: s, id: sha256(s).slice(0, 12), w: W_, h: H_, espejo: espejo, trazos: trazos.length };
  }

  /* ---------- vista previa sobre un brazo ---------- */
  function enBrazo(d) {
    var inner = d.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<rect width="100%" height="100%" fill="#ffffff"\/>/, '');
    var esc = Math.min(170 / d.w, 480 / d.h);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 640" width="100%"><defs>' +
      '<linearGradient id="sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6444"/><stop offset=".35" stop-color="#d9a37e"/><stop offset=".7" stop-color="#c58a64"/><stop offset="1" stop-color="#7e4e34"/></linearGradient></defs>' +
      '<rect width="400" height="640" fill="#0b1626"/>' +
      '<clipPath id="ar"><path d="M120 0 C 90 160 80 400 110 640 L 300 640 C 330 400 320 160 280 0 Z"/></clipPath><path d="M120 0 C 90 160 80 400 110 640 L 300 640 C 330 400 320 160 280 0 Z" fill="url(#sk)"/>' +
      '<g clip-path="url(#ar)"><g transform="translate(' + (200 - d.w * esc / 2).toFixed(1) + ' ' + (320 - d.h * esc / 2).toFixed(1) + ') scale(' + esc.toFixed(3) + ')" style="mix-blend-mode:multiply" opacity=".82">' + inner + '</g></g></svg>';
  }

  /* ---------- PNG ---------- */
  function aPNG(svg, w, h, cb) {
    try {
      var img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      img.onload = function () {
        var c = document.createElement('canvas'), k = 2; c.width = w * k; c.height = h * k;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { cb(b); }, 'image/png');
      };
      img.onerror = function () { cb(null); }; img.src = url;
    } catch (e) { cb(null); }
  }
  function guardar(blob, nombre) {
    try {
      var f = new File([blob], nombre, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'Tinta Cifrada' }); return true; }
    } catch (e) {}
    try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); return true; } catch (e) { return false; }
  }

  /* ---------- textos ---------- */
  var TX = {
    es: {
      pide: 'Tinta Cifrada convierte tu frase en un tatuaje único estilo placa de circuito. 🔐 Todo se hace en tu teléfono: tu frase no se envía a ningún lado.\n\nEscribe tu frase (mejor larga y personal). Ejemplo: tatuaje "mi familia es mi fuerza". Para salir escribe "cancelar".',
      listo: function (d, v) { return 'Listo ✅ Este es el diseño de tu frase' + (v ? ' (variante ' + (v + 1) + ')' : '') + '. La misma frase siempre da el mismo diseño, y desde el dibujo no se puede recuperar la frase.\nID del diseño: ' + d.id; },
      aviso: '⚠️ Antes de tatuarte: nunca tatúes claves, PIN ni frases semilla de billeteras (un tatuaje se fotografía). Las frases cortas se pueden adivinar probando muchas, así que usa una larga. Lleva este diseño a un tatuador profesional: es una propuesta, no un servicio de tatuaje.',
      b: { otra: '🎲 Otra variante', brazo: '💪 Verlo en el brazo', plano: '📄 Ver plantilla', png: '⬇️ PNG', svg: '⬇️ SVG', lay: ['Antebrazo', 'Emblema', 'Mano'] },
      cancel: 'Listo, cancelado.', fallo: 'No pude guardar el archivo en este dispositivo. Haz una captura de pantalla del diseño.'
    },
    en: {
      pide: 'Tinta Cifrada (Cipher Ink) turns your phrase into a unique circuit-board tattoo design. 🔐 Everything happens on your phone: your phrase is never sent anywhere.\n\nType your phrase (longer and personal is better). Example: tattoo "my family is my strength". Type "cancel" to exit.',
      listo: function (d, v) { return 'Done ✅ Here is your phrase\'s design' + (v ? ' (variant ' + (v + 1) + ')' : '') + '. The same phrase always gives the same design, and the phrase cannot be recovered from the drawing.\nDesign ID: ' + d.id; },
      aviso: '⚠️ Before getting inked: never tattoo passwords, PINs or wallet seed phrases (a tattoo gets photographed). Short phrases can be guessed by trying many, so use a long one. Take this design to a professional tattoo artist: it is a proposal, not a tattoo service.',
      b: { otra: '🎲 Another variant', brazo: '💪 See it on an arm', plano: '📄 See stencil', png: '⬇️ PNG', svg: '⬇️ SVG', lay: ['Forearm', 'Emblem', 'Hand'] },
      cancel: 'Okay, cancelled.', fallo: 'I could not save the file on this device. Take a screenshot of the design.'
    },
    pt: {
      pide: 'A Tinta Cifrada transforma sua frase em um desenho de tatuagem único, estilo placa de circuito. 🔐 Tudo acontece no seu celular: sua frase não é enviada a lugar nenhum.\n\nEscreva sua frase (melhor longa e pessoal). Exemplo: tatuagem "minha família é minha força". Para sair, escreva "cancelar".',
      listo: function (d, v) { return 'Pronto ✅ Este é o desenho da sua frase' + (v ? ' (variante ' + (v + 1) + ')' : '') + '. A mesma frase sempre dá o mesmo desenho, e do desenho não dá para recuperar a frase.\nID do desenho: ' + d.id; },
      aviso: '⚠️ Antes de se tatuar: nunca tatue senhas, PIN nem frases-semente de carteiras (uma tatuagem é fotografada). Frases curtas podem ser adivinhadas testando muitas, então use uma longa. Leve este desenho a um tatuador profissional: é uma proposta, não um serviço de tatuagem.',
      b: { otra: '🎲 Outra variante', brazo: '💪 Ver no braço', plano: '📄 Ver molde', png: '⬇️ PNG', svg: '⬇️ SVG', lay: ['Antebraço', 'Emblema', 'Mão'] },
      cancel: 'Certo, cancelado.', fallo: 'Não consegui salvar o arquivo neste aparelho. Tire uma captura de tela do desenho.'
    }
  };

  /* ---------- tarjeta en el chat ---------- */
  var ESTILO = 'border:1px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:999px;padding:8px 14px;font-size:14px;cursor:pointer';
  function tarjeta(frase, L, variante, layout) {
    var M = document.getElementById('msgs'); if (!M) return;
    var d = disenar(frase, variante, layout), T = TX[L];
    W.add(T.listo(d, variante), 'bot');
    var box = document.createElement('div'); box.className = 'csn-tinta';
    box.style.cssText = 'background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:10px;margin:4px 0 10px;max-width:420px';
    var vista = document.createElement('div'); vista.innerHTML = d.svg; vista.style.cssText = 'background:#fff;border-radius:10px;overflow:hidden';
    var sv = vista.querySelector('svg'); sv.style.cssText = 'width:100%;height:auto;max-height:420px;display:block';
    box.appendChild(vista);
    var fila = document.createElement('div'); fila.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px';
    function bt(txt, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.style.cssText = ESTILO; b.onclick = fn; fila.appendChild(b); return b; }
    var enModoBrazo = false;
    var bBrazo = bt(T.b.brazo, function () { enModoBrazo = !enModoBrazo; vista.innerHTML = enModoBrazo ? enBrazo(d) : d.svg; var q = vista.querySelector('svg'); if (!enModoBrazo) q.style.cssText = 'width:100%;height:auto;max-height:420px;display:block'; bBrazo.textContent = enModoBrazo ? T.b.plano : T.b.brazo; });
    bt(T.b.otra, function () { box.remove(); tarjeta(frase, L, (variante || 0) + 1, layout); });
    T.b.lay.forEach(function (nom, i) { var ly = ['brazo', 'emblema', 'mano'][i]; if (ly !== layout) bt(nom, function () { box.remove(); tarjeta(frase, L, variante, ly); }); });
    bt(T.b.png, function () { aPNG(d.svg, d.w, d.h, function (b) { if (!b || !guardar(b, 'tinta-cifrada-' + d.id + '.png')) W.add(T.fallo, 'bot'); }); });
    bt(T.b.svg, function () { if (!guardar(new Blob([d.svg], { type: 'image/svg+xml' }), 'tinta-cifrada-' + d.id + '.svg')) W.add(T.fallo, 'bot'); });
    box.appendChild(fila);
    M.appendChild(box); M.scrollTop = M.scrollHeight;
    if (!variante) setTimeout(function () { W.add(T.aviso, 'bot'); }, 400);
  }

  /* ---------- intención ---------- */
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  var RE_TINTA = /\b(tinta cifrada|cipher ink|tatuaje|tatuajes|tatuar|tatuarme|tattoo|tatuagem|tatuar-me)\b/;
  var esperando = null;
  function extraerFrase(t) {
    var m = t.match(/["“”«»']([^"“”«»']{3,200})["“”«»']/);
    if (m) return m[1].trim();
    m = t.match(/(?:frase|phrase|texto|text|mensaje|mensagem)\s*[:\-]?\s*(.{4,200})$/i);
    if (m) return m[1].replace(/^(de|es|is|:|que dice|que diga|that says)\s+/i, '').trim();
    return null;
  }
  function idioma(t) { return (W.CSNLibros && W.CSNLibros.idioma(t)) || 'es'; }
  var prev = W.localAsk;
  var tinta = W.localAsk = function (t) {
    var n = norm(t);
    if (esperando) {
      var e = esperando; esperando = null;
      if (/^(cancelar|cancel|cancela|salir|exit|sair)$/.test(n)) { setTimeout(function () { W.add(TX[e.L].cancel, 'bot'); }, 150); return; }
      setTimeout(function () { tarjeta(t.trim(), e.L, 0, 'brazo'); }, 200); return;
    }
    if (RE_TINTA.test(n) && !/\b(que es|what is|o que e|como funciona|how does|how do|que significa)\b/.test(n) && /\b(hazme|haz|genera|generar|crea|crear|quiero|dame|make|create|generate|want|give|faz|gerar|criar|quero|me da|diseno|design|desenho|diseña)\b/.test(n)) {
      var L = idioma(t), fr = extraerFrase(t);
      if (fr) { setTimeout(function () { tarjeta(fr, L, 0, 'brazo'); }, 200); return; }
      esperando = { L: L }; setTimeout(function () { W.add(TX[L].pide, 'bot'); }, 180); return;
    }
    if (/^(tinta cifrada|cipher ink|tatuaje cifrado|tinta)$/.test(n)) { var L2 = idioma(t); esperando = { L: L2 }; setTimeout(function () { W.add(TX[L2].pide, 'bot'); }, 180); return; }
    if (W.__tsolo) { W.__tno = 1; return; }
    return prev.apply(this, arguments);
  };
  W.CSNTinta = { disenar: disenar, sha256: sha256, enBrazo: enBrazo, tomar: function (t) { W.__tsolo = 1; W.__tno = 0; try { tinta(t); } finally { W.__tsolo = 0; } return !W.__tno; } };
})(window);
