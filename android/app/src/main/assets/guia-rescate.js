/* CSN IA · Guía de rescate: "Me perdí" y "¿cómo llego a…?" sin internet (es · en · pt)
 * Usa el GPS del teléfono (ChronoLocation) y una lista offline de lugares de referencia.
 * Muestra números de emergencia del país, distancia y dirección a lugares clave, frases para
 * pedir ayuda en el idioma local y botones para llamar / compartir ubicación (siempre iniciados por la persona).
 * NO es un mapa ni navegación paso a paso, y no reemplaza a los servicios de emergencia.
 * Va después de csn-cerebro.js y de tinta-chat.js, antes de escudo-mensajes.js. */
(function (W) {
  'use strict';
  var D = W.CSN_RESCATE;
  if (!D || typeof W.localAsk !== 'function' || typeof W.add !== 'function') return;

  var CARD = 'background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:12px;margin:4px 0 10px;max-width:440px;font-size:15px;color:#0f172a';
  var BTN = 'border:1px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:999px;padding:8px 14px;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block;margin:3px 6px 3px 0';
  var BTNR = 'border:1px solid #dc2626;background:#dc2626;color:#fff;border-radius:999px;padding:10px 16px;font-size:16px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block;margin:3px 6px 3px 0';

  var TX = {
    es: {
      titulo: 'Guía de rescate', gps: 'Obteniendo tu ubicación…', sinGps: 'No pude obtener tu ubicación. Activa el GPS y el permiso de ubicación, y vuelve a intentarlo. Mientras tanto: llama a emergencias y pregunta a una persona de confianza (tienda, policía, personal de un banco o un hospital).',
      donde: 'Estás en', aprox: 'Precisión del GPS', m: 'm', pocaPrec: 'La precisión es baja: sal a un lugar abierto o espera unos segundos.',
      pais: 'País', ciudad: 'Ciudad', emer: 'Si estás en peligro o alguien está herido, llama ya:', llamar: '📞 Llamar', comp: '📤 Compartir mi ubicación',
      cerca: 'Lugares de referencia cercanos (aproximados)', abrir: '🗺️ Abrir en mapas', fuera: 'Estás fuera de las ciudades de mi lista offline. Aun así tienes tus coordenadas y los números de emergencia.',
      frases: '🗣️ Frases para pedir ayuda', frasesTit: 'Enséñale esto a una persona (idioma local)', tips: 'Consejos',
      tipsL: ['Quédate en un lugar iluminado y con gente (tienda, banco, estación, hospital).', 'Pregunta a personal de seguridad, policía o dependientes; evita aceptar viajes de desconocidos.', 'Avisa a alguien de confianza tu ubicación y mantén la batería: baja el brillo y activa el ahorro de energía.', 'Si algo no te da confianza, aléjate y llama a emergencias.'],
      aviso: 'Referencias aproximadas (pueden estar desfasadas varios cientos de metros). No es un mapa ni navegación paso a paso: úsalas para orientarte y confirma con personas o tu app de mapas.',
      dir: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'], haciaTxt: 'hacia el', km: 'km',
      msgComp: function (la, lo, ac) { return 'Necesito ayuda, estoy aquí: ' + la + ', ' + lo + ' (precisión ~' + ac + ' m). Mapa: https://maps.google.com/?q=' + la + ',' + lo; },
      destPide: 'Dime el lugar al que quieres llegar (por ejemplo: "cómo llego al aeropuerto" o "dónde queda el terminal").', noLugar: 'Ese lugar no está en mi lista offline todavía. Puedes abrirlo en tu app de mapas:', lista: 'Lugares que sí tengo en esta zona:',
      hacia: 'Para ir a', desde: 'desde donde estás', camina: 'Está a unos', recto: 'en línea recta', siguiente: 'Eso es distancia en línea recta, no por calles: pregunta por la ruta (te dejo la frase en el idioma local) o ábrelo en mapas.',
      pregunta: '🗣️ Frase para preguntar', ciudades: 'Ciudades con datos offline', cancel: 'Listo.', compBtn: 'No pude abrir el menú de compartir; copia este texto:'
    },
    en: {
      titulo: 'Rescue guide', gps: 'Getting your location…', sinGps: 'I could not get your location. Turn on GPS and the location permission, then try again. Meanwhile: call emergency services and ask someone you trust (shop, police, bank or hospital staff).',
      donde: 'You are in', aprox: 'GPS accuracy', m: 'm', pocaPrec: 'Accuracy is low: move to an open area or wait a few seconds.',
      pais: 'Country', ciudad: 'City', emer: 'If you are in danger or someone is hurt, call now:', llamar: '📞 Call', comp: '📤 Share my location',
      cerca: 'Nearby reference places (approximate)', abrir: '🗺️ Open in maps', fuera: 'You are outside the cities in my offline list. You still have your coordinates and the emergency numbers.',
      frases: '🗣️ Phrases to ask for help', frasesTit: 'Show this to a person (local language)', tips: 'Tips',
      tipsL: ['Stay somewhere lit and with people (shop, bank, station, hospital).', 'Ask security staff, police or shop assistants; avoid rides from strangers.', 'Tell someone you trust where you are and save battery: lower brightness and turn on power saving.', 'If anything feels wrong, move away and call emergency services.'],
      aviso: 'Approximate references (may be off by several hundred metres). This is not a map or turn-by-turn navigation: use it to get your bearings and confirm with people or your maps app.',
      dir: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'], haciaTxt: 'to the', km: 'km',
      msgComp: function (la, lo, ac) { return 'I need help, I am here: ' + la + ', ' + lo + ' (accuracy ~' + ac + ' m). Map: https://maps.google.com/?q=' + la + ',' + lo; },
      destPide: 'Tell me where you want to go (for example: "how do I get to the airport" or "where is the bus terminal").', noLugar: 'That place is not in my offline list yet. You can open it in your maps app:', lista: 'Places I do have in this area:',
      hacia: 'To get to', desde: 'from where you are', camina: 'It is about', recto: 'in a straight line', siguiente: 'That is straight-line distance, not by streets: ask about the route (I left you the phrase in the local language) or open it in maps.',
      pregunta: '🗣️ Phrase to ask', ciudades: 'Cities with offline data', cancel: 'Done.', compBtn: 'I could not open the share menu; copy this text:'
    },
    pt: {
      titulo: 'Guia de resgate', gps: 'Obtendo sua localização…', sinGps: 'Não consegui obter sua localização. Ative o GPS e a permissão de localização e tente de novo. Enquanto isso: ligue para as emergências e pergunte a alguém de confiança (loja, polícia, funcionários de banco ou hospital).',
      donde: 'Você está em', aprox: 'Precisão do GPS', m: 'm', pocaPrec: 'A precisão é baixa: vá para um lugar aberto ou espere alguns segundos.',
      pais: 'País', ciudad: 'Cidade', emer: 'Se estiver em perigo ou alguém estiver ferido, ligue agora:', llamar: '📞 Ligar', comp: '📤 Compartilhar minha localização',
      cerca: 'Lugares de referência próximos (aproximados)', abrir: '🗺️ Abrir no mapa', fuera: 'Você está fora das cidades da minha lista offline. Mesmo assim, tem suas coordenadas e os números de emergência.',
      frases: '🗣️ Frases para pedir ajuda', frasesTit: 'Mostre isto a uma pessoa (idioma local)', tips: 'Dicas',
      tipsL: ['Fique em um lugar iluminado e com gente (loja, banco, estação, hospital).', 'Pergunte a seguranças, policiais ou atendentes; evite aceitar carona de desconhecidos.', 'Avise alguém de confiança onde você está e poupe bateria: reduza o brilho e ative a economia de energia.', 'Se algo não parecer seguro, afaste-se e ligue para as emergências.'],
      aviso: 'Referências aproximadas (podem errar várias centenas de metros). Não é um mapa nem navegação passo a passo: use para se orientar e confirme com pessoas ou seu app de mapas.',
      dir: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'], haciaTxt: 'ao', km: 'km',
      msgComp: function (la, lo, ac) { return 'Preciso de ajuda, estou aqui: ' + la + ', ' + lo + ' (precisão ~' + ac + ' m). Mapa: https://maps.google.com/?q=' + la + ',' + lo; },
      destPide: 'Diga aonde quer ir (por exemplo: "como chego ao aeroporto" ou "onde fica a rodoviária").', noLugar: 'Esse lugar ainda não está na minha lista offline. Você pode abri-lo no seu app de mapas:', lista: 'Lugares que eu tenho nesta área:',
      hacia: 'Para ir a', desde: 'de onde você está', camina: 'Fica a cerca de', recto: 'em linha reta', siguiente: 'Isso é distância em linha reta, não pelas ruas: pergunte pela rota (deixei a frase no idioma local) ou abra no mapa.',
      pregunta: '🗣️ Frase para perguntar', ciudades: 'Cidades com dados offline', cancel: 'Pronto.', compBtn: 'Não consegui abrir o compartilhamento; copie este texto:'
    }
  };

  /* ---------- utilidades ---------- */
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9а-яіїєґ\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function idioma(t) { return (W.CSNLibros && W.CSNLibros.idioma(t)) || 'es'; }
  function rad(x) { return x * Math.PI / 180; }
  function dist(a, b) { var R = 6371000, dLa = rad(b[0] - a[0]), dLo = rad(b[1] - a[1]); var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  function rumbo(a, b) { var y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0])), x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1])); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; }
  function cardinal(deg, L) { return TX[L].dir[Math.round(deg / 45) % 8]; }
  function fdist(m, L) { return m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' ' + TX[L].km; }
  function dentro(p, box) { return p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3]; }

  function ubicar(p) {
    var ciudad = null, k;
    for (k in D.ciudades) if (dentro(p, D.ciudades[k].box)) { ciudad = k; break; }
    var pais = ciudad ? D.ciudades[ciudad].p : null;
    if (!pais) {
      var mejor = null, md = 1e12;
      for (k in D.paises) { var c = D.paises[k]; if (dentro(p, c.box)) { var d = dist(p, [(c.box[0] + c.box[2]) / 2, (c.box[1] + c.box[3]) / 2]); if (d < md) { md = d; mejor = k; } } }
      pais = mejor;
    }
    return { ciudad: ciudad, pais: pais };
  }
  function lugaresDe(ciudad) { return D.lugares.filter(function (l) { return l.c === ciudad; }); }
  function nom(l, L) { return l.n[L] || l.n.es; }

  /* ---------- UI ---------- */
  function msgs() { return document.getElementById('msgs'); }
  function el(tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function enlace(txt, href, css) { var a = el('a', css || BTN, txt); a.href = href; return a; }
  function boton(txt, fn, css) { var b = el('button', css || BTN, txt); b.type = 'button'; b.onclick = fn; return b; }
  function compartir(texto, L) {
    try { if (W.CSNShare && typeof W.CSNShare.shareText === 'function') { W.CSNShare.shareText(texto); return; } } catch (e) {}
    try { if (navigator.share) { navigator.share({ text: texto }); return; } } catch (e) {}
    W.add(TX[L].compBtn + '\n\n' + texto, 'bot');
  }
  function mapaLink(lat, lon, nombre) { return 'geo:' + lat + ',' + lon + '?q=' + lat + ',' + lon + '(' + encodeURIComponent(nombre || '') + ')'; }
  function frasesCard(lang, L, lugar) {
    var F = D.frases[lang] || D.frases.en, c = el('div', CARD);
    c.appendChild(el('div', 'font-weight:700;margin-bottom:4px', TX[L].frasesTit + ' · ' + (D.langNombre[lang] || lang)));
    var x = lugar || '…';
    [['ayuda', F.ayuda.replace('{x}', x)], ['policia', F.policia], ['hospital', F.hospital], ['ambulancia', F.ambulancia], ['telefono', F.telefono]].forEach(function (p) {
      c.appendChild(el('div', 'font-size:20px;line-height:1.35;margin:8px 0;padding:8px 10px;background:#f1f5f9;border-radius:10px', p[1]));
    });
    return c;
  }

  var ultima = null, pendiente = null;

  function tarjetaRescate(pos, L) {
    var M = msgs(); if (!M) return;
    var T = TX[L], p = [pos.lat, pos.lon], u = ubicar(p), pais = u.pais ? D.paises[u.pais] : null;
    var c = el('div', CARD); c.className = 'csn-rescate';
    c.appendChild(el('div', 'font-weight:800;font-size:17px;margin-bottom:6px', '🧭 ' + T.titulo));
    var lugarTxt = (u.ciudad ? D.ciudades[u.ciudad].n[L] + ', ' : '') + (pais ? pais.n[L] : '');
    if (lugarTxt) c.appendChild(el('div', 'margin-bottom:4px', T.donde + ': ' + lugarTxt));
    c.appendChild(el('div', 'color:#475569;font-size:13px;margin-bottom:8px', pos.lat.toFixed(5) + ', ' + pos.lon.toFixed(5) + ' · ' + T.aprox + ': ~' + Math.round(pos.acc) + ' ' + T.m));
    if (pos.acc > 100) c.appendChild(el('div', 'font-size:13px;color:#b45309;margin-bottom:8px', '⚠️ ' + T.pocaPrec));
    // emergencias
    if (pais) {
      c.appendChild(el('div', 'font-weight:700;margin:6px 0', '🚨 ' + T.emer));
      pais.num.forEach(function (n) { c.appendChild(enlace(T.llamar + ' ' + n[0] + ' · ' + n[1][L], 'tel:' + n[0], BTNR)); });
    }
    var f = el('div', 'margin:8px 0');
    f.appendChild(boton(T.comp, function () { compartir(T.msgComp(pos.lat.toFixed(5), pos.lon.toFixed(5), Math.round(pos.acc)), L); }));
    f.appendChild(enlace(T.abrir, mapaLink(pos.lat, pos.lon, 'Yo')));
    c.appendChild(f);
    // lugares cercanos
    if (u.ciudad) {
      var ls = lugaresDe(u.ciudad).map(function (l) { return { l: l, d: dist(p, l.ll), b: rumbo(p, l.ll) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 4);
      c.appendChild(el('div', 'font-weight:700;margin:10px 0 4px', '📍 ' + T.cerca));
      ls.forEach(function (x) {
        var r = el('div', 'margin:6px 0;padding:8px 10px;background:#f8fafc;border-radius:10px');
        r.appendChild(el('div', 'font-weight:600', nom(x.l, L)));
        r.appendChild(el('div', 'font-size:14px;color:#334155', fdist(x.d, L) + ' ' + T.recto + ' · ' + T.haciaTxt + ' ' + cardinal(x.b, L)));
        r.appendChild(enlace(T.abrir, mapaLink(x.l.ll[0], x.l.ll[1], nom(x.l, L)), BTN));
        c.appendChild(r);
      });
      c.appendChild(el('div', 'font-size:12px;color:#92400e;background:#fffbeb;border-radius:8px;padding:6px 8px;margin-top:6px', '⚠️ ' + T.aviso));
    } else c.appendChild(el('div', 'font-size:13px;color:#475569;margin:6px 0', T.fuera));
    // frases
    var f2 = el('div', 'margin-top:10px');
    var langLocal = pais ? pais.lang : null;
    function mostrarFrases(l) { var fc = frasesCard(l, L); M.appendChild(fc); M.scrollTop = M.scrollHeight; }
    if (langLocal) f2.appendChild(boton(T.frases + ' (' + D.langNombre[langLocal] + ')', function () { mostrarFrases(langLocal); }));
    if (langLocal !== 'en') f2.appendChild(boton(T.frases + ' (English)', function () { mostrarFrases('en'); }));
    f2.appendChild(boton('💡 ' + T.tips, function () { W.add(T.tipsL.map(function (x) { return '• ' + x; }).join('\n'), 'bot'); }));
    c.appendChild(f2);
    M.appendChild(c); M.scrollTop = M.scrollHeight;
  }

  function tarjetaDestino(lugar, pos, L) {
    var M = msgs(); if (!M) return;
    var T = TX[L], c = el('div', CARD); c.className = 'csn-rescate';
    var ciudad = D.ciudades[lugar.c], pais = D.paises[ciudad.p];
    c.appendChild(el('div', 'font-weight:800;font-size:16px', '🎯 ' + T.hacia + ' ' + nom(lugar, L) + ' (' + ciudad.n[L] + ')'));
    if (pos) {
      var p = [pos.lat, pos.lon], d = dist(p, lugar.ll), b = rumbo(p, lugar.ll);
      c.appendChild(el('div', 'margin:6px 0', T.camina + ' ' + fdist(d, L) + ' ' + T.recto + ', ' + T.haciaTxt + ' ' + cardinal(b, L) + ' ' + T.desde + '.'));
      if (d > 60000) c.appendChild(el('div', 'font-size:13px;color:#b45309', '⚠️ ' + (L === 'en' ? 'That is far from your position; check you picked the right city.' : L === 'pt' ? 'Fica longe de você; confira se escolheu a cidade certa.' : 'Queda lejos de tu posición; revisa que sea la ciudad correcta.')));
      c.appendChild(el('div', 'font-size:13px;color:#475569;margin:4px 0', T.siguiente));
    }
    var f = el('div', 'margin:8px 0');
    f.appendChild(enlace(T.abrir, mapaLink(lugar.ll[0], lugar.ll[1], nom(lugar, L))));
    var fl = pais.lang, F = D.frases[fl] || D.frases.en;
    var nombreLocal = lugar.n.loc || lugar.n[fl] || nom(lugar, 'es');
    f.appendChild(boton(T.pregunta + ' (' + D.langNombre[fl] + ')', function () { var fc = el('div', CARD); fc.appendChild(el('div', 'font-size:22px;line-height:1.35;padding:8px 10px;background:#f1f5f9;border-radius:10px', F.ayuda.replace('{x}', nombreLocal))); M.appendChild(fc); M.scrollTop = M.scrollHeight; }));
    c.appendChild(f);
    c.appendChild(el('div', 'font-size:12px;color:#92400e;background:#fffbeb;border-radius:8px;padding:6px 8px', '⚠️ ' + T.aviso));
    M.appendChild(c); M.scrollTop = M.scrollHeight;
  }

  /* ---------- GPS ---------- */
  function pedirGPS(accion, L) {
    pendiente = { accion: accion, L: L, t: Date.now() };
    if (ultima && Date.now() - ultima.t < 120000) { var a = pendiente; pendiente = null; a.accion(ultima); return; }
    W.add(TX[L].gps, 'bot');
    if (W.ChronoLocation && typeof W.ChronoLocation.requestLocation === 'function') { try { W.ChronoLocation.requestLocation(); return; } catch (e) {} }
    pendiente = null; W.add(TX[L].sinGps, 'bot'); tarjetaSinGps(L);
  }
  function tarjetaSinGps(L) {
    var M = msgs(); if (!M) return; var c = el('div', CARD), T = TX[L];
    c.appendChild(el('div', 'font-weight:700;margin-bottom:6px', '🚨 ' + T.emer));
    [['CO', '123'], ['MX', '911'], ['BR', '190'], ['PY', '911'], ['UA', '112'], ['EE', '112']].forEach(function (x) { c.appendChild(enlace(D.paises[x[0]].n[L] + ' · ' + x[1], 'tel:' + x[1], BTN)); });
    M.appendChild(c);
  }
  var prevRes = W.onChronoLocationResult;
  W.onChronoLocationResult = function (raw) {
    var r = null; try { r = JSON.parse(raw); } catch (e) {}
    if (r && r.success && isFinite(r.latitude) && isFinite(r.longitude)) {
      ultima = { lat: Number(r.latitude), lon: Number(r.longitude), acc: Number(r.accuracy_meters) || 9999, t: Date.now() };
      var a = pendiente; pendiente = null;
      if (a && Date.now() - a.t < 60000) { setTimeout(function () { a.accion(ultima); }, 100); return; }   // nuestra tarjeta reemplaza el mensaje técnico
    } else if (pendiente) { var L = pendiente.L; pendiente = null; if (typeof prevRes === 'function') prevRes(raw); W.add(TX[L].sinGps, 'bot'); tarjetaSinGps(L); return; }
    if (typeof prevRes === 'function') return prevRes(raw);
  };

  /* ---------- acciones ---------- */
  function mePerdi(L) { pedirGPS(function (pos) { tarjetaRescate(pos, L); }, L); }
  function destino(consulta, L) {
    var q = norm(consulta);
    var u = ultima ? ubicar([ultima.lat, ultima.lon]) : null;
    var cands = D.lugares.filter(function (l) { return !u || !u.ciudad || l.c === u.ciudad; });
    var toks = q.split(' ').filter(function (w) { return w.length > 2; });
    function score(l) {
      var s = 0, nn = norm(nom(l, L)) + ' ' + norm(l.n.es) + ' ' + norm(l.n.loc || '');
      l.k.forEach(function (k) { var kk = norm(k); if (kk && (' ' + q + ' ').indexOf(' ' + kk + ' ') >= 0) s += 3 + kk.length / 10; });
      toks.forEach(function (w) { if (nn.indexOf(w) >= 0) s += 1; });
      return s;
    }
    var rank = cands.map(function (l) { return { l: l, s: score(l) }; }).filter(function (x) { return x.s >= 3; }).sort(function (a, b) { return b.s - a.s; });
    // sin ubicación conocida y varias ciudades con el mismo tipo de lugar → pedir ubicación primero
    if (rank.length) {
      var l0 = rank[0].l;
      if (!u && rank.filter(function (x) { return x.s === rank[0].s; }).length > 1) { pedirGPS(function () { destino(consulta, L); }, L); return; }
      tarjetaDestino(l0, ultima, L);
    } else {
      var M = msgs();
      var t = TX[L].noLugar + '\n' + TX[L].lista + '\n' + cands.slice(0, 8).map(function (l) { return '• ' + nom(l, L); }).join('\n');
      W.add(t, 'bot');
      if (M) { var c = el('div', CARD); c.appendChild(enlace(TX[L].abrir + ': ' + consulta.slice(0, 40), 'geo:0,0?q=' + encodeURIComponent(consulta))); M.appendChild(c); }
    }
  }

  /* ---------- botones de la pestaña Guía ---------- */
  W.chronoCompanionLost = function () { if (typeof W.tab === 'function') W.tab('chat'); mePerdi(idioma('me perdi')); };
  W.chronoCompanionStart = function () { if (typeof W.tab === 'function') W.tab('chat'); var L = 'es'; W.add(TX[L].destPide, 'bot'); esperaDestino = true; };
  var esperaDestino = false;

  /* ---------- intención en el chat ---------- */
  var RE_PERDIDO = /\b(me perdi|estoy perdid[oa]|me he perdido|perdid[oa] en|no se donde estoy|no se en donde estoy|i am lost|i m lost|im lost|i got lost|i don t know where i am|estou perdid[oa]|me perdi|nao sei onde estou|socorro|me ayudan a llegar)\b/;
  var RE_EMER = /\b(numero de emergencia|numeros de emergencia|telefono de emergencia|llamar a emergencias|emergency number|emergency numbers|number for emergency|numero de emergencia|numeros de emergencia|ligar para emergencia|telefone de emergencia)\b/;
  var RE_RUTA = /\b(como llego|como puedo llegar|como se llega|como ir|donde queda|donde esta|donde hay|how do i get to|how can i get to|how to get to|where is|where s|como chego|como faco para chegar|onde fica|onde esta)\s+(?:a la|al|a el|a|an|the|to the|to|ao|a o|à|na|no|em|para o|para a|para)?\s*(.+)$/;

  var prev = W.localAsk;
  W.localAsk = function (t) {
    var n = norm(t), L = idioma(t);
    if (esperaDestino && !RE_PERDIDO.test(n)) { esperaDestino = false; setTimeout(function () { destino(t, L); }, 150); return; }
    if (RE_PERDIDO.test(n)) { setTimeout(function () { mePerdi(L); }, 150); return; }
    if (RE_EMER.test(n)) { setTimeout(function () { var M = msgs(); W.add(TX[L].emer, 'bot'); tarjetaSinGps(L); if (M) M.scrollTop = M.scrollHeight; }, 150); return; }
    var m = n.match(RE_RUTA);
    if (m && m[2] && m[2].length > 2 && !/\b(internet|wifi|vpn|router|dns|virus|hacker|archivo|pagina|git)\b/.test(m[2])) {
      var hay = D.lugares.some(function (l) { return l.k.some(function (k) { var kk = norm(k); return kk && (' ' + n + ' ').indexOf(' ' + kk + ' ') >= 0; }); });
      if (hay) { setTimeout(function () { destino(t, L); }, 150); return; }
    }
    return prev.apply(this, arguments);
  };


  /* ====================== MODO EMERGENCIA ====================== */
  var E = {
    es: {
      menu: '🆘 Emergencia: ¿qué pasa?', b: { perdi: '🧭 Me perdí', robo: '👜 Me robaron', droga: '🥤 Creo que me drogaron', herido: '🩹 Estoy herido/a', incendio: '🔥 Incendio', alerta: '🚨 Alerta aérea (Ucrania)', cont: '👥 Mis contactos de confianza' },
      llama: 'Llama ahora', pol: 'Policía', amb: 'Ambulancia', fue: 'Bomberos', todo: 'Todos los países', avisar: '📤 Avisar a mis contactos', sinCont: 'Aún no tienes contactos de confianza. Agrégalos para avisarles con un toque (tú eliges cuándo; la app nunca envía nada sola).',
      contTit: 'Contactos de confianza (se guardan solo en tu teléfono)', nombre: 'Nombre', tel: 'Teléfono con código (+57…)', guardar: 'Guardar', borrar: 'Borrar', frase: 'Enséñale esto a alguien', nota: 'Esta guía no reemplaza a los servicios de emergencia. Si puedes, llama primero.',
      pasos: {
        robo: ['Tu seguridad primero: no persigas ni te resistas.', 'Ve a un lugar seguro y con gente.', 'Llama a la policía y denuncia; pide copia de la denuncia (la piden aseguradoras y embajadas).', 'Bloquea tarjetas y SIM llamando a los números oficiales de tu banco y operador; cambia contraseñas.', 'Si perdiste el pasaporte o documento, avisa a tu consulado o embajada.'],
        droga: ['Ve a un lugar seguro, solo con alguien de total confianza; avisa al personal o seguridad del lugar.', 'Si te sientes mal, llama a una ambulancia o ve a urgencias y di que crees que te echaron algo.', 'Denuncia cuanto antes: muchas sustancias salen del cuerpo en 8 a 72 horas (algunas en unas 12), así que la prueba debe hacerse pronto.', 'Si puedes, conserva el vaso o botella. No bebas más.', 'Si crees que hubo agresión sexual, busca atención médica y apoyo especializado cuanto antes. Nunca es tu culpa.'],
        herido: ['Llama a la ambulancia y no cuelgues hasta que te lo indiquen.', 'No muevas a alguien con posible lesión de cuello o espalda.', 'Si hay sangrado, presiona la herida con un paño limpio.', 'Pide a alguien que te acompañe y espere con la ambulancia.'],
        incendio: ['Sal de inmediato y no uses ascensores.', 'Agáchate si hay humo y cúbrete nariz y boca.', 'Cierra puertas al salir y llama a bomberos desde afuera.', 'No vuelvas por objetos.'],
        alerta: ['Si suena una alerta aérea, refúgiate en una estructura sólida, lejos de ventanas; el metro puede servir de refugio.', 'Conoce de antemano dónde está tu refugio más cercano.', 'Usa una app de alertas aéreas (por ejemplo "Air Alert") y sigue las instrucciones de las autoridades locales.', 'Los gobiernos extranjeros desaconsejan viajar a Ucrania; si estás allí, sigue los avisos de tu embajada.']
      },
      msg: function (tipo, la, lo) { var t = { perdi: 'Estoy perdido/a', robo: 'Me robaron', droga: 'Creo que me drogaron', herido: 'Estoy herido/a', incendio: 'Hay un incendio', alerta: 'Estoy en zona de alerta' }[tipo] || 'Necesito ayuda'; return t + '. Necesito ayuda. ' + (la ? 'Estoy aquí: https://maps.google.com/?q=' + la + ',' + lo : 'Te escribo en cuanto tenga mi ubicación.'); }
    },
    en: {
      menu: '🆘 Emergency: what is happening?', b: { perdi: '🧭 I am lost', robo: '👜 I was robbed', droga: '🥤 I think I was drugged', herido: '🩹 I am injured', incendio: '🔥 Fire', alerta: '🚨 Air raid alert (Ukraine)', cont: '👥 My trusted contacts' },
      llama: 'Call now', pol: 'Police', amb: 'Ambulance', fue: 'Fire brigade', todo: 'All countries', avisar: '📤 Notify my contacts', sinCont: 'You have no trusted contacts yet. Add them to notify them with one tap (you choose when; the app never sends anything by itself).',
      contTit: 'Trusted contacts (stored only on your phone)', nombre: 'Name', tel: 'Phone with country code (+57…)', guardar: 'Save', borrar: 'Delete', frase: 'Show this to someone', nota: 'This guide does not replace emergency services. If you can, call first.',
      pasos: {
        robo: ['Your safety first: do not chase or resist.', 'Go somewhere safe with people around.', 'Call the police and file a report; ask for a copy (insurers and embassies ask for it).', 'Block cards and SIM using your bank and carrier official numbers; change passwords.', 'If you lost your passport or ID, tell your consulate or embassy.'],
        droga: ['Go to a safe place, only with someone you completely trust; tell venue staff or security.', 'If you feel unwell, call an ambulance or go to the emergency room and say you think you were spiked.', 'Report it as soon as possible: many drugs leave the body within 8 to 72 hours (some within about 12), so testing must happen soon.', 'If you can, keep the glass or bottle. Do not drink more.', 'If you think you may have been sexually assaulted, get medical care and specialist support as soon as possible. It is never your fault.'],
        herido: ['Call an ambulance and stay on the line until told otherwise.', 'Do not move someone with a possible neck or back injury.', 'If there is bleeding, press on the wound with a clean cloth.', 'Ask someone to stay with you and wait for the ambulance.'],
        incendio: ['Get out immediately and do not use elevators.', 'Stay low if there is smoke and cover your nose and mouth.', 'Close doors behind you and call the fire brigade from outside.', 'Do not go back for belongings.'],
        alerta: ['If an air raid alert sounds, shelter in a hardened structure away from windows; the metro may serve as shelter.', 'Know where your nearest shelter is beforehand.', 'Use an air alert app (for example "Air Alert") and follow local authorities.', 'Foreign governments advise against travel to Ukraine; if you are there, follow your embassy\'s notices.']
      },
      msg: function (tipo, la, lo) { var t = { perdi: 'I am lost', robo: 'I was robbed', droga: 'I think I was drugged', herido: 'I am injured', incendio: 'There is a fire', alerta: 'I am in an alert area' }[tipo] || 'I need help'; return t + '. I need help. ' + (la ? 'I am here: https://maps.google.com/?q=' + la + ',' + lo : 'I will send my location as soon as I have it.'); }
    },
    pt: {
      menu: '🆘 Emergência: o que está acontecendo?', b: { perdi: '🧭 Estou perdido', robo: '👜 Fui roubado', droga: '🥤 Acho que me drogaram', herido: '🩹 Estou ferido', incendio: '🔥 Incêndio', alerta: '🚨 Alerta aéreo (Ucrânia)', cont: '👥 Meus contatos de confiança' },
      llama: 'Ligue agora', pol: 'Polícia', amb: 'Ambulância', fue: 'Bombeiros', todo: 'Todos os países', avisar: '📤 Avisar meus contatos', sinCont: 'Você ainda não tem contatos de confiança. Adicione para avisá-los com um toque (você escolhe quando; o app nunca envia nada sozinho).',
      contTit: 'Contatos de confiança (ficam só no seu celular)', nombre: 'Nome', tel: 'Telefone com código (+55…)', guardar: 'Salvar', borrar: 'Apagar', frase: 'Mostre isto a alguém', nota: 'Este guia não substitui os serviços de emergência. Se puder, ligue primeiro.',
      pasos: {
        robo: ['Sua segurança primeiro: não persiga nem resista.', 'Vá para um lugar seguro e com gente.', 'Ligue para a polícia e registre a ocorrência; peça uma cópia (seguradoras e embaixadas pedem).', 'Bloqueie cartões e chip pelos números oficiais do banco e da operadora; troque senhas.', 'Se perdeu passaporte ou documento, avise seu consulado ou embaixada.'],
        droga: ['Vá a um lugar seguro, só com alguém de total confiança; avise a equipe ou a segurança do local.', 'Se sentir mal, chame uma ambulância ou vá ao pronto-socorro e diga que acha que colocaram algo na sua bebida.', 'Denuncie o quanto antes: muitas substâncias saem do corpo em 8 a 72 horas (algumas em cerca de 12), então o exame deve ser logo.', 'Se puder, guarde o copo ou a garrafa. Não beba mais.', 'Se acha que houve violência sexual, procure atendimento médico e apoio especializado o quanto antes. Nunca é culpa sua.'],
        herido: ['Chame a ambulância e não desligue até ser orientado.', 'Não mova quem possa ter lesão no pescoço ou nas costas.', 'Se houver sangramento, pressione o ferimento com um pano limpo.', 'Peça a alguém que fique com você até a ambulância chegar.'],
        incendio: ['Saia imediatamente e não use elevadores.', 'Abaixe-se se houver fumaça e cubra nariz e boca.', 'Feche as portas ao sair e ligue para os bombeiros de fora.', 'Não volte para buscar objetos.'],
        alerta: ['Se soar um alerta aéreo, abrigue-se em uma estrutura sólida, longe de janelas; o metrô pode servir de abrigo.', 'Saiba de antemão onde fica seu abrigo mais próximo.', 'Use um app de alertas aéreos (por exemplo "Air Alert") e siga as autoridades locais.', 'Governos estrangeiros desaconselham viajar à Ucrânia; se estiver lá, siga os avisos da sua embaixada.']
      },
      msg: function (tipo, la, lo) { var t = { perdi: 'Estou perdido(a)', robo: 'Fui roubado(a)', droga: 'Acho que me drogaram', herido: 'Estou ferido(a)', incendio: 'Há um incêndio', alerta: 'Estou em área de alerta' }[tipo] || 'Preciso de ajuda'; return t + '. Preciso de ajuda. ' + (la ? 'Estou aqui: https://maps.google.com/?q=' + la + ',' + lo : 'Envio minha localização assim que tiver.'); }
    }
  };
  var TIPO_NUM = { robo: 'pol', droga: 'amb', herido: 'amb', incendio: 'fue', alerta: 'amb', perdi: 'pol' };
  var KC = 'csn_contactos';
  function contactos() { try { return JSON.parse(localStorage.getItem(KC) || '[]'); } catch (e) { return []; } }
  function guardarContactos(a) { try { localStorage.setItem(KC, JSON.stringify(a.slice(0, 6))); } catch (e) {} }

  function tarjetaContactos(L) {
    var M = msgs(); if (!M) return; var X = E[L], c = el('div', CARD); c.className = 'csn-rescate';
    c.appendChild(el('div', 'font-weight:700;margin-bottom:6px', X.contTit));
    function lista() {
      Array.prototype.slice.call(c.querySelectorAll('.cc')).forEach(function (n) { n.remove(); });
      contactos().forEach(function (k, i) {
        var r = el('div', 'display:flex;justify-content:space-between;align-items:center;margin:4px 0;padding:6px 10px;background:#f8fafc;border-radius:10px'); r.className = 'cc';
        r.appendChild(el('span', '', k.n + ' · ' + k.t)); r.appendChild(boton(X.borrar, function () { var a = contactos(); a.splice(i, 1); guardarContactos(a); lista(); }, BTN));
        c.insertBefore(r, form);
      });
    }
    var form = el('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px');
    var n = el('input', 'flex:1 1 120px;padding:8px;border:1px solid #cbd5e1;border-radius:8px'); n.placeholder = X.nombre;
    var t = el('input', 'flex:1 1 150px;padding:8px;border:1px solid #cbd5e1;border-radius:8px'); t.placeholder = X.tel; t.type = 'tel';
    form.appendChild(n); form.appendChild(t);
    form.appendChild(boton(X.guardar, function () { var tel = t.value.replace(/[^\d+]/g, ''); if (!n.value.trim() || tel.length < 7) return; var a = contactos(); a.push({ n: n.value.trim().slice(0, 30), t: tel }); guardarContactos(a); n.value = ''; t.value = ''; lista(); }, BTN));
    c.appendChild(form); lista(); M.appendChild(c); M.scrollTop = M.scrollHeight;
  }

  function menuEmergencia(L) {
    var M = msgs(); if (!M) return; var X = E[L], c = el('div', CARD); c.className = 'csn-rescate';
    c.appendChild(el('div', 'font-weight:800;font-size:17px;margin-bottom:8px', X.menu));
    [['perdi'], ['robo'], ['droga'], ['herido'], ['incendio'], ['alerta']].forEach(function (x) { c.appendChild(boton(X.b[x[0]], function () { emergencia(x[0], L); }, BTN)); });
    c.appendChild(boton(X.b.cont, function () { tarjetaContactos(L); }, BTN));
    c.appendChild(el('div', 'font-size:12px;color:#475569;margin-top:8px', X.nota));
    M.appendChild(c); M.scrollTop = M.scrollHeight;
  }

  var tarjetaEmerActual = null;
  function emergencia(tipo, L) {
    if (tipo === 'perdi') { mePerdi(L); return; }
    var render = function (pos) { renderEmergencia(tipo, L, pos); };
    render(ultima && Date.now() - ultima.t < 300000 ? ultima : null);          // al instante, sin esperar al GPS
    if (!(ultima && Date.now() - ultima.t < 120000)) pedirGPS(function (pos) { render(pos); }, L);
  }
  function renderEmergencia(tipo, L, pos) {
    var M = msgs(); if (!M) return; var X = E[L], T = TX[L];
    if (tarjetaEmerActual) { try { tarjetaEmerActual.remove(); } catch (e) {} }
    var u = pos ? ubicar([pos.lat, pos.lon]) : { ciudad: null, pais: null };
    if (tipo === 'alerta' && !u.pais) u.pais = null;
    var c = el('div', CARD); c.className = 'csn-rescate'; tarjetaEmerActual = c;
    c.appendChild(el('div', 'font-weight:800;font-size:17px;margin-bottom:6px', X.b[tipo]));
    var pais = u.pais ? D.paises[u.pais] : null;
    c.appendChild(el('div', 'font-weight:700;margin:6px 0', '📞 ' + X.llama + (pais ? ' · ' + pais.n[L] : '')));
    var tn = TIPO_NUM[tipo] || 'pol';
    if (pais) {
      var nums = D.tipoNum[u.pais], vistos = {};
      [tn, 'pol', 'amb', 'fue'].forEach(function (k, i) { var n = nums[k]; if (vistos[n + k]) return; vistos[n + k] = 1; if (i > 0 && nums[k] === nums[tn] && k !== tn) return; c.appendChild(enlace(X[k] + ' ' + n, 'tel:' + n, i === 0 ? BTNR : BTN)); });
      if (u.pais === 'UA') c.appendChild(enlace('112 (' + (L === 'en' ? 'mobile' : L === 'pt' ? 'celular' : 'celular') + ')', 'tel:112', BTN));
    } else {
      c.appendChild(el('div', 'font-size:13px;color:#475569;margin-bottom:4px', X.todo + ':'));
      Object.keys(D.paises).forEach(function (k) { var n = D.tipoNum[k][tn]; c.appendChild(enlace(D.paises[k].n[L] + ' · ' + n, 'tel:' + n, BTN)); });
    }
    // avisar
    var cs = contactos(), f = el('div', 'margin:8px 0');
    var texto = X.msg(tipo, pos ? pos.lat.toFixed(5) : null, pos ? pos.lon.toFixed(5) : null);
    if (cs.length) f.appendChild(enlace(X.avisar, 'sms:' + cs.map(function (k) { return k.t; }).join(',') + '?body=' + encodeURIComponent(texto), BTN));
    f.appendChild(boton(T.comp, function () { compartir(texto, L); }));
    if (!cs.length) { f.appendChild(boton(X.b.cont, function () { tarjetaContactos(L); }, BTN)); c.appendChild(f); c.appendChild(el('div', 'font-size:12px;color:#475569', X.sinCont)); } else c.appendChild(f);
    // pasos
    c.appendChild(el('div', 'font-weight:700;margin:10px 0 4px', '✅'));
    (X.pasos[tipo] || []).forEach(function (p, i) { c.appendChild(el('div', 'margin:4px 0;line-height:1.35', (i + 1) + '. ' + p)); });
    // frase en idioma local
    var lang = pais ? pais.lang : 'en', F = (D.frasesEmer[lang] || D.frasesEmer.en)[tipo];
    if (F) { c.appendChild(el('div', 'font-weight:700;margin:10px 0 4px', '🗣️ ' + X.frase + ' (' + D.langNombre[lang] + ')')); c.appendChild(el('div', 'font-size:21px;line-height:1.35;padding:8px 10px;background:#f1f5f9;border-radius:10px', F)); }
    c.appendChild(el('div', 'font-size:12px;color:#92400e;background:#fffbeb;border-radius:8px;padding:6px 8px;margin-top:10px', '⚠️ ' + X.nota));
    M.appendChild(c); M.scrollTop = M.scrollHeight;
  }

  /* botón rojo en la pestaña Guía */
  function botonGuia() {
    try {
      var g = document.getElementById('t-guide'); if (!g || g.querySelector('.csn-sos')) return;
      var b = document.createElement('button'); b.className = 'btn csn-sos'; b.textContent = '🆘 EMERGENCIA'; b.style.cssText = 'background:#dc2626;color:#fff;margin:10px 0;width:100%';
      b.onclick = function () { if (typeof W.tab === 'function') W.tab('chat'); var nl = (navigator.language || 'es').slice(0, 2); menuEmergencia(nl === 'pt' ? 'pt' : nl === 'en' ? 'en' : 'es'); };
      var h = g.querySelector('h1'); if (h && h.nextSibling) h.parentNode.insertBefore(b, h.nextSibling.nextSibling || h.nextSibling); else g.insertBefore(b, g.firstChild);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botonGuia); else botonGuia();
  setTimeout(botonGuia, 1500);

  var RE_ROBO = /\b(me robaron|me han robado|me asaltaron|me atracaron|me quitaron el (celular|telefono|bolso|cartera)|asalto|atraco|robbed|i was robbed|i got robbed|mugged|fui roubad[oa]|me roubaram|assaltaram|assalto)\b/;
  var RE_DROGA = /\b(me drogaron|me han drogado|creo que me drogaron|me echaron algo|me pusieron algo en (la )?(bebida|copa|trago)|burundanga|escopolamina|drugged|spiked|my drink was spiked|me drogaram|colocaram algo na minha bebida)\b/;
  var RE_HERIDO = /\b(estoy herid[oa]|me accidente|tuve un accidente|necesito una ambulancia|i am injured|i m injured|i need an ambulance|estou ferid[oa]|preciso de uma ambulancia)\b/;
  var RE_FUEGO = /\b(hay un incendio|incendio|fire|there is a fire|incendio en|tem um incendio|ha um incendio)\b/;
  var RE_ALERTA = /\b(alerta aerea|alerta aereo|air raid|air alert|bombardeo|ataque aereo|повітряна тривога)\b/;
  var RE_SOS = /^(sos|emergencia|emergency|emergencia|ayuda urgente|help me|socorro|urgent help|ajuda urgente|emergencia ahora)$/;
  var prev2 = W.localAsk;
  W.localAsk = function (t) {
    var n = norm(t), L = idioma(t);
    if (RE_DROGA.test(n)) { setTimeout(function () { emergencia('droga', L); }, 100); return; }
    if (RE_ROBO.test(n)) { setTimeout(function () { emergencia('robo', L); }, 100); return; }
    if (RE_HERIDO.test(n)) { setTimeout(function () { emergencia('herido', L); }, 100); return; }
    if (RE_ALERTA.test(n)) { setTimeout(function () { emergencia('alerta', L); }, 100); return; }
    if (/^(hay un incendio|incendio|fire|there is a fire|tem um incendio|ha um incendio)$/.test(n) || RE_FUEGO.test(n) && n.split(' ').length <= 5) { setTimeout(function () { emergencia('incendio', L); }, 100); return; }
    if (RE_SOS.test(n) || /^(mis contactos|contactos de confianza|trusted contacts|contatos de confianca|meus contatos)$/.test(n)) { var cont = /contact/.test(n); setTimeout(function () { cont ? tarjetaContactos(L) : menuEmergencia(L); }, 100); return; }
    return prev2.apply(this, arguments);
  };
  W.chronoCompanionLost = function () { if (typeof W.tab === 'function') W.tab('chat'); menuEmergencia('es'); };

  W.CSNRescate = { menu: menuEmergencia, emergencia: emergencia, ubicar: ubicar, dist: dist, rumbo: rumbo, cardinal: cardinal, destino: destino, mePerdi: mePerdi, _simular: function (lat, lon, acc) { ultima = { lat: lat, lon: lon, acc: acc || 20, t: Date.now() }; } };
})(window);
