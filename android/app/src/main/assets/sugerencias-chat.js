/* Sugerencias del chat CSN: cuando la biblioteca no tiene una respuesta exacta, en vez de un callejón sin salida
   propone los 3 temas más parecidos (calculados en el teléfono) para tocar y leer. No inventa respuestas. */
(function (G) {
  "use strict";
  var D = G.document; if (!D) return;
  var STOP = {}; "el la los las un una unos unas de del al que y o a en es me te se con por para como su mi tu lo le les mas muy ya si no sobre entre este esta esto eso ese que cual cuales quiero quiere puedo puede hay son soy eres ser tengo tiene hacer hace dime dame explica explicame nuevo nueva nuevos nuevas onda cosas cosa".split(" ").forEach(function (w) { STOP[w] = 1; });
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim(); }
  function toks(s) { return norm(s).split(" ").filter(function (t) { return t.length > 2 && !STOP[t]; }).map(function (t) { return t.length > 4 ? t.replace(/(es|s)$/, "") : t; }); }
  var idx = null, nIdx = -1;
  function construir() {
    var B = G.CSN_BIBLIOTECA || []; if (idx && nIdx === B.length) return idx; nIdx = B.length;
    var df = {}, docs = B.map(function (e) { var set = {}; toks((e.titulo || "") + " " + (e.claves || []).join(" ")).forEach(function (t) { set[t] = 1; }); Object.keys(set).forEach(function (t) { df[t] = (df[t] || 0) + 1; }); return { e: e, set: set }; });
    idx = { docs: docs, df: df, n: B.length }; return idx;
  }
  function sugerir(q, max) {
    var I = construir(), qt = toks(q), out = [];
    if (!qt.length) return out;
    I.docs.forEach(function (d) { var s = 0; qt.forEach(function (t) { if (d.set[t]) s += Math.log(1 + I.n / (I.df[t] || 1)); }); if (s > 0) out.push([s / Math.sqrt(Object.keys(d.set).length + 3), d.e]); });
    out.sort(function (a, b) { return b[0] - a[0]; });
    return out.filter(function (x) { return x[0] > .55; }).slice(0, max || 3).map(function (x) { return x[1]; });
  }
  G.CSNSugerencias = { sugerir: sugerir };
  var RE = /^\s*(no entend[ií] bien|eso se sale de lo que puedo responder|eso todav[ií]a no lo tengo|no tengo una respuesta)/i;
  function mostrar(t) { if (typeof G.add === "function") { G.add(t, "bot"); return; } var M = D.getElementById("msgs"); if (!M) return; var d = D.createElement("div"); d.className = "m bot"; d.style.whiteSpace = "pre-wrap"; d.textContent = t; M.appendChild(d); M.scrollTop = M.scrollHeight; }
  function procesar(nodo) {
    if (!nodo || nodo.nodeType !== 1 || nodo.getAttribute("data-sug")) return;
    if (!(nodo.className || "").toString().match(/\bbot\b/) || !RE.test(nodo.textContent || "")) return;
    nodo.setAttribute("data-sug", "1");
    var q = "", p = nodo.previousElementSibling; while (p) { if ((p.className || "").toString().match(/\busr\b/)) { q = p.textContent; break; } p = p.previousElementSibling; }
    var S = sugerir(q, 3);
    nodo.textContent = S.length ? "No tengo una respuesta exacta para eso, pero puede que te sirva alguno de estos temas. Toca el que más se parezca:" : "Eso todavía no está en mi biblioteca. Intenta con otras palabras, o pregúntame por redes privadas, antenas 4G/5G/6G, Wi-Fi, estafas, QR o cifrado.";
    if (!S.length) return;
    var box = D.createElement("div"); box.style.cssText = "margin-top:8px;display:flex;flex-direction:column;gap:6px";
    S.forEach(function (e) { var b = D.createElement("button"); b.type = "button"; b.textContent = e.titulo || e.id; b.style.cssText = "display:block;width:100%;box-sizing:border-box;text-align:left;white-space:normal;overflow-wrap:anywhere;line-height:1.4;background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;font-size:13px;cursor:pointer"; b.onclick = function () { mostrar(e.respuesta || ""); }; box.appendChild(b); });
    nodo.appendChild(box);
  }
  function init() {
    var M = D.getElementById("msgs"); if (!M) { setTimeout(init, 800); return; }
    new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, procesar); if (m.type === "characterData") procesar(m.target.parentNode); }); }).observe(M, { childList: true });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})(window);
