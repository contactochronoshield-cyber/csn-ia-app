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
      no: 'No tengo una respuesta segura para eso, y prefiero no inventarla. 🙂\n\nPuedes reformular con otras palabras o elegir un tema cercano. Funciono sin internet con libros de computación, programación, redes y ciberseguridad, y sigo creciendo.',
      cerca: 'Temas cercanos:', libros: 'Ver los libros', enviar: '✉️ Enviar esta pregunta a CSN para que la agreguemos',
      asunto: 'Pregunta para la biblioteca de CSN IA', cuerpo: 'Hola CSN, mi pregunta no tuvo respuesta en la app:\n\n',
      indice: 'Libros de la biblioteca:', cap: 'Capítulos'
    },
    en: {
      no: 'I could not find a reliable answer in my library, and I would rather not make one up. 🙂\n\nTry rephrasing, or pick a nearby topic. I work offline with books on computing, programming, networking and cybersecurity, and I keep growing.',
      cerca: 'Nearby topics:', libros: 'See the books', enviar: '✉️ Send this question to CSN so we add it',
      asunto: 'Question for the CSN AI library', cuerpo: 'Hi CSN, my question had no answer in the app:\n\n',
      indice: 'Books in the library:', cap: 'Chapters'
    },
    pt: {
      no: 'Não encontrei na minha biblioteca uma resposta segura para isso, e prefiro não inventar. 🙂\n\nTente reformular com outras palavras ou escolha um tema próximo. Funciono offline com livros de computação, programação, redes e cibersegurança, e continuo crescendo.',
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
  /* CSN_PAGINAS_V190: páginas internas (Bogotá 3D, IA en tu teléfono) */
  function abrirPagina(url) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#000';
    var f = document.createElement('iframe');
    f.src = url;
    f.style.cssText = 'border:0;width:100%;height:100%';
    var x = document.createElement('button');
    x.textContent = '✕';
    x.setAttribute('aria-label', 'Cerrar');
    x.style.cssText = 'position:absolute;top:10px;right:12px;z-index:2;width:40px;height:40px;border-radius:20px;border:0;background:rgba(12,27,44,.85);color:#fff;font-size:18px';
    x.onclick = function () { if (d.parentNode) d.parentNode.removeChild(d); };
    d.appendChild(f); d.appendChild(x); document.body.appendChild(d);
  }
  var PAG = [
    { re: /\bbogota\b/, u: 'bogota3d.html', t: { es: '🏙️ Ver Bogotá en 3D', en: '🏙️ See Bogotá in 3D', pt: '🏙️ Ver Bogotá em 3D' } },
    { re: /\b(ia edge|ia local|npu|mega centros?|centros? de datos|data centers?|openai|chatgpt|ia soberana|revolucion)\b/, u: 'ia-revolucion.html', t: { es: '📱 La IA en tu teléfono', en: '📱 AI on your phone', pt: '📱 A IA no seu celular' } }
  ];
  function chipsPaginas(n, L) {
    L = (L === 'en' || L === 'pt') ? L : 'es';
    var items = PAG.filter(function (p) { return p.re.test(n); });
    if (!items.length) return;
    var o = caja(); if (!o) return;
    items.forEach(function (p) { boton(o.box, p.t[L], function () { abrirPagina(p.u); }); });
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
      // La biblioteca permanece disponible bajo petición del usuario.
      // No mostrar sugerencias de libros ni correos automáticamente.
      return;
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
  /* ---------- Charla libre: nunca un muro ante la conversación, y sin inventar datos ---------- */
  var CONSEJOS = {
    es: [
      'activa la verificación en dos pasos en tu correo y tus redes.',
      'actualiza tu teléfono: muchas fallas se cierran con una actualización.',
      'desconfía de los mensajes que exigen urgencia: un banco real no te pide claves por chat.',
      'usa una contraseña distinta en cada cuenta, mejor con un gestor de contraseñas.',
      'cambia la clave de fábrica de tu router y de tus cámaras.',
      'antes de conectarte a un Wi-Fi público, piensa si vas a escribir claves o datos del banco.'
    ],
    en: [
      'turn on two-step verification for your email and social accounts.',
      'update your phone: many security holes are closed by an update.',
      'be wary of messages that demand urgency: a real bank never asks for passwords by chat.',
      'use a different password for every account, ideally with a password manager.',
      'change the factory password of your router and your cameras.',
      'before joining a public Wi-Fi, think about whether you will type passwords or bank data.'
    ],
    pt: [
      'ative a verificação em duas etapas no seu e-mail e nas redes sociais.',
      'atualize o celular: muitas falhas são corrigidas com uma atualização.',
      'desconfie de mensagens que exigem urgência: um banco de verdade não pede senhas por chat.',
      'use uma senha diferente em cada conta, de preferência com um gerenciador de senhas.',
      'troque a senha de fábrica do seu roteador e das suas câmeras.',
      'antes de entrar num Wi-Fi público, pense se vai digitar senhas ou dados do banco.'
    ]
  };
  var PIE = {
    es: 'Mi especialidad es la ciberseguridad, las redes y la seguridad electrónica, desde tu teléfono y sin internet. ¿Te cuento de algún tema? 🛡️',
    en: 'My specialty is cybersecurity, networking and electronic security, from your phone and offline. Want me to tell you about a topic? 🛡️',
    pt: 'Minha especialidade é cibersegurança, redes e segurança eletrônica, direto do seu celular e sem internet. Quer que eu fale de algum tema? 🛡️'
  };
  var GEN = {
    es: 'Interesante 🙂 No tengo un tema de biblioteca sobre eso, pero te dejo un consejo útil: ',
    en: 'Interesting 🙂 I do not have a library topic on that, but here is a useful tip: ',
    pt: 'Interessante 🙂 Não tenho um tema na biblioteca sobre isso, mas deixo uma dica útil: '
  };
  var PRE = {
    es: 'Eso se sale de lo que puedo responder con seguridad, y prefiero no inventarlo. 🙂 Mientras tanto, un consejo útil: ',
    en: 'That is outside what I can answer reliably, and I would rather not make it up. 🙂 Meanwhile, a useful tip: ',
    pt: 'Isso foge do que consigo responder com segurança, e prefiro não inventar. 🙂 Enquanto isso, uma dica útil: '
  };
  var PUENTE = [
    { re: /\b(rana|ranas|sapo|sapos|rio|rios|frog|frogs|toad|river|perereca)\b/, t: {
      es: '🐸 ¡Qué postal! Una rana saltando de piedra en piedra se parece a un paquete de datos saltando de router en router (en redes les decimos "saltos"). Y como un río, el tráfico de una red se puede vigilar. 😄',
      en: '🐸 What a picture! A frog hopping from rock to rock is a lot like a data packet hopping from router to router (in networking we call them "hops"). And like a river, network traffic can be monitored. 😄',
      pt: '🐸 Que cena! Um sapo pulando de pedra em pedra lembra um pacote de dados pulando de roteador em roteador (em redes chamamos de "saltos"). E, como um rio, o tráfego de uma rede pode ser monitorado. 😄' } },
    { re: /\b(perro|perros|perrito|gato|gatos|gatito|mascota|mascotas|dog|dogs|cat|cats|pet|pets|cachorro|cachorros|bichinho)\b/, t: {
      es: '🐶 Un perro guardián avisa cuando llega alguien raro: esa es la idea de un firewall y de una alarma bien configurada. Eso sí, ¡no le cuentes tu contraseña! 😄',
      en: '🐶 A guard dog barks when a stranger shows up: that is the idea behind a firewall and a well-set alarm. Just do not tell it your password! 😄',
      pt: '🐶 Um cão de guarda avisa quando chega alguém estranho: essa é a ideia de um firewall e de um alarme bem configurado. Só não conte sua senha a ele! 😄' } },
    { re: /\b(pizza|hamburguesa|comida|almuerzo|cena|desayuno|cafe|empanada|arepa|food|lunch|dinner|breakfast|coffee|jantar|almoco|comer)\b/, t: {
      es: '🍽️ ¡Buen provecho! Ojo con los "cupones de comida gratis" que llegan por WhatsApp: casi siempre son phishing. Antes de tocar un enlace, verifica quién lo envía. 😉',
      en: '🍽️ Enjoy your meal! Watch out for "free food coupons" that arrive by WhatsApp: they are almost always phishing. Before tapping a link, check who sent it. 😉',
      pt: '🍽️ Bom apetite! Cuidado com os "cupons de comida grátis" que chegam pelo WhatsApp: quase sempre são phishing. Antes de tocar num link, confira quem enviou. 😉' } },
    { re: /\b(lluvia|llueve|calor|frio|sol|clima|tormenta|rain|raining|hot|cold|sunny|weather|storm|chuva|chovendo|tempo)\b/, t: {
      es: '🌦️ Los días de clima raro son perfectos para un chequeo digital: actualiza el teléfono y revisa tus contraseñas mientras pasa. 😄',
      en: '🌦️ Odd-weather days are perfect for a digital checkup: update your phone and review your passwords while it passes. 😄',
      pt: '🌦️ Dias de tempo estranho são perfeitos para uma revisão digital: atualize o celular e revise suas senhas enquanto passa. 😄' } },
    { re: /\b(futbol|partido|gol|deporte|deportes|football|soccer|match|goal|sports|jogo|futebol|esporte)\b/, t: {
      es: '⚽ En el fútbol, la defensa por capas evita goles. En ciberseguridad pasa igual: contraseña fuerte, verificación en dos pasos y actualizaciones, ¡un equipo completo! 😄',
      en: '⚽ In football, layered defense stops goals. Cybersecurity works the same way: strong password, two-step verification and updates, a full team! 😄',
      pt: '⚽ No futebol, a defesa em camadas evita gols. Em cibersegurança é igual: senha forte, verificação em duas etapas e atualizações, um time completo! 😄' } },
    { re: /\b(musica|cancion|canciones|playlist|concierto|music|song|songs|concert|musicas)\b/, t: {
      es: '🎵 ¡Buen gusto! Si tienes una playlist por estado de ánimo, ¿tienes también una clave por cuenta? Reutilizar contraseñas es como usar la misma llave para todo. 😉',
      en: '🎵 Nice taste! If you have a playlist for every mood, do you also have a password for every account? Reusing passwords is like using the same key for everything. 😉',
      pt: '🎵 Bom gosto! Se você tem uma playlist para cada humor, tem também uma senha para cada conta? Reutilizar senhas é como usar a mesma chave para tudo. 😉' } },
    { re: /\b(dinero|plata|comprar|compra|compras|tienda|oferta|ofertas|money|buy|shopping|shop|sale|dinheiro|loja|promocao)\b/, t: {
      es: '💸 Antes de comprar por internet, revisa que la página tenga el candado y que la dirección sea la oficial. Las ofertas "demasiado buenas" suelen ser estafas.',
      en: '💸 Before buying online, check that the site has the padlock and that the address is the official one. Offers that are "too good" are often scams.',
      pt: '💸 Antes de comprar pela internet, veja se o site tem o cadeado e se o endereço é o oficial. Ofertas "boas demais" costumam ser golpes.' } },
    { re: /\b(viaje|viajar|vacaciones|aeropuerto|hotel|travel|vacation|trip|airport|viagem|ferias|aeroporto)\b/, t: {
      es: '✈️ Si viajas, evita las redes Wi-Fi públicas para la banca o las claves: usa tus datos móviles o una VPN de confianza.',
      en: '✈️ If you travel, avoid public Wi-Fi for banking or passwords: use your mobile data or a trusted VPN.',
      pt: '✈️ Se for viajar, evite Wi-Fi público para banco ou senhas: use os dados móveis ou uma VPN confiável.' } },
    { re: /\b(amor|novia|novio|pareja|enamorado|love|girlfriend|boyfriend|partner|namorada|namorado|amo)\b/, t: {
      es: '❤️ Qué lindo. Regla de oro: las claves no se comparten, ni siquiera con quien más quieres. Si necesitan algo en común, usen un gestor de contraseñas. 😄',
      en: '❤️ How sweet. Golden rule: passwords are not shared, not even with the person you love most. If you need something in common, use a password manager. 😄',
      pt: '❤️ Que lindo. Regra de ouro: senhas não se compartilham, nem com quem você mais ama. Se precisarem de algo em comum, usem um gerenciador de senhas. 😄' } }
  ];
  function esPreg(n, t) {
    return /\?/.test(t) || /^(que|como|cuando|donde|quien|quienes|cual|cuales|por que|cuanto|cuantos|what|how|when|where|who|which|why|o que|quando|onde|quem|qual|quais|quanto)\b/.test(n);
  }
  function sinRespuestaVieja(t, L) {
    L = CONSEJOS[L] ? L : 'es';
    var n = norm(t), h = 0, i;
    for (i = 0; i < n.length; i++) h = (h + n.charCodeAt(i)) % 997;
    var tip = CONSEJOS[L][h % CONSEJOS[L].length];
    if (!esPreg(n, t)) {
      for (i = 0; i < PUENTE.length; i++) if (PUENTE[i].re.test(n)) return PUENTE[i].t[L] + '\n\n' + PIE[L];
      return GEN[L] + tip + '\n\n' + PIE[L];
    }
    return PRE[L] + tip + '\n\n' + PIE[L];
  }
  /* ---- Charla libre v1.9.0: reacciona a lo que dijo la persona ---- */
  var SERES = [
    { re: /\b(cucaracha|cucarachas|cockroach|cockroaches|barata|baratas)\b/, e: "🪳",
      es: ["Las cucarachas son de las sobrevivientes más duras del planeta: pueden vivir hasta una semana sin cabeza y pasar mucho tiempo sin comer.", "Y como un malware persistente, se esconden en los rincones: en el teléfono pasa igual con las apps que ya no usas, mejor desinstalarlas."],
      en: ["Cockroaches are among the toughest survivors on the planet: they can live up to a week without a head and go a long time without food.", "And like persistent malware, they hide in corners: on your phone it is the same with apps you no longer use, better uninstall them."],
      pt: ["As baratas são das sobreviventes mais duras do planeta: podem viver até uma semana sem cabeça e ficar muito tempo sem comer.", "E como um malware persistente, se escondem nos cantos: no celular é igual com os apps que você não usa mais, melhor desinstalar."] },
    { re: /\b(mosquito|mosquitos|zancudo|zancudos|mosca|moscas|mosquitoes|fly|flies|pernilongo)\b/, e: "🦟",
      es: ["Los mosquitos te encuentran por el CO2 que exhalas y por el olor de tu piel, y solo las hembras pican, porque necesitan sangre para sus huevos.", "El spam es igual: busca la más mínima rendija. Cerrar puertas, como revisar los permisos de tus apps, ayuda mucho."],
      en: ["Mosquitoes find you by the CO2 you exhale and your skin odor, and only the females bite, because they need blood for their eggs.", "Spam is the same: it looks for the tiniest gap. Closing doors, like checking your app permissions, helps a lot."],
      pt: ["Os mosquitos te encontram pelo CO2 que você exala e pelo cheiro da pele, e só as fêmeas picam, porque precisam de sangue para os ovos.", "O spam é igual: procura a menor brecha. Fechar portas, como revisar as permissões dos apps, ajuda muito."] },
    { re: /\b(hormiga|hormigas|ant|ants|formiga|formigas)\b/, e: "🐜",
      es: ["Las hormigas se organizan con rastros químicos y sin jefe: ninguna manda y aun así construyen ciudades enteras.", "Es como una red mesh: sin nodo central, si uno cae el resto sigue funcionando."],
      en: ["Ants organize with chemical trails and no boss: none is in charge and yet they build entire cities.", "It is like a mesh network: no central node, if one falls the rest keep working."],
      pt: ["As formigas se organizam com rastros químicos e sem chefe: nenhuma manda e mesmo assim constroem cidades inteiras.", "É como uma rede mesh: sem nó central, se um cai o resto continua funcionando."] },
    { re: /\b(arana|aranas|spider|spiders|aranha|aranhas)\b/, e: "🕷️",
      es: ["La seda de araña, a igual peso, es más resistente que el acero, y cada araña teje su red sin planos.", "Las mejores redes tienen muchas conexiones: una sola hebra es frágil, y en seguridad también conviene tener varias capas."],
      en: ["Spider silk, weight for weight, is stronger than steel, and every spider weaves its web without blueprints.", "The best networks have many connections: a single thread is fragile, and in security it also pays to have several layers."],
      pt: ["A seda da aranha, em peso igual, é mais resistente que o aço, e cada aranha tece sua teia sem planta.", "As melhores redes têm muitas conexões: um só fio é frágil, e em segurança também convém ter várias camadas."] },
    { re: /\b(abeja|abejas|bee|bees|abelha|abelhas)\b/, e: "🐝",
      es: ["Las abejas bailan para decirse dónde hay flores: el ángulo del baile marca la dirección y su duración la distancia.", "Es un protocolo de comunicación sin internet, ¡y sin una sola contraseña!"],
      en: ["Bees dance to tell each other where the flowers are: the angle of the dance marks the direction and its length the distance.", "It is a communication protocol with no internet, and not a single password!"],
      pt: ["As abelhas dançam para dizer onde há flores: o ângulo da dança marca a direção e a duração a distância.", "É um protocolo de comunicação sem internet, e sem uma única senha!"] },
    { re: /\b(perro|perros|perrito|perrita|dog|dogs|cachorro|cachorros|cao)\b/, e: "🐶",
      es: ["El olfato de un perro es miles de veces más sensible que el nuestro, por eso detectan cosas que ni imaginamos.", "Un buen perro guardián avisa de lo raro, igual que un firewall bien configurado."],
      en: ["A dog sense of smell is thousands of times more sensitive than ours, which is why they detect things we cannot imagine.", "A good guard dog warns about oddities, just like a well-configured firewall."],
      pt: ["O olfato de um cachorro é milhares de vezes mais sensível que o nosso, por isso eles detectam coisas que nem imaginamos.", "Um bom cão de guarda avisa do que é estranho, igual a um firewall bem configurado."] },
    { re: /\b(gato|gatos|gatito|gatita|gata|cat|cats|kitten|gatinho)\b/, e: "🐱",
      es: ["Los gatos duermen entre 12 y 16 horas al día para ahorrar energía, y su ronroneo puede ser tanto de gusto como de calma.", "Es el modo ahorro de batería natural 🔋"],
      en: ["Cats sleep 12 to 16 hours a day to save energy, and their purr can mean either pleasure or calm.", "It is natural battery-saver mode 🔋"],
      pt: ["Os gatos dormem de 12 a 16 horas por dia para poupar energia, e o ronronar pode ser de prazer ou de calma.", "É o modo economia de bateria natural 🔋"] },
    { re: /\b(pajaro|pajaros|ave|aves|paloma|palomas|bird|birds|passaro|passaros|pombo)\b/, e: "🐦",
      es: ["Muchas aves migran miles de kilómetros usando el campo magnético de la Tierra como brújula.", "Navegan sin GPS ni internet, justo lo que buscamos en redes que funcionan sin conexión."],
      en: ["Many birds migrate thousands of kilometers using the Earth magnetic field as a compass.", "They navigate with no GPS or internet, exactly what we look for in networks that work offline."],
      pt: ["Muitas aves migram milhares de quilômetros usando o campo magnético da Terra como bússola.", "Navegam sem GPS nem internet, exatamente o que buscamos em redes que funcionam offline."] },
    { re: /\b(serpiente|serpientes|culebra|culebras|vibora|snake|snakes|cobra|cobras)\b/, e: "🐍",
      es: ["Las serpientes huelen con la lengua: la sacan para captar moléculas del aire y saber qué hay cerca.", "Ojo con los enlaces que parecen inofensivos: algunos muerden 😄"],
      en: ["Snakes smell with their tongues: they flick them out to pick up molecules in the air and know what is nearby.", "Watch out for links that look harmless: some bite 😄"],
      pt: ["As cobras cheiram com a língua: a estendem para captar moléculas do ar e saber o que há por perto.", "Cuidado com links que parecem inofensivos: alguns mordem 😄"] },
    { re: /\b(murcielago|murcielagos|bat|bats|morcego|morcegos)\b/, e: "🦇",
      es: ["Los murciélagos se orientan con ecolocalización: lanzan un sonido, escuchan el eco y arman un mapa de la oscuridad.", "Es parecido a detectar anomalías en una red: mandas una señal y analizas lo que vuelve."],
      en: ["Bats find their way with echolocation: they send out a sound, listen to the echo and build a map of the dark.", "It is similar to detecting anomalies in a network: you send a signal and analyze what comes back."],
      pt: ["Os morcegos se orientam por ecolocalização: emitem um som, escutam o eco e montam um mapa do escuro.", "É parecido com detectar anomalias numa rede: você manda um sinal e analisa o que volta."] },
    { re: /\b(rana|ranas|sapo|sapos|frog|frogs|toad|toads|perereca|pererecas)\b/, e: "🐸",
      es: ["Las ranas respiran en parte por la piel, y la rana de los bosques de Norteamérica puede congelarse por completo en invierno y volver a la vida al descongelarse.", "Y saltar de piedra en piedra es como un paquete de datos saltando de router en router: en redes les decimos saltos."],
      en: ["Frogs breathe partly through their skin, and the North American wood frog can freeze solid in winter and come back to life when it thaws.", "And hopping from rock to rock is like a data packet hopping from router to router: in networking we call them hops."],
      pt: ["Os sapos respiram em parte pela pele, e o sapo-da-madeira da América do Norte pode congelar por completo no inverno e voltar à vida ao descongelar.", "E pular de pedra em pedra é como um pacote de dados pulando de roteador em roteador: em redes chamamos de saltos."] },
    { re: /\b(pulpo|pulpos|octopus|polvo|polvos)\b/, e: "🐙",
      es: ["Los pulpos tienen tres corazones y la mayor parte de sus neuronas están en los brazos, así que cada brazo piensa un poco por su cuenta.", "Eso es computación distribuida, la misma idea de repartir el trabajo entre muchos nodos."],
      en: ["Octopuses have three hearts and most of their neurons are in their arms, so each arm thinks a bit on its own.", "That is distributed computing, the same idea of spreading the work across many nodes."],
      pt: ["Os polvos têm três corações e a maior parte dos neurônios está nos braços, então cada braço pensa um pouco por conta própria.", "Isso é computação distribuída, a mesma ideia de repartir o trabalho entre muitos nós."] },
    { re: /\b(loro|loros|perico|pericos|guacamaya|parrot|parrots|papagaio|papagaios)\b/, e: "🦜",
      es: ["Los loros pueden imitar voces humanas con mucha fidelidad.", "Hoy la IA también imita voces para estafar: si te piden plata por un audio, cuelga y llama tú al número de siempre."],
      en: ["Parrots can imitate human voices very faithfully.", "Today AI also clones voices for scams: if someone asks for money in an audio message, hang up and call the usual number yourself."],
      pt: ["Os papagaios conseguem imitar vozes humanas com muita fidelidade.", "Hoje a IA também clona vozes para golpes: se pedirem dinheiro por áudio, desligue e ligue você mesmo para o número de sempre."] },
    { re: /\b(lagartija|lagartijas|lagarto|lagartos|iguana|iguanas|lizard|lizards|lagartixa|lagartixas)\b/, e: "🦎",
      es: ["Muchas lagartijas sueltan la cola para escapar y luego les crece otra.", "Así deberían ser tus datos: con copia de seguridad, para poder regenerarse si algo se pierde."],
      en: ["Many lizards drop their tail to escape and then grow a new one.", "That is how your data should be: with a backup, so it can regrow if something is lost."],
      pt: ["Muitas lagartixas soltam o rabo para escapar e depois cresce outro.", "Assim deveriam ser seus dados: com backup, para se regenerar se algo se perder."] }
  ];
  var FEEL = [
    { re: /\b(triste|tristeza|desanimad[oa]|sad|bummed|chatead[oa])\b/,
      es: "Lamento que te sientas así 💙 Aquí estoy para escucharte. Si es algo pesado que dura varios días, contárselo a alguien de confianza o a un profesional ayuda mucho. ¿Quieres contarme qué pasó?",
      en: "I am sorry you feel that way 💙 I am here to listen. If it is something heavy that lasts several days, telling someone you trust or a professional helps a lot. Do you want to tell me what happened?",
      pt: "Sinto muito que você se sinta assim 💙 Estou aqui para ouvir. Se é algo pesado que dura vários dias, contar a alguém de confiança ou a um profissional ajuda muito. Quer me contar o que aconteceu?" },
    { re: /\b(cansad[oa]|agotad[oa]|tired|sleepy|cansad[oa]s)\b/,
      es: "Se nota 😮‍💨 Un descanso de verdad vale más que un café. Si puedes, silencia las notificaciones un rato y toma agua. ¿Qué te tiene tan cansado?",
      en: "It shows 😮‍💨 Real rest beats coffee. If you can, mute notifications for a while and drink some water. What has you so tired?",
      pt: "Dá para notar 😮‍💨 Descanso de verdade vale mais que café. Se puder, silencie as notificações um pouco e beba água. O que está te deixando tão cansado?" },
    { re: /\b(aburrid[oa]|aburrimiento|bored|entediad[oa])\b/,
      es: "¡Eso se arregla! 😄 Prueba el Mini diagnóstico para ver qué tan segura está tu vida digital, o pregúntame cómo funciona internet, qué es un qubit o por qué los mayas contaban en base 20.",
      en: "That is fixable! 😄 Try the Mini diagnostic to see how safe your digital life is, or ask me how the internet works, what a qubit is or why the Maya counted in base 20.",
      pt: "Isso tem jeito! 😄 Experimente o Mini diagnóstico para ver o quão segura está sua vida digital, ou pergunte como funciona a internet, o que é um qubit ou por que os maias contavam em base 20." },
    { re: /\b(feliz|contento|contenta|alegre|emocionad[oa]|happy|glad|excited|animad[oa])\b/,
      es: "¡Qué buena noticia! 😄 Me alegra mucho. ¿Qué pasó para ponerte así?",
      en: "That is great news! 😄 I am really glad. What happened to make you feel this way?",
      pt: "Que ótima notícia! 😄 Fico muito feliz. O que aconteceu para te deixar assim?" },
    { re: /\b(enojad[oa]|furios[oa]|rabia|molest[oa]|angry|mad|irritated|furious|bravo|brava)\b/,
      es: "Uf, te entiendo 😤 A veces ayuda respirar hondo un momento antes de responder o decidir algo. ¿Qué fue lo que te molestó?",
      en: "Ugh, I get it 😤 Sometimes it helps to take a deep breath before replying or deciding something. What annoyed you?",
      pt: "Poxa, entendo 😤 Às vezes ajuda respirar fundo antes de responder ou decidir algo. O que te irritou?" }
  ];
  var ABRE = { es: ["¡Uy! ", "Ja, ", "Qué escena. ", ""], en: ["Whoa! ", "Ha, ", "What a scene. ", ""], pt: ["Nossa! ", "Ha, ", "Que cena. ", ""] };
  var CIERRE = {
    es: ["¿Y cómo estuvo la cosa? Cuéntame 🙂", "¿Qué pasó después?", "¿Y tú qué hiciste? 😄"],
    en: ["And how did it go? Tell me 🙂", "What happened next?", "And what did you do? 😄"],
    pt: ["E como foi? Me conta 🙂", "O que aconteceu depois?", "E você, o que fez? 😄"]
  };
  var ECOS = {
    es: ["¿{x}? 😮 Cuéntame más, ¿cómo fue?", "Mmm, {x}... me dejaste con curiosidad 🙂 ¿Qué pasó?", "¿{x}? Eso suena a historia 😄 ¿Me la cuentas?"],
    en: ["{x}? 😮 Tell me more, how was it?", "Hmm, {x}... you made me curious 🙂 What happened?", "{x}? That sounds like a story 😄 Will you tell me?"],
    pt: ["{x}? 😮 Me conta mais, como foi?", "Hmm, {x}... você me deixou curioso 🙂 O que aconteceu?", "{x}? Isso parece uma história 😄 Me conta?"]
  };
  var GENERICO = {
    es: ["Cuéntame más 🙂 Me gusta aprender de lo que me cuentas.", "Interesante, ¿y qué piensas tú de eso? 🙂", "Va, te leo 😊 ¿Quieres contarme un poco más?"],
    en: ["Tell me more 🙂 I like learning from what you share.", "Interesting, and what do you think about that? 🙂", "Okay, I am listening 😊 Want to tell me a bit more?"],
    pt: ["Me conta mais 🙂 Gosto de aprender com o que você diz.", "Interessante, e o que você pensa disso? 🙂", "Beleza, estou ouvindo 😊 Quer me contar um pouco mais?"]
  };
  var ECO_RE = {
    es: /\b(?:vi|veo|tengo|tuve|encontre|escuche|compre|adoro|odio|me gusta|me gustan|me encanta|me encantan|quiero)\s+(?:a\s+)?((?:(?:un|una|unos|unas|el|la|los|las|mi|mis|este|esta)\s+)?[a-zñ]{3,})/,
    en: /\b(?:i saw|i see|i have|i found|i heard|i bought|i love|i hate|i like|i want)\s+((?:(?:an?|the|some|my)\s+)?[a-z]{3,})/,
    pt: /\b(?:vi|vejo|tenho|tive|encontrei|ouvi|comprei|adoro|odeio|gosto de|gosto do|gosto da|quero)\s+((?:(?:um|uma|uns|umas|o|a|os|as|meu|minha)\s+)?[a-z]{3,})/
  };
  var ECO_STOP = /^(?:(?:un|una|el|la|los|las|the|an?|some|my|um|uma|o|os|as|mi|mis|meu|minha)\s+)?(?:que|para|con|por|como|muy|mas|algo|todo|nada|hoy|ayer|bien|mal|esto|eso|that|this|what|with|very|much|something|nothing|today|isso|isto|muito|mais|hoje|ontem|bem)$/;
  var ultimo = {};
  function hashN(s) { var h = 0, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
  function pick(arr, h, key) { var i = h % arr.length; if (ultimo[key] === i) i = (i + 1) % arr.length; ultimo[key] = i; return arr[i]; }
  function sinRespuesta(t, L) {
    L = (L === "en" || L === "pt") ? L : "es";
    var n = norm(t), h = hashN(n), i, m, x;
    for (i = 0; i < SERES.length; i++) if (SERES[i].re.test(n)) {
      var s = SERES[i], d = s[L];
      return pick(ABRE[L], h, "abre") + s.e + " " + d[0] + " " + d[1] + "\n\n" + pick(CIERRE[L], h >> 1, "cierre");
    }
    if (!esPreg(n, t)) {
      for (i = 0; i < FEEL.length; i++) if (FEEL[i].re.test(n)) return FEEL[i][L];
      for (i = 0; i < PUENTE.length; i++) if (PUENTE[i].re.test(n)) return PUENTE[i].t[L] + "\n\n" + pick(CIERRE[L], h >> 1, "cierre");
      m = ECO_RE[L].exec(n);
      if (m && m[1] && !ECO_STOP.test(m[1])) {
        x = m[1].charAt(0).toUpperCase() + m[1].slice(1);
        return pick(ECOS[L], h, "eco").replace("{x}", x);
      }
      var tip = CONSEJOS[L][h % CONSEJOS[L].length];
      var base = pick(GENERICO[L], h, "gen");
      return (h % 3 === 0) ? base + "\n\n" + ({ es: "Por cierto, un consejo útil: ", en: "By the way, a useful tip: ", pt: "A propósito, uma dica útil: " })[L] + tip : base;
    }
    return sinRespuestaVieja(t, L);
  }

  var prevLocal = W.localAsk;
  W.localAsk = function (t) {
    var d;
    try { d = decidir(t); } catch (e) { return prevLocal.apply(this, arguments); }
    var n = norm(t);
    setTimeout(function () { try { chipsPaginas(n, d.L); } catch (e) {} }, 450);
    var cc = charlaCorta(t);
    if (cc) { setTimeout(function () { W.add(cc.texto, 'bot'); }, 180); return; }
    if (/^$a/.test(n)) {
      setTimeout(function () { mostrarIndice(d.L); }, 150); return;
    }
    if (false && d.tipo === 'libro') {
      setTimeout(function () { W.add(d.b.texto, 'bot'); chipsRel(d.b.relacionados, d.L); }, 180);
      return;
    }
    if (d.L !== 'es' && !esCharla(t) && !ESPECIAL.test(n)) {
      var ri = null;
      try { ri = W.CSNIdiomas && W.CSNIdiomas.responder(t, d.L); } catch (e) { ri = null; }
      if (!(ri && ri.encontrado)) {
        setTimeout(function () { W.add(sinRespuesta(t, d.L), 'bot'); fallback(t, d.L, d.b && d.b.cercanos); }, 180);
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
      return { encontrado: false, id: null, texto: sinRespuesta(raw, p.L), relacionados: [] };
    };
  }

  /* El modo en línea solo debe responder "local" cuando de verdad hay respuesta segura */
  W.CSNCerebro = {
    confianza: function (t) { try { var b = Lib.buscar(t, Lib.idioma(t)); return b ? b.conf : 0; } catch (e) { return 0; } },
    decidir: decidir, validada: validada, _txt: TXT
  };
})(window);
