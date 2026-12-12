/* CSN IA · Razonador local
 * Mejora CSNBiblioteca.responder: además de las palabras clave, lee el CONTENIDO de cada
 * entrada y de los libros (window.CSN_LIBROS) y elige la que de verdad habla de lo preguntado.
 * Sin servidor, sin dependencias, offline. Si no encuentra algo mejor, deja la respuesta original. */
(function (W) {
  'use strict';
  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var STOP = {};
  ('el la los las un una unos unas de del al y o u a en por para con sin sobre que es son soy eres ser fue como cual cuales ' +
   'cuanto cuantos quien quienes donde cuando me mi mis tu tus te se lo le les su sus nos mas muy ya si no ni hay hacer hace ' +
   'puedo puedes puede dime dame quiero explicame explica cuentame decir tener tiene tienen esta este esto ese esa eso estos ' +
   'estas hola ayuda favor pregunta quisiera saber sabes conoces algo todo toda todos').split(' ')
    .forEach(function (w) { STOP[norm(w)] = 1; });
  function stem(w) {
    if (w.length > 5 && /es$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 3 && /s$/.test(w)) w = w.slice(0, -1);
    return w.slice(0, 7);
  }
  function stems(txt) {
    var seen = {}, out = [];
    norm(txt).split(' ').forEach(function (w) {
      if (w.length < 2 || STOP[w]) return;
      var s = stem(w); if (!seen[s]) { seen[s] = 1; out.push(s); }
    });
    return out;
  }
  function set(txt) { var o = {}; stems(txt).forEach(function (s) { o[s] = 1; }); return o; }

  var REPOS = [
    [/onion|mtls|warrant|cebolla/, 'Chrono-Shield-Onion'],
    [/sentinel civil|sentinel-civil|monitoreo civil/, 'Sentinel-Civil'],
    [/guardian|anomalia|acustic|\baap\b/, 'ChronoGuardians'],
    [/csn ia|esta app|f droid|fdroid|apk/, 'csn-ia-app']
  ];
  function repoExtra(pregunta, texto) {
    var q = norm(pregunta), add = [];
    REPOS.forEach(function (r) {
      var url = 'https://github.com/contactochronoshield-cyber/' + r[1];
      if (r[0].test(q) && (texto || '').indexOf(url) < 0) add.push(url);
    });
    return add.length ? '\n\n🔗 Código abierto: ' + add.join('\n') : '';
  }

  var cache = null;
  function indice() {
    var B = W.CSN_BIBLIOTECA || [], L = W.CSN_LIBROS || [], key = B.length + ':' + L.length;
    if (cache && cache.key === key) return cache;
    var docs = [], df = {};
    B.forEach(function (e) {
      docs.push({ tipo: 'bib', id: e.id, titulo: e.titulo, e: e,
        H: set((e.titulo || '') + ' ' + (e.claves || []).join(' ')), Bd: set(e.respuesta || '') });
    });
    L.forEach(function (c) {
      docs.push({ tipo: 'libro', id: c.id, titulo: c.libro, c: c,
        H: set((c.libro || '') + ' ' + (c.kw || []).join(' ')), Bd: set(c.texto || '') });
    });
    docs.forEach(function (d) {
      var all = {}; Object.keys(d.H).forEach(function (k) { all[k] = 1; }); Object.keys(d.Bd).forEach(function (k) { all[k] = 1; });
      Object.keys(all).forEach(function (k) { df[k] = (df[k] || 0) + 1; });
    });
    cache = { key: key, docs: docs, df: df, N: docs.length };
    return cache;
  }
  function idf(ix, t) { return Math.log(1 + ix.N / (ix.df[t] || 1)); }
  function cobertura(ix, d, qs) {
    var num = 0, den = 0;
    qs.forEach(function (t) { var w = idf(ix, t); den += 2 * w; num += w * (d.H[t] ? 2 : d.Bd[t] ? 1 : 0); });
    return den ? num / den : 0;
  }
  function rankear(pregunta) {
    var ix = indice(), qs = stems(pregunta);
    var r = ix.docs.map(function (d) { return { d: d, cov: cobertura(ix, d, qs) }; })
      .filter(function (x) { return x.cov > 0; })
      .sort(function (a, b) { return b.cov - a.cov; });
    return { qs: qs, r: r, ix: ix };
  }
  function extracto(texto, qs, tope) {
    tope = tope || 650;
    var fr = (texto.match(/[^.!?\n]+[.!?]*/g) || [texto]).map(function (s) { return s.trim(); }).filter(Boolean);
    var sc = fr.map(function (f, i) { var S = set(f), n = 0; qs.forEach(function (t) { if (S[t]) n++; }); return { f: f, i: i, n: n }; });
    var pick = {};
    sc.filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3)
      .forEach(function (x) { pick[x.i] = 1; });
    var len = function () { return sc.filter(function (x) { return pick[x.i]; }).reduce(function (n, x) { return n + x.f.length + 1; }, 0); };
    for (var i = 0; i < sc.length && len() < Math.min(350, tope); i++) pick[i] = 1;   // completa con el contexto
    var out = sc.filter(function (x) { return pick[x.i]; }).map(function (x) { return x.f; }).join(' ');
    return out.length > tope ? out.slice(0, tope).replace(/\s+\S*$/, '') + '…' : out;
  }
  function chipsDe(rk, excluir) {
    var out = [];
    rk.r.forEach(function (x) {
      if (out.length < 3 && x.d.tipo === 'bib' && x.d.id !== excluir && x.cov >= 0.25) out.push({ id: x.d.id, titulo: x.d.titulo });
    });
    return out;
  }

  function mejorar(pregunta, base) {
    var rk = rankear(pregunta);
    if (rk.qs.length < 2 && base && base.encontrado) { base.texto += repoExtra(pregunta, base.texto); return base; }
    var top = rk.r[0];
    var baseCov = 0;
    if (base && base.encontrado) {
      rk.r.forEach(function (x) { if (x.d.tipo === 'bib' && x.d.id === base.id) baseCov = x.cov; });
    }
    var umbral = (base && base.encontrado) ? 0.40 : 0.34;
    if (!top || top.cov < umbral) { if (base && base.encontrado) base.texto += repoExtra(pregunta, base.texto); return base; }
    if (base && base.encontrado && (top.d.id === base.id || top.cov - baseCov < 0.2)) {
      base.texto += repoExtra(pregunta, base.texto); return base;
    }
    var d = top.d, texto, rel;
    if (d.tipo === 'libro') {
      var grupo = rk.r.filter(function (x) { return x.d.tipo === 'libro' && x.cov >= top.cov - 0.06; }).slice(0, 3);
      if (grupo.length > 1) {            // pregunta general: resume varias fuentes
        texto = grupo.map(function (x) { return '• ' + extracto(x.d.c.texto, rk.qs, 330); }).join('\n\n') +
          '\n\nPregúntame por un tema o país concreto y te doy más detalle.';
      } else {
        texto = extracto(d.c.texto, rk.qs) + '\n\n📚 ' + d.c.libro + (d.c.lic ? ' (' + d.c.lic + ')' : '') +
          (d.c.repo ? '\n🔗 ' + d.c.repo : '');
      }
      rel = chipsDe(rk, null);
    } else {
      texto = d.e.respuesta + repoExtra(pregunta, d.e.respuesta);
      rel = (d.e.relacionados || []).map(function (id) {
        var e = (W.CSN_BIBLIOTECA || []).filter(function (x) { return x.id === id; })[0];
        return e ? { id: e.id, titulo: e.titulo } : null;
      }).filter(Boolean);
    }
    return { encontrado: true, id: d.id, texto: texto, relacionados: rel.length ? rel : (base ? base.relacionados : []) };
  }

  function instalar() {
    var B = W.CSNBiblioteca;
    if (!B || !B.responder) return false;
    if (B.__razonador) return true;
    var orig = B.responder;
    B.responder = function (texto) {
      var base = orig.call(B, texto);
      try { return mejorar(texto, base); } catch (e) { return base; }
    };
    B.__razonador = true;
    return true;
  }
  W.CSNRazonador = {
    instalar: instalar,
    probar: function (q) { var rk = rankear(q); return rk.r.slice(0, 5).map(function (x) { return [x.d.id, Math.round(x.cov * 100) / 100]; }); }
  };
  if (!instalar()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', instalar);
    else setTimeout(instalar, 0);
  }
})(typeof window !== 'undefined' ? window : globalThis);
