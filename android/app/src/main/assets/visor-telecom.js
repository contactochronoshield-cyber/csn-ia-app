/* Visor telecom CSN: animaciones SVG (antenas 4G/5G/6G, IA nube vs celular) y triaje para técnicos. */
(function (G) {
  "use strict";
  var D = G.document; if (!D) return;
  var CSS = ".vt{position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99995;overflow:auto;font:15px/1.45 sans-serif;padding:12px}.vt h2{margin:4px 0 8px;font-size:18px}.vt button{background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:8px 12px;margin:3px;font-size:14px}.vt button.on{background:#1f7a4d}.vt svg{width:100%;max-width:520px;display:block;margin:8px auto;background:#0d1a2e;border-radius:12px}.vt p{margin:6px 0}.vt .x{float:right}.vt li{margin:4px 0}.vt .n{font-size:12px;opacity:.75}";
  var ANT = {
    "4G": { t: "4G: una antena grande, un sector entero", d: "La antena emite en un abanico amplio. Todos los celulares del sector comparten ese mismo haz; si hay muchos, se reparte la capacidad." },
    "5G": { t: "5G: haces dirigidos y celdas pequeñas", d: "Muchos elementos de antena (MIMO masivo) dirigen un haz a cada usuario (beamforming). Se suman celdas pequeñas para las ondas milimétricas, rápidas pero de poco alcance." },
    "6G": { t: "6G: en investigación, hacia 2030", d: "Se estudian frecuencias sub-THz, IA integrada en la red, la red como sensor (detectar objetos y movimiento) y apoyo de satélites. Aún no hay estándar final." }
  };
  function svgAnt(k) {
    var s = '<svg viewBox="0 0 320 180" role="img" aria-label="Antena ' + k + '"><rect x="0" y="150" width="320" height="30" fill="#12304f"/><rect x="38" y="60" width="6" height="92" fill="#8aa"/>';
    var tel = [[170, 130], [230, 120], [280, 138]];
    if (k === "4G") {
      s += '<polygon points="44,66 300,20 300,150" fill="#2a7de1" opacity=".22"><animate attributeName="opacity" values=".12;.32;.12" dur="2.4s" repeatCount="indefinite"/></polygon>';
      for (var i = 0; i < 3; i++) s += '<circle cx="44" cy="66" r="20" fill="none" stroke="#4aa3ff" stroke-width="2"><animate attributeName="r" values="20;200" dur="3s" begin="' + i + 's" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="3s" begin="' + i + 's" repeatCount="indefinite"/></circle>';
    } else if (k === "5G") {
      tel.forEach(function (p, i) { s += '<polygon points="44,66 ' + (p[0] - 8) + ',' + (p[1] - 6) + ' ' + (p[0] + 8) + ',' + (p[1] + 6) + '" fill="#37d67a" opacity=".35"><animate attributeName="opacity" values=".15;.5;.15" dur="1.8s" begin="' + i * .5 + 's" repeatCount="indefinite"/></polygon>'; });
      s += '<rect x="150" y="96" width="4" height="54" fill="#8aa"/><circle cx="152" cy="92" r="5" fill="#37d67a"/><circle cx="152" cy="92" r="8" fill="none" stroke="#37d67a"><animate attributeName="r" values="6;40" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" repeatCount="indefinite"/></circle>';
    } else {
      tel.forEach(function (p, i) { s += '<line x1="44" y1="66" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c77dff" stroke-width="1.5" stroke-dasharray="4 4"><animate attributeName="stroke-dashoffset" values="0;-16" dur="0.8s" repeatCount="indefinite"/></line>'; });
      s += '<circle cx="250" cy="30" r="7" fill="#fdd835"/><text x="262" y="34" fill="#cfd8e6" font-size="9">satélite</text><line x1="44" y1="66" x2="250" y2="30" stroke="#fdd835" stroke-dasharray="2 5"/><circle cx="110" cy="100" r="30" fill="none" stroke="#c77dff" stroke-dasharray="3 5" opacity=".7"><animate attributeName="r" values="12;48" dur="2.2s" repeatCount="indefinite"/></circle><text x="70" y="140" fill="#cfd8e6" font-size="9">la red “ve” objetos</text>';
    }
    tel.forEach(function (p) { s += '<rect x="' + (p[0] - 5) + '" y="' + (p[1] - 9) + '" width="10" height="18" rx="2" fill="#dfe8f5"/>'; });
    s += '<circle cx="44" cy="62" r="6" fill="#ff5252"/></svg>'; return s;
  }
  function svgIA() {
    return '<svg viewBox="0 0 320 190" role="img" aria-label="IA en la nube frente a IA en el celular"><text x="8" y="16" fill="#cfd8e6" font-size="11">Nube</text>' +
      '<rect x="230" y="22" width="80" height="52" rx="4" fill="#243b5e"/><text x="238" y="52" fill="#fff" font-size="10">Centro de datos</text>' +
      '<rect x="20" y="30" width="22" height="36" rx="4" fill="#dfe8f5"/><line x1="44" y1="48" x2="228" y2="48" stroke="#4aa3ff" stroke-dasharray="3 5"/>' +
      '<circle r="4" fill="#4aa3ff"><animate attributeName="cx" values="44;228;44" dur="3.2s" repeatCount="indefinite"/><animate attributeName="cy" values="48;48;48" dur="3.2s" repeatCount="indefinite"/></circle>' +
      '<text x="8" y="112" fill="#cfd8e6" font-size="11">En tu celular (CSN IA)</text>' +
      '<rect x="20" y="124" width="60" height="56" rx="8" fill="#dfe8f5"/><rect x="32" y="138" width="36" height="28" rx="3" fill="#1f7a4d"/><text x="36" y="156" fill="#fff" font-size="10">NPU</text>' +
      '<circle cx="50" cy="152" r="14" fill="none" stroke="#37d67a"><animate attributeName="r" values="16;34" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1s" repeatCount="indefinite"/></circle>' +
      '<text x="100" y="146" fill="#cfd8e6" font-size="10">Responde aquí mismo,</text><text x="100" y="160" fill="#cfd8e6" font-size="10">sin salir de tu teléfono.</text></svg>';
  }
  var TRIAJE = {
    "Sin luz en la ONT (LOS)": ["Revisa que el conector esté firme y el cable sin dobleces.", "Limpia el conector y reinspecciona.", "Mide potencia en la roseta; si no hay luz, la falla está aguas arriba.", "Usa VFL en el tendido; usa OTDR para ubicar el corte."],
    "Potencia baja": ["Limpia e inspecciona todos los conectores.", "Busca curvas cerradas o cable aplastado.", "Cuenta conectores y empalmes; revisa el splitter.", "Mide con OTDR para ubicar la pérdida."],
    "Antena con VSWR alto": ["Revisa conectores y sellado (agua).", "Mide con DTF para ubicar la falla.", "Revisa jumper y feeder.", "Confirma que la antena no esté golpeada."],
    "Cliente con Wi-Fi lento": ["Prueba por cable; si va bien, es el Wi-Fi.", "Cambia de canal o a 5 GHz y reubica el router.", "Revisa dispositivos conectados y reinicia ONT/router.", "Si la potencia óptica está baja, escala al operador."]
  };
  var cont = null;
  function cerrar() { if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; }
  function abrir(tab) {
    cerrar();
    if (!D.getElementById("csn-vt-css")) { var st = D.createElement("style"); st.id = "csn-vt-css"; st.textContent = CSS; D.head.appendChild(st); }
    cont = D.createElement("div"); cont.className = "vt"; D.body.appendChild(cont);
    pintar(tab || "ant", "5G");
  }
  function pintar(tab, gen, sint) {
    var h = '<button class="x" id="vt-x">Cerrar ✕</button><div>' +
      [["ant", "Antenas"], ["ia", "IA en tu celular"], ["tec", "Técnicos"]].map(function (t) { return '<button data-t="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join("") + '</div>';
    if (tab === "ant") {
      h += '<div>' + ["4G", "5G", "6G"].map(function (g) { return '<button data-g="' + g + '"' + (g === gen ? ' class="on"' : '') + '>' + g + '</button>'; }).join("") + '</div><h2>' + ANT[gen].t + '</h2>' + svgAnt(gen) + '<p>' + ANT[gen].d + '</p><p class="n">Dibujo esquemático y simplificado, con fines educativos.</p>';
    } else if (tab === "ia") {
      h += '<h2>IA en la nube frente a IA en tu celular</h2>' + svgIA() + '<p>En la nube, tu pregunta viaja a un centro de datos y vuelve. En tu teléfono, la NPU (chip dedicado a IA) la procesa ahí mismo: funciona sin conexión y tus datos no salen.</p>';
    } else {
      h += '<h2>Triaje para técnicos</h2><p>Elige un síntoma:</p><div>' + Object.keys(TRIAJE).map(function (k) { return '<button data-s="' + k + '"' + (k === sint ? ' class="on"' : '') + '>' + k + '</button>'; }).join("") + '</div>';
      if (sint) h += '<ol>' + TRIAJE[sint].map(function (x) { return '<li>' + x + '</li>'; }).join("") + '</ol>';
      h += '<p class="n">Guía de apoyo. Sigue los procedimientos de tu empresa y las normas de seguridad en altura y RF. Nunca mires una fibra activa.</p>';
    }
    cont.innerHTML = h;
    cont.querySelector("#vt-x").onclick = cerrar;
    Array.prototype.forEach.call(cont.querySelectorAll("button[data-t]"), function (b) { b.onclick = function () { pintar(b.getAttribute("data-t"), gen, sint); }; });
    Array.prototype.forEach.call(cont.querySelectorAll("button[data-g]"), function (b) { b.onclick = function () { pintar("ant", b.getAttribute("data-g")); }; });
    Array.prototype.forEach.call(cont.querySelectorAll("button[data-s]"), function (b) { b.onclick = function () { pintar("tec", gen, b.getAttribute("data-s")); }; });
  }
  G.CSNVisor = { abrir: abrir, cerrar: cerrar };
})(window);
