/* Chrono Fábrica v2: escena industrial (bodega interior + campus exterior) con montacargas, sensores de posición,
   celda interior, macro exterior, núcleo y servidor CSN. Original de Chrono Shield Networks (marca propia). */
(function (G) {
  "use strict";
  var W = 320, H = 470, DUR = 60, CORREO = "contactochronoshield@gmail.com";
  var SUELO = 372, PICK = 42, DROP = 282, VEL = 62;
  var CELDA = { x: 52, y: 104, r: 33, desde: 0, hasta: 178 }, MACRO = { x: 268, y: 104, r: 33, desde: 142, hasta: 320 };
  /* lógica pura (probada aparte) */
  function celdaDe(x, jam) { var ok = false, hay = false; if (x >= CELDA.desde && x <= CELDA.hasta) { hay = true; if (!jam.celda) ok = true; } if (x >= MACRO.desde && x <= MACRO.hasta) { hay = true; if (!jam.macro) ok = true; } return hay && ok; }
  function puntaje(entregas, segConectado) { return entregas * 10 + Math.floor(segConectado); }
  G.CSNFabricaLogica = { conectado: celdaDe, puntaje: puntaje };
  var D = G.document; if (!D) return;
  var cont, cv, ctx, raf, st, ult, logoImg;
  function nuevo() { st = { t: 0, ini: false, fin: false, x: 160, obj: 160, dir: 1, carga: false, ent: 0, con: 0, jam: { celda: 0, macro: 0 }, jamIn: 4, sin: 0, score: 0, msg: "Toca la bodega o el campus para mover el montacargas", cajas: 3, spawn: 0, aviso: 0, parado: false, fx: [] }; }
  function logo(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#16365f"; c.strokeStyle = "#4aa3ff"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -14); c.lineTo(12, -9); c.lineTo(12, 3); c.quadraticCurveTo(12, 13, 0, 18); c.quadraticCurveTo(-12, 13, -12, 3); c.lineTo(-12, -9); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.bezierCurveTo(-8, -8, -10, 8, 0, 2); c.bezierCurveTo(10, -4, 8, 12, 0, 2); c.stroke(); c.restore();
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  function toque(e) {
    e.preventDefault(); if (st.fin) { nuevo(); return; } var p = pos(e);
    if (p[1] < 150) { var c = Math.hypot(p[0] - CELDA.x, p[1] - CELDA.y) < CELDA.r + 8 ? "celda" : (Math.hypot(p[0] - MACRO.x, p[1] - MACRO.y) < MACRO.r + 8 ? "macro" : null);
      if (c && st.jam[c] > 0) { st.jam[c] = 0; st.score += 3; st.msg = "¡Interferencia aislada con el escudo CSN! +3"; st.fx.push([c === "celda" ? CELDA.x : MACRO.x, CELDA.y, 0]); } return; }
    st.ini = true; st.obj = Math.max(12, Math.min(W - 24, p[0]));
  }
  function actualizar(dt) {
    if (!st.ini || st.fin) return; st.t += dt;
    if (st.t >= DUR) { st.fin = true; return; }
    /* interferencias */
    st.jamIn -= dt; if (st.jamIn <= 0) { var c = Math.random() < .5 ? "celda" : "macro"; if (!st.jam.celda && !st.jam.macro) { st.jam[c] = 6; st.msg = "¡Interferencia en la " + (c === "celda" ? "celda interior" : "macro exterior") + "! Toca el círculo para aislarla"; } st.jamIn = 6 + Math.random() * 4; }
    ["celda", "macro"].forEach(function (k) { if (st.jam[k] > 0) { st.jam[k] -= dt; if (st.jam[k] <= 0) { st.jam[k] = 0; st.msg = "La interferencia se disipó"; } } });
    var con = celdaDe(st.x, st.jam);
    if (con) { st.sin = 0; st.parado = false; if (st.carga) st.con += dt; } else { st.sin += dt; if (st.sin > 2 && !st.parado) { st.parado = true; st.score = Math.max(0, st.score - 5); st.msg = "Sin datos de posición: montacargas detenido por seguridad (-5)"; } }
    /* movimiento */
    if (!st.parado) { var d = st.obj - st.x; if (Math.abs(d) > 1) { st.dir = d > 0 ? 1 : -1; st.x += Math.sign(d) * Math.min(Math.abs(d), VEL * dt); } }
    /* cajas */
    st.spawn += dt; if (st.spawn > 4 && st.cajas < 3) { st.cajas++; st.spawn = 0; }
    if (!st.carga && st.cajas > 0 && Math.abs(st.x - PICK) < 10) { st.carga = true; st.cajas--; st.msg = "Caja cargada. Llévala al campus"; }
    if (st.carga && Math.abs(st.x - DROP) < 10) { st.carga = false; st.ent++; st.score += 10; st.msg = "¡Entrega con ubicación verificada! +10"; }
    st.fx = st.fx.filter(function (f) { f[2] += dt; return f[2] < .8; });
  }
  function puntos() { return Math.round(st.score + st.con); }
  function dibujar() {
    var c = ctx, t = Date.now() / 1000, i;
    c.fillStyle = "#050b16"; c.fillRect(0, 0, W, H);
    /* escena base */
    var g = c.createLinearGradient(0, 150, 0, SUELO); g.addColorStop(0, "#0b1c36"); g.addColorStop(1, "#143a72"); c.fillStyle = g; c.fillRect(0, 150, W, SUELO - 150);
    c.fillStyle = "#0a1526"; c.fillRect(0, 150, 160, SUELO - 150); /* bodega */
    for (i = 0; i < 3; i++) { c.fillStyle = "#1a2c47"; c.fillRect(8, 190 + i * 52, 140, 5); c.fillStyle = "#223a5c"; c.fillRect(8, 195 + i * 52, 3, 47); c.fillRect(145, 195 + i * 52, 3, 47); }
    for (i = 0; i < 6; i++) { c.fillStyle = "#b9955a"; c.fillRect(18 + (i % 3) * 42, 172 + Math.floor(i / 3) * 52, 26, 18); c.fillStyle = "#8d6e3c"; c.fillRect(18 + (i % 3) * 42, 180 + Math.floor(i / 3) * 52, 26, 2); }
    var cols = ["#2d6cb5", "#b5522d", "#2d9a6a", "#8a6a2d"]; /* campus: contenedores */
    for (i = 0; i < 6; i++) { c.fillStyle = cols[i % 4]; c.globalAlpha = .55; c.fillRect(172 + (i % 3) * 46, i < 3 ? 300 : 266, 42, 32); c.globalAlpha = 1; }
    c.fillStyle = "#0e2a55"; c.fillRect(0, SUELO, W, 6);
    c.fillStyle = "#9bb3d4"; c.font = "bold 10px sans-serif"; c.fillText("Interior · Bodega", 8, 164); c.fillText("Exterior · Campus", 214, 164);
    /* cuarto de control */
    var jc = st.jam.celda > 0, jm = st.jam.macro > 0, offset = -t * 14;
    c.lineWidth = 1.5; c.setLineDash([3, 4]);
    function linea(x1, y1, x2, y2, mal) { c.strokeStyle = mal ? "#ff5252" : "#4aa3ff"; c.lineDashOffset = mal ? 0 : offset; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    linea(CELDA.x + CELDA.r, CELDA.y, 108, 100, jc); linea(MACRO.x - MACRO.r, MACRO.y, 212, 100, jm);
    c.setLineDash([]); c.strokeStyle = "#4aa3ff"; c.beginPath(); c.moveTo(160, 66); c.lineTo(160, 74); c.stroke();
    function caja(x, y, w, h, tit, sub) { c.fillStyle = "#0b1a30"; c.strokeStyle = "#4aa3ff"; c.lineWidth = 1.5; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); c.fillStyle = "#6ec1ff"; c.font = "bold 10px sans-serif"; c.textAlign = "center"; c.fillText(tit, x + w / 2, y + h / 2 + (sub ? -2 : 3)); if (sub) { c.font = "9px sans-serif"; c.fillStyle = "#9bb3d4"; c.fillText(sub, x + w / 2, y + h / 2 + 10); } c.textAlign = "left"; }
    caja(108, 10, 104, 50, "Servidor de posición", "Chrono Shield"); caja(108, 76, 104, 50, "Núcleo CSN", ""); logo(c, 200, 101, .42);
    function circ(o, tit, mal, sub) { c.fillStyle = "#0b1a30"; c.strokeStyle = mal ? "#ff5252" : "#4aa3ff"; c.lineWidth = mal ? 2.5 : 1.5; c.beginPath(); c.arc(o.x, o.y, o.r, 0, 6.283); c.fill(); c.stroke(); if (mal) { c.strokeStyle = "rgba(255,82,82," + (.4 + .4 * Math.sin(t * 9)) + ")"; c.beginPath(); c.arc(o.x, o.y, o.r + 5, 0, 6.283); c.stroke(); }
      c.fillStyle = mal ? "#ff8a8a" : "#e8eef7"; c.font = "bold 10px sans-serif"; c.textAlign = "center"; c.fillText(tit, o.x, o.y + 2); c.font = "9px sans-serif"; c.fillStyle = "#9bb3d4"; c.fillText(mal ? "¡Toca!" : sub, o.x, o.y + 14); c.textAlign = "left"; c.fillStyle = "#e8eef7"; c.fillRect(o.x - 5, o.y - 24, 10, 14); }
    circ(CELDA, "Celda", jc, "interior"); circ(MACRO, "Macro", jm, "exterior");
    /* paquetes de datos */
    var k; for (k = 0; k < 3; k++) { var u = ((t * .5 + k / 3) % 1); if (!jc) { c.fillStyle = "#6ec1ff"; c.beginPath(); c.arc(CELDA.x + CELDA.r + (108 - CELDA.x - CELDA.r) * u, CELDA.y + (100 - CELDA.y) * u, 2.2, 0, 6.283); c.fill(); } if (!jm) { c.fillStyle = "#6ec1ff"; c.beginPath(); c.arc(MACRO.x - MACRO.r + (212 - MACRO.x + MACRO.r) * u, MACRO.y + (100 - MACRO.y) * u, 2.2, 0, 6.283); c.fill(); } }
    /* sensores de posición */
    function sensor(x, y, c0, mal) { var cc = c0; c.setLineDash([2, 3]); c.strokeStyle = mal ? "#ff5252" : "#4aa3ff"; c.lineDashOffset = mal ? 0 : offset; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x, 150 + 12 - 0); c.stroke(); c.setLineDash([]); c.fillStyle = "#0b1a30"; c.strokeStyle = mal ? "#ff5252" : "#6ec1ff"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 7, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = mal ? "#ff5252" : "#6ec1ff"; c.beginPath(); c.arc(x, y, 2, 0, 6.283); c.fill(); c.strokeStyle = (mal ? "rgba(255,82,82," : "rgba(110,193,255,") + (.5 - .5 * ((t * 1.2 + x) % 1)) + ")"; c.beginPath(); c.arc(x, y, 7 + 10 * ((t * 1.2 + x) % 1), 0, 6.283); c.stroke(); }
    c.save(); c.beginPath(); c.rect(0, 150, W, H); c.clip(); sensor(40, 336, 0, jc); sensor(120, 336, 0, jc); sensor(200, 336, 0, jm && st.x > 150 ? false : jm); sensor(290, 336, 0, jm); c.restore();
    /* zonas de carga y descarga */
    c.fillStyle = "rgba(55,214,122,.25)"; c.fillRect(PICK - 14, SUELO - 4, 28, 4); c.fillRect(DROP - 14, SUELO - 4, 28, 4);
    c.fillStyle = "#9bb3d4"; c.font = "9px sans-serif"; c.fillText("Cargar", PICK - 14, SUELO + 14); c.fillText("Descargar", DROP - 18, SUELO + 14);
    if (st.cajas > 0) { c.fillStyle = "#b9955a"; for (k = 0; k < st.cajas; k++) c.fillRect(PICK - 10, SUELO - 14 - k * 14, 20, 12); }
    for (k = 0; k < st.ent && k < 8; k++) { c.fillStyle = "#b9955a"; c.fillRect(DROP - 10 + (k % 2) * 8, SUELO - 14 - Math.floor(k / 2) * 12, 16, 11); }
    /* montacargas */
    var fx = st.x, d = st.dir, fy = SUELO; c.save(); c.translate(fx, fy); c.scale(d, 1);
    c.fillStyle = "#cfe0f7"; c.beginPath(); c.moveTo(-18, -8); c.lineTo(-18, -26); c.lineTo(-4, -26); c.lineTo(2, -14); c.lineTo(14, -14); c.lineTo(14, -8); c.closePath(); c.fill();
    c.strokeStyle = "#e8eef7"; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, -26); c.lineTo(-16, -38); c.lineTo(-4, -38); c.lineTo(0, -16); c.stroke();
    c.fillStyle = "#1b3a64"; c.fillRect(-10, -22, 8, 8); c.fillStyle = "#6ec1ff"; c.fillRect(-1, -22, 3, 3);
    c.fillStyle = "#8fa6c6"; c.fillRect(16, -44, 3, 40); c.fillRect(14, -6, 16, 3);
    c.fillStyle = "#222"; c.beginPath(); c.arc(-9, -5, 6, 0, 6.283); c.arc(8, -5, 4.5, 0, 6.283); c.fill(); c.fillStyle = "#7d8ea8"; c.beginPath(); c.arc(-9, -5, 2.5, 0, 6.283); c.fill();
    if (st.carga) { c.fillStyle = "#b9955a"; c.fillRect(17, -22, 20, 17); c.fillStyle = "#8d6e3c"; c.fillRect(17, -14, 20, 2); }
    c.restore(); logo(c, fx - d * 10, fy - 17, .28);
    c.fillStyle = (celdaDe(st.x, st.jam)) ? "#37d67a" : "#ff5252"; c.beginPath(); c.arc(fx, fy - 50, 4, 0, 6.283); c.fill();
    c.strokeStyle = "rgba(55,214,122,.6)"; if (!celdaDe(st.x, st.jam)) c.strokeStyle = "rgba(255,82,82,.6)"; c.beginPath(); c.arc(fx, fy - 50, 5 + 8 * ((t * 1.5) % 1), 0, 6.283); c.stroke();
    st.fx.forEach(function (f) { c.strokeStyle = "rgba(55,214,122," + (1 - f[2] / .8) + ")"; c.lineWidth = 3; c.beginPath(); c.arc(f[0], f[1], 20 + f[2] * 60, 0, 6.283); c.stroke(); });
    /* HUD */
    c.fillStyle = "#050b16"; c.fillRect(0, SUELO + 22, W, H - SUELO - 22);
    c.fillStyle = "#fff"; c.font = "bold 13px sans-serif"; c.fillText("Puntos: " + puntos() + "    Entregas: " + st.ent + "    " + Math.max(0, Math.ceil(DUR - st.t)) + "s", 8, SUELO + 42);
    c.fillStyle = "#9bb3d4"; c.font = "10px sans-serif"; wrap(c, st.msg, 8, SUELO + 58, W - 50, 12);
    if (logoImg && logoImg.complete && logoImg.naturalWidth) c.drawImage(logoImg, W - 36, H - 36, 30, 30); else logo(c, W - 20, H - 22, .65);
    if (st.fin) { c.fillStyle = "rgba(5,10,20,.9)"; c.fillRect(0, 130, W, 200); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "bold 18px sans-serif"; c.fillText("¡Turno terminado!", W / 2, 170); c.font = "14px sans-serif"; c.fillText("Puntaje: " + puntos() + "  ·  Entregas: " + st.ent, W / 2, 200); c.fillStyle = "#9bb3d4"; c.font = "11px sans-serif"; c.fillText("Sin datos de posición no hay logística segura.", W / 2, 228); c.fillText("Una red privada CSN la mantiene conectada.", W / 2, 244); c.fillText("Toca para jugar otra vez", W / 2, 290); c.textAlign = "left"; }
  }
  function wrap(c, txt, x, y, mw, lh) { var w = (txt || "").split(" "), l = ""; for (var i = 0; i < w.length; i++) { var p = l ? l + " " + w[i] : w[i]; if (c.measureText(p).width > mw && l) { c.fillText(l, x, y); y += lh; l = w[i]; } else l = p; } c.fillText(l, x, y); }
  function paso(ts) { if (!cont) return; raf = G.requestAnimationFrame(paso); var dt = Math.min(.1, (ts - (ult || ts)) / 1000); ult = ts; if (!D.hidden) { actualizar(dt); dibujar(); } }
  function abrir() {
    cerrar(); nuevo(); logoImg = null; if (G.CSN_LOGO_URL) { logoImg = new Image(); logoImg.src = G.CSN_LOGO_URL; }
    cont = D.createElement("div"); cont.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99995;overflow:auto;font:14px/1.4 sans-serif;padding:10px;text-align:center";
    cont.innerHTML = '<button id="cf-x" style="float:right;background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:8px 12px">Cerrar ✕</button><h2 style="margin:6px 0 2px">Chrono Fábrica</h2><p style="margin:2px 0 8px;font-size:13px">Lleva cajas de la bodega al campus. Si cae la red, el montacargas se detiene: toca la celda o la macro en rojo para aislar la interferencia.</p>';
    cv = D.createElement("canvas"); cv.width = W; cv.height = H; cv.style.cssText = "width:100%;max-width:380px;touch-action:none;border-radius:12px"; cont.appendChild(cv);
    var p = D.createElement("p"); p.style.cssText = "font-size:11px;opacity:.75;margin:6px"; p.textContent = "Simulación educativa original de Chrono Shield Networks. No representa un producto real ni una planta concreta."; cont.appendChild(p);
    var a = D.createElement("a"); a.href = "mailto:" + CORREO + "?subject=" + encodeURIComponent("Red privada para mi planta") + "&body=" + encodeURIComponent("Hola, jugué Chrono Fábrica y quiero una evaluación de red privada para mi planta."); a.textContent = "Quiero una red privada para mi planta"; a.style.cssText = "display:inline-block;background:#1f7a4d;color:#fff;padding:10px 14px;border-radius:12px;text-decoration:none;margin:6px"; cont.appendChild(a);
    D.body.appendChild(cont); ctx = cv.getContext("2d");
    cv.addEventListener("pointerdown", toque); cont.querySelector("#cf-x").onclick = cerrar; ult = 0; raf = G.requestAnimationFrame(paso);
  }
  function cerrar() { if (raf) G.cancelAnimationFrame(raf); if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; }
  G.CSNFabrica = { abrir: abrir, cerrar: cerrar };
})(typeof window !== "undefined" ? window : globalThis);
/* CSN-FABRICA-V3: escena en profundidad. Reemplaza CSNFabrica; la version anterior queda arriba. */
(function (G) {
  "use strict";
  var D = G.document, W = 360, H = 540, box, cv, c, raf, last, s;
  function P(x, z) { var k = .62 + .38 * z / 100; return { x: W / 2 + (x - 50) * 3.35 * k, y: 190 + z * 2.9, k: k }; }
  function poly(col, pts) { c.fillStyle = col; c.beginPath(); pts.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fill(); }
  function cubo(x, y, w, h, f, t, l) { var d = w * .3; poly(t, [[x, y - h], [x + d, y - h - d], [x + w + d, y - h - d], [x + w, y - h]]); poly(l, [[x + w, y - h], [x + w + d, y - h - d], [x + w + d, y - d], [x + w, y]]); poly(f, [[x, y], [x, y - h], [x + w, y - h], [x + w, y]]); }
  function txt(t, x, y, px, col, al) { c.fillStyle = col || "#fff"; c.font = "bold " + px + "px sans-serif"; c.textAlign = al || "center"; c.fillText(t, x, y); }
  function nuevo() { s = { x: 50, z: 60, tx: 50, tz: 60, carga: false, n: 0, t: 60, jam: [false, false], next: 5, a: 0, dir: 1 }; }
  function lado() { return s.x < 50 ? 0 : 1; }
  function actualizar(dt) {
    s.a += dt; if (s.t <= 0) return; s.t -= dt; s.next -= dt;
    if (s.next <= 0) { s.jam[Math.random() < .5 ? 0 : 1] = true; s.next = 6 + Math.random() * 4; }
    if (s.jam[lado()]) return;
    var dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz), v = 40 * dt;
    if (d > .5) { var m = Math.min(1, v / d); s.x += dx * m; s.z += dz * m; if (Math.abs(dx) > 1) s.dir = dx > 0 ? 1 : -1; }
    if (!s.carga && Math.hypot(s.x - 14, s.z - 45) < 10) s.carga = true;
    if (s.carga && Math.hypot(s.x - 86, s.z - 80) < 10) { s.carga = false; s.n++; }
  }
  function antena(i) {
    var x = i ? 300 : 60, mal = s.jam[i], col = mal ? "255,82,82" : "80,200,255", k;
    c.strokeStyle = "#8aa0bd"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, 130); c.lineTo(x, 62); c.lineTo(x + 14, 130); c.moveTo(x - 9, 106); c.lineTo(x + 9, 106); c.stroke();
    c.lineWidth = 2; for (k = 0; k < 3; k++) { var u = (s.a * (mal ? 2.4 : .8) + k / 3) % 1; c.strokeStyle = "rgba(" + col + "," + (1 - u) + ")"; c.beginPath(); c.arc(x, 60, 6 + u * 34, 0, 6.283); c.stroke(); }
    c.fillStyle = "rgb(" + col + ")"; c.beginPath(); c.arc(x, 60, 6, 0, 6.283); c.fill();
    txt(mal ? "¡TÓCAME!" : (i ? "Macro exterior" : "Celda interior"), x, 146, 11, mal ? "#ff7b7b" : "#bcd3f0");
  }
  function zona(x, z, t, col) { var p = P(x, z), r = 30 * p.k; c.save(); c.translate(p.x, p.y); c.scale(1, .42); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r + 3 * Math.sin(s.a * 4), 0, 6.283); c.stroke(); c.restore(); txt(t, p.x, p.y + 28 * p.k, 11, col); }
  function carro() {
    var p = P(s.x, s.z), k = p.k * 1.25; c.save(); c.translate(p.x, p.y); c.scale(k, k);
    c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(0, 2, 36, 9, 0, 0, 6.283); c.fill(); c.scale(s.dir, 1);
    cubo(-24, -6, 34, 20, "#f2b829", "#ffd766", "#b98508");
    c.strokeStyle = "#dfe8f5"; c.lineWidth = 3; c.strokeRect(-18, -52, 22, 26); c.fillStyle = "#14345c"; c.fillRect(-12, -40, 10, 14);
    c.fillStyle = "#9fb0c8"; c.fillRect(17, -56, 4, 54); c.fillRect(17, -6, 24, 4);
    if (s.carga) cubo(22, -8, 18, 18, "#c79a5b", "#e6bd80", "#8f6a37");
    [-15, 8].forEach(function (x) { c.fillStyle = "#111"; c.beginPath(); c.arc(x, -3, 8, 0, 6.283); c.fill(); c.fillStyle = "#8c9bb0"; c.beginPath(); c.arc(x, -3, 3, 0, 6.283); c.fill(); });
    c.restore(); c.fillStyle = s.jam[lado()] ? "#ff5252" : "#37e08a"; c.beginPath(); c.arc(p.x, p.y - 72 * k, 5, 0, 6.283); c.fill();
  }
  function dibujar() {
    var g = c.createLinearGradient(0, 0, 0, H), i, j; g.addColorStop(0, "#0b1730"); g.addColorStop(1, "#050a14"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (i = 0; i < 2; i++) { var a = i * 50, q = [P(a, 20), P(a + 50, 20), P(a + 50, 100), P(a, 100)]; poly(s.jam[i] ? "#3a1620" : (i ? "#12314a" : "#222b3d"), q.map(function (p) { return [p.x, p.y]; })); }
    c.strokeStyle = "rgba(160,190,230,.14)"; c.lineWidth = 1; c.beginPath();
    for (i = 0; i <= 100; i += 10) { var m = P(i, 20), n = P(i, 100), l = P(0, Math.max(20, i)), r = P(100, Math.max(20, i)); c.moveTo(m.x, m.y); c.lineTo(n.x, n.y); c.moveTo(l.x, l.y); c.lineTo(r.x, r.y); } c.stroke();
    for (j = 0; j < 3; j++) { c.fillStyle = "#3d5273"; c.fillRect(45, 250 - j * 30, 128, 4); for (i = 0; i < 4; i++) cubo(50 + i * 31, 250 - j * 30, 20, 17, "#b3864b", "#d9ad72", "#7d5c2f"); }
    for (i = 0; i < 3; i++) cubo(200 + i * 38, 248, 30, 24, ["#2f7fd1", "#c2513f", "#23946a"][i], "#8fb8e8", "#163457");
    antena(0); antena(1); zona(14, 45, "CARGAR", "#37e08a"); zona(86, 80, "DESCARGAR", "#5ab8ff"); carro();
    for (i = 0; i < s.n && i < 8; i++) { var e = P(94 - (i % 2) * 6, 66 - Math.floor(i / 2) * 6); cubo(e.x, e.y, 14, 12, "#b3864b", "#d9ad72", "#7d5c2f"); }
    txt("Entregas " + s.n, 14, 24, 16, "#fff", "left"); txt(Math.max(0, Math.ceil(s.t)) + " s", W - 14, 24, 16, "#fff", "right");
    txt(s.jam[lado()] ? "Sin señal: toca la antena roja" : "Arrastra el dedo para manejar", W / 2, H - 18, 13, "#bcd3f0");
    if (s.t <= 0) { c.fillStyle = "rgba(3,8,18,.88)"; c.fillRect(0, 0, W, H); txt("¡Turno terminado!", W / 2, 240, 24); txt("Entregas: " + s.n, W / 2, 278, 18, "#5ab8ff"); txt("Toca para jugar otra vez", W / 2, 320, 13); }
  }
  function toque(ev, baja) {
    var r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height;
    if (s.t <= 0) { if (baja) nuevo(); return; }
    if (y < 155) { if (baja) s.jam[x < W / 2 ? 0 : 1] = false; return; }
    s.tz = Math.max(24, Math.min(96, (y - 190) / 2.9)); s.tx = Math.max(6, Math.min(94, (x - W / 2) / (3.35 * P(0, s.tz).k) + 50));
  }
  function paso(ts) { if (!box) return; raf = G.requestAnimationFrame(paso); var dt = Math.min(.1, (ts - (last || ts)) / 1000); last = ts; if (!D.hidden) { actualizar(dt); dibujar(); } }
  function cerrar() { if (raf) G.cancelAnimationFrame(raf); if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }
  function abrir() {
    cerrar(); nuevo(); last = 0;
    box = D.createElement("div"); box.style.cssText = "position:fixed;inset:0;background:#050a14;color:#e8eef7;z-index:99995;overflow:auto;font:14px sans-serif;text-align:center;padding:8px";
    var x = D.createElement("button"); x.textContent = "Cerrar ✕"; x.style.cssText = "float:right;background:#16365f;color:#fff;border:0;border-radius:10px;padding:8px 12px"; x.onclick = cerrar;
    var h = D.createElement("h2"); h.textContent = "Chrono Fábrica"; h.style.margin = "6px";
    cv = D.createElement("canvas"); var k = Math.min(3, G.devicePixelRatio || 1); cv.width = W * k; cv.height = H * k; cv.style.cssText = "width:100%;max-width:420px;touch-action:none;border-radius:14px";
    var a = D.createElement("a"); a.textContent = "Quiero una red privada para mi planta"; a.href = "mailto:contactochronoshield@gmail.com?subject=" + encodeURIComponent("Red privada para mi planta"); a.style.cssText = "display:inline-block;background:#1f7a4d;color:#fff;padding:10px 14px;border-radius:12px;text-decoration:none;margin:8px";
    var n = D.createElement("p"); n.textContent = "Simulación educativa. No representa un producto real ni una planta concreta."; n.style.cssText = "font-size:11px;opacity:.7";
    [x, h, cv, a, n].forEach(function (e) { box.appendChild(e); }); D.body.appendChild(box);
    c = cv.getContext("2d"); c.scale(k, k);
    cv.addEventListener("pointerdown", function (e) { toque(e, true); }); cv.addEventListener("pointermove", function (e) { if (e.buttons) toque(e, false); });
    raf = G.requestAnimationFrame(paso);
  }
  G.CSNFabrica = { abrir: abrir, cerrar: cerrar };
})(typeof window !== "undefined" ? window : globalThis);
/* CSN-FABRICA-V4 */
(function(G){var D=G.document,W=360,H=600,box,cv,c,raf,last,s;
function r(x,y,w,h,col,rad){c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,rad||0);else c.rect(x,y,w,h);c.fill();}
function o(x,y,q,col){c.fillStyle=col;c.beginPath();c.arc(x,y,q,0,7);c.fill();}
function t(m,x,y,px,col){c.fillStyle=col||'#fff';c.font='bold '+px+'px sans-serif';c.textAlign='center';c.fillText(m,x,y);}
function pts(x1,y1,x2,y2,col){c.setLineDash([2,5]);c.lineDashOffset=-s.a*20;c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);}
function nuevo(){s={x:180,tx:180,carga:0,n:0,pts:0,t:60,a:0,dir:1,jam:[0,0],next:6};}
function lado(){return s.x<180?0:1;}
function mover(dt){s.a+=dt;if(s.t<=0)return;s.t-=dt;s.next-=dt;if(s.next<=0){s.jam[Math.random()*2|0]=1;s.next=5+Math.random()*4;}
 if(s.jam[lado()])return;var d=s.tx-s.x;if(Math.abs(d)>2){s.dir=d>0?1:-1;s.x+=s.dir*Math.min(Math.abs(d),130*dt);}
 if(!s.carga&&s.x<75)s.carga=1;if(s.carga&&s.x>285){s.carga=0;s.n++;s.pts+=100;s.t=Math.min(60,s.t+4);}}
function mascota(x,y){o(x,y,15,'#2f6fd6');o(x-12,y-9,6,'#2f6fd6');o(x+12,y-9,6,'#2f6fd6');r(x-14,y-7,28,8,'#08182e',4);r(x-11,y-5,22,3,'#5ff2ff');r(x-8,y+5,16,6,'#fff',3);
 c.strokeStyle='#ffd84a';c.lineWidth=2.5;c.beginPath();c.ellipse(x,y-22,12,4,0,0,7);c.stroke();r(x-12,y+13,24,18,'#12325e',5);t('∞',x,y+27,15,'#5ff2ff');}
function nodo(x,i,nom){var mal=s.jam[i],col=mal?'#ff5a5a':'#5ab8ff';c.strokeStyle=col;c.lineWidth=2.5;o(x,135,42,'#0c1c36');c.stroke();
 if(i)r(x-7,100,14,34,'#eef3fa',3);else r(x-12,108,24,24,'#eef3fa',6);t(mal?'¡TÓCAME!':nom,x,158,12,col);
 if(mal){c.beginPath();c.arc(x,135,46+4*Math.sin(s.a*10),0,7);c.stroke();}}
function dibujar(){var i,j,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#050b18');g.addColorStop(1,'#10335f');c.fillStyle=g;c.fillRect(0,0,W,H);
 r(125,36,110,52,'#0c1c36',10);t('Servidor de',180,58,12,'#9fd0ff');t('posición CSN',180,74,12,'#9fd0ff');r(125,110,110,52,'#0c1c36',10);t('Núcleo CSN',180,141,13,'#9fd0ff');pts(180,88,180,110,'#5ab8ff');
 nodo(56,0,'Celda CSN');nodo(304,1,'Macro CSN');if(!s.jam[0])pts(98,135,125,135,'#5ab8ff');if(!s.jam[1])pts(262,135,235,135,'#5ab8ff');
 t('Bodega interior',62,204,12);t('Campus exterior',298,204,12);r(0,215,180,265,'#101d33');r(180,215,180,265,'#17477c');
 for(j=0;j<4;j++){r(8,290+j*48,160,6,'#41618c');for(i=0;i<4;i++)if((i+j)%3){r(16+i*38,266+j*48,28,24,'#c99c5e',3);r(28+i*38,266+j*48,4,24,'#8e6a37');}}
 for(j=0;j<4;j++)for(i=0;i<3;i++){r(194+i*52,320+j*36,48,33,['#8b4a46','#2f6db5','#3a5f86'][(i+j)%3],2);for(var k=1;k<6;k++)r(194+i*52+k*8,323+j*36,2,27,'rgba(0,0,0,.25)');}
 [40,130,230,320].forEach(function(x,i){var m=s.jam[i<2?0:1];pts(x,178,x,248,m?'#ff5a5a':'#5ab8ff');o(x,252,10,m?'#ff5a5a':'#1d7fe0');o(x,252,4,'#fff');});
 pts(56,178,130,178,'#5ab8ff');pts(230,178,320,178,'#5ab8ff');
 r(0,480,360,120,'#0b2038');r(6,484,70,6,'#37e08a',3);r(284,484,70,6,'#5ab8ff',3);t('CARGAR',41,506,11,'#37e08a');t('DESCARGAR',319,506,11,'#5ab8ff');
 c.save();c.translate(s.x,474);c.scale(s.dir,1);c.strokeStyle='#dbe7f7';c.lineWidth=5;c.strokeRect(-30,-92,46,54);mascota(-8,-66);
 r(-46,-42,78,32,'#d7e6fb',12);r(-46,-24,78,8,'#f2b829');r(36,-88,7,82,'#9fb0c8');r(40,-10,40,6,'#9fb0c8');
 if(s.carga){r(46,-54,32,44,'#c99c5e',3);r(46,-34,32,3,'#8e6a37');}
 [-27,16].forEach(function(x){o(x,-7,15,'#10151f');o(x,-7,7,'#a9b8ce');r(x-1+5*Math.cos(s.x/9),-8+5*Math.sin(s.x/9),3,3,'#10151f');});c.restore();
 t('⭐ '+s.pts,44,24,16);t(Math.max(0,Math.ceil(s.t))+' s',326,24,16);
 r(12,522,336,44,'#fff',14);t(s.jam[lado()]?'¡Sin señal! Toca el nodo rojo':s.carga?'Lleva la caja al campus →':'← Ve a la bodega por una caja',180,549,14,'#0b2038');
 t('Arrastra para manejar · cada entrega da +4 s',180,586,11,'#9bb3d4');
 if(s.t<=0){r(0,0,W,H,'rgba(3,8,18,.9)');mascota(180,210);t('¡Turno terminado!',180,285,24);t('⭐'.repeat(Math.min(3,1+(s.n/4|0))),180,325,26);t('Entregas: '+s.n+' · Puntos: '+s.pts,180,360,16,'#5ab8ff');t('Toca para jugar otra vez',180,400,13);}}
function toque(e,baja){var b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;if(s.t<=0){if(baja)nuevo();return;}if(y<200){if(baja)s.jam[x<180?0:1]=0;return;}s.tx=Math.max(48,Math.min(312,x));}
function paso(ts){if(!box)return;raf=G.requestAnimationFrame(paso);var dt=Math.min(.1,(ts-(last||ts))/1000);last=ts;if(!D.hidden){mover(dt);dibujar();}}
function cerrar(){if(raf)G.cancelAnimationFrame(raf);if(box&&box.parentNode)box.parentNode.removeChild(box);box=null;}
function abrir(){cerrar();nuevo();last=0;box=D.createElement('div');box.style.cssText='position:fixed;inset:0;background:#050b18;z-index:99995;overflow:auto;text-align:center;padding:6px';
 var x=D.createElement('button');x.textContent='Cerrar ✕';x.style.cssText='display:block;margin:0 0 6px auto;background:#16365f;color:#fff;border:0;border-radius:10px;padding:8px 12px';x.onclick=cerrar;
 cv=D.createElement('canvas');var k=Math.min(3,G.devicePixelRatio||1);cv.width=W*k;cv.height=H*k;cv.style.cssText='width:100%;max-width:420px;touch-action:none;border-radius:14px';
 box.appendChild(x);box.appendChild(cv);D.body.appendChild(box);c=cv.getContext('2d');c.scale(k,k);
 cv.addEventListener('pointerdown',function(e){toque(e,true);});cv.addEventListener('pointermove',function(e){if(e.buttons)toque(e,false);});raf=G.requestAnimationFrame(paso);}
G.CSNFabrica={abrir:abrir,cerrar:cerrar};})(typeof window!=='undefined'?window:globalThis);
/* CSN-FABRICA-V5 */
(function(G){var D=G.document,W=360,H=600,box,cv,c,raf,last,s;
function r(x,y,w,h,col,rad){c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,rad||0);else c.rect(x,y,w,h);c.fill();}
function o(x,y,q,col){c.fillStyle=col;c.beginPath();c.arc(x,y,q,0,7);c.fill();}
function t(m,x,y,px,col){c.fillStyle=col||'#fff';c.font='bold '+px+'px sans-serif';c.textAlign='center';c.fillText(m,x,y);}
function pts(x1,y1,x2,y2,col){c.setLineDash([2,5]);c.lineDashOffset=-s.a*20;c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);}
function nuevo(){s={x:180,tx:180,carga:0,n:0,pts:0,t:60,a:0,dir:1,jam:[0,0],next:6,rata:null,rx:0,aviso:'',av:0};}
function lado(){return s.x<180?0:1;}
function mover(dt){s.a+=dt;if(s.t<=0)return;s.t-=dt;s.next-=dt;if(s.next<=0){s.jam[Math.random()*2|0]=1;s.next=5+Math.random()*4;}
 if(s.jam[lado()])return;if(s.n>=3){s.rx+=dt;if(!s.rata&&s.rx>5){s.rata={x:-20,d:1};s.rx=0;s.aviso='¡Una rata! Tócala 🐀';s.av=2.5;}}if(s.rata){s.rata.x+=s.rata.d*(s.n>=5?150:95)*dt;if(s.rata.x>390)s.rata=null;}s.av-=dt;var lento=s.n>=2&&Math.abs(s.x-180)<28?.45:1;var d=s.tx-s.x;if(Math.abs(d)>2){s.dir=d>0?1:-1;s.x+=s.dir*Math.min(Math.abs(d),130*lento*dt);}
 if(!s.carga&&s.x<75)s.carga=1;if(s.carga&&s.x>285){s.carga=0;s.n++;var oro=s.n%4===0;s.pts+=oro?300:100;s.aviso=oro?'📦✨ ¡Caja dorada x3!':s.n===2?'Cuidado: aceite en el piso':s.n===5?'🐈 Llegó el gato de la bodega':s.n===6?'🌙 Turno de noche':'';s.av=2.5;s.t=Math.min(60,s.t+4);}}
function mascota(x,y){o(x,y,15,'#2f6fd6');o(x-12,y-9,6,'#2f6fd6');o(x+12,y-9,6,'#2f6fd6');r(x-14,y-7,28,8,'#08182e',4);r(x-11,y-5,22,3,'#5ff2ff');r(x-8,y+5,16,6,'#fff',3);
 c.strokeStyle='#ffd84a';c.lineWidth=2.5;c.beginPath();c.ellipse(x,y-22,12,4,0,0,7);c.stroke();r(x-12,y+13,24,18,'#12325e',5);t('∞',x,y+27,15,'#5ff2ff');}
function nodo(x,i,nom){var mal=s.jam[i],col=mal?'#ff5a5a':'#5ab8ff';c.strokeStyle=col;c.lineWidth=2.5;o(x,135,42,'#0c1c36');c.stroke();
 if(i)r(x-7,100,14,34,'#eef3fa',3);else r(x-12,108,24,24,'#eef3fa',6);t(mal?'¡TÓCAME!':nom,x,158,12,col);
 if(mal){c.beginPath();c.arc(x,135,46+4*Math.sin(s.a*10),0,7);c.stroke();}}
function dibujar(){var i,j,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#050b18');g.addColorStop(1,'#10335f');c.fillStyle=g;c.fillRect(0,0,W,H);
 r(125,36,110,52,'#0c1c36',10);t('Servidor de',180,58,12,'#9fd0ff');t('posición CSN',180,74,12,'#9fd0ff');r(125,110,110,52,'#0c1c36',10);t('Núcleo CSN',180,141,13,'#9fd0ff');pts(180,88,180,110,'#5ab8ff');
 nodo(56,0,'Celda CSN');nodo(304,1,'Macro CSN');if(!s.jam[0])pts(98,135,125,135,'#5ab8ff');if(!s.jam[1])pts(262,135,235,135,'#5ab8ff');
 t('Bodega interior',62,204,12);t('Campus exterior',298,204,12);r(0,215,180,265,'#101d33');r(180,215,180,265,'#17477c');
 for(j=0;j<4;j++){r(8,290+j*48,160,6,'#41618c');for(i=0;i<4;i++)if((i+j)%3){r(16+i*38,266+j*48,28,24,'#c99c5e',3);r(28+i*38,266+j*48,4,24,'#8e6a37');}}
 for(j=0;j<4;j++)for(i=0;i<3;i++){r(194+i*52,320+j*36,48,33,['#8b4a46','#2f6db5','#3a5f86'][(i+j)%3],2);for(var k=1;k<6;k++)r(194+i*52+k*8,323+j*36,2,27,'rgba(0,0,0,.25)');}
 [40,130,230,320].forEach(function(x,i){var m=s.jam[i<2?0:1];pts(x,178,x,248,m?'#ff5a5a':'#5ab8ff');o(x,252,10,m?'#ff5a5a':'#1d7fe0');o(x,252,4,'#fff');});
 pts(56,178,130,178,'#5ab8ff');pts(230,178,320,178,'#5ab8ff');
 r(0,480,360,120,'#0b2038');r(6,484,70,6,'#37e08a',3);r(284,484,70,6,'#5ab8ff',3);t('CARGAR',41,506,11,'#37e08a');t('DESCARGAR',319,506,11,'#5ab8ff');
 c.save();c.translate(s.x,474);c.scale(s.dir,1);c.strokeStyle='#dbe7f7';c.lineWidth=5;c.strokeRect(-30,-92,46,54);mascota(-8,-66);
 r(-46,-42,78,32,'#d7e6fb',12);r(-46,-24,78,8,'#f2b829');r(36,-88,7,82,'#9fb0c8');r(40,-10,40,6,'#9fb0c8');
 if(s.carga){r(46,-54,32,44,'#c99c5e',3);r(46,-34,32,3,'#8e6a37');}
 [-27,16].forEach(function(x){o(x,-7,15,'#10151f');o(x,-7,7,'#a9b8ce');r(x-1+5*Math.cos(s.x/9),-8+5*Math.sin(s.x/9),3,3,'#10151f');});c.restore();
 if(s.n>=2){c.fillStyle='rgba(20,10,30,.8)';c.beginPath();c.ellipse(180,474,30,6,0,0,7);c.fill();}
 if(s.n>=6){r(0,162,360,318,'rgba(0,0,30,.4)');c.fillStyle='rgba(255,235,150,.18)';c.beginPath();c.moveTo(s.x+s.dir*30,440);c.lineTo(s.x+s.dir*150,400);c.lineTo(s.x+s.dir*150,480);c.fill();}
 if(s.n>=5)t('🐈',s.rata?Math.max(20,s.rata.x-45):330,470,28);if(s.rata)t('🐀',s.rata.x,470,30);if(s.av>0&&s.aviso)t(s.aviso,180,196,15,'#ffd84a');t('Nivel '+(1+(s.n/3|0)),180,24,15,'#ffd84a');
 t('⭐ '+s.pts,44,24,16);t(Math.max(0,Math.ceil(s.t))+' s',326,24,16);
 r(12,522,336,44,'#fff',14);t(s.jam[lado()]?'¡Sin señal! Toca el nodo rojo':s.carga?'Lleva la caja al campus →':'← Ve a la bodega por una caja',180,549,14,'#0b2038');
 t('Arrastra para manejar · cada entrega da +4 s',180,586,11,'#9bb3d4');
 if(s.t<=0){r(0,0,W,H,'rgba(3,8,18,.9)');mascota(180,210);t('¡Turno terminado!',180,285,24);t('⭐'.repeat(Math.min(3,1+(s.n/4|0))),180,325,26);t('Entregas: '+s.n+' · Puntos: '+s.pts,180,360,16,'#5ab8ff');t('Toca para jugar otra vez',180,400,13);}}
function toque(e,baja){var b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;if(s.t<=0){if(baja)nuevo();return;}if(s.rata&&y>420&&y<500&&Math.abs(x-s.rata.x)<30){if(baja){s.rata=null;s.pts+=50;s.aviso='+50 ¡Rata fuera!';s.av=1.5;}return;}if(y<200){if(baja)s.jam[x<180?0:1]=0;return;}s.tx=Math.max(48,Math.min(312,x));}
function paso(ts){if(!box)return;raf=G.requestAnimationFrame(paso);var dt=Math.min(.1,(ts-(last||ts))/1000);last=ts;if(!D.hidden){mover(dt);dibujar();}}
function cerrar(){if(raf)G.cancelAnimationFrame(raf);if(box&&box.parentNode)box.parentNode.removeChild(box);box=null;}
function abrir(){cerrar();nuevo();last=0;box=D.createElement('div');box.style.cssText='position:fixed;inset:0;background:#050b18;z-index:99995;overflow:auto;text-align:center;padding:6px';
 var x=D.createElement('button');x.textContent='Cerrar ✕';x.style.cssText='display:block;margin:0 0 6px auto;background:#16365f;color:#fff;border:0;border-radius:10px;padding:8px 12px';x.onclick=cerrar;
 cv=D.createElement('canvas');var k=Math.min(3,G.devicePixelRatio||1);cv.width=W*k;cv.height=H*k;cv.style.cssText='width:100%;max-width:420px;touch-action:none;border-radius:14px';
 box.appendChild(x);box.appendChild(cv);D.body.appendChild(box);c=cv.getContext('2d');c.scale(k,k);
 cv.addEventListener('pointerdown',function(e){toque(e,true);});cv.addEventListener('pointermove',function(e){if(e.buttons)toque(e,false);});raf=G.requestAnimationFrame(paso);}
G.CSNFabrica={abrir:abrir,cerrar:cerrar};})(typeof window!=='undefined'?window:globalThis);
