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
