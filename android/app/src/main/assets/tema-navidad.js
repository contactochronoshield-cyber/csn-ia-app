/* Tema navideño CSN: activo del 24 de diciembre al 6 de enero (Día de Reyes), según la fecha del dispositivo. */
(function (G) {
  "use strict";
  var D = G.document; if (!D) return;
  function enFecha(f) { f = f || new Date(); var m = f.getMonth() + 1, d = f.getDate(); return (m === 12 && d >= 24) || (m === 1 && d <= 6); }
  function guardado() { try { return G.localStorage.getItem("csn_navidad_off") === "1"; } catch (e) { return false; } }
  var cv = null, raf = 0, copos = [], luces = null, activo = false;
  var SALUDOS = ["¡Feliz Navidad de parte de Chrono Shield Networks!", "Estas fiestas: activa la verificación en dos pasos.", "Cuidado con 'paquetes sin entregar' por mensaje: es estafa común.", "¡Feliz año nuevo! Que 2027 llegue con redes más seguras.", "¡Feliz Día de Reyes!"];
  function saludo() {
    var f = new Date(), i = f.getMonth() === 0 ? (f.getDate() >= 6 ? 4 : 3) : (f.getDate() === 24 || f.getDate() === 25 ? 0 : (f.getDate() % 2 ? 1 : 2));
    try { var k = "csn_navidad_saludo", h = f.toDateString(); if (G.localStorage.getItem(k) === h) return; G.localStorage.setItem(k, h); } catch (e) {}
    var t = D.createElement("div"); t.textContent = "🎄 " + SALUDOS[i];
    t.style.cssText = "position:fixed;left:50%;top:12px;transform:translateX(-50%);background:#0b3d2e;color:#fff;border:1px solid #d4af37;padding:10px 14px;border-radius:14px;z-index:99998;font:14px sans-serif;max-width:88%;text-align:center";
    D.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 6000);
  }
  function tam() { cv.width = G.innerWidth; cv.height = G.innerHeight; }
  function bucle() {
    if (!activo) return;
    if (D.hidden) { raf = G.requestAnimationFrame(bucle); return; }
    var c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height);
    c.fillStyle = "rgba(255,255,255,.85)";
    copos.forEach(function (p) { p.y += p.v; p.x += Math.sin((p.y + p.f) / 40) * .4; if (p.y > cv.height) { p.y = -5; p.x = Math.random() * cv.width; } c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); });
    raf = G.requestAnimationFrame(bucle);
  }
  function activar() {
    if (activo) return; activo = true;
    var reducido = G.CSN_LITE || (G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches);
    luces = D.createElement("div"); luces.id = "csn-guirnalda";
    var h = ""; for (var i = 0; i < 24; i++) h += '<i style="animation-delay:' + (i % 4) * .4 + 's;background:' + ["#e53935", "#fdd835", "#43a047", "#1e88e5"][i % 4] + '"></i>';
    luces.innerHTML = h;
    var st = D.createElement("style"); st.id = "csn-navidad-css";
    st.textContent = "#csn-guirnalda{position:fixed;top:0;left:0;right:0;height:10px;display:flex;justify-content:space-around;z-index:99990;pointer-events:none}#csn-guirnalda i{width:8px;height:8px;border-radius:50%;margin-top:2px;animation:csnluz 1.6s infinite alternate}@keyframes csnluz{from{opacity:.25}to{opacity:1}}@media (prefers-reduced-motion:reduce){#csn-guirnalda i{animation:none}}";
    D.head.appendChild(st); D.body.appendChild(luces);
    if (!reducido) {
      cv = D.createElement("canvas"); cv.id = "csn-nieve"; cv.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99989"; D.body.appendChild(cv); tam(); G.addEventListener("resize", tam);
      for (var j = 0; j < 28; j++) copos.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: 1 + Math.random() * 2.2, v: .4 + Math.random() * .8, f: Math.random() * 100 });
      raf = G.requestAnimationFrame(bucle);
    }
    saludo();
  }
  function apagar() {
    activo = false; G.cancelAnimationFrame(raf);
    ["csn-guirnalda", "csn-nieve", "csn-navidad-css"].forEach(function (id) { var e = D.getElementById(id); if (e && e.parentNode) e.parentNode.removeChild(e); });
    copos = []; cv = null; luces = null;
  }
  G.CSNNavidad = {
    enFecha: enFecha,
    alternar: function () { try { G.localStorage.setItem("csn_navidad_off", guardado() ? "0" : "1"); } catch (e) {} if (guardado()) apagar(); else if (enFecha()) activar(); return !guardado(); },
    activo: function () { return activo; }
  };
  function init() { if (enFecha() && !guardado()) activar(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})(window);
