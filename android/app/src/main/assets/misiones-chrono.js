/* Chrono Lab · Misiones guiadas — tutor que NO regala la respuesta.
 * Red simulada + terminal propia + pistas escalonadas que dependen de lo que ya probaste.
 * Autónomo: añade un botón flotante "Misiones" y un panel a pantalla completa. Sin dependencias. */
(function () {
  'use strict';
  var HOSTS = {
    '192.168.1.1':  { n: 'router', vivo: true,  puertos: [[53, 'abierto', 'dns'], [80, 'abierto', 'http']] },
    '192.168.1.10': { n: 'impresora', vivo: false },
    '192.168.1.20': { n: 'servidor-oficina', vivo: true, puertos: [[22, 'abierto', 'ssh'], [23, 'abierto', 'telnet'], [80, 'abierto', 'http'], [443, 'cerrado', 'https']] },
    '192.168.1.30': { n: 'camara-patio', vivo: false },
    '192.168.1.50': { n: 'soporte', vivo: true, puertos: [[443, 'abierto', 'https']] }
  };
  var DNS = { 'router.chronolab': '192.168.1.1', 'servidor.chronolab': '192.168.1.20', 'soporte.chronolab': '192.168.1.50' };

  var MISIONES = [
    { id: 'red', t: 'Conoce tu red', n: 1,
      hist: 'Tu teléfono está en el Wi-Fi de una oficina pequeña. Para proteger una red, primero hay que saber quién es quién.',
      meta: '¿Cuál es la IP del router, la puerta de enlace por donde sale todo hacia internet?',
      resp: ['192.168.1.1'], necesita: ['ip route', 'ip a'],
      chips: ['ayuda', 'ip a', 'ip route'],
      errores: [[/192\.168\.1\.23/, 'Esa es la IP de tu propio teléfono, no la del router. ¿Qué línea habla de "default" o de salida a internet?']],
      pistas: [
        ['Piensa: ¿qué comando te mostraría por dónde sale tu tráfico? Escribe "ayuda" para ver los comandos.', 'Ya miraste tu red. Busca la línea que dice "default": ahí está la ruta por defecto.'],
        ['Hay un comando que muestra las rutas: empieza por "ip".', 'La puerta de enlace aparece después de la palabra "via".'],
        ['Prueba "ip route".', 'Es el número que sigue a "default via".']
      ],
      explica: 'La puerta de enlace (gateway) es el router: todo lo que no es de tu red local pasa por él. Saber cuál es sirve para detectar si alguien la suplanta.' },
    { id: 'vivo', t: '¿Quién está encendido?', n: 2,
      hist: 'En la oficina hay tres equipos con IP fija: 192.168.1.10, 192.168.1.20 y 192.168.1.30. Solo uno está encendido.',
      meta: '¿Cuál de los tres equipos responde? (escribe su IP completa)',
      resp: ['192.168.1.20'], necesita: ['ping'],
      chips: ['ping 192.168.1.10', 'ping 192.168.1.20', 'ping 192.168.1.30'],
      errores: [],
      pistas: [
        ['¿Con qué comando se comprueba si un equipo contesta? Un "toque" a cada IP.', 'Ya probaste algunos. Ve cuáles dicen "respuesta" y cuáles "tiempo agotado".'],
        ['El comando se llama ping y lleva la IP detrás.', 'Revisa el que no probaste todavía, o repite los que no tuvieron respuesta.'],
        ['Prueba "ping" con cada una de las tres IP.', 'El que responde con "tiempo=..." es el encendido.']
      ],
      explica: 'Ping envía pequeños paquetes y espera respuesta. Es la primera prueba de cualquier diagnóstico, aunque un equipo puede estar encendido y bloquear el ping.' },
    { id: 'dns', t: 'El nombre y el número', n: 3,
      hist: 'A las personas les gustan los nombres y a las redes los números. El servicio DNS traduce uno en otro.',
      meta: '¿Qué IP tiene el nombre soporte.chronolab?',
      resp: ['192.168.1.50'], necesita: ['nslookup'],
      chips: ['nslookup soporte.chronolab', 'nslookup servidor.chronolab'],
      errores: [[/192\.168\.1\.20/, 'Esa IP es de servidor.chronolab. Fíjate en que preguntaste por el nombre correcto.']],
      pistas: [
        ['¿Qué herramienta pregunta a un servidor DNS por un nombre?', 'Ya consultaste un nombre. Verifica que sea soporte.chronolab y lee la línea "Dirección".'],
        ['Su nombre empieza con "ns".', 'Compara el nombre que consultaste con el de la pregunta.'],
        ['Es "nslookup" seguido del nombre.', 'La respuesta está en la línea Dirección de soporte.chronolab.']
      ],
      explica: 'Si alguien falsifica las respuestas DNS puede llevarte a una página falsa aunque escribas bien el nombre. Por eso existen DNS cifrado y DNSSEC.' },
    { id: 'puertos', t: 'Puertas abiertas', n: 4,
      hist: 'Escanear puertos es mirar qué "puertas" tiene abiertas un equipo. Aquí solo se practica sobre la red simulada: en la vida real, escanear redes ajenas sin permiso es ilegal.',
      meta: 'El servidor-oficina (192.168.1.20) tiene abierto un puerto de administración remota que envía usuario y clave SIN cifrar. ¿Cuál es? (número)',
      resp: ['23'], necesita: ['escanear'],
      chips: ['escanear 192.168.1.20', 'escanear 192.168.1.1'],
      errores: [[/^22$/, 'El 22 es SSH, que sí cifra la conexión. Busca el servicio antiguo que no.'], [/^80$/, 'El 80 es una web (http) y no es de administración remota. Busca otro servicio de la lista.']],
      pistas: [
        ['Necesitas ver qué puertos tiene abiertos ese equipo. Hay un comando de escaneo; mira "ayuda".', 'Ya tienes la lista. ¿Cuáles son de administración remota (entrar y controlar el equipo)?'],
        ['El comando se llama "escanear" y lleva la IP.', 'De los servicios abiertos, dos sirven para entrar al equipo: uno cifra y el otro es muy antiguo.'],
        ['Escanea 192.168.1.20.', 'Telnet es el antiguo, sin cifrado. Mira qué número tiene.']
      ],
      explica: 'Telnet (puerto 23) manda todo en texto plano; SSH (22) lo cifra. En una red real se desactiva Telnet y se deja solo SSH con claves.' },
    { id: 'subred', t: 'Cuántos caben', n: 5,
      hist: 'Vas a dividir la red de la oficina en una subred 192.168.1.0/26 para aislar las cámaras. Antes hay que saber cuántos equipos caben.',
      meta: '¿Cuántos equipos (hosts) útiles tiene la subred 192.168.1.0/26?',
      resp: ['62'], necesita: ['ipcalc'],
      chips: ['ipcalc 192.168.1.0/26', 'ipcalc 192.168.1.0/24'],
      errores: [[/^64$/, 'Casi: 64 son las direcciones totales, pero dos no se pueden asignar a equipos. ¿Cuáles?']],
      pistas: [
        ['Puedes calcularlo a mano o con la calculadora de redes: mira "ayuda".', 'Compara la salida: ¿es el total de direcciones o los hosts útiles?'],
        ['El /26 usa 26 bits para la red; quedan 32 - 26 para los equipos.', 'Del total de direcciones se restan dos: la de red y la de difusión (broadcast).'],
        ['Con 6 bits libres hay 2^6 direcciones.', '2^6 = 64, menos 2 reservadas.']
      ],
      explica: 'En cada subred la primera dirección identifica la red y la última es la de difusión, por eso los hosts útiles son 2^(bits libres) - 2.' }
  ];

  // ---------- red simulada ----------
  function ip2n(s) { var p = s.split('.').map(Number); return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]; }
  function n2ip(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function resolver(x) { return DNS[x] || x; }
  function ejecutar(linea, st) {
    var p = linea.trim().split(/\s+/), c = (p[0] || '').toLowerCase(), a = p[1] || '', out = [], clave = c;
    if (c === 'ip') { clave = (a === 'route' || a === 'r') ? 'ip route' : 'ip a'; }
    if (c === 'ayuda' || c === 'help') {
      out = ['Comandos (red simulada):', '  ip a              tu dirección', '  ip route          rutas y puerta de enlace', '  ping <ip|nombre>  ¿contesta el equipo?',
        '  nslookup <nombre> consulta DNS', '  escanear <ip>     puertos abiertos', '  ipcalc <ip/n>     calculadora de subred',
        '  pista             pedir una pista', '  responder <dato>  entregar tu respuesta', '  limpiar           borrar pantalla'];
    } else if (clave === 'ip a') {
      out = ['wlan0: 192.168.1.23/24', '  mac 02:00:00:aa:bb:cc  estado: UP'];
    } else if (clave === 'ip route') {
      out = ['default via 192.168.1.1 dev wlan0', '192.168.1.0/24 dev wlan0 src 192.168.1.23'];
    } else if (c === 'ping') {
      var d = resolver(a), h = HOSTS[d];
      if (!a) out = ['uso: ping <ip|nombre>'];
      else {
        out = ['PING ' + d + ' (3 paquetes)'];
        for (var i = 0; i < 3; i++) out.push(h && h.vivo ? 'respuesta de ' + d + ': tiempo=' + (2 + i) + ' ms' : 'tiempo de espera agotado');
        out.push(h && h.vivo ? '3 enviados, 3 recibidos' : '3 enviados, 0 recibidos (apagado o inalcanzable)');
      }
    } else if (c === 'nslookup') {
      if (!a) out = ['uso: nslookup <nombre>'];
      else if (DNS[a]) out = ['Servidor: 192.168.1.1', 'Nombre: ' + a, 'Dirección: ' + DNS[a]];
      else out = ['Servidor: 192.168.1.1', 'NXDOMAIN: no existe ' + a];
    } else if (c === 'escanear') {
      var h2 = HOSTS[resolver(a)];
      if (!a) out = ['uso: escanear <ip>'];
      else if (!h2 || !h2.vivo) out = ['sin respuesta de ' + a];
      else {
        out = ['Escaneo simulado de ' + resolver(a) + ' (' + h2.n + ')', 'PUERTO  ESTADO   SERVICIO'];
        h2.puertos.forEach(function (q) { out.push(('' + q[0]).padEnd(7) + ' ' + q[1].padEnd(8) + ' ' + q[2]); });
        out.push('(red de práctica: nunca escanees redes ajenas sin permiso)');
      }
    } else if (c === 'ipcalc') {
      var m = /^(\d+\.\d+\.\d+\.\d+)\/(\d+)$/.exec(a);
      if (!m || +m[2] > 32) out = ['uso: ipcalc 192.168.1.0/26'];
      else {
        var bits = +m[2], mask = bits ? ((0xFFFFFFFF << (32 - bits)) >>> 0) : 0, red = (ip2n(m[1]) & mask) >>> 0, br = (red | (~mask >>> 0)) >>> 0;
        var tot = Math.pow(2, 32 - bits);
        out = ['Red:        ' + n2ip(red) + '/' + bits, 'Máscara:    ' + n2ip(mask), 'Difusión:   ' + n2ip(br), 'Direcciones totales: ' + tot, 'Hosts útiles: ' + (bits >= 31 ? (bits === 31 ? 2 : 1) : tot - 2)];
      }
    } else { out = ['comando no reconocido: ' + c + '  (escribe "ayuda")']; clave = null; }
    return { out: out, clave: clave };
  }

  // ---------- estado ----------
  var guardado = {};
  try { guardado = JSON.parse(localStorage.getItem('csn_misiones') || '{}'); } catch (e) {}
  function guardar() { try { localStorage.setItem('csn_misiones', JSON.stringify(guardado)); } catch (e) {} }
  var st = { vista: 'lista', m: null, cmds: {}, pistas: 0, hecho: false, vistos: false };
  var root, cuerpo;

  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, c, fn) { var b = el('button', c, txt); b.type = 'button'; b.addEventListener('click', function (ev) { ev.preventDefault(); fn(); }); return b; }
  function estrellas(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }

  function css() {
    if (document.getElementById('misiones-css')) return;
    var s = el('style'); s.id = 'misiones-css';
    s.textContent =
      '#mis-fab{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9998;background:#2563eb;color:#fff;border:0;border-radius:24px;padding:12px 18px;font-size:16px;box-shadow:0 4px 14px rgba(0,0,0,.4)}' +
      '#mis-root{position:fixed;inset:0;z-index:9999;background:#0b1220;color:#cbd5e1;display:none;flex-direction:column;font-family:inherit;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}' +
      '#mis-root.on{display:flex}' +
      '#mis-top{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #1e293b}' +
      '#mis-top b{color:#fff;font-size:18px}' +
      '#mis-body{flex:1;overflow-y:auto;padding:14px;-webkit-overflow-scrolling:touch}' +
      '.mis-b{background:#1e2a4a;color:#e2e8f0;border:0;border-radius:12px;padding:12px 14px;font-size:15px;touch-action:manipulation}' +
      '.mis-b:active{background:#2b3d6b}.mis-p{background:#2563eb}.mis-h{background:#8a3d0c}' +
      '.mis-card{display:block;width:100%;text-align:left;margin-bottom:10px;padding:14px}' +
      '.mis-t{color:#94a3b8;font-size:15px;line-height:1.45;margin:8px 0}' +
      '.mis-tutor{background:#10233f;border-left:3px solid #38bdf8;border-radius:8px;padding:10px 12px;margin:10px 0;color:#bae6fd;font-size:15px;line-height:1.45}' +
      '.mis-meta{background:#14213d;border-radius:10px;padding:12px;margin:10px 0;color:#fff;font-size:16px;line-height:1.4}' +
      '.mis-term{background:#050a14;border:1px solid #1e293b;border-radius:10px;padding:10px;height:230px;overflow-y:auto;font:13px/1.4 monospace;color:#86efac;white-space:pre-wrap;word-break:break-word}' +
      '.mis-term .u{color:#7dd3fc}.mis-term .e{color:#fca5a5}' +
      '.mis-row{display:flex;gap:8px;margin:8px 0}.mis-in{flex:1;background:#0f172a;border:1px solid #334155;border-radius:10px;color:#fff;padding:12px;font:15px monospace;min-width:0}' +
      '.mis-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.mis-chip{background:#0f172a;border:1px solid #334155;color:#cbd5e1;border-radius:16px;padding:7px 11px;font:13px monospace}' +
      '.mis-ok{color:#86efac;font-weight:600}.mis-link{background:none;border:0;color:#7dd3fc;font-size:16px;padding:4px 0}';
    document.head.appendChild(s);
  }

  function pintar() {
    cuerpo.textContent = '';
    if (st.vista === 'lista') return lista();
    return mision();
  }
  function lista() {
    cuerpo.appendChild(el('div', 'mis-t', 'Aquí no te doy la respuesta: te hago pensar. Practica en una red simulada y pide pistas cuando te atasques. Menos pistas, más estrellas.'));
    MISIONES.forEach(function (m) {
      var g = guardado[m.id], b = btn('', 'mis-b mis-card', function () { abrir(m); });
      b.appendChild(el('div', '', m.n + '. ' + m.t + (g ? '   ' + estrellas(g.e) : '')));
      var sub = el('div', 'mis-t', m.meta); sub.style.margin = '4px 0 0'; b.appendChild(sub);
      cuerpo.appendChild(b);
    });
  }
  function mision() {
    var m = st.m;
    cuerpo.appendChild(btn('← Misiones', 'mis-link', function () { st.vista = 'lista'; pintar(); }));
    cuerpo.appendChild(el('div', 'mis-t', m.hist));
    cuerpo.appendChild(el('div', 'mis-meta', '🎯 ' + m.meta));
    cuerpo.appendChild(el('div', 'mis-tutor', st.tutor || 'Soy tu tutor. No te daré la respuesta: te haré preguntas. Escribe "pista" cuando te atasques.'));
    var term = el('div', 'mis-term'); term.id = 'mis-term'; (st.log || []).forEach(function (l) { term.appendChild(l.cloneNode(true)); });
    cuerpo.appendChild(term); term.scrollTop = term.scrollHeight;
    var chips = el('div', 'mis-chips');
    m.chips.concat(['pista']).forEach(function (c) { chips.appendChild(btn(c, 'mis-chip', function () { entrada.value = c; entrada.focus(); })); });
    cuerpo.appendChild(chips);
    var fila = el('div', 'mis-row'), entrada = el('input', 'mis-in');
    entrada.placeholder = 'escribe un comando…'; entrada.setAttribute('autocapitalize', 'off'); entrada.setAttribute('autocomplete', 'off'); entrada.setAttribute('autocorrect', 'off');
    var enviar = function () { var v = entrada.value; entrada.value = ''; if (v.trim()) correr(v); };
    entrada.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); enviar(); } });
    fila.appendChild(entrada); fila.appendChild(btn('Enviar', 'mis-b mis-p', enviar)); cuerpo.appendChild(fila);
    var acc = el('div', 'mis-row');
    acc.appendChild(btn('💡 Pista', 'mis-b mis-h', function () { pedirPista(); }));
    if (st.pistas >= 3 && !st.hecho) acc.appendChild(btn('Ver solución', 'mis-b', function () { solucion(); }));
    cuerpo.appendChild(acc);
    if (st.hecho) {
      var n = guardado[m.id] ? guardado[m.id].e : 1;
      cuerpo.appendChild(el('div', 'mis-ok', '¡Misión cumplida! ' + estrellas(n)));
      cuerpo.appendChild(el('div', 'mis-tutor', 'Lo que aprendiste: ' + m.explica));
      var sig = MISIONES[MISIONES.indexOf(m) + 1];
      cuerpo.appendChild(sig ? btn('Siguiente misión →', 'mis-b mis-p', function () { abrir(sig); }) : btn('Volver a las misiones', 'mis-b mis-p', function () { st.vista = 'lista'; pintar(); }));
    }
  }
  function linea(txt, cls) { var d = el('div', cls || '', txt); st.log.push(d); var t = document.getElementById('mis-term'); if (t) { t.appendChild(d.cloneNode(true)); t.scrollTop = t.scrollHeight; } }
  function tutor(txt) { st.tutor = txt; var n = cuerpo.querySelector('.mis-tutor'); if (n) n.textContent = txt; }
  function abrir(m) { st = { vista: 'mision', m: m, cmds: {}, pistas: 0, hecho: false, log: [], tutor: '' }; pintar(); }

  function necesitaHecho(m) { return m.necesita.some(function (k) { return st.cmds[k]; }); }
  function pedirPista() {
    var m = st.m, nivel = Math.min(st.pistas, 2);
    tutor('💡 ' + m.pistas[nivel][necesitaHecho(m) ? 1 : 0]);
    st.pistas++; pintar();
  }
  function solucion() { tutor('La respuesta era ' + st.m.resp[0] + '. Repasa por qué: ' + st.m.explica); linea('→ solución mostrada', 'e'); }
  function correr(v) {
    var m = st.m, p = v.trim().split(/\s+/), c = p[0].toLowerCase();
    linea('csn@lab:~$ ' + v, 'u');
    if (c === 'limpiar' || c === 'clear') { st.log = []; var t = document.getElementById('mis-term'); if (t) t.textContent = ''; return; }
    if (c === 'pista') { pedirPista(); return; }
    if (c === 'responder') { return responder(p.slice(1).join(' ')); }
    var r = ejecutar(v, st);
    r.out.forEach(function (o) { linea(o, r.clave === null ? 'e' : ''); });
    if (r.clave && m.necesita.indexOf(r.clave) >= 0 && !st.cmds[r.clave]) tutor('Buen comando. Lee la salida línea por línea: ¿cuál responde la pregunta? Entrégala con "responder <dato>".');
    if (r.clave) st.cmds[r.clave] = 1;
  }
  function responder(x) {
    var m = st.m; x = (x || '').trim();
    if (!x) return tutor('Escribe tu respuesta así: responder <dato>');
    if (m.resp.indexOf(x) >= 0) {
      st.hecho = true;
      var e = st.pistas === 0 ? 3 : st.pistas === 1 ? 2 : 1, ant = guardado[m.id];
      if (!ant || e > ant.e) guardado[m.id] = { e: e }; guardar();
      try { document.dispatchEvent(new CustomEvent('misiones:completada', { detail: { id: m.id, estrellas: e } })); } catch (er) {}
      tutor('¡Eso es! Lo razonaste tú.'); pintar(); return;
    }
    var msg = 'Todavía no. Revisa la salida de tus comandos y vuelve a intentarlo.';
    m.errores.forEach(function (q) { if (q[0].test(x)) msg = q[1]; });
    linea('✗ ' + x + ' no es correcto', 'e'); tutor(msg);
  }

  function montar() {
    if (document.getElementById('mis-fab')) return;
    css();
    var fab = btn('🎯 Misiones', '', function () { root.classList.add('on'); pintar(); });
    fab.id = 'mis-fab'; document.body.appendChild(fab);
    root = el('div'); root.id = 'mis-root';
    var top = el('div'); top.id = 'mis-top';
    top.appendChild(el('b', '', 'Misiones guiadas'));
    top.appendChild(btn('✕', 'mis-b', function () { root.classList.remove('on'); }));
    cuerpo = el('div'); cuerpo.id = 'mis-body';
    root.appendChild(top); root.appendChild(cuerpo); document.body.appendChild(root);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  window.MisionesChrono = { abrir: function () { montar(); root.classList.add('on'); pintar(); }, _ejecutar: ejecutar };
})();
