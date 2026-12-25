/* Cubo de llaves CSN: genera una clave AES-256 mezclando gestos, sensores y tiempo con el generador seguro del sistema.
   Cifra y descifra textos y archivos sin internet. La clave nunca sale del teléfono ni se guarda sola. */
(function (G) {
  "use strict";
  var enc = new TextEncoder();
  function sub() { return G.crypto && G.crypto.subtle; }
  function hex(b) { return Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function deHex(s) { s = (s || "").replace(/\s+/g, ""); if (!/^[0-9a-fA-F]{64}$/.test(s)) throw new Error("La clave debe tener 64 caracteres hexadecimales"); var o = new Uint8Array(32); for (var i = 0; i < 32; i++) o[i] = parseInt(s.substr(i * 2, 2), 16); return o; }
  function b64(u) { var s = ""; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function deB64(t) { var s = atob(t), o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; }
  function cat(a, b) { var o = new Uint8Array(a.length + b.length); o.set(a, 0); o.set(b, a.length); return o; }
  /* Piscina de entropía: hash encadenado de las muestras. La clave final SIEMPRE incluye 32 bytes del CSPRNG del sistema. */
  function Piscina() { this.h = new Uint8Array(32); this.buf = []; this.n = 0; this.util = 0; this.ult = ""; }
  Piscina.prototype.agregar = function (txt) { if (txt === this.ult) return; this.ult = txt; this.util++; this.buf.push(txt); this.n++; };
  Piscina.prototype.mezclar = async function () { var d = enc.encode(this.buf.join("|") + "@" + performance.now()); this.buf = []; this.h = new Uint8Array(await sub().digest("SHA-256", cat(this.h, d))); };
  Piscina.prototype.bitsEstimados = function () { return Math.min(256, Math.floor(this.util * .6)); };
  async function derivarClave(piscinaHash) { var sist = G.crypto.getRandomValues(new Uint8Array(32)); return new Uint8Array(await sub().digest("SHA-256", cat(cat(enc.encode("CSN-CUBO-v1"), piscinaHash), sist))); }
  async function claveAES(raw) { return sub().importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]); }
  async function cifrarBytes(raw, datos) { var iv = G.crypto.getRandomValues(new Uint8Array(12)), k = await claveAES(raw), ct = new Uint8Array(await sub().encrypt({ name: "AES-GCM", iv: iv }, k, datos)); return cat(iv, ct); }
  async function descifrarBytes(raw, paquete) { var iv = paquete.subarray(0, 12), k = await claveAES(raw); return new Uint8Array(await sub().decrypt({ name: "AES-GCM", iv: iv }, k, paquete.subarray(12))); }
  async function cifrarTexto(raw, t) { return "CSN1." + b64(await cifrarBytes(raw, enc.encode(t))); }
  async function descifrarTexto(raw, s) { s = (s || "").trim(); if (s.indexOf("CSN1.") !== 0) throw new Error("No es un mensaje CSN1"); return new TextDecoder().decode(await descifrarBytes(raw, deB64(s.slice(5)))); }
  G.CSNCriptoNucleo = { Piscina: Piscina, derivarClave: derivarClave, cifrarTexto: cifrarTexto, descifrarTexto: descifrarTexto, cifrarBytes: cifrarBytes, descifrarBytes: descifrarBytes, hex: hex, deHex: deHex };
  var D = G.document; if (!D) return;
  var cont = null, piscina = null, clave = null, rx = 20, ry = -25, escuchas = [], tmr = 0;
  function cerrar() { escuchas.forEach(function (e) { e[0].removeEventListener(e[1], e[2]); }); escuchas = []; clearInterval(tmr); if (cont && cont.parentNode) cont.parentNode.removeChild(cont); cont = null; clave = null; piscina = null; }
  function esc(t, tipo, f) { G.addEventListener(t, f); escuchas.push([G, t, f]); }
  function descargar(nombre, bytes) { var a = D.createElement("a"), u = URL.createObjectURL(new Blob([bytes])); a.href = u; a.download = nombre; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 800); }
  function abrir() {
    cerrar(); piscina = new Piscina();
    cont = D.createElement("div"); cont.style.cssText = "position:fixed;inset:0;background:#0a1220;color:#e8eef7;z-index:99996;overflow:auto;font:15px/1.45 sans-serif;padding:12px";
    var css = "<style>.cc button{background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:9px 12px;margin:3px;font-size:14px}.cc textarea,.cc input[type=text]{width:100%;box-sizing:border-box;background:#0c1a30;color:#fff;border:1px solid #2a4468;border-radius:10px;padding:8px;font:13px monospace}.cc .cu{width:120px;height:120px;margin:26px auto;perspective:500px;touch-action:none}.cc .cb{width:120px;height:120px;position:relative;transform-style:preserve-3d}.cc .cf{position:absolute;width:120px;height:120px;border:2px solid #4aa3ff;background:rgba(22,54,95,.55);display:flex;align-items:center;justify-content:center;font-size:34px;color:#fff}.cc .bar{height:10px;background:#12304f;border-radius:6px;overflow:hidden}.cc .bar i{display:block;height:100%;width:0;background:#37d67a}.cc .n{font-size:12px;opacity:.75}</style>";
    cont.className = "cc"; cont.innerHTML = css + '<button id="cc-x" style="float:right">Cerrar ✕</button><h2 style="margin:6px 0">Cubo de llaves</h2><p style="margin:2px 0">Mueve el cubo con el dedo y el teléfono. Cada gesto, giro y tiempo mezcla entropía. La clave final también usa el generador seguro del sistema.</p>' +
      '<div class="cu" id="cc-cu"><div class="cb" id="cc-cb">' + ["front", "back", "right", "left", "top", "bottom"].map(function (f, i) { var tr = ["translateZ(60px)", "rotateY(180deg) translateZ(60px)", "rotateY(90deg) translateZ(60px)", "rotateY(-90deg) translateZ(60px)", "rotateX(90deg) translateZ(60px)", "rotateX(-90deg) translateZ(60px)"][i]; return '<div class="cf" style="transform:' + tr + '">' + (i === 0 ? "∞" : "") + "</div>"; }).join("") + '</div></div>' +
      '<div class="bar"><i id="cc-bar"></i></div><p class="n" id="cc-est">Entropía recogida: 0%</p><div><button id="cc-gen" disabled>Generar clave</button></div>' +
      '<div id="cc-pan" style="display:none"><p class="n">Tu clave (guárdala tú; la app no la guarda):</p><input type="text" id="cc-k" readonly><div><button id="cc-cp">Copiar clave</button></div><h3>Texto</h3><textarea id="cc-t" rows="3" placeholder="Texto o mensaje CSN1."></textarea><div><button id="cc-ct">Cifrar texto</button><button id="cc-dt">Descifrar texto</button></div><h3>Archivo</h3><input type="file" id="cc-f"><div><button id="cc-cf">Cifrar archivo</button><button id="cc-df">Descifrar archivo</button></div><p class="n" id="cc-m"></p></div>' +
      '<h3>Usar una clave que ya tienes</h3><input type="text" id="cc-imp" placeholder="64 caracteres hexadecimales"><div><button id="cc-ui">Usar esta clave</button></div>' +
      '<p class="n">Cifrado AES-256-GCM en tu teléfono, sin internet. Quien tenga la clave puede descifrar: compártela por un canal distinto al del mensaje. Si la pierdes, no hay forma de recuperar los datos.</p>';
    D.body.appendChild(cont);
    var cb = cont.querySelector("#cc-cb"), bar = cont.querySelector("#cc-bar"), est = cont.querySelector("#cc-est"), gen = cont.querySelector("#cc-gen"), pan = cont.querySelector("#cc-pan"), msg = cont.querySelector("#cc-m");
    function giro() { cb.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)"; } giro();
    function progreso() { var b = piscina.bitsEstimados(), p = Math.round(b / 256 * 100); bar.style.width = p + "%"; est.textContent = "Entropía recogida: " + p + "%"; gen.disabled = b < 256; }
    var cu = cont.querySelector("#cc-cu"), drag = false, lx = 0, ly = 0;
    cu.addEventListener("pointerdown", function (e) { drag = true; lx = e.clientX; ly = e.clientY; cu.setPointerCapture(e.pointerId); });
    cu.addEventListener("pointerup", function () { drag = false; });
    cu.addEventListener("pointermove", function (e) { if (!drag) return; ry += (e.clientX - lx) * .6; rx -= (e.clientY - ly) * .6; lx = e.clientX; ly = e.clientY; giro(); piscina.agregar("p" + e.clientX + "," + e.clientY + "," + Math.round(performance.now() * 1000) + "," + (e.pressure || 0)); progreso(); });
    esc("devicemotion", 0, function (e) { var a = e.accelerationIncludingGravity || {}, r = e.rotationRate || {}; piscina.agregar("m" + (a.x || 0).toFixed(4) + "," + (a.y || 0).toFixed(4) + "," + (a.z || 0).toFixed(4) + "," + (r.alpha || 0).toFixed(3) + "," + (r.beta || 0).toFixed(3) + "," + Math.round(performance.now() * 1000)); progreso(); });
    esc("deviceorientation", 0, function (e) { piscina.agregar("o" + (e.alpha || 0).toFixed(3) + "," + (e.beta || 0).toFixed(3) + "," + (e.gamma || 0).toFixed(3)); });
    tmr = setInterval(function () { piscina.mezclar(); }, 400);
    cont.querySelector("#cc-x").onclick = cerrar;
    function mostrar() { cont.querySelector("#cc-k").value = hex(clave); pan.style.display = "block"; }
    gen.onclick = async function () { try { await piscina.mezclar(); clave = await derivarClave(piscina.h); mostrar(); msg.textContent = "Clave generada."; } catch (e) { msg.textContent = "Error: " + e.message; pan.style.display = "block"; } };
    cont.querySelector("#cc-ui").onclick = function () { try { clave = deHex(cont.querySelector("#cc-imp").value); mostrar(); msg.textContent = "Clave cargada."; } catch (e) { msg.textContent = e.message; pan.style.display = "block"; } };
    cont.querySelector("#cc-cp").onclick = function () { var k = cont.querySelector("#cc-k"); k.select(); try { (G.navigator.clipboard && G.navigator.clipboard.writeText(k.value)) || D.execCommand("copy"); msg.textContent = "Clave copiada."; } catch (e) { msg.textContent = "Selecciónala y cópiala a mano."; } };
    var ta = cont.querySelector("#cc-t");
    cont.querySelector("#cc-ct").onclick = async function () { if (!sub()) { msg.textContent = "Este dispositivo no permite cifrado seguro aquí."; return; } try { ta.value = await cifrarTexto(clave, ta.value); msg.textContent = "Texto cifrado."; } catch (e) { msg.textContent = "Error: " + e.message; } };
    cont.querySelector("#cc-dt").onclick = async function () { try { ta.value = await descifrarTexto(clave, ta.value); msg.textContent = "Texto descifrado."; } catch (e) { msg.textContent = "No se pudo descifrar: clave equivocada o mensaje alterado."; } };
    function leerArchivo(cb2) { var f = cont.querySelector("#cc-f").files[0]; if (!f) { msg.textContent = "Elige un archivo."; return; } var r = new FileReader(); r.onload = function () { cb2(f, new Uint8Array(r.result)); }; r.readAsArrayBuffer(f); }
    cont.querySelector("#cc-cf").onclick = function () { leerArchivo(async function (f, b) { try { descargar(f.name + ".csn", await cifrarBytes(clave, b)); msg.textContent = "Archivo cifrado descargado (.csn)."; } catch (e) { msg.textContent = "Error: " + e.message; } }); };
    cont.querySelector("#cc-df").onclick = function () { leerArchivo(async function (f, b) { try { descargar(f.name.replace(/\.csn$/, "") + ".descifrado", await descifrarBytes(clave, b)); msg.textContent = "Archivo descifrado descargado."; } catch (e) { msg.textContent = "No se pudo descifrar: clave equivocada o archivo alterado."; } }); };
  }
  G.CSNCripto = { abrir: abrir, cerrar: cerrar };
})(typeof window !== "undefined" ? window : globalThis);
