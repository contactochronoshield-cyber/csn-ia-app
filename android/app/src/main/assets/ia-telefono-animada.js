/* "La IA en tu teléfono" animada: mega centro de datos frente al chip (NPU) del celular.
   Se abre desde Explorar y también toma el lugar de la página estática cuando aparece su título. */
(function (G) {
  "use strict";
  var D = G.document; if (!D) return;
  var TITULO = "la revolucion es una ia que vive en tu telefono";
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim(); }
  function svgDC() {
    var s = '<svg viewBox="0 0 320 190" role="img" aria-label="Mega centro de datos"><rect width="320" height="190" fill="#0b1626"/>';
    for (var f = 0; f < 5; f++) { var x = 40 + f * 44; s += '<rect x="' + (x - 14) + '" y="36" width="28" height="9" fill="#1a2c47" stroke="#4a6a94"/><g transform="translate(' + x + ' 30)"><circle r="11" fill="none" stroke="#9bb3d4" stroke-width="1.5"/><g><path d="M0-10V10M-10 0H10M-7-7L7 7M7-7L-7 7" stroke="#9bb3d4" stroke-width="1.5"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="' + (0.9 + f * .12) + 's" repeatCount="indefinite"/></g></g>'; }
    s += '<rect x="22" y="48" width="236" height="100" fill="#14263f" stroke="#2a4468"/>';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 13; c++) { var x2 = 28 + c * 18, y2 = 54 + r * 31, d = ((r * 13 + c) * .17) % 1.6; s += '<rect x="' + x2 + '" y="' + y2 + '" width="14" height="26" rx="2" fill="#0d1a2e" stroke="#4a6a94"/><circle cx="' + (x2 + 4) + '" cy="' + (y2 + 21) + '" r="1.6" fill="#22d3ee"><animate attributeName="opacity" values="1;.15;1" dur="' + (.8 + (c % 4) * .25) + 's" begin="' + d + 's" repeatCount="indefinite"/></circle><circle cx="' + (x2 + 9) + '" cy="' + (y2 + 21) + '" r="1.6" fill="#fb923c"><animate attributeName="opacity" values=".2;1;.2" dur="' + (1.1 + (r % 3) * .3) + 's" begin="' + d + 's" repeatCount="indefinite"/></circle>'; }
    s += '<line x1="290" y1="52" x2="290" y2="150" stroke="#9bb3d4" stroke-width="2"/><line x1="282" y1="150" x2="290" y2="60" stroke="#9bb3d4"/><line x1="298" y1="150" x2="290" y2="60" stroke="#9bb3d4"/><line x1="262" y1="76" x2="290" y2="58" stroke="#9bb3d4" stroke-dasharray="2 3"><animate attributeName="stroke-dashoffset" values="0;-10" dur=".6s" repeatCount="indefinite"/></line>';
    for (var a = 0; a < 3; a++) s += '<circle cx="290" cy="56" r="4" fill="none" stroke="#22d3ee"><animate attributeName="r" values="4;26" dur="2s" begin="' + a * .65 + 's" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" begin="' + a * .65 + 's" repeatCount="indefinite"/></circle>';
    for (var v = 0; v < 6; v++) s += '<circle cx="' + (48 + v * 40) + '" cy="30" r="3" fill="#fb923c" opacity="0"><animate attributeName="cy" values="30;4" dur="2.4s" begin="' + v * .4 + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="2.4s" begin="' + v * .4 + 's" repeatCount="indefinite"/></circle>';
    s += '<rect x="22" y="152" width="60" height="6" fill="#1a2c47"/><rect x="22" y="152" width="40" height="6" fill="#fb923c"><animate attributeName="width" values="30;58;42;56;30" dur="2.2s" repeatCount="indefinite"/></rect><text x="86" y="158" fill="#9bb3d4" font-size="8">energía y refrigeración</text>';
    s += '<g transform="translate(18 176)"><rect x="-4" y="-9" width="9" height="14" rx="2" fill="#dfe8f5"/><circle r="3" fill="#22d3ee"><animateMotion dur="2.6s" repeatCount="indefinite" path="M10 -3 L180 -110 L270 -126"/><animate attributeName="opacity" values="1;1;0" dur="2.6s" repeatCount="indefinite"/></circle></g>';
    s += '<text x="30" y="184" fill="#9bb3d4" font-size="8">tu pregunta viaja lejos y vuelve</text></svg>'; return s;
  }
  function svgChip() {
    var s = '<svg viewBox="0 0 320 190" role="img" aria-label="Chip del celular con NPU"><rect width="320" height="190" fill="#0b1626"/>';
    for (var i = 0; i < 4; i++) { var y = 50 + i * 24; s += '<line x1="0" y1="' + y + '" x2="96" y2="' + y + '" stroke="#134e6b"/><line x1="224" y1="' + y + '" x2="320" y2="' + y + '" stroke="#134e6b"/>'; }
    for (var j = 0; j < 4; j++) { var yy = 50 + j * 24; s += '<circle r="2.5" fill="#22d3ee"><animateMotion dur="' + (1.6 + j * .3) + 's" begin="' + j * .25 + 's" repeatCount="indefinite" path="M0 ' + yy + ' L96 ' + yy + '"/></circle><circle r="2.5" fill="#22d3ee"><animateMotion dur="' + (1.8 + j * .2) + 's" begin="' + j * .3 + 's" repeatCount="indefinite" path="M320 ' + yy + ' L224 ' + yy + '"/></circle>'; }
    s += '<rect x="86" y="14" width="148" height="150" rx="8" fill="#0d1a2e" stroke="#7d8ea8" stroke-width="2"/><rect x="96" y="24" width="128" height="130" rx="5" fill="none" stroke="#22d3ee"/>';
    s += '<rect x="104" y="32" width="54" height="32" rx="3" fill="#1d4ed8"/><text x="131" y="52" fill="#fff" font-size="11" font-weight="bold" text-anchor="middle">CPU</text><rect x="164" y="32" width="52" height="32" rx="3" fill="#0e7490"/><text x="190" y="52" fill="#fff" font-size="11" font-weight="bold" text-anchor="middle">GPU</text><rect x="196" y="72" width="20" height="74" rx="3" fill="#334155"/><text x="206" y="112" fill="#cbd5e1" font-size="8" text-anchor="middle">RAM</text>';
    s += '<rect x="104" y="72" width="88" height="74" rx="4" fill="#22d3ee"><animate attributeName="opacity" values="1;.65;1" dur="1.4s" repeatCount="indefinite"/></rect><rect x="100" y="68" width="96" height="82" rx="6" fill="none" stroke="#22d3ee" stroke-width="2"><animate attributeName="opacity" values=".9;0;.9" dur="1.4s" repeatCount="indefinite"/></rect>';
    s += '<text x="148" y="104" fill="#06202a" font-size="16" font-weight="bold" text-anchor="middle">NPU</text><text x="148" y="118" fill="#06202a" font-size="8" text-anchor="middle">redes neuronales</text>';
    s += '<circle r="3" fill="#fff"><animateMotion dur="2s" repeatCount="indefinite" path="M131 64 L131 72 M148 72 L148 100 L196 100 L206 100"/></circle>';
    s += '<g transform="translate(284 30)"><path d="M0-14 12-9V3Q12 13 0 18-12 13-12 3V-9Z" fill="#16365f" stroke="#4aa3ff" stroke-width="2"><animate attributeName="opacity" values="1;.55;1" dur="2s" repeatCount="indefinite"/></path><path d="M0 2C-8-8-10 8 0 2 10-4 8 12 0 2Z" fill="none" stroke="#fff" stroke-width="2"/></g>';
    s += '<g transform="translate(34 160)"><path d="M-12-4Q0-14 12-4M-8 0Q0-8 8 0M-4 4Q0 0 4 4" fill="none" stroke="#9bb3d4" stroke-width="2"/><line x1="-14" y1="-12" x2="14" y2="10" stroke="#ff5252" stroke-width="2.5"/></g><text x="56" y="164" fill="#9bb3d4" font-size="9">sin internet, sin enviar datos</text></svg>'; return s;
  }
  var cont = null, cerrarOrig = null;
  function cerrar() { if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; if (cerrarOrig) { try { cerrarOrig(); } catch (e) {} cerrarOrig = null; } }
  function abrir(origen) {
    if (cont) return; cerrarOrig = origen || null;
    cont = D.createElement("div"); cont.className = "csn-ia-anim";
    cont.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99996;overflow:auto;font:15px/1.5 sans-serif;padding:16px 14px 40px";
    var card = function (svg, t, h, p) { return '<div style="background:#0c1a30;border:1px solid #1f4a7a;border-radius:16px;overflow:hidden;margin:14px 0">' + svg + '<div style="padding:12px 14px"><div style="font:bold 12px sans-serif;letter-spacing:.12em;color:#9bb3d4">' + t + '</div><h3 style="margin:8px 0 4px;font-size:17px">' + h + '</h3><p style="margin:0;color:#aebbd0">' + p + '</p></div></div>'; };
    cont.innerHTML = '<button id="ia-x" style="position:fixed;top:12px;right:12px;width:44px;height:44px;border-radius:50%;background:#16365f;color:#fff;border:1px solid #2a5a9a;font-size:20px;z-index:2">✕</button>' +
      '<h1 style="font-size:24px;margin:6px 50px 4px 0">La revolución es una IA que vive en tu teléfono</h1><p style="color:#aebbd0;margin:0 0 6px">Dos caminos distintos para hacer inteligencia artificial.</p>' +
      card(svgDC(), "MEGA CENTRO DE DATOS", "IA en mega centros de datos", "Miles de chips, mucha energía y refrigeración. Tu pregunta viaja por internet hasta servidores de otra empresa.") +
      card(svgChip(), "CHIP DE TU CELULAR", "IA en el chip de tu celular", "El procesador de tu teléfono ya trae una unidad para redes neuronales (NPU). Corre IA pequeña, sin internet y sin enviar tus datos.") +
      '<div style="background:#0c1a30;border:1px solid #1f4a7a;border-radius:16px;padding:14px"><h3 style="margin:0 0 8px">Cómo lo hacemos distinto en CSN</h3><ul style="padding-left:20px;margin:0"><li><b>Privada:</b> lo que escribes se queda en tu teléfono, sin cuenta y sin servidores de terceros.</li><li><b>Sin internet:</b> funciona donde no hay señal, justo cuando más se necesita.</li><li><b>Especializada y revisada:</b> responde sobre ciberseguridad y redes con contenido verificado, en vez de inventar.</li><li><b>Soberana:</b> para lo más pesado usamos nodos propios, no la nube de otros.</li></ul><p style="font-size:13px;color:#9bb3d4;margin:10px 0 0">Entrenar los modelos más grandes sí exige mega centros de datos. Nuestro camino es ejecutar IA pequeña y especializada cerca de las personas, con menos dependencia, más privacidad y más control.</p></div><p style="color:#7d8ea8;font-size:13px">Chrono Shield Networks · Bogotá, Colombia</p>';
    D.body.appendChild(cont); cont.querySelector("#ia-x").onclick = cerrar;
  }
  /* toma el lugar de la página estática cuando aparece su título */
  var visto = false, tmr = 0;
  function revisar() {
    tmr = 0; var hs = D.querySelectorAll("h1,h2,h3"), vis = null, i;
    for (i = 0; i < hs.length; i++) { if (norm(hs[i].textContent) === TITULO && !hs[i].closest(".csn-ia-anim") && hs[i].getClientRects().length) { vis = hs[i]; break; } }
    if (!vis) { visto = false; return; }
    if (visto || cont) return; visto = true;
    abrir(function () {
      var n = vis, k, b, t;
      for (k = 0; n && k < 6; k++, n = n.parentElement) { var bs = n.querySelectorAll("button,[role=button],a"); for (b = 0; b < bs.length; b++) { t = (bs[b].getAttribute("aria-label") || bs[b].textContent || "").trim().toLowerCase(); if (t === "×" || t === "✕" || t === "x" || t.indexOf("cerr") === 0 || t.indexOf("close") === 0) { bs[b].click(); return; } } }
    });
  }
  function programar() { if (!tmr) tmr = setTimeout(revisar, 150); }
  function init() { new MutationObserver(programar).observe(D.body, { childList: true, subtree: true, attributes: true }); programar(); }
  G.CSNIAsvg = { dc: svgDC, chip: svgChip };
  G.CSNIA = { abrir: function () { abrir(null); }, cerrar: cerrar };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})(window);
