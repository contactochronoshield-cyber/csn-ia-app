/* Mapa de calor 3D de señal, sin internet. Cuenta pasos y rumbo con los sensores del teléfono (sin GPS), marcas el nivel de señal
   en cada punto y la app dibuja un mapa 3D, señala los puntos ciegos y recomienda dónde poner el router o la antena.
   Si algún día existe un puente nativo (window.CSNNative.rssi), se usa la intensidad real. */
(function (G) {
  "use strict";
  var DBM = [0, -95, -85, -75, -65, -55], NOM = ["", "Sin señal", "Débil", "Regular", "Buena", "Excelente"], COL = ["", "#e53935", "#fb8c00", "#fdd835", "#7cb342", "#2e7d32"];
  /* ---------- lógica pura ---------- */
  function Pasos() { this.g = 9.81; this.lp = 9.81; this.ult = -1e9; this.arriba = false; }
  Pasos.prototype.push = function (ax, ay, az, t) { var m = Math.sqrt(ax * ax + ay * ay + az * az); this.g = this.g * .995 + m * .005; this.lp = this.lp * .7 + m * .3; var dev = this.lp - this.g, paso = false; if (dev > 1.1 && !this.arriba && t - this.ult > 300) { this.arriba = true; this.ult = t; paso = true; } if (dev < .3) this.arriba = false; return paso; };
  function avanzar(p, rumboGrados, largo) { var r = rumboGrados * Math.PI / 180; return { x: p.x + largo * Math.sin(r), y: p.y + largo * Math.cos(r), z: p.z }; }
  function idw(S, x, y, z, maxD) { maxD = maxD || 7; var n = 0, d = 0, i, s, dd, w; for (i = 0; i < S.length; i++) { s = S[i]; if (s.z !== z) continue; dd = Math.hypot(s.x - x, s.y - y); if (dd > maxD) continue; w = 1 / Math.pow(Math.max(dd, .5), 2); n += w * s.nivel; d += w; } return d ? n / d : null; }
  function rssiModelo(dist) { return -35 - 30 * Math.log10(Math.max(dist, 1)); }
  function recomendar(S, z) {
    var P = S.filter(function (s) { return s.z === z; }); if (P.length < 3) return null;
    var x0 = Math.min.apply(null, P.map(function (s) { return s.x; })), x1 = Math.max.apply(null, P.map(function (s) { return s.x; })), y0 = Math.min.apply(null, P.map(function (s) { return s.y; })), y1 = Math.max.apply(null, P.map(function (s) { return s.y; }));
    var mejor = null, x, y;
    for (x = x0; x <= x1 + .001; x += 1) for (y = y0; y <= y1 + .001; y += 1) { var sc = 0, cub = 0; P.forEach(function (s) { var ok = rssiModelo(Math.hypot(s.x - x, s.y - y)) >= -70, peso = s.nivel <= 2 ? 2 : 1; if (ok) { sc += peso; cub++; } }); if (!mejor || sc > mejor.sc) mejor = { x: x, y: y, sc: sc, cub: cub }; }
    var hoy = P.filter(function (s) { return s.nivel >= 3; }).length / P.length, despues = Math.min(.95, mejor.cub / P.length);
    return { x: mejor.x, y: mejor.y, antes: Math.round(hoy * 100), despues: Math.round(despues * 100), ciegos: P.filter(function (s) { return s.nivel <= 2; }).length };
  }
  function demo() { var S = [], x, y, d, n, nv; for (x = -2; x <= 12; x += 2) for (y = -2; y <= 8; y += 2) { d = Math.hypot(x, y); n = -35 - 30 * Math.log10(Math.max(d, 1)); if (x > 6) n -= 18; nv = n >= -55 ? 5 : n >= -65 ? 4 : n >= -75 ? 3 : n >= -85 ? 2 : 1; S.push({ x: x, y: y, z: 0, nivel: nv }); } return S; }
  G.CSNMapaLogica = { Pasos: Pasos, avanzar: avanzar, idw: idw, recomendar: recomendar, demo: demo, rssiModelo: rssiModelo };
  var D = G.document; if (!D) return;
  /* ---------- interfaz ---------- */
  var cont, cv, ctx, S, pos, rumbo, tieneRumbo, largo, yaw, piso, pasos, nPasos, escuchas = [], activo, rec, det, tmr, raf;
  function norm() { S = []; pos = { x: 0, y: 0, z: 0 }; rumbo = 0; tieneRumbo = false; largo = .7; yaw = .6; piso = 0; nPasos = 0; rec = null; activo = false; }
  function esc(t, f) { G.addEventListener(t, f); escuchas.push([t, f]); }
  function parar() { escuchas.forEach(function (e) { G.removeEventListener(e[0], e[1]); }); escuchas = []; activo = false; }
  function cerrar() { parar(); if (raf) G.cancelAnimationFrame(raf); clearInterval(tmr); if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; }
  function iniciar() {
    parar(); activo = true; det = new Pasos();
    var pm = G.DeviceMotionEvent && G.DeviceMotionEvent.requestPermission ? G.DeviceMotionEvent.requestPermission() : Promise.resolve("granted");
    pm.then(function () {
      esc("devicemotion", function (e) { var a = e.accelerationIncludingGravity; if (!a || a.x == null) return; if (det.push(a.x, a.y, a.z, performance.now())) { nPasos++; pos = avanzar(pos, rumbo, largo); pos.z = piso; info(); } });
      var oa = function (e) { if (e.webkitCompassHeading != null) { rumbo = e.webkitCompassHeading; tieneRumbo = true; } else if (e.absolute && e.alpha != null) { rumbo = (360 - e.alpha) % 360; tieneRumbo = true; } };
      esc("deviceorientationabsolute", oa); esc("deviceorientation", oa);
    }).catch(function () { cont.querySelector("#mc-i").textContent = "No se concedió permiso a los sensores."; });
  }
  function info() { if (!cont) return; var q = cont.querySelector("#mc-i"); q.textContent = (activo ? "Caminando · " : "Detenido · ") + "pasos: " + nPasos + " · rumbo: " + Math.round(rumbo) + "°" + (activo && !tieneRumbo ? " (sin brújula)" : "") + " · piso: " + piso + " · muestras: " + S.length; }
  function marcar(n) { var v = n; if (G.CSNNative && G.CSNNative.rssi) { try { var r = +G.CSNNative.rssi(); v = r >= -55 ? 5 : r >= -65 ? 4 : r >= -75 ? 3 : r >= -85 ? 2 : 1; } catch (e) {} } S.push({ x: pos.x, y: pos.y, z: piso, nivel: v }); rec = recomendar(S, piso); info(); texto(); guardar(); }
  function guardar() { try { G.localStorage.setItem("csn_mapa_calor", JSON.stringify(S)); } catch (e) {} }
  function texto() {
    var t = cont.querySelector("#mc-r"); if (!rec) { t.textContent = "Marca al menos 3 puntos con distintos niveles para recibir una recomendación."; return; }
    t.textContent = "Recomendación: coloca el router o la antena cerca del punto (x " + rec.x + " m, y " + rec.y + " m) respecto al inicio de tu caminata, a la altura de la cintura o más alto, sin obstáculos. Cobertura estimada: " + rec.antes + "% → " + rec.despues + "%. Puntos débiles detectados: " + rec.ciegos + ". Es una estimación con un modelo simple; las paredes gruesas la reducen.";
  }
  function proy(x, y, z, s, cx, cy) { var c = Math.cos(yaw), si = Math.sin(yaw), rx = x * c - y * si, ry = x * si + y * c; return [cx + s * rx, cy + s * (ry * .5 - z * .9), ry]; }
  function dibujar() {
    var c = ctx, W = cv.width, H = cv.height; c.fillStyle = "#050b16"; c.fillRect(0, 0, W, H);
    var P = S.filter(function (s) { return s.z === piso; }); var xs = P.map(function (s) { return s.x; }).concat([pos.x]), ys = P.map(function (s) { return s.y; }).concat([pos.y]);
    var x0 = Math.min.apply(null, xs) - 2, x1 = Math.max.apply(null, xs) + 2, y0 = Math.min.apply(null, ys) - 2, y1 = Math.max.apply(null, ys) + 2, ext = Math.max(x1 - x0, y1 - y0, 6), s = Math.min(W, H) / (ext * 1.5), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cx = W / 2, cy = H * .55;
    function pr(x, y, z) { return proy(x - mx, y - my, z, s, cx, cy); }
    var celdas = [], gx, gy, v; for (gx = Math.floor(x0); gx < x1; gx++) for (gy = Math.floor(y0); gy < y1; gy++) { v = idw(S, gx + .5, gy + .5, piso, 6); if (v == null) continue; celdas.push([gx, gy, v, pr(gx + .5, gy + .5, 0)[2]]); }
    celdas.sort(function (a, b) { return b[3] - a[3]; });
    celdas.forEach(function (q) { var h = q[2] * .5, k = Math.max(1, Math.min(5, Math.round(q[2]))), a = pr(q[0], q[1], h), b = pr(q[0] + 1, q[1], h), d = pr(q[0] + 1, q[1] + 1, h), e = pr(q[0], q[1] + 1, h), a0 = pr(q[0], q[1], 0), b0 = pr(q[0] + 1, q[1], 0), d0 = pr(q[0] + 1, q[1] + 1, 0), e0 = pr(q[0], q[1] + 1, 0);
      c.fillStyle = COL[k]; c.globalAlpha = .6; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(d[0], d[1]); c.lineTo(d0[0], d0[1]); c.lineTo(e0[0], e0[1]); c.closePath(); c.fill(); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(d0[0], d0[1]); c.lineTo(b0[0], b0[1]); c.closePath(); c.fill();
      c.globalAlpha = .95; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = "rgba(0,0,0,.25)"; c.stroke(); });
    if (rec) { var r0 = pr(rec.x, rec.y, 0), r1 = pr(rec.x, rec.y, 4); c.strokeStyle = "#6ec1ff"; c.lineWidth = 3; c.beginPath(); c.moveTo(r0[0], r0[1]); c.lineTo(r1[0], r1[1]); c.stroke(); c.fillStyle = "#6ec1ff"; c.beginPath(); c.arc(r1[0], r1[1], 7 + 2 * Math.sin(Date.now() / 200), 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.font = "bold 11px sans-serif"; c.fillText("Router aquí", r1[0] + 10, r1[1] + 4); }
    var yo = pr(pos.x, pos.y, 0.6); c.fillStyle = "#fff"; c.beginPath(); c.arc(yo[0], yo[1], 5, 0, 6.283); c.fill(); c.fillStyle = "#fff"; c.font = "10px sans-serif"; c.fillText("Tú", yo[0] + 8, yo[1]);
    c.fillStyle = "#9bb3d4"; c.font = "10px sans-serif"; c.fillText("Arrastra para girar la vista · altura = intensidad de señal", 8, H - 8);
    c.font = "bold 10px sans-serif"; for (var k2 = 1; k2 <= 5; k2++) { c.fillStyle = COL[k2]; c.fillRect(8 + (k2 - 1) * 62, 8, 10, 10); c.fillStyle = "#cfd8e6"; c.fillText(NOM[k2], 22 + (k2 - 1) * 62, 17); }
  }
  function abrir() {
    cerrar(); norm(); escuchas = [];
    try { var g = JSON.parse(G.localStorage.getItem("csn_mapa_calor") || "[]"); if (g.length) S = g; } catch (e) {}
    cont = D.createElement("div"); cont.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99996;overflow:auto;font:15px/1.45 sans-serif;padding:10px";
    cont.innerHTML = '<style>.mc button{background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:9px 11px;margin:3px;font-size:13px}.mc .n{font-size:12px;opacity:.75}</style><button id="mc-x" style="float:right;background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:8px 12px">Cerrar ✕</button><h2 style="margin:6px 0">Mapa de calor de señal</h2><p style="margin:2px 0;font-size:13px">Camina por el lugar y, en cada punto, marca cómo ves la señal. Funciona sin internet y sin GPS.</p>';
    cont.className = "mc";
    var bs = D.createElement("div"); bs.innerHTML = '<button id="mc-go">▶ Empezar a caminar</button><button id="mc-stop">■ Detener</button><button id="mc-demo">Ver ejemplo</button><button id="mc-clr">Borrar</button><button id="mc-up">Piso +</button><button id="mc-dn">Piso −</button><button id="mc-ex">Exportar</button>'; cont.appendChild(bs);
    cv = D.createElement("canvas"); cv.width = 340; cv.height = 340; cv.style.cssText = "width:100%;max-width:400px;display:block;margin:6px auto;border-radius:12px;touch-action:none"; cont.appendChild(cv); ctx = cv.getContext("2d");
    var pm = D.createElement("div"); pm.innerHTML = '<p class="n" style="margin:2px">¿Cómo está la señal aquí? (mírala en la barra del teléfono)</p>' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-n="' + n + '" style="border-color:' + COL[n] + '">' + NOM[n] + '</button>'; }).join(""); cont.appendChild(pm);
    var inf = D.createElement("p"); inf.id = "mc-i"; inf.className = "n"; cont.appendChild(inf); var rr = D.createElement("p"); rr.id = "mc-r"; rr.style.cssText = "background:#0c1a30;border:1px solid #1f4a7a;border-radius:12px;padding:10px;font-size:14px"; cont.appendChild(rr);
    var nt = D.createElement("p"); nt.className = "n"; nt.textContent = "La posición se calcula con pasos y brújula, así que se desvía con el tiempo: mapea zonas pequeñas o vuelve al punto de inicio. La señal real por antena se conectará con un puente nativo de Android."; cont.appendChild(nt);
    D.body.appendChild(cont); info(); texto(); rec = recomendar(S, piso); texto();
    var drag = false, lx = 0; cv.addEventListener("pointerdown", function (e) { drag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointerup", function () { drag = false; }); cv.addEventListener("pointermove", function (e) { if (drag) { yaw += (e.clientX - lx) * .01; lx = e.clientX; } });
    cont.querySelector("#mc-x").onclick = cerrar; cont.querySelector("#mc-go").onclick = iniciar; cont.querySelector("#mc-stop").onclick = function () { parar(); info(); };
    cont.querySelector("#mc-demo").onclick = function () { S = demo(); pos = { x: 5, y: 3, z: 0 }; piso = 0; rec = recomendar(S, 0); info(); texto(); };
    cont.querySelector("#mc-clr").onclick = function () { S = []; rec = null; pos = { x: 0, y: 0, z: piso }; nPasos = 0; guardar(); info(); texto(); };
    cont.querySelector("#mc-up").onclick = function () { piso++; pos.z = piso; rec = recomendar(S, piso); info(); texto(); }; cont.querySelector("#mc-dn").onclick = function () { piso--; pos.z = piso; rec = recomendar(S, piso); info(); texto(); };
    cont.querySelector("#mc-ex").onclick = function () { var a = D.createElement("a"), u = URL.createObjectURL(new Blob([JSON.stringify({ muestras: S, recomendacion: rec }, null, 1)], { type: "application/json" })); a.href = u; a.download = "mapa-senal-csn.json"; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 800); };
    Array.prototype.forEach.call(pm.querySelectorAll("button"), function (b) { b.onclick = function () { marcar(+b.getAttribute("data-n")); }; });
    (function lazo() { if (!cont) return; raf = G.requestAnimationFrame(lazo); if (!D.hidden) dibujar(); })();
  }
  G.CSNMapa = { abrir: abrir, cerrar: cerrar };
})(typeof window !== "undefined" ? window : globalThis);
