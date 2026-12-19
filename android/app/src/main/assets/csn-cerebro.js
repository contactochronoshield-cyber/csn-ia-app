/* CSN IA · Cerebro (enrutador de respuestas) — es · en · pt
 * Orden: 1) Libros (capítulo que de verdad habla del tema)  2) biblioteca curada vieja SOLO si se valida
 *        3) conversación (saludos, nombre, retos…)           4) respuesta honesta con temas cercanos: nunca inventa.
 * Debe cargarse después de biblioteca-idiomas.js y antes de escudo-mensajes.js.
 */
(function (W) {
  'use strict';
  var Lib = W.CSNLibros;
  if (!Lib || typeof W.localAsk !== 'function') return;
  var norm = Lib._norm, toks = Lib._toks;
  var MAIL = 'contactochronoshield@gmail.com';

  var TXT = {
    es: {
      no: 'No encontré en mi biblioteca una respuesta segura para eso, y prefiero no inventarla. 📚\n\nPuedes reformular con otras palabras o elegir un tema cercano. Funciono sin internet con libros de computación, programación, redes y ciberseguridad, y sigo creciendo.',
      cerca: 'Temas cercanos:', libros: 'Ver los libros', enviar: '✉️ Enviar esta pregunta a CSN para que la agreguemos',
      asunto: 'Pregunta para la biblioteca de CSN IA', cuerpo: 'Hola CSN, mi pregunta no tuvo respuesta en la app:\n\n',
      indice: 'Libros de la biblioteca:', cap: 'Capítulos'
    },
    en: {
      no: 'I could not find a reliable answer in my library, and I would rather not make one up. 📚\n\nTry rephrasing, or pick a nearby topic. I work offline with books on computing, programming, networking and cybersecurity, and I keep growing.',
      cerca: 'Nearby topics:', libros: 'See the books', enviar: '✉️ Send this question to CSN so we add it',
      asunto: 'Question for the CSN AI library', cuerpo: 'Hi CSN, my question had no answer in the app:\n\n',
      indice: 'Books in the library:', cap: 'Chapters'
    },
    pt: {
      no: 'Não encontrei na minha biblioteca uma resposta segura para isso, e prefiro não inventar. 📚\n\nTente reformular com outras palavras ou escolha um tema próximo. Funciono offline com livros de computação, programação, redes e cibersegurança, e continuo crescendo.',
      cerca: 'Temas próximos:', libros: 'Ver os livros', enviar: '✉️ Enviar esta pergunta à CSN para adicionarmos',
      asunto: 'Pergunta para a biblioteca da CSN IA', cuerpo: 'Olá CSN, minha pergunta não teve resposta no app:\n\n',
      indice: 'Livros da biblioteca:', cap: 'Capítulos'
    }
  };

  /* ---------- UI ---------- */
  var ESTILO = 'border:1px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:999px;padding:8px 14px;font-size:14px;cursor:pointer;text-align:left';
  function caja() {
    var M = document.getElementById('msgs'); if (!M) return null;
    var box = document.createElement('div');
    box.className = 'csn-chips';
    box.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px';
    return { M: M, box: box };
  }
  function boton(box, txt, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.style.cssText = ESTILO;
    b.onclick = function () { try { box.remove(); } catch (e) {} fn(); };
    box.appendChild(b);
  }
  function mostrar(box, M) { if (box.childNodes.length) { M.appendChild(box); M.scrollTop = M.scrollHeight; } }
  function abrirCapitulo(id, titulo, L) {
    W.add(titulo, 'usr');
    setTimeout(function () {
      var c = Lib.capitulo(id, L); if (!c) return;
      W.add(c.texto, 'bot'); chipsRel(c.relacionados, L);
    }, 150);
  }
  function chipsRel(lista, L) {
    if (!lista || !lista.length) return;
    var o = caja(); if (!o) return;
    lista.forEach(function (c) { boton(o.box, c.titulo, function () { abrirCapitulo(c.id, c.titulo, L); }); });
    mostrar(o.box, o.M);
  }
  function mostrarIndice(L) {
    W.add(TXT[L].indice, 'bot');
    var o = caja(); if (!o) return;
    Lib.indice(L).forEach(function (b) {
      boton(o.box, '📘 ' + b.titulo, function () {
        W.add(b.titulo, 'usr');
        setTimeout(function () {
          W.add(TXT[L].cap + ':\n• ' + b.capitulos.map(function (c) { return c.titulo; }).join('\n• '), 'bot');
          var o2 = caja(); if (!o2) return;
          b.capitulos.slice(0, 8).forEach(function (c) { boton(o2.box, c.titulo, function () { abrirCapitulo(c.id, c.titulo, L); }); });
          mostrar(o2.box, o2.M);
        }, 150);
      });
    });
    mostrar(o.box, o.M);
  }
  function fallback(t, L, cercanos) {
    var o = caja(); if (!o) return;
    (cercanos || []).slice(0, 3).forEach(function (c) { boton(o.box, c.titulo, function () { abrirCapitulo(c.id, c.titulo, L); }); });
    boton(o.box, '📚 ' + TXT[L].libros, function () { mostrarIndice(L); });
    var a = document.createElement('a');
    a.textContent = TXT[L].enviar; a.style.cssText = ESTILO + ';text-decoration:none;display:inline-block';
    a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(TXT[L].asunto) + '&body=' + encodeURIComponent(TXT[L].cuerpo + t);
    o.box.appendChild(a);
    mostrar(o.box, o.M);
  }

  /* ---------- validación de la biblioteca curada vieja (español) ---------- */
  function validada(t, res) {
    if (!res || !res.encontrado) return false;
    var e = (W.CSN_BIBLIOTECA || []).filter(function (x) { return x.id === res.id; })[0];
    if (!e) return false;
    var qt = toks(t, 'es'); if (!qt.length) return false;
    var qn = ' ' + norm(t) + ' ';
    var ok = false, vocab = {};
    (e.claves || []).forEach(function (k) {
      var kn = norm(k);
      var kt = toks(k, 'es'); kt.forEach(function (s) { vocab[s] = 1; });
      if (kn.length >= 3 && qn.indexOf(' ' + kn + ' ') >= 0 && kt.length >= qt.length * 0.6) ok = true;
    });
    if (ok) return true;
    toks(e.titulo || '', 'es').forEach(function (s) { vocab[s] = 1; });
    var hit = qt.filter(function (s) { return vocab[s]; }).length;
    return (qt.length >= 2 || (qt[0] && qt[0].length >= 3)) && hit / qt.length >= 0.75;
  }

  /* ---------- decisión ---------- */
  var UMBRAL = 0.75;
  function esCharla(t) {
    var n = norm(t), p = n ? n.split(' ').length : 0;
    return p <= 4 && /^(hola|buenas|buenos|hey|hi|hello|ola|oi|ola|gracias|thanks|thank|obrigad|ayuda|help|ajuda|menu|inicio|quien eres|who are you|quem e voce|adios|bye|tchau|chao)/.test(n);
  }
  var ESPECIAL = /^(mi perfil|ver mi perfil|mis datos|mi progreso|borrar mi nombre|olvidar mi nombre|eliminar mi nombre|reto diario|reto de hoy|chrono security quest|security quest|quest|diagnostico de red|diagnostico de conexion|estado de mi red|estado de conexion)$|mi nombre es|me llamo|soy [a-z]+$|diagnostico|consejo|juego|jugar|estafa o real|repo|github|control remoto|acceso remoto|\b(libros|biblioteca|books|library|livros)\b/;
  var pendiente = null;

  function decidir(t) {
    var L = Lib.idioma(t);
    var b = Lib.buscar(t, L);
    if (b && b.conf >= UMBRAL) return { tipo: 'libro', L: L, b: b };
    return { tipo: 'otro', L: L, b: b };
  }

  /* Charla corta: responde con calidez en el idioma de la persona y la lleva a lo útil */
  var CH = [
    [/^(bien|muy bien|todo bien|excelente|estoy bien|bien gracias|bien y tu|bien y usted|super)\b/, { es: '¡Qué bueno saberlo! 😊 Yo, con ganas de ayudarte. ¿Qué quieres aprender hoy: programación, redes o ciberseguridad?', en: 'Great to hear! 😊 I am ready to help. What do you want to learn today: programming, networking or cybersecurity?', pt: 'Que bom saber! 😊 Estou pronto para ajudar. O que você quer aprender hoje: programação, redes ou cibersegurança?' }],
    [/^(i m fine|im fine|i am fine|fine|good|great|i m good|doing well|i m great)\b/, null],
    [/^(tudo bem|tudo bom|estou bem|to bem|beleza|otimo|legal)\b/, null],
    [/^((ja|je|ji|ha|he|rs)+a?|k{3,}|lol|xd+)$/, { es: '😄 ¿Seguimos? Pregúntame lo que quieras de programación, redes o ciberseguridad.', en: '😄 Shall we continue? Ask me anything about programming, networking or cybersecurity.', pt: '😄 Vamos continuar? Pergunte o que quiser sobre programação, redes ou cibersegurança.' }],
    [/^(que tal|how are you|how are you doing|como vai|tudo certo|como andas|como va)\b/, { es: '¡Muy bien, gracias! ¿Y tú? Cuéntame qué quieres aprender o resolver hoy.', en: 'Doing great, thanks! And you? Tell me what you want to learn or solve today.', pt: 'Muito bem, obrigado! E você? Conte o que quer aprender ou resolver hoje.' }]
  ];
  var CH_EN = { es: null };
  function charlaCorta(t) {
    var n = norm(t); if (!n || n.split(' ').length > 6) return null;
    var L = Lib.idioma(t);
    if (/\b(voce|tudo|obrigad|beleza|otimo)\b/.test(n) || /você/.test(t.toLowerCase())) L = 'pt';
    else if (/^(i m|im|i am|fine|good|great|doing|how are)\b/.test(n)) L = 'en';
    for (var i = 0; i < CH.length; i++) if (CH[i][0].test(n)) {
      var r = CH[i][1] || CH[0][1]; if (!CH[i][1]) r = (i === 1 ? CH[0][1] : CH[0][1]);
      return { L: L, texto: (CH[i][1] || CH[0][1])[L] };
    }
    return null;
  }
  var prevLocal = W.localAsk;
  W.localAsk = function (t) {
    var d;
    try { d = decidir(t); } catch (e) { return prevLocal.apply(this, arguments); }
    var n = norm(t);
    var cc = charlaCorta(t);
    if (cc) { setTimeout(function () { W.add(cc.texto, 'bot'); }, 180); return; }
    if (/^(libros|biblioteca|books|library|livros|ver los libros|ver libros)$/.test(n)) {
      setTimeout(function () { mostrarIndice(d.L); }, 150); return;
    }
    if (d.tipo === 'libro') {
      setTimeout(function () { W.add(d.b.texto, 'bot'); chipsRel(d.b.relacionados, d.L); }, 180);
      return;
    }
    if (d.L !== 'es' && !esCharla(t) && !ESPECIAL.test(n)) {
      var ri = null;
      try { ri = W.CSNIdiomas && W.CSNIdiomas.responder(t, d.L); } catch (e) { ri = null; }
      if (!(ri && ri.encontrado)) {
        setTimeout(function () { W.add(TXT[d.L].no, 'bot'); fallback(t, d.L, d.b && d.b.cercanos); }, 180);
        return;
      }
    }
    pendiente = { t: t, L: d.L, b: d.b, hasta: Date.now() + 3000, usado: false };
    var r = prevLocal.apply(this, arguments);
    setTimeout(function () {
      if (pendiente && pendiente.t === t && pendiente.usado) fallback(t, d.L, d.b && d.b.cercanos);
      pendiente = null;
    }, 700);
    return r;
  };

  /* La conversación vieja llama a CSNPuente.resolver como último recurso: ahí validamos */
  var P = W.CSNPuente;
  if (P && typeof P.resolver === 'function') {
    var resolverViejo = P.resolver;
    P.resolver = function (raw) {
      var res = resolverViejo(raw);
      var p = pendiente;
      if (!p || p.t !== raw || Date.now() > p.hasta) return res;
      if (ESPECIAL.test(norm(raw)) || esCharla(raw)) return res;
      var valida = false;
      try { valida = (p.L === 'es') ? validada(raw, res) : false; } catch (e) { valida = false; }
      if (valida) return res;
      // En en/pt la tabla propia de biblioteca-idiomas ya respondió antes de llegar aquí si había respuesta.
      p.usado = true;
      return { encontrado: false, id: null, texto: TXT[p.L].no, relacionados: [] };
    };
  }

  /* El modo en línea solo debe responder "local" cuando de verdad hay respuesta segura */
  W.CSNCerebro = {
    confianza: function (t) { try { var b = Lib.buscar(t, Lib.idioma(t)); return b ? b.conf : 0; } catch (e) { return 0; } },
    decidir: decidir, validada: validada, _txt: TXT
  };
})(window);
