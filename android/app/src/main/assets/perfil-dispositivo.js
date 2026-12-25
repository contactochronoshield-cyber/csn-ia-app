/* Perfil del dispositivo CSN: lee en el propio teléfono qué puede correr (memoria, núcleos, GPU, WebGPU, velocidad, batería, espacio)
   y decide el nivel de IA recomendado. Todo ocurre localmente: nada se envía ni se guarda fuera del teléfono. */
(function (G) {
  "use strict";
  var SIMD = [0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11];
  function clasificar(p) {
    var pts = 0, r = [];
    var mem = p.memoriaGB; if (mem == null) mem = p.nucleos >= 8 ? 4 : (p.nucleos >= 6 ? 3 : 2);
    if (mem >= 5.5) pts += 3; else if (mem >= 3.5) pts += 2; else if (mem >= 1.8) pts += 1; else pts -= 1;
    if (p.nucleos >= 8) pts += 2; else if (p.nucleos >= 6) pts += 1; else if (p.nucleos <= 2) pts -= 1;
    if (p.bench != null) { if (p.bench >= 60000) pts += 2; else if (p.bench >= 25000) pts += 1; else if (p.bench < 8000) pts -= 1; }
    if (p.webgpu) pts += 2; else if (p.webgl2) pts += 1;
    if (p.simd) pts += 1;
    if (p.npu && p.npu.probable) pts += 1;
    if (p.arm64 === false) pts -= 2;
    if (p.android != null) { if (p.android >= 12) pts += 1; else if (p.android < 8) pts -= 1; }
    var nivel = pts >= 8 ? "avanzado" : pts >= 5 ? "medio" : pts >= 2 ? "basico" : "antiguo";
    var rec = { avanzado: "Tu teléfono puede estrenar IA local con aceleración (modelo pequeño cuantizado) además de la biblioteca de CSN.", medio: "Recomendado: biblioteca CSN + modelo muy pequeño en CPU cuando esté disponible. Respuestas más lentas pero privadas.", basico: "Recomendado: biblioteca CSN y razonamiento por reglas. Sin modelo grande, para cuidar batería y memoria.", antiguo: "Modo ligero: respuestas de la biblioteca CSN, animaciones reducidas. Funciona sin internet y gasta poco." }[nivel];
    return { nivel: nivel, puntos: pts, recomendacion: rec, ligero: nivel === "antiguo" || nivel === "basico" };
  }
  G.CSNPerfilLogica = { clasificar: clasificar };
  var D = G.document; if (!D) return;
  function bench() { var t = performance.now(), n = 0, x = 1.0001; while (performance.now() - t < 120) { for (var i = 0; i < 2000; i++) x = Math.sqrt(x * 1.0000001 + i); n += 2000; } return Math.round(n / (performance.now() - t) * 10) / 10 * 1 | 0; }
  function gpu() { try { var c = D.createElement("canvas"), g = c.getContext("webgl2") || c.getContext("webgl"); if (!g) return { webgl2: false, gpu: "No disponible" }; var e = g.getExtension("WEBGL_debug_renderer_info"); return { webgl2: !!c.getContext && g instanceof G.WebGL2RenderingContext, gpu: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : "(oculto por el sistema)" }; } catch (e) { return { webgl2: false, gpu: "No disponible" }; } }
  async function medir() {
    var ua = G.navigator.userAgent || "", m = /Android\s([\d.]+)/.exec(ua), g = gpu(), p = { memoriaGB: G.navigator.deviceMemory || null, nucleos: G.navigator.hardwareConcurrency || 2, android: m ? parseFloat(m[1]) : null, webgpu: !!G.navigator.gpu, webgl2: g.webgl2, gpu: g.gpu, simd: false, hilos: typeof SharedArrayBuffer !== "undefined", bench: bench(), pantalla: G.screen.width + "×" + G.screen.height + " @" + (G.devicePixelRatio || 1) + "x", red: (G.navigator.connection && G.navigator.connection.effectiveType) || "desconocida", bateria: null, cargando: null, espacioLibreMB: null };
    try { p.simd = G.WebAssembly.validate(new Uint8Array(SIMD)); } catch (e) {}
    try { if (G.navigator.getBattery) { var b = await G.navigator.getBattery(); p.bateria = Math.round(b.level * 100); p.cargando = b.charging; } } catch (e) {}
    try { if (G.navigator.storage && G.navigator.storage.estimate) { var s = await G.navigator.storage.estimate(); p.espacioLibreMB = Math.round((s.quota - s.usage) / 1048576); } } catch (e) {}
    try { if (G.CSNDevice && typeof G.CSNDevice.info === "function") { var d = JSON.parse(G.CSNDevice.info()); p.nativo = true; if (d.ramMB) p.memoriaGB = Math.round(d.ramMB / 102.4) / 10; if (d.abis) p.arm64 = d.abis.indexOf("arm64-v8a") >= 0; if (d.sdk) p.android = d.sdk; p.npu = d.npu; p.soc = ((d.socManufacturer || "") + " " + (d.socModel || "")).trim() || d.hardware || ""; p.lowRam = d.lowRam; } } catch (e) {}
    var c = clasificar(p); p.nivel = c.nivel; p.puntos = c.puntos; p.recomendacion = c.recomendacion; p.ligero = c.ligero;
    try { G.localStorage.setItem("csn_perfil", JSON.stringify(p)); } catch (e) {}
    G.CSN_LITE = p.ligero; return p;
  }
  var cont = null;
  function cerrar() { if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; }
  async function abrir() {
    cerrar(); cont = D.createElement("div"); cont.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99996;overflow:auto;font:15px/1.45 sans-serif;padding:12px";
    cont.innerHTML = '<button id="pd-x" style="float:right;background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:8px 12px">Cerrar ✕</button><h2 style="margin:6px 0">Tu teléfono y la IA</h2><p id="pd-c" style="color:#9bb3d4">Midiendo…</p>'; D.body.appendChild(cont); cont.querySelector("#pd-x").onclick = cerrar;
    var p = await medir(); if (!cont) return;
    var fila = function (a, b) { return '<tr><td style="padding:4px 8px 4px 0;color:#9bb3d4">' + a + '</td><td style="padding:4px 0">' + b + "</td></tr>"; }, si = function (v) { return v ? "Sí" : "No"; };
    var color = { avanzado: "#37d67a", medio: "#7cb342", basico: "#fdd835", antiguo: "#fb8c00" }[p.nivel];
    cont.querySelector("#pd-c").outerHTML = '<div style="background:#0c1a30;border:1px solid ' + color + ';border-radius:14px;padding:12px;margin:8px 0"><div style="font:bold 12px sans-serif;letter-spacing:.1em;color:' + color + '">NIVEL ' + p.nivel.toUpperCase() + '</div><p style="margin:6px 0 0">' + p.recomendacion + '</p></div><table style="font-size:14px;border-collapse:collapse;color:#e8eef7">' +
      fila("Memoria RAM (aprox.)", p.memoriaGB ? p.memoriaGB + " GB" : "No informada") + fila("Núcleos de CPU", p.nucleos) + (p.nativo ? fila("Chip", p.soc || "No informado") + fila("NPU (estimada)", p.npu && p.npu.probable ? p.npu.familia + " · " + p.npu.acelerador : (p.npu && p.npu.familia !== "Desconocida" ? p.npu.familia + " · " + p.npu.acelerador : "No identificada")) + fila("64 bits (arm64)", p.arm64 ? "Sí" : "No") : "") + fila("Android", p.android || "—") + fila("GPU", p.gpu) + fila("WebGPU (IA acelerada)", si(p.webgpu)) + fila("WebAssembly SIMD", si(p.simd)) + fila("Velocidad (prueba breve)", p.bench) + fila("Pantalla", p.pantalla) + fila("Batería", p.bateria == null ? "No informada" : p.bateria + "%" + (p.cargando ? " (cargando)" : "")) + fila("Espacio disponible", p.espacioLibreMB == null ? "—" : p.espacioLibreMB + " MB") + "</table>" +
      '<p style="font-size:13px;color:#9bb3d4">Soberanía: esta medición ocurre solo en tu teléfono. No se envía ni se comparte; se guarda únicamente aquí para adaptar la app. En equipos de nivel básico o antiguo, CSN IA reduce animaciones y usa respuestas ligeras para cuidar batería y memoria.</p><button id="pd-cp" style="background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:9px 12px">Copiar informe (tú decides si lo compartes)</button>';
    cont.querySelector("#pd-cp").onclick = function () { try { G.navigator.clipboard.writeText(JSON.stringify(p, null, 1)); cont.querySelector("#pd-cp").textContent = "Copiado"; } catch (e) {} };
  }
  G.CSNPerfil = { abrir: abrir, medir: medir };
  try { var g0 = JSON.parse(G.localStorage.getItem("csn_perfil") || "null"); if (g0 && g0.ligero != null) G.CSN_LITE = g0.ligero; } catch (e) {}
  setTimeout(function () { medir().catch(function () {}); }, 1500);
})(typeof window !== "undefined" ? window : globalThis);
