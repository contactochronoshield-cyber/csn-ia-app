/* CSN IA · Biblioteca de libros y cerebro de respuestas (es · en · pt)
 *
 * Idea: como un niño que aprende en una biblioteca, o un adulto que aprende otro idioma,
 * la IA lee LIBROS organizados en capítulos y responde con el capítulo que de verdad habla
 * de lo preguntado, en el idioma de quien pregunta, citando el libro. Si no hay un capítulo
 * que responda bien, lo dice con honestidad y ofrece los más cercanos: nunca inventa.
 *
 * Funciona sin internet y sin dependencias. Los libros se registran con CSNLibros.registrar().
 * Formato de un libro:
 *   { id, titulo:{es,en,pt}, capitulos:[ { id, t:{es,en,pt}, k:{es:[..],en:[..],pt:[..]}, x:{es,en,pt}, r:[ids] } ] }
 */
(function (W) {
  'use strict';

  /* ---------- utilidades de texto ---------- */
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s+#]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var STOP_RAW = {
    es: 'el la los las un una unos unas de del al y o u a en por para con sin sobre que es son soy eres ser fue como cual cuales cuanto cuantos quien quienes donde cuando me mi mis tu tus te se lo le les su sus nos mas muy ya si no ni hay hacer hace puedo puedes puede dime dame quiero explicame explica explicar cuentame contar decir tener tiene tienen esta este esto ese esa eso estos estas hola ayuda favor pregunta quisiera saber sabes conoces algo todo toda todos significa significado definicion entender entiendo funciona funcionan sirve sirven ejemplo ejemplos hablame dices',
    en: 'the a an is are was were be been to of and or in on for with without about what which who whom where when why how do does did can could should would will my me i you your it its this that these those please tell explain give show mean means meaning define definition understand works work example examples there here has have had not no yes any some',
    pt: 'o a os as um uma uns umas de do da dos das e ou em no na nos nas por para com sem sobre que e sao sou ser foi como qual quais quanto quantos quem onde quando me meu minha meus minhas seu sua seus suas voce ja se nao ha fazer faz posso pode diga diz quero explique explica explicar conte contar dizer ter tem tenho esta este isto esse essa isso estes estas ola ajuda favor pergunta gostaria saber sabe conhece algo tudo toda todos significa significado definicao entender funciona funcionam serve servem exemplo exemplos fale'
  };
  var STOP = {};
  Object.keys(STOP_RAW).forEach(function (l) { STOP[l] = {}; STOP_RAW[l].split(' ').forEach(function (w) { STOP[l][norm(w)] = 1; }); });

  function stem(w, l) {
    if (l === 'en') {
      if (w.length > 5 && /ies$/.test(w)) w = w.slice(0, -3) + 'y';
      else if (w.length > 5 && /(sses|ches|shes|xes)$/.test(w)) w = w.slice(0, -2);
      else if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) w = w.slice(0, -1);
      w = w.replace(/(ing|edly|ed|ly)$/, function (m) { return w.length - m.length >= 4 ? '' : m; });
    } else {
      if (w.length > 5 && /(oes|aes|ais|eis)$/.test(w)) w = w.slice(0, -3);
      else if (w.length > 5 && /ces$/.test(w)) w = w.slice(0, -3) + 'z';
      else if (w.length > 5 && /es$/.test(w)) w = w.slice(0, -2);
      else if (w.length > 3 && /s$/.test(w)) w = w.slice(0, -1);
      w = w.replace(/(cion|cao|mente|ando|endo|indo)$/, function (m) { return w.length - m.length >= 3 ? 'c' : m; });
    }
    return w.slice(0, 7);
  }
  function toks(txt, l) {
    var seen = {}, out = [];
    norm(txt).split(' ').forEach(function (w) {
      if (!w || (w.length < 2 && !/^[a-z]$/.test(w)) || STOP[l][w]) return;
      if (w.length < 2) return;
      var s = stem(w, l);
      if (!seen[s]) { seen[s] = 1; out.push(s); }
    });
    return out;
  }
  function setOf(a) { var o = {}; a.forEach(function (x) { o[x] = 1; }); return o; }

  /* ---------- detección de idioma ---------- */
  var HINT = {
    es: /\b(que|qué|como|cómo|cual|cuál|el|los|las|del|una|un|es|para|por|con|mi|tu|sobre|donde|dónde|cuando|cuándo|porque|hola|gracias|quiero|puedes|explica|dime|tengo|funciona|sirve|historia|computacion|computación)\b|[¿¡ñ]/g,
    en: /\b(the|what|how|why|which|who|is|are|does|do|can|could|should|my|me|you|your|about|tell|explain|please|thanks|hello|hi|history|work|works|mean|means|between|difference)\b/g,
    pt: /\b(o que|o|os|as|um|uma|do|da|dos|das|no|na|nos|nas|para|com|voce|você|meu|minha|sobre|onde|quando|porque|por que|olá|ola|obrigad[oa]|quero|pode|explique|diga|tenho|funciona|serve|história|historia|computação|computacao|é|são|não|nao|como funciona)\b|[ãõç]/g
  };
  var ULTIMO = 'es';
  function idioma(texto) {
    var t = String(texto || '').toLowerCase();
    if (!t.trim()) return ULTIMO;
    if (/[¿¡ñ]/.test(t)) return ULTIMO = 'es';
    if (/[ãõ]|ç/.test(t) && !/\b(the|what|how)\b/.test(t)) return ULTIMO = 'pt';
    var sc = { es: 0, en: 0, pt: 0 };
    ['es', 'en', 'pt'].forEach(function (l) { var m = t.match(HINT[l]); sc[l] = m ? m.length : 0; });
    // palabras que solo existen en un idioma
    if (/\b(voce|você|nao|não|obrigad[oa]|uma|meu|minha|sao|são|isso|tambem|também)\b/.test(t)) sc.pt += 2;
    if (/\b(usted|ustedes|nosotros|tambien|también|cuanto|cuánto|hacer|quiero|puedes)\b/.test(t)) sc.es += 2;
    if (/\b(the|what|is|are|does|how|why|between|about)\b/.test(t)) sc.en += 1;
    if (/(^|\s)o que(\s|$)|ência|(^|\s)é(\s|$)|(^|\s)(estou|fazer|preciso|tenho|esta|isso)(\s|$)/.test(t)) sc.pt += 3;
    if (/\b(um|funciona [oa]s?|se proteger|mensagens?|golpes?|arquivos?|senhas?|aplicativos?|roteador|computadores|sistema operacional|ensinar|aprender a|obrigado|bom dia|boa tarde)\b/.test(t) && !/\b(el|los|las|del)\b/.test(t)) sc.pt += 3;
    if (/(^|\s)(perdi|perdido|perdida|llego|queda|estoy|donde)(\s|$)/.test(t.normalize('NFD').replace(/[̀-ͯ]/g, ''))) sc.es += 2;
    if (/\b(lost|help|airport|station|hospital|police|where|bus|terminal|am|i m)\b/.test(t) && !/[áéíóúñ¿¡]/.test(t) && !/\b(el|la|los|las|de|del|que|donde)\b/.test(t)) sc.en += 2;
    if (/ción|(^|\s)(qué|cómo|cuál)(\s|$)/.test(t)) sc.es += 2;
    var best = 'es', max = 0;
    ['es', 'pt', 'en'].forEach(function (l) { if (sc[l] > max) { max = sc[l]; best = l; } });
    if (max === 0) return 'es';            // sin evidencia: español (público principal), nunca "pegado" al idioma anterior
    return ULTIMO = best;
  }

  /* ---------- índice de libros ---------- */
  var LIBROS = [];
  var CAPS = [];          // { libro, cap, idx:{es,en,pt} }
  var DF = { es: {}, en: {}, pt: {} };
  var LISTO = false;

  function registrar(libro) {
    if (!libro || !libro.id || !libro.capitulos) return;
    LIBROS = LIBROS.filter(function (b) { return b.id !== libro.id; });
    LIBROS.push(libro);
    LISTO = false;
  }

  function construir() {
    CAPS = []; DF = { es: {}, en: {}, pt: {} };
    LIBROS.forEach(function (b) {
      b.capitulos.forEach(function (c) {
        var e = { libro: b, cap: c, idx: {} };
        ['es', 'en', 'pt'].forEach(function (l) {
          if (!c.t || !c.t[l] || !c.x || !c.x[l]) return;
          var T = toks(c.t[l], l);
          var keys = (c.k && c.k[l]) || [];
          var KP = keys.map(function (k) { return { n: norm(k), t: toks(k, l) }; });
          var K = []; KP.forEach(function (p) { p.t.forEach(function (s) { K.push(s); }); });
          var B = toks(c.x[l], l);
          var all = setOf(T.concat(K, B));
          Object.keys(all).forEach(function (s) { DF[l][s] = (DF[l][s] || 0) + 1; });
          e.idx[l] = { T: setOf(T), K: setOf(K), B: setOf(B), KP: KP, ntok: T.length };
        });
        CAPS.push(e);
      });
    });
    LISTO = true;
  }
  function idf(s, l) { var n = CAPS.length + 1; return Math.log((n + 1) / ((DF[l][s] || 0) + 1)) + 1; }

  /* puntúa un capítulo contra la pregunta; devuelve {conf, exacta} */
  function puntuar(e, q) {
    var mejor = { conf: 0, exacta: false };
    ['es', 'en', 'pt'].forEach(function (l) {
      var ix = e.idx[l]; if (!ix) return;
      var qt = toks(q, l);
      if (!qt.length) return;
      var qn = ' ' + norm(q) + ' ';
      var total = 0, hit = 0, enClave = 0;
      qt.forEach(function (s) {
        var w = idf(s, l); total += w;
        if (ix.T[s] || ix.K[s]) { hit += w; enClave++; }
        else if (ix.B[s]) hit += w * 0.55;
      });
      var cov = total ? hit / total : 0;
      if (!enClave) cov = Math.min(cov, 0.5);          // solo cuerpo: nunca alta confianza
      // clave exacta: la frase de una clave aparece en la pregunta y cubre la mayor parte de lo preguntado
      var exacta = false;
      ix.KP.forEach(function (p) {
        if (!p.n || !p.t.length) return;
        var frase = qn.indexOf(' ' + p.n + ' ') >= 0;
        var iguales = qt.length === p.t.length && qt.every(function (s) { return p.t.indexOf(s) >= 0; });
        if ((frase && p.t.length >= qt.length * 0.6) || iguales) exacta = true;
      });
      var conf = exacta ? 1 : cov * 0.92;
      if (conf > mejor.conf) mejor = { conf: conf, exacta: exacta, l: l };
    });
    return mejor;
  }

  function buscar(texto, L) {
    if (!LISTO) construir();
    var r = CAPS.map(function (e) { var p = puntuar(e, texto); return { e: e, conf: p.conf, exacta: p.exacta }; })
      .filter(function (x) { return x.conf > 0.2; })
      .sort(function (a, b) { return b.conf - a.conf; });
    return r;
  }

  function enIdioma(obj, L) { return (obj && (obj[L] || obj.es || obj.en)) || ''; }

  function formato(item, L) {
    var c = item.e.cap, b = item.e.libro;
    var X = { es: ['Libro', 'Capítulo'], en: ['Book', 'Chapter'], pt: ['Livro', 'Capítulo'] }[L] || ['Libro', 'Capítulo'];
    var L2 = (c.x && c.x[L]) ? L : (c.x && c.x.es ? 'es' : 'en');
    var nota = (L2 !== L) ? { es: '', en: '(This chapter is only available in Spanish for now.)\n', pt: '(Este capítulo por enquanto só está em espanhol.)\n' }[L] || '' : '';
    return nota + enIdioma(c.x, L2) + '\n\n📖 ' + X[0] + ': ' + enIdioma(b.titulo, L) + ' · ' + X[1] + ': ' + enIdioma(c.t, L);
  }

  function porId(id) { for (var i = 0; i < CAPS.length; i++) if (CAPS[i].cap.id === id) return CAPS[i]; return null; }
  function relacionados(item, L) {
    return ((item.e.cap.r || []).map(porId).filter(Boolean)).slice(0, 3)
      .map(function (c) { return { id: c.cap.id, titulo: enIdioma(c.cap.t, L) }; });
  }

  /* ---------- API de libros ---------- */
  var CSNLibros = {
    registrar: registrar,
    idioma: idioma,
    buscar: function (texto, L) {
      L = L || idioma(texto);
      var r = buscar(texto, L);
      if (!r.length) return { conf: 0, L: L, cercanos: [] };
      var top = r[0];
      var seg = r[1];
      var rel = relacionados(top, L);
      if (seg && seg.conf >= top.conf - 0.06 && seg.conf >= 0.6 && seg.e.cap.id !== top.e.cap.id &&
          !rel.some(function (x) { return x.id === seg.e.cap.id; })) {
        rel.unshift({ id: seg.e.cap.id, titulo: enIdioma(seg.e.cap.t, L) });
      }
      return {
        conf: top.conf, exacta: top.exacta, L: L, texto: formato(top, L), id: top.e.cap.id,
        titulo: enIdioma(top.e.cap.t, L), relacionados: rel.slice(0, 3),
        cercanos: r.slice(0, 3).map(function (x) { return { id: x.e.cap.id, titulo: enIdioma(x.e.cap.t, L) }; })
      };
    },
    capitulo: function (id, L) {
      if (!LISTO) construir();
      var it = porId(id); if (!it) return null;
      return { texto: formato({ e: it }, L || 'es'), relacionados: relacionados({ e: it }, L || 'es'), titulo: enIdioma(it.cap.t, L || 'es') };
    },
    indice: function (L) {
      return LIBROS.map(function (b) {
        return { id: b.id, titulo: enIdioma(b.titulo, L || 'es'), capitulos: b.capitulos.map(function (c) { return { id: c.id, titulo: enIdioma(c.t, L || 'es') }; }) };
      });
    },
    estadisticas: function () {
      var n = 0; LIBROS.forEach(function (b) { n += b.capitulos.length; });
      return { libros: LIBROS.length, capitulos: n };
    },
    _norm: norm, _toks: toks
  };
  W.CSNLibros = CSNLibros;
  if (W.CSN_LIBROS3_PENDIENTES) { W.CSN_LIBROS3_PENDIENTES.forEach(registrar); W.CSN_LIBROS3_PENDIENTES = null; }
})(typeof window !== 'undefined' ? window : globalThis);
