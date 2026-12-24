/* Chrono Fábrica: simulación educativa original de CSN. Cubre la planta con nodos de red privada y aísla redes falsas. */
(function (G) {
  "use strict";
  var W = 320, H = 400, RADIO = 85, MAXN = 4, DUR = 60, CORREO = "contactochronoshield@gmail.com";
  var SENS = [[40, 60], [110, 50], [180, 60], [270, 55], [45, 140], [120, 150], [200, 140], [275, 150], [40, 240], [115, 250], [195, 245], [280, 240], [60, 330], [160, 340], [260, 330]];
  var ZONAS = [["Recepción", 10, 20, 100, 90], ["Almacén", 115, 20, 110, 90], ["Embalaje", 230, 20, 80, 90], ["Línea A", 10, 125, 150, 85], ["Línea B", 165, 125, 145, 85], ["Montaje", 10, 225, 300, 60], ["Muelle", 10, 300, 300, 80]];
  function cobertura(nodos, sens) { sens = sens || SENS; if (!sens.length) return 0; var n = 0; sens.forEach(function (s) { for (var i = 0; i < nodos.length; i++) { var dx = s[0] - nodos[i][0], dy = s[1] - nodos[i][1]; if (dx * dx + dy * dy <= RADIO * RADIO) { n++; break; } } }); return n / sens.length; }
  function puntaje(cob, seg) { return Math.round(cob * 10 * seg); }
  G.CSNFabricaLogica = { cobertura: cobertura, puntaje: puntaje, SENS: SENS, RADIO: RADIO };
  var D = G.document; if (!D) return;
  var cont, cv, ctx, nodos, rogue, score, t0, raf, fin, mont, msg, jugando;
  function logo(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#16365f"; c.strokeStyle = "#4aa3ff"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -14); c.lineTo(12, -9); c.lineTo(12, 3); c.quadraticCurveTo(12, 13, 0, 18); c.quadraticCurveTo(-12, 13, -12, 3); c.lineTo(-12, -9); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.bezierCurveTo(-8, -8, -10, 8, 0, 2); c.bezierCurveTo(10, -4, 8, 12, 0, 2); c.stroke(); c.restore();
  }
  function img() { var u = G.CSN_LOGO_URL; if (!u) return null; var i = new Image(); i.src = u; return i; }
  var logoImg = null;
  function nuevo() { nodos = []; rogue = []; score = 0; fin = false; jugando = true; msg = "Toca el mapa para colocar hasta " + MAXN + " nodos"; mont = [{ y: 262, x: 0, v: 40 }, { y: 350, x: 200, v: -30 }]; t0 = 0; }
  function pos(e) { var r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; return [(p.clientX - r.left) * W / r.width, (p.clientY - r.top) * H / r.height]; }
  function toque(e) {
    e.preventDefault(); if (fin) return; var p = pos(e), i, d;
    for (i = 0; i < rogue.length; i++) { d = Math.hypot(rogue[i].x - p[0], rogue[i].y - p[1]); if (d < 22) { rogue.splice(i, 1); score += 15; msg = "¡Red falsa aislada! +15"; return; } }
    for (i = 0; i < nodos.length; i++) { d = Math.hypot(nodos[i][0] - p[0], nodos[i][1] - p[1]); if (d < 18) { nodos.splice(i, 1); return; } }
    if (nodos.length < MAXN) { nodos.push(p); if (!t0) t0 = Date.now(); msg = "Cobertura: " + Math.round(cobertura(nodos) * 100) + "%"; }
    else msg = "Máximo " + MAXN + " nodos: toca uno para moverlo";
  }
  var ult = 0, acc = 0;
  function paso(ts) {
    if (!cont) return; raf = G.requestAnimationFrame(paso); if (!t0) { dibujar(0); return; }
    var dt = Math.min(.1, (ts - (ult || ts)) / 1000); ult = ts; acc += dt;
    var seg = (Date.now() - t0) / 1000; if (seg >= DUR && !fin) { fin = true; jugando = false; }
    if (!fin) {
      mont.forEach(function (m) { m.x += m.v * dt; if (m.x > 300) m.v = -Math.abs(m.v); if (m.x < 10) m.v = Math.abs(m.v); });
      if (acc >= 1) { acc = 0; score += cobertura(nodos) * 10; if (Math.random() < .3 && rogue.length < 3) { var s = SENS[Math.floor(Math.random() * SENS.length)]; rogue.push({ x: s[0] + 25, y: s[1] + 20, t: Date.now() }); } }
      rogue = rogue.filter(function (r) { if (Date.now() - r.t > 5000) { score = Math.max(0, score - 10); msg = "Una red falsa pasó: -10"; return false; } return true; });
    }
    dibujar(seg);
  }
  function dibujar(seg) {
    var c = ctx; c.fillStyle = "#0d1a2e"; c.fillRect(0, 0, W, H);
    ZONAS.forEach(function (z) { c.fillStyle = "#14263f"; c.fillRect(z[1], z[2], z[3], z[4]); c.strokeStyle = "#2a4468"; c.strokeRect(z[1], z[2], z[3], z[4]); c.fillStyle = "#6f86a8"; c.font = "9px sans-serif"; c.fillText(z[0], z[1] + 4, z[2] + 11); });
    nodos.forEach(function (n) { c.fillStyle = "rgba(74,163,255,.14)"; c.beginPath(); c.arc(n[0], n[1], RADIO, 0, 6.283); c.fill(); c.strokeStyle = "rgba(74,163,255,.5)"; c.stroke(); });
    SENS.forEach(function (s) { var ok = cobertura(nodos, [s]) > 0; c.fillStyle = ok ? "#37d67a" : "#ff5252"; c.fillRect(s[0] - 3, s[1] - 3, 6, 6); });
    mont.forEach(function (m) { c.fillStyle = "#fdd835"; c.fillRect(m.x, m.y, 16, 9); c.fillStyle = "#222"; c.fillRect(m.x + 16, m.y + 2, 6, 2); });
    nodos.forEach(function (n) { logo(c, n[0], n[1], .7); });
    rogue.forEach(function (r) { var a = 1 - (Date.now() - r.t) / 5000; c.strokeStyle = "rgba(255,82,82," + (.4 + .6 * a) + ")"; c.lineWidth = 2; c.beginPath(); c.arc(r.x, r.y, 12 + 4 * Math.sin(Date.now() / 120), 0, 6.283); c.stroke(); c.fillStyle = "#ff5252"; c.font = "bold 10px sans-serif"; c.fillText("!", r.x - 2, r.y + 4); });
    c.lineWidth = 1; c.fillStyle = "#fff"; c.font = "bold 12px sans-serif"; c.fillText("Puntos: " + Math.round(score) + "   Tiempo: " + Math.max(0, Math.ceil(DUR - seg)) + "s", 8, H - 6);
    c.fillStyle = "#9bb3d4"; c.font = "10px sans-serif"; c.fillText(msg || "", 8, H - 20);
    if (logoImg && logoImg.complete) c.drawImage(logoImg, W - 34, H - 34, 28, 28); else logo(c, W - 20, H - 20, .6);
    if (fin) { c.fillStyle = "rgba(5,10,20,.88)"; c.fillRect(0, 100, W, 200); c.fillStyle = "#fff"; c.font = "bold 18px sans-serif"; c.fillText("¡Turno terminado!", 80, 140); c.font = "14px sans-serif"; c.fillText("Puntaje: " + Math.round(score), 110, 170); c.fillText("Cobertura final: " + Math.round(cobertura(nodos) * 100) + "%", 90, 195); c.fillStyle = "#9bb3d4"; c.font = "11px sans-serif"; c.fillText("Toca para jugar otra vez", 95, 280); }
  }
  function abrir() {
    cerrar(); nuevo(); logoImg = img();
    cont = D.createElement("div"); cont.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99995;overflow:auto;font:14px/1.4 sans-serif;padding:10px;text-align:center";
    cont.innerHTML = '<button id="cf-x" style="float:right;background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:8px 12px">Cerrar ✕</button><h2 style="margin:6px 0">Chrono Fábrica</h2><p style="margin:2px">Cubre los sensores (rojo = sin señal) con nodos de red privada. Toca las redes falsas “!” para aislarlas. 60 segundos desde tu primer nodo.</p>';
    cv = D.createElement("canvas"); cv.width = W; cv.height = H; cv.style.cssText = "width:100%;max-width:380px;touch-action:none;border-radius:12px"; cont.appendChild(cv);
    var p = D.createElement("p"); p.style.cssText = "font-size:12px;opacity:.8"; p.textContent = "Simulación educativa original de Chrono Shield Networks; no representa un producto real ni ninguna planta concreta."; cont.appendChild(p);
    var a = D.createElement("a"); a.href = "mailto:" + CORREO + "?subject=" + encodeURIComponent("Red privada para mi planta") + "&body=" + encodeURIComponent("Hola, jugué Chrono Fábrica y quiero una evaluación de red privada para mi planta."); a.textContent = "Quiero una red privada para mi planta"; a.style.cssText = "display:inline-block;background:#1f7a4d;color:#fff;padding:10px 14px;border-radius:12px;text-decoration:none;margin:6px"; cont.appendChild(a);
    D.body.appendChild(cont); ctx = cv.getContext("2d");
    cv.addEventListener("pointerdown", function (e) { if (fin) { nuevo(); return; } toque(e); });
    cont.querySelector("#cf-x").onclick = cerrar; ult = 0; acc = 0; raf = G.requestAnimationFrame(paso);
  }
  function cerrar() { if (raf) G.cancelAnimationFrame(raf); if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; }
  G.CSNFabrica = { abrir: abrir, cerrar: cerrar };
})(typeof window !== "undefined" ? window : globalThis);
