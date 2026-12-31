/* Explorar: un solo botón en la barra con las funciones nuevas (antenas, IA en el celular, técnicos, juego, tema navideño). */
(function (G) {
  "use strict";
  var D = G.document; if (!D) return;
  var panel = null;
  function cerrar() { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; }
  function clic(id) { var b = D.getElementById(id); if (b) b.click(); }
  function baldosas() {
    var t = [
      ["📡", "Antenas 4G/5G/6G", function () { G.CSNVisor && G.CSNVisor.abrir("ant"); }],
      ["📱", "IA en tu celular", function () { (G.CSNIA ? G.CSNIA.abrir() : G.CSNVisor && G.CSNVisor.abrir("ia")); }],
      ["🧰", "Técnicos telecom", function () { G.CSNVisor && G.CSNVisor.abrir("tec"); }],
      ["🧠", "Tu teléfono y la IA", function () { G.CSNPerfil && G.CSNPerfil.abrir(); }],
      ["📶", "Mapa de calor de señal", function () { G.CSNMapa && G.CSNMapa.abrir(); }],
      ["🔐", "Cubo de llaves", function () { G.CSNCripto && G.CSNCripto.abrir(); }],
      ["🏭", "Chrono Fábrica (juego)", function () { G.CSNFabrica && G.CSNFabrica.abrir(); }]
    ];
    t.push(["👽", "Primer Contacto (juego)", function () { G.CSNPrimerContacto && G.CSNPrimerContacto.abrir(); }]);
    t.push(["🎣", "Caza el phishing (juego)", function () { G.CSNCazaPhishing && G.CSNCazaPhishing.abrir(); }]);
    if (D.getElementById("n-qr")) t.push(["🔍", "Escudo de QR", function () { clic("n-qr"); }]);
    if (D.getElementById("n-libros")) t.push(["📚", "Libros", function () { clic("n-libros"); }]);
    if (G.CSNNavidad) t.push(["🎄", "Tema navideño: activar/desactivar", function () { G.CSNNavidad.alternar(); }]);
    return t;
  }
  function abrir() {
    cerrar(); panel = D.createElement("div");
    panel.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99994;overflow:auto;padding:14px;font:15px sans-serif";
    var h = '<button id="hub-x" style="float:right;background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:8px 12px">Cerrar ✕</button><h2 style="margin:4px 0 12px">Explorar</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;clear:both"></div>';
    panel.innerHTML = h; var g = panel.querySelector("div");
    baldosas().forEach(function (b) {
      var e = D.createElement("button"); e.style.cssText = "background:#12304f;color:#fff;border:1px solid #2a5a9a;border-radius:14px;padding:16px 8px;font-size:14px";
      e.textContent = b[0] + " " + b[1]; e.onclick = function () { cerrar(); b[2](); }; g.appendChild(e);
    });
    D.body.appendChild(panel); panel.querySelector("#hub-x").onclick = cerrar;
  }
  function boton() {
    if (D.getElementById("n-explorar")) return;
    var nav = D.querySelector("nav"); if (!nav) return;
    var m = D.getElementById("n-guide") || nav.querySelector("button"); if (!m) return;
    var b = m.cloneNode(true); b.id = "n-explorar"; b.removeAttribute("onclick"); b.textContent = "🧭 Explorar";
    b.addEventListener("click", function (e) { e.preventDefault(); abrir(); }); nav.appendChild(b);
  }
  G.CSNHub = { abrir: abrir };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { setTimeout(boton, 300); }); else setTimeout(boton, 300);
})(window);
