/* CSN · Primer Contacto — juego original: hackea a 5 alienígenas resolviendo retos reales de ciberseguridad. */
(function () {
  'use strict';
  var G = window, D = document, MAIL = 'contactochronoshield@gmail.com';
  var root = null, sky = null, raf = 0, S = null, saved = { best: 0 };

  function load() { try { var o = JSON.parse(localStorage.getItem('csn_primer_contacto')); if (o) saved = o; } catch (e) {} }
  function save() { try { localStorage.setItem('csn_primer_contacto', JSON.stringify(saved)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- alienígenas (SVG original) ---------- */
  var TENT = function (c) { return '<g stroke="' + c + '" stroke-width="9" stroke-linecap="round" fill="none"><path d="M48 84 Q36 106 52 122"/><path d="M66 90 Q60 112 72 124"/><path d="M94 90 Q100 112 88 124"/><path d="M112 84 Q124 106 108 122"/></g>'; };
  var EYES = function (y, dx, r) { return '<circle cx="' + (80 - dx) + '" cy="' + y + '" r="' + r + '" fill="#fff"/><circle cx="' + (80 + dx) + '" cy="' + y + '" r="' + r + '" fill="#fff"/><circle class="pc-bl" cx="' + (80 - dx + 2) + '" cy="' + (y + 2) + '" r="' + (r / 2) + '" fill="#0b0f1a"/><circle class="pc-bl" cx="' + (80 + dx - 2) + '" cy="' + (y + 2) + '" r="' + (r / 2) + '" fill="#0b0f1a"/>'; };
  var ART = {
    phish: '<g class="pc-fl">' + TENT('#6d28d9') + '<ellipse cx="80" cy="52" rx="44" ry="38" fill="#8b5cf6"/><ellipse cx="68" cy="38" rx="18" ry="9" fill="#c4b5fd" opacity=".45"/>' + EYES(50, 17, 11) + '<path d="M60 74 Q80 88 100 74" stroke="#1e1b4b" stroke-width="3" fill="none"/><g transform="translate(112 96) rotate(-14)"><rect width="30" height="20" rx="3" fill="#fde68a"/><path d="M0 0 L15 12 L30 0" stroke="#92400e" stroke-width="2" fill="none"/></g></g>',
    clave: '<g class="pc-fl"><rect x="36" y="22" width="88" height="80" rx="16" fill="#16a34a"/><rect x="44" y="30" width="72" height="22" rx="6" fill="#bbf7d0" opacity=".35"/>' + EYES(58, 20, 12) + '<rect x="50" y="82" width="60" height="14" rx="4" fill="#052e16"/><g fill="#d1fae5"><rect x="54" y="84" width="8" height="10"/><rect x="66" y="84" width="8" height="10"/><rect x="78" y="84" width="8" height="10"/><rect x="90" y="84" width="8" height="10"/></g><rect x="74" y="8" width="12" height="16" rx="3" fill="#15803d"/><circle cx="80" cy="8" r="5" fill="#facc15"/></g>',
    cifra: '<g class="pc-fl"><circle cx="80" cy="64" r="46" fill="#0ea5e9"/><circle cx="80" cy="64" r="46" fill="none" stroke="#bae6fd" stroke-width="3" stroke-dasharray="4 8"/><rect x="48" y="44" width="64" height="26" rx="13" fill="#082f49"/><circle class="pc-bl" cx="64" cy="57" r="7" fill="#22d3ee"/><circle class="pc-bl" cx="96" cy="57" r="7" fill="#22d3ee"/><path d="M62 86 L70 80 L78 86 L86 80 L94 86 L102 80" stroke="#082f49" stroke-width="3" fill="none"/><path d="M80 18 V4" stroke="#bae6fd" stroke-width="3"/><circle cx="80" cy="4" r="4" fill="#f472b6"/></g>',
    puerto: '<g class="pc-fl"><ellipse cx="80" cy="66" rx="52" ry="42" fill="#ea580c"/><ellipse cx="62" cy="46" rx="22" ry="10" fill="#fdba74" opacity=".45"/>' + EYES(46, 16, 9) + '<g fill="#431407"><ellipse cx="46" cy="82" rx="9" ry="12"/><ellipse cx="68" cy="88" rx="9" ry="12"/><ellipse cx="92" cy="88" rx="9" ry="12"/><ellipse cx="114" cy="82" rx="9" ry="12"/></g><g fill="#fed7aa"><rect x="43" y="74" width="6" height="5"/><rect x="65" y="80" width="6" height="5"/><rect x="89" y="80" width="6" height="5"/><rect x="111" y="74" width="6" height="5"/></g></g>',
    gemelo: '<g class="pc-fl"><ellipse cx="68" cy="66" rx="38" ry="40" fill="#db2777" opacity=".5"/><ellipse cx="92" cy="62" rx="38" ry="40" fill="#f472b6"/>' + EYES(54, 14, 10).replace(/translate/g, 'translate') + '<path d="M74 82 Q92 94 110 82" stroke="#500724" stroke-width="3" fill="none"/><path d="M56 22 L50 6 M104 20 L112 4" stroke="#f9a8d4" stroke-width="4" stroke-linecap="round"/></g>'
  };

  /* ---------- niveles ---------- */
  var LV = [
    { id: 'phish', nombre: 'Phishox', amenaza: 'Phishing', obj: 'Toca las 4 señales de trampa en su mensaje. Si tocas algo inocente, pierdes un escudo.', cmd: 'hack --objetivo phishox --modo detectar-trampas' },
    { id: 'clave', nombre: 'Claveón', amenaza: 'Contraseñas débiles', obj: 'Su bóveda usa una de estas claves. Elige la que más tardaría en romperse un ataque.', cmd: 'hack --objetivo claveon --modo diccionario' },
    { id: 'cifra', nombre: 'Cifrador', amenaza: 'Cifrado', obj: 'Intercepta su mensaje. Cada letra fue movida N lugares: ajusta el desplazamiento hasta que se lea.', cmd: 'hack --objetivo cifrador --modo descifrar' },
    { id: 'puerto', nombre: 'Puertoide', amenaza: 'Puertos expuestos', obj: 'Cierra los servicios peligrosos de su nave. No cierres los que necesita para funcionar bien.', cmd: 'hack --objetivo puertoide --modo escaneo-puertos' },
    { id: 'gemelo', nombre: 'Gemelón', amenaza: 'Wi-Fi gemelo', obj: 'Gemelón clonó tu red. Conéctate solo a la verdadera.', cmd: 'hack --objetivo gemelon --modo wifi' }
  ];

  var CSS = '#pc{position:fixed;inset:0;z-index:2147483000;background:#04070f;color:#dff4ff;font:15px/1.4 sans-serif;display:flex;flex-direction:column;overflow:hidden}' +
    '#pc canvas{position:absolute;inset:0;width:100%;height:100%}#pc .pc-w{position:relative;display:flex;flex-direction:column;height:100%;padding:10px 12px;max-width:520px;margin:0 auto;width:100%;box-sizing:border-box;overflow:auto}' +
    '.pc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.pc-t{font:700 13px monospace;color:#22d3ee;letter-spacing:1px}' +
    '.pc-x{background:#10213d;color:#cfe3ff;border:1px solid #234b7d;border-radius:10px;padding:7px 12px;font-size:13px}' +
    '.pc-al{display:flex;align-items:center;gap:12px;background:rgba(10,20,40,.75);border:1px solid #1e3a66;border-radius:16px;padding:8px 12px}.pc-al svg{width:96px;height:80px;flex:none}' +
    '.pc-n{font:700 18px sans-serif;color:#fff}.pc-th{font:12px monospace;color:#f472b6}.pc-bar{height:9px;border-radius:5px;background:#18233b;margin-top:7px;overflow:hidden}.pc-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#22d3ee,#a78bfa);transition:width .6s}' +
    '.pc-log{font:12px monospace;color:#4ade80;margin:8px 2px;min-height:34px;white-space:pre-wrap}.pc-box{background:rgba(10,20,40,.82);border:1px solid #1e3a66;border-radius:16px;padding:12px;margin-bottom:10px}' +
    '.pc-b{display:block;width:100%;box-sizing:border-box;background:#0891b2;color:#fff;border:0;border-radius:12px;padding:13px;font:700 15px sans-serif;margin-top:8px}.pc-b.g{background:#16a34a}.pc-b.s{background:#14233f;color:#9fb4d6;font-weight:600}' +
    '.pc-o{display:block;width:100%;box-sizing:border-box;text-align:left;background:#10213d;color:#e8f3ff;border:1px solid #234b7d;border-radius:12px;padding:12px;margin-top:8px;font-size:14px}.pc-o small{display:block;color:#9fb4d6;margin-top:3px;font-size:12px}' +
    '.pc-o.ok{border-color:#4ade80;background:#0b2a1a}.pc-o.no{border-color:#f87171;background:#2a1010}.pc-o.off{opacity:.55}' +
    '.pc-mail{font:13px/1.6 monospace;background:#0a1224;border-radius:10px;padding:10px;color:#cbd9ef}.pc-mail span{border-radius:4px;padding:0 2px;cursor:pointer}.pc-mail span.on{background:#7f1d1d;color:#fecaca}.pc-mail span.bad{background:#7c2d12}' +
    '.pc-code{font:700 18px monospace;letter-spacing:2px;text-align:center;padding:10px;border-radius:10px;background:#0a1224;margin:6px 0}.pc-row{display:flex;gap:8px;align-items:center}.pc-row .pc-b{margin-top:0}' +
    '.pc-lv{display:flex;gap:6px;color:#f87171;font-size:16px}.pc-les{border-left:3px solid #22d3ee;padding-left:10px;color:#cfe3ff;font-size:13.5px;margin-top:8px}' +
    '.pc-fl{animation:pcfl 3s ease-in-out infinite;transform-origin:center}.pc-bl{animation:pcbl 4s infinite;transform-box:fill-box;transform-origin:center}' +
    '@keyframes pcfl{0%,100%{transform:translateY(-3px)}50%{transform:translateY(5px)}}@keyframes pcbl{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '.pc-sk{animation:pcsk .35s}@keyframes pcsk{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}' +
    '.pc-boom svg{animation:pcbo .8s forwards}@keyframes pcbo{0%{transform:scale(1);filter:none}30%{transform:scale(1.25);filter:brightness(3)}100%{transform:scale(0);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.pc-fl,.pc-bl{animation:none}}';

  function stars() {
    var c = sky, x = c.getContext('2d'), w = 0, h = 0, P = [], i;
    function rs() { w = c.width = G.innerWidth; h = c.height = G.innerHeight; }
    rs(); for (i = 0; i < 70; i++) P.push({ x: Math.random() * w, y: Math.random() * h, z: Math.random() * 1.6 + 0.3 });
    var still = G.CSN_LITE || (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
    function f() {
      if (!root) return; x.clearRect(0, 0, w, h);
      for (i = 0; i < P.length; i++) { var p = P[i]; x.fillStyle = 'rgba(190,225,255,' + (0.25 + p.z * 0.3) + ')'; x.fillRect(p.x, p.y, p.z, p.z); if (!still) { p.y += p.z * 0.35; if (p.y > h) { p.y = 0; p.x = Math.random() * w; } } }
      if (!still) raf = G.requestAnimationFrame(f);
    }
    f();
  }

  /* ---------- flujo ---------- */
  function $(s) { return root.querySelector(s); }
  function log(t, bad) { var l = $('.pc-log'); l.textContent = t; l.style.color = bad ? '#f87171' : '#4ade80'; }
  function hearts() { var s = ''; for (var i = 0; i < 3; i++) s += i < S.vidas ? '♥' : '♡'; return s; }
  function shell() {
    var L = LV[S.n];
    root.querySelector('.pc-w').innerHTML =
      '<div class="pc-top"><div class="pc-t">👽 PRIMER CONTACTO · ' + (S.n + 1) + '/5</div><div class="pc-lv">' + hearts() + '</div><button class="pc-x" id="pc-x">Cerrar ✕</button></div>' +
      '<div class="pc-al" id="pc-al"><svg viewBox="0 0 160 130">' + ART[L.id] + '</svg><div style="flex:1"><div class="pc-n">' + L.nombre + '</div><div class="pc-th">Amenaza: ' + L.amenaza + '</div><div class="pc-bar"><i id="pc-bar"></i></div></div></div>' +
      '<div class="pc-log"></div><div id="pc-body"></div>';
    $('#pc-x').onclick = cerrar; log('> ' + L.cmd);
  }
  function shield(p) { var b = $('#pc-bar'); if (b) b.style.width = Math.max(0, Math.round(p)) + '%'; }
  function fail(msg) {
    S.vidas--; S.err++; var a = $('#pc-al'); if (a) { a.classList.remove('pc-sk'); void a.offsetWidth; a.classList.add('pc-sk'); }
    $('.pc-lv').textContent = hearts(); log('✗ ' + msg, 1);
    if (S.vidas <= 0) over();
  }
  function over() {
    $('#pc-body').innerHTML = '<div class="pc-box"><div class="pc-n">Te hackearon 💥</div><div class="pc-les">El alienígena entró a tu red. En la vida real, estas mismas señales marcan la diferencia. Inténtalo de nuevo con lo que aprendiste.</div><button class="pc-b" id="pc-r">Reintentar misión</button><button class="pc-b s" id="pc-c">Cerrar</button></div>';
    $('#pc-r').onclick = function () { S.vidas = 3; go(S.n); }; $('#pc-c').onclick = cerrar;
  }
  function win(leccion) {
    shield(0); $('#pc-al').classList.add('pc-boom'); log('✔ HACKEO COMPLETADO · escudo destruido');
    var last = S.n === LV.length - 1;
    $('#pc-body').innerHTML = '<div class="pc-box"><div class="pc-n">¡Lo lograste!</div><div class="pc-les">' + leccion + '</div><button class="pc-b g" id="pc-nx">' + (last ? 'Ver resultado' : 'Siguiente alienígena') + '</button></div>';
    $('#pc-nx').onclick = function () { if (last) fin(); else { S.vidas = 3; go(S.n + 1); } };
  }
  function fin() {
    var st = S.err <= 1 ? 3 : S.err <= 3 ? 2 : 1; if (st > (saved.best || 0)) { saved.best = st; save(); }
    var rango = st === 3 ? 'Guardián galáctico' : st === 2 ? 'Defensor de la red' : 'Cadete de seguridad';
    root.querySelector('.pc-w').innerHTML =
      '<div class="pc-top"><div class="pc-t">👽 PRIMER CONTACTO</div><button class="pc-x" id="pc-x">Cerrar ✕</button></div>' +
      '<div class="pc-box" style="text-align:center;margin-top:30px"><div style="font-size:42px">' + '★'.repeat(st) + '<span style="color:#334155">' + '★'.repeat(3 - st) + '</span></div><div class="pc-n" style="margin:6px 0">' + rango + '</div>' +
      '<div class="pc-les" style="text-align:left">Hoy aprendiste a detectar phishing, elegir claves largas, entender el cifrado, cerrar puertos expuestos y reconocer un Wi-Fi gemelo. Eso protege tu vida digital, y la de tu empresa.</div>' +
      '<button class="pc-b g" id="pc-cu">Probar el Cubo de llaves (cifrado real)</button><button class="pc-b" id="pc-q">Quiero proteger mi empresa</button><button class="pc-b s" id="pc-a">Jugar otra vez</button></div>';
    $('#pc-x').onclick = cerrar; $('#pc-a').onclick = function () { S = { n: 0, vidas: 3, err: 0 }; go(0); };
    $('#pc-cu').onclick = function () { cerrar(); if (G.CSNCripto) G.CSNCripto.abrir(); };
    $('#pc-q').onclick = function () { try { G.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Quiero proteger mi empresa') + '&body=' + encodeURIComponent('Hola CSN, jugué Primer Contacto y quiero proteger mi empresa.'); } catch (e) {} };
  }
  function go(n) {
    S.n = n; shell(); var L = LV[n];
    $('#pc-body').innerHTML = '<div class="pc-box"><div class="pc-th" style="color:#22d3ee">MISIÓN ' + (n + 1) + ' · ' + L.nombre.toUpperCase() + '</div><div style="margin-top:6px">' + L.obj + '</div><button class="pc-b" id="pc-go">Iniciar hackeo</button></div>';
    $('#pc-go').onclick = function () { RET[L.id](); };
  }

  /* ---------- retos ---------- */
  var RET = {
    phish: function () {
      var found = 0, T = 4;
      $('#pc-body').innerHTML = '<div class="pc-box"><div class="pc-th">Toca las señales de trampa · <b id="pc-c">0/4</b></div><div class="pc-mail" id="pc-m">' +
        'De: <span data-f="Dominio falso: «banc0» con cero imita a un banco real.">soporte@banc0-seguro.xyz</span><br>' +
        'Asunto: <span data-f="Urgencia artificial: te apuran para que no pienses.">¡URGENTE! Tu cuenta será bloqueada en 1 hora</span><br><br>' +
        '<span data-n="1">Hola cliente,</span> verifica tus datos ahora en <span data-f="Enlace acortado: no sabes a dónde te lleva realmente.">http://bit.ly/verif-ya</span><br><br>' +
        'Responde con <span data-f="Nadie legítimo te pide tu clave ni el código SMS.">tu clave y el código que te llegó por SMS</span>.<br><br>' +
        '<span data-n="1">Atentamente, Equipo de Seguridad</span></div></div>';
      $('#pc-m').addEventListener('click', function (e) {
        var t = e.target; if (t.tagName !== 'SPAN' || t.classList.contains('on')) return;
        if (t.getAttribute('data-f')) { t.classList.add('on'); found++; $('#pc-c').textContent = found + '/' + T; shield(100 - found * 100 / T); log('✔ ' + t.getAttribute('data-f'));
          if (found === T) win('Las trampas casi siempre usan <b>urgencia</b>, <b>dominios casi iguales</b>, <b>enlaces acortados</b> y piden <b>claves o códigos</b>. Ningún banco te los pide por mensaje.'); }
        else { t.classList.add('bad'); fail('Eso es normal en un mensaje. Busca lo que te presiona o te pide datos.'); }
      });
    },
    clave: function () {
      var op = shuffle([
        { t: '123456', s: 'Se rompe al instante', ok: 0 },
        { t: 'P@ssw0rd!', s: 'Parece fuerte, pero está en todas las listas: segundos', ok: 0 },
        { t: 'Claveon2024', s: 'Corta y predecible: minutos u horas', ok: 0 },
        { t: 'mi-gato-come-pizza-en-la-luna', s: 'Larga y fácil de recordar: siglos', ok: 1 }
      ]), h = '<div class="pc-box"><div class="pc-th">Elige la clave más resistente (tiempos aproximados)</div>';
      op.forEach(function (o, i) { h += '<button class="pc-o" data-i="' + i + '"><b>' + esc(o.t) + '</b></button>'; });
      $('#pc-body').innerHTML = h + '</div>';
      $('#pc-body').addEventListener('click', function (e) {
        var b = e.target.closest('.pc-o'); if (!b || b.classList.contains('ok') || b.classList.contains('no')) return;
        var o = op[+b.getAttribute('data-i')]; b.insertAdjacentHTML('beforeend', '<small>' + o.s + '</small>');
        if (o.ok) { b.classList.add('ok'); win('El <b>largo</b> le gana a los símbolos raros. Una frase larga es más fuerte y más fácil de recordar. Mejor aún: usa un gestor y activa la verificación en dos pasos.'); }
        else { b.classList.add('no'); fail('Esa clave cae rápido. Piensa en largo, no en trucos.'); }
      });
    },
    cifra: function () {
      var CT = 'OD UHG HV VHJXUD', sh = 0;
      function dec(t, s) { return t.replace(/[A-Z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 65 - s + 26) % 26 + 65); }); }
      $('#pc-body').innerHTML = '<div class="pc-box"><div class="pc-th">Mensaje interceptado</div><div class="pc-code" style="color:#f472b6">' + CT + '</div>' +
        '<div class="pc-th">Descifrado con desplazamiento <b id="pc-s">0</b></div><div class="pc-code" id="pc-d" style="color:#4ade80"></div>' +
        '<div class="pc-row"><button class="pc-b s" id="pc-m">−</button><button class="pc-b s" id="pc-p">+</button></div><button class="pc-b g" id="pc-ok">Se lee bien: confirmar</button></div>';
      function up() { $('#pc-s').textContent = sh; $('#pc-d').textContent = dec(CT, sh); shield(100 - Math.min(80, sh * 6)); }
      up();
      $('#pc-m').onclick = function () { sh = (sh + 25) % 26; up(); }; $('#pc-p').onclick = function () { sh = (sh + 1) % 26; up(); };
      $('#pc-ok').onclick = function () {
        if (sh === 3) win('Eso era el <b>cifrado César</b>: un juguete que se rompe en segundos. Hoy se usa <b>AES-256</b>, como en el Cubo de llaves de CSN IA, donde la clave nace de tu propio movimiento.');
        else fail('Todavía no se lee. Sigue moviendo el desplazamiento.');
      };
    },
    puerto: function () {
      var P = [
        { p: '21', n: 'FTP · archivos sin cifrar', bad: 1 }, { p: '23', n: 'Telnet · administración sin cifrar', bad: 1 },
        { p: '443', n: 'HTTPS · web cifrada', bad: 0 }, { p: '445', n: 'Compartir archivos abierto a internet', bad: 1 },
        { p: '53', n: 'DNS · resolver nombres', bad: 0 }, { p: '3389', n: 'Escritorio remoto expuesto', bad: 1 }
      ], closed = 0, need = 4, h = '<div class="pc-box"><div class="pc-th">Servicios abiertos de la nave · peligrosos cerrados <b id="pc-c">0/4</b></div>';
      P.forEach(function (x, i) { h += '<button class="pc-o" data-i="' + i + '"><b>Puerto ' + x.p + '</b><small>' + x.n + '</small></button>'; });
      $('#pc-body').innerHTML = h + '</div>';
      $('#pc-body').addEventListener('click', function (e) {
        var b = e.target.closest('.pc-o'); if (!b || b.classList.contains('ok') || b.classList.contains('no')) return;
        var x = P[+b.getAttribute('data-i')];
        if (x.bad) { b.classList.add('ok', 'off'); closed++; $('#pc-c').textContent = closed + '/' + need; shield(100 - closed * 25); log('✔ Puerto ' + x.p + ' cerrado');
          if (closed === need) win('Todo servicio abierto a internet es una puerta. <b>Cierra lo que no uses</b> y deja solo lo cifrado y necesario. Una buena red privada aísla esto por diseño.'); }
        else { b.classList.add('no'); fail('Ese puerto es necesario y es seguro. No lo cierres.'); }
      });
    },
    gemelo: function () {
      var op = shuffle([
        { t: 'CSN_Oficina_GRATIS', s: 'Abierta, sin candado, señal máxima', ok: 0 },
        { t: 'CSN_0ficina', s: 'Con candado, pero tiene un cero en vez de la letra O', ok: 0 },
        { t: 'CSN_Oficina', s: 'Candado WPA3, nombre exacto', ok: 1 }
      ]), h = '<div class="pc-box"><div class="pc-th">Tu red real: <b>CSN_Oficina</b> con candado WPA3</div>';
      op.forEach(function (o, i) { h += '<button class="pc-o" data-i="' + i + '"><b>📶 ' + o.t + '</b></button>'; });
      $('#pc-body').innerHTML = h + '</div>';
      $('#pc-body').addEventListener('click', function (e) {
        var b = e.target.closest('.pc-o'); if (!b || b.classList.contains('ok') || b.classList.contains('no')) return;
        var o = op[+b.getAttribute('data-i')]; b.insertAdjacentHTML('beforeend', '<small>' + o.s + '</small>');
        if (o.ok) { b.classList.add('ok'); win('Un <b>Wi-Fi gemelo</b> copia el nombre de tu red. Verifica el <b>nombre exacto</b>, desconfía de redes abiertas con señal muy fuerte y prefiere WPA3.'); }
        else { b.classList.add('no'); fail('Cuidado: casi igual no es igual. Revisa el nombre y el candado.'); }
      });
    }
  };

  function abrir() {
    if (root) return; load();
    var st = D.getElementById('pc-css'); if (!st) { st = D.createElement('style'); st.id = 'pc-css'; st.textContent = CSS; D.head.appendChild(st); }
    root = D.createElement('div'); root.id = 'pc'; sky = D.createElement('canvas'); root.appendChild(sky);
    var w = D.createElement('div'); w.className = 'pc-w'; root.appendChild(w); D.body.appendChild(root);
    S = { n: 0, vidas: 3, err: 0 }; stars(); go(0);
  }
  function cerrar() { if (!root) return; G.cancelAnimationFrame(raf); D.body.removeChild(root); root = null; sky = null; }

  G.CSNPrimerContacto = { abrir: abrir, cerrar: cerrar, _S: function () { return S; }, LV: LV };
})();
