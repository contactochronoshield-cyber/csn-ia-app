#!/data/data/com.termux/files/usr/bin/bash
# Agrega: Escudo de QR + vitrina de libros (app) y libros de la comunidad (backend-pro).
# Seguro de repetir. No usa set -e para no cerrar tu terminal.
cd ~/csn-ia-app || exit 1
A=android/app/src/main/assets
BP=backend-pro
mkdir -p "$A" "$BP/data"

cat > "$A/qr-escudo.js" <<'CSN_EOF'
/* CSN IA · Escudo de QR
 * Lee un código QR desde una imagen EN EL TELÉFONO y lo analiza con reglas.
 * No abre enlaces, no envía nada a ningún servidor. No es un detector infalible.
 * Lectura del QR: jsQR (Apache-2.0), archivo jsqr.min.js. */
(function (G) {
  'use strict';

  var BRANDS = [['nequi', 'Nequi'], ['bancolombia', 'Bancolombia'], ['davivienda', 'Davivienda'], ['daviplata', 'Daviplata'], ['bbva', 'BBVA'], ['paypal', 'PayPal'], ['amazon', 'Amazon'], ['netflix', 'Netflix'], ['microsoft', 'Microsoft'], ['apple', 'Apple'], ['dian', 'la DIAN'], ['servientrega', 'Servientrega'], ['mercadolibre', 'Mercado Libre'], ['whatsapp', 'WhatsApp'], ['nubank', 'Nubank'], ['itau', 'Itaú'], ['bradesco', 'Bradesco'], ['correios', 'Correios'], ['fedex', 'FedEx'], ['dhl', 'DHL'], ['movistar', 'Movistar'], ['claro', 'Claro'], ['tigo', 'Tigo'], ['colpensiones', 'Colpensiones'], ['simit', 'el SIMIT'], ['runt', 'el RUNT']];
  var SHORT = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'rb.gy', 'shorturl.at', 'ow.ly', 'goo.gl', 'qrco.de', 'l.ead.me', 'tiny.cc'];
  var BAD_TLD = ['zip', 'mov', 'top', 'xyz', 'click', 'icu', 'cfd', 'sbs', 'rest', 'gq', 'tk', 'ml', 'cf', 'ga', 'cyou', 'monster'];
  var SLD2 = { com: 1, co: 1, org: 1, net: 1, gov: 1, edu: 1, gob: 1, ac: 1, or: 1 };
  var PATH_BAD = /(login|signin|verif|secure|segur|actualiz|update|clave|password|recuper|recover|wallet|billetera|premio|gift|bono|claim|reclam)/i;

  function registrable(host) {
    var p = host.split('.'), n = p.length;
    if (n < 2) return { sld: host, tld: '', sub: 0 };
    var tld = p[n - 1], sld = p[n - 2], used = 2;
    if (n >= 3 && SLD2[sld] && tld.length === 2) { sld = p[n - 3]; tld = p[n - 2] + '.' + p[n - 1]; used = 3; }
    return { sld: sld, tld: tld, sub: n - used };
  }

  function crc16(s) {
    var c = 0xFFFF, i, b;
    for (i = 0; i < s.length; i++) {
      c ^= s.charCodeAt(i) << 8;
      for (b = 0; b < 8; b++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
    }
    return c;
  }
  function tlv(s) {
    var o = {}, i = 0;
    while (i + 4 <= s.length) {
      var id = s.substr(i, 2), len = parseInt(s.substr(i + 2, 2), 10);
      if (isNaN(len) || i + 4 + len > s.length) break;
      o[id] = s.substr(i + 4, len);
      i += 4 + len;
    }
    return o;
  }

  function nuevo(tipo, titulo) { return { tipo: tipo, titulo: titulo, score: 0, razones: [], detalles: [] }; }
  function sumar(r, w, why) { r.score += w; r.razones.push(why); }
  function cerrar(r) {
    r.nivel = r.score >= 5 ? 'rojo' : (r.score >= 2 ? 'amarillo' : 'verde');
    r.mensaje = r.nivel === 'rojo' ? 'Riesgo alto: no lo abras ni pagues.'
      : r.nivel === 'amarillo' ? 'Ten cuidado: verifica antes de seguir.'
      : 'No vi señales de riesgo, pero esto no es una garantía.';
    return r;
  }

  function analizarUrl(texto) {
    var r = nuevo('enlace', 'Enlace web'), u, raw = texto.trim();
    var tieneEsq = /^[a-z][a-z0-9+.-]*:/i.test(raw);
    try { u = new URL(tieneEsq ? raw : 'https://' + raw); } catch (e) { return null; }
    var host = u.hostname.toLowerCase().replace(/\.$/, '');
    r.detalles.push('Destino: ' + host);
    if (u.protocol === 'http:') sumar(r, 2, 'No usa HTTPS: lo que escribas puede verse en el camino.');
    if (u.username || u.password) sumar(r, 3, 'Trae usuario o "@" en la dirección, un truco para disfrazar el destino real.');
    if (/^(\d{1,3}(\.\d{1,3}){3}|\[.*\]|0x[0-9a-f]+|\d{6,})$/i.test(host)) sumar(r, 3, 'Usa una dirección numérica (IP) en vez de un nombre.');
    if (host.indexOf('xn--') >= 0) sumar(r, 3, 'Usa letras especiales que pueden imitar a otro sitio (punycode).');
    if (SHORT.indexOf(host) >= 0) sumar(r, 2, 'Es un enlace acortado: no puedes ver a dónde lleva.');
    var rg = registrable(host);
    if (rg.sub >= 3) sumar(r, 1, 'Tiene muchos subdominios, común en sitios falsos.');
    var tl = rg.tld.split('.').pop();
    if (BAD_TLD.indexOf(tl) >= 0) sumar(r, 1, 'La extensión .' + tl + ' se usa mucho en fraudes.');
    var plano = host.replace(/[^a-z0-9]/g, '');
    for (var i = 0; i < BRANDS.length; i++) {
      var b = BRANDS[i][0];
      if (plano.indexOf(b) >= 0 && rg.sld.replace(/[^a-z0-9]/g, '') !== b) {
        sumar(r, 3, 'Nombra a ' + BRANDS[i][1] + ' pero el sitio no es el oficial.');
        break;
      }
    }
    if (PATH_BAD.test(u.pathname + u.search)) sumar(r, 1, 'La dirección habla de login, verificación o claves.');
    if (raw.length > 120) sumar(r, 1, 'La dirección es muy larga y rara.');
    return r;
  }

  function analizarPago(texto) {
    var r = nuevo('pago', 'QR de pago');
    var d = tlv(texto), nombre = d['59'], ciudad = d['60'], monto = d['54'];
    if (nombre) r.detalles.push('Comercio: ' + nombre);
    if (ciudad) r.detalles.push('Ciudad: ' + ciudad);
    if (monto) r.detalles.push('Monto: ' + monto); else r.detalles.push('Sin monto fijo: lo escribes tú.');
    sumar(r, 2, 'Es un QR de pago: confirma que el nombre y el monto sean los del comercio antes de pagar.');
    var m = texto.match(/6304([0-9A-Fa-f]{4})$/);
    if (m) {
      var calc = crc16(texto.slice(0, -4)).toString(16).toUpperCase();
      while (calc.length < 4) calc = '0' + calc;
      if (calc !== m[1].toUpperCase()) sumar(r, 3, 'El código de verificación del QR no coincide: pudo ser alterado.');
    } else {
      sumar(r, 1, 'El QR de pago no trae código de verificación.');
    }
    if (!nombre) sumar(r, 2, 'No muestra el nombre del comercio.');
    return r;
  }

  function analizarWifi(texto) {
    var r = nuevo('wifi', 'Red Wi-Fi');
    var t = (texto.match(/T:((?:\\.|[^;])*)/i) || [])[1] || '';
    var s = (texto.match(/S:((?:\\.|[^;])*)/i) || [])[1] || '';
    var oculta = /H:true/i.test(texto);
    r.detalles.push('Nombre de la red: ' + s.replace(/\\(.)/g, '$1'));
    r.detalles.push('Seguridad: ' + (t || 'no indicada'));
    sumar(r, 1, 'Conectarte a una red que no conoces puede exponer tus datos. Hazlo solo si el QR es del lugar.');
    if (!t || /^nopass$/i.test(t)) sumar(r, 2, 'La red es abierta, sin clave: cualquiera puede espiar lo que no esté cifrado.');
    if (/^wep$/i.test(t)) sumar(r, 2, 'Usa WEP, un cifrado roto desde hace años.');
    if (oculta) sumar(r, 1, 'La red es oculta, algo poco común en sitios públicos.');
    return r;
  }

  function analizar(texto) {
    var t = String(texto == null ? '' : texto).trim(), r, m;
    if (!t) { r = nuevo('vacio', 'QR vacío'); return cerrar(r); }
    if (/^000201/.test(t)) return cerrar(analizarPago(t));
    if (/^WIFI:/i.test(t)) return cerrar(analizarWifi(t));
    if (/^(javascript|data|file|vbscript|blob):/i.test(t)) {
      r = nuevo('peligroso', 'Contenido ejecutable');
      sumar(r, 6, 'Intenta ejecutar código o leer archivos del teléfono. No lo abras.');
      return cerrar(r);
    }
    if (/^intent:/i.test(t)) { r = nuevo('app', 'Abre una app'); sumar(r, 4, 'Intenta abrir o instalar una app en tu teléfono.'); return cerrar(r); }
    if (/^(sms|smsto|mms|mmsto):/i.test(t)) { r = nuevo('sms', 'Enviar SMS'); r.detalles.push('Contenido: ' + t.slice(0, 160)); sumar(r, 2, 'Prepara un SMS que puede costarte o suscribirte a un servicio.'); return cerrar(r); }
    if (/^tel:/i.test(t)) { r = nuevo('llamada', 'Llamada'); r.detalles.push('Número: ' + t.slice(4)); sumar(r, 1, 'Iniciaría una llamada. Verifica que el número sea el que esperas.'); return cerrar(r); }
    if (/^(bitcoin|ethereum|litecoin|monero|tron):/i.test(t)) { r = nuevo('cripto', 'Pago en criptomonedas'); sumar(r, 3, 'Los pagos en cripto no se pueden revertir. Es una modalidad muy usada en estafas.'); return cerrar(r); }
    if (/^otpauth:/i.test(t)) { r = nuevo('2fa', 'Código de verificación (2FA)'); sumar(r, 2, 'Agrega un generador de códigos. Solo úsalo si TÚ lo pediste en un servicio tuyo.'); return cerrar(r); }
    if (/^mailto:/i.test(t)) { r = nuevo('correo', 'Correo'); r.detalles.push('Para: ' + t.slice(7).split('?')[0]); sumar(r, 1, 'Prepara un correo. Revisa a quién va.'); return cerrar(r); }
    if (/^BEGIN:VCARD/i.test(t)) { r = nuevo('contacto', 'Tarjeta de contacto'); sumar(r, 0, ''); r.razones = []; return cerrar(r); }
    if (/^(https?:\/\/|www\.)/i.test(t) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t)) {
      r = analizarUrl(t);
      if (!r) {
        r = nuevo('enlace', 'Enlace web');
        sumar(r, 4, 'La dirección está mal formada o usa caracteres raros. Puede ser un disfraz.');
        return cerrar(r);
      }
      if (r) {
        if (/(^|\.)(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)$/i.test(r.detalles[0].replace('Destino: ', ''))) {
          sumar(r, 1, 'Abre un chat de WhatsApp. Nunca compartas códigos que te lleguen.');
        }
        return cerrar(r);
      }
    }
    r = nuevo('texto', 'Texto');
    r.detalles.push('Contenido: ' + t.slice(0, 200));
    if (/(clave|contrase|c[oó]digo|transfer|consign|premio|ganaste|urgente)/i.test(t)) sumar(r, 2, 'El texto menciona claves, códigos, dinero o premios. Pégalo en el chat para analizarlo.');
    return cerrar(r);
  }

  /* ---------- lectura del QR desde una imagen ---------- */
  function leerImagen(file, cb) {
    if (typeof G.jsQR !== 'function') { cb(new Error('falta-jsqr')); return; }
    var url = G.URL.createObjectURL(file), img = new G.Image();
    img.onerror = function () { G.URL.revokeObjectURL(url); cb(new Error('imagen')); };
    img.onload = function () {
      var base = Math.min(1, 1400 / Math.max(img.width, img.height)), out = null, i, k, c, x, w, h, d;
      var ks = [1, 0.6, 0.35];
      for (i = 0; i < ks.length && !out; i++) {
        k = base * ks[i];
        w = Math.max(40, Math.round(img.width * k)); h = Math.max(40, Math.round(img.height * k));
        c = G.document.createElement('canvas'); c.width = w; c.height = h;
        x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
        d = x.getImageData(0, 0, w, h);
        out = G.jsQR(d.data, w, h, { inversionAttempts: 'attemptBoth' });
      }
      G.URL.revokeObjectURL(url);
      cb(null, out ? out.data : null);
    };
    img.src = url;
  }

  /* ---------- interfaz ---------- */
  function el(tag, css, txt) {
    var e = G.document.createElement(tag);
    if (css) e.style.cssText = css;
    if (txt != null) e.textContent = txt;
    return e;
  }
  var COL = { rojo: '#dc2626', amarillo: '#d97706', verde: '#16a34a' };
  var ROT = { rojo: '🔴 Riesgo alto', amarillo: '🟡 Precaución', verde: '🟢 Sin señales claras' };
  var ov = null;

  function abrir() {
    if (ov) { ov.style.display = 'flex'; return; }
    ov = el('div', 'position:fixed;inset:0;z-index:99998;background:#0b0f17;color:#e5e7eb;display:flex;flex-direction:column;font-family:system-ui,sans-serif');
    var top = el('div', 'display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #1f2937');
    var back = el('button', 'background:none;border:0;color:#e5e7eb;font-size:22px', '←');
    back.onclick = function () { ov.style.display = 'none'; };
    top.appendChild(back); top.appendChild(el('b', 'font-size:18px', 'Escudo de QR'));
    var body = el('div', 'padding:16px;overflow:auto;flex:1');
    body.appendChild(el('p', 'margin:0 0 12px;line-height:1.5', 'Sube una captura o foto de un código QR. Se lee en tu teléfono, no se abre el enlace y no se envía nada a internet.'));
    var inp = el('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
    var btn = el('button', 'width:100%;padding:14px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:16px', '📷 Elegir imagen con un QR');
    btn.onclick = function () { inp.click(); };
    var res = el('div', 'margin-top:16px');
    body.appendChild(btn); body.appendChild(inp); body.appendChild(res);
    body.appendChild(el('p', 'margin-top:20px;font-size:13px;opacity:.8;line-height:1.5', 'Consejo: antes de escanear un QR en la calle, un restaurante o un parqueadero, mira si es un sticker pegado encima de otro. Es una estafa muy común. No es un detector infalible: ante la duda, no pagues ni ingreses datos.'));
    ov.appendChild(top); ov.appendChild(body); G.document.body.appendChild(ov);
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      res.textContent = 'Leyendo…';
      leerImagen(f, function (err, data) {
        res.textContent = '';
        if (err) { res.appendChild(el('p', 'color:#f87171', err.message === 'falta-jsqr' ? 'Falta el lector de QR (jsqr.min.js) en la app.' : 'No pude abrir la imagen.')); inp.value = ''; return; }
        if (data == null) { res.appendChild(el('p', 'color:#fbbf24', 'No encontré un QR legible. Prueba con una imagen más cercana y recta.')); inp.value = ''; return; }
        mostrar(res, data); inp.value = '';
      });
    };
  }

  function mostrar(res, data) {
    var r = analizar(data), box = el('div', 'border:2px solid ' + COL[r.nivel] + ';border-radius:14px;padding:14px');
    box.appendChild(el('div', 'font-size:18px;font-weight:700;color:' + COL[r.nivel], ROT[r.nivel]));
    box.appendChild(el('div', 'margin:4px 0 10px', r.titulo + ' · ' + r.mensaje));
    r.razones.forEach(function (t) { if (t) box.appendChild(el('div', 'margin:6px 0;line-height:1.4', '• ' + t)); });
    r.detalles.forEach(function (t) { box.appendChild(el('div', 'margin:6px 0;opacity:.85;word-break:break-all', t)); });
    var raw = el('div', 'margin-top:10px;padding:10px;background:#111827;border-radius:8px;font-size:13px;word-break:break-all;white-space:pre-wrap', data.slice(0, 600));
    var cp = el('button', 'margin-top:10px;padding:10px 14px;border:0;border-radius:10px;background:#1f2937;color:#e5e7eb', 'Copiar contenido (no se abre)');
    cp.onclick = function () { try { G.navigator.clipboard.writeText(data); cp.textContent = 'Copiado'; } catch (e) {} };
    box.appendChild(raw); box.appendChild(cp); res.appendChild(box);
  }

  function boton() {
    var nav = G.document.querySelector('nav');
    if (!nav || G.document.getElementById('n-qr')) return;
    var b = G.document.createElement('button'); b.id = 'n-qr'; b.textContent = 'QR'; b.onclick = abrir; nav.appendChild(b);
  }
  if (G.document) {
    G.document.addEventListener('DOMContentLoaded', boton); boton();
    new G.MutationObserver(boton).observe(G.document.documentElement, { childList: true, subtree: true });
  }

  G.CSNQR = { analizar: analizar, abrir: abrir, _crc16: crc16 };
  if (typeof module !== 'undefined') module.exports = G.CSNQR;
})(typeof window !== 'undefined' ? window : globalThis);
CSN_EOF

cat > "$A/vitrina-libros.js" <<'CSN_EOF'
/* CSN IA · Vitrina de libros
 * - Libros de CSN: se leen de CSNLibros (los que ya registran los libro-*.js).
 * - Bibliotecas abiertas del mundo: enlaces a catálogos que puedes explorar.
 * - Comunidad: libros propuestos por personas, publicados SOLO después de una revisión.
 * Portadas generadas por título (diseño propio de CSN). */
(function (G) {
  'use strict';
  var D = G.document;
  var propios = [];

  /* ---------- enganche a CSNLibros ---------- */
  function enganchar() {
    var L = G.CSNLibros;
    if (!L || L.__vitrina || typeof L.registrar !== 'function') return;
    var reg = L.registrar;
    L.registrar = function (b) { try { if (b && b.id) propios.push(b); } catch (e) {} return reg.apply(L, arguments); };
    L.__vitrina = 1;
  }
  enganchar();

  function idioma() {
    var l = ((D && D.documentElement && D.documentElement.lang) || (G.navigator && G.navigator.language) || 'es').slice(0, 2);
    return l === 'en' || l === 'pt' ? l : 'es';
  }
  function tit(b, l) { var t = b.titulo; return typeof t === 'string' ? t : (t && (t[l] || t.es)) || b.id; }
  function cap(c, l) { var t = c.t; return typeof t === 'string' ? t : (t && (t[l] || t.es)) || c.id; }
  function cuerpo(c, l) { var x = c.x; return typeof x === 'string' ? x : (x && (x[l] || x.es)) || ''; }

  /* ---------- catálogo de bibliotecas abiertas (solo enlaces) ---------- */
  var MUNDO = [
    { n: 'BibloRed (Bogotá)', u: 'https://www.biblored.gov.co', d: 'Red de bibliotecas públicas de Bogotá.', t: 'Colombia' },
    { n: 'Biblioteca Nacional de Colombia', u: 'https://www.bibliotecanacional.gov.co', d: 'Colecciones y patrimonio digital del país.', t: 'Colombia' },
    { n: 'Project Gutenberg', u: 'https://www.gutenberg.org', d: 'Más de 70.000 libros de dominio público.', t: 'Mundo' },
    { n: 'Internet Archive', u: 'https://archive.org', d: 'Libros, revistas y archivos de acceso abierto.', t: 'Mundo' },
    { n: 'Open Library', u: 'https://openlibrary.org', d: 'Catálogo abierto con millones de títulos.', t: 'Mundo' },
    { n: 'Biblioteca Digital Mundial', u: 'https://www.loc.gov/collections/world-digital-library/', d: 'Tesoros culturales de bibliotecas del mundo.', t: 'Mundo' },
    { n: 'Biblioteca Digital Hispánica', u: 'https://bdh.bne.es', d: 'Biblioteca Nacional de España, en línea.', t: 'España' },
    { n: 'Biblioteca Virtual Miguel de Cervantes', u: 'https://www.cervantesvirtual.com', d: 'Literatura en español.', t: 'España' },
    { n: 'Wikisource', u: 'https://es.wikisource.org', d: 'Textos libres editados por la comunidad.', t: 'Mundo' },
    { n: 'DOAB', u: 'https://www.doabooks.org', d: 'Directorio de libros académicos de acceso abierto.', t: 'Mundo' }
  ];

  /* ---------- portada generada (SVG propio, sin texto del usuario) ---------- */
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
  function portada(titulo) {
    var r = rng(hash(String(titulo))), hue = Math.floor(r() * 360), hue2 = (hue + 40 + Math.floor(r() * 80)) % 360;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" width="100%" style="display:block;border-radius:6px">';
    s += '<defs><linearGradient id="g' + hue + '_' + hue2 + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',45%,16%)"/><stop offset="1" stop-color="hsl(' + hue2 + ',50%,28%)"/></linearGradient></defs>';
    s += '<rect width="120" height="160" fill="url(#g' + hue + ')"/>';
    var capas = 3 + Math.floor(r() * 4), lados = 3 + Math.floor(r() * 5), rot = r() * 360, i, j;
    for (i = 0; i < capas; i++) {
      var rad = 14 + i * (46 / capas), pts = [];
      for (j = 0; j < lados; j++) {
        var a = (rot + i * 11 + j * 360 / lados) * Math.PI / 180;
        pts.push((60 + rad * Math.cos(a)).toFixed(1) + ',' + (68 + rad * Math.sin(a)).toFixed(1));
      }
      s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="hsl(' + ((hue2 + i * 12) % 360) + ',70%,70%)" stroke-opacity="' + (0.25 + 0.6 / (i + 1)).toFixed(2) + '" stroke-width="0.9"/>';
    }
    for (i = 0; i < 14; i++) s += '<circle cx="' + (r() * 120).toFixed(1) + '" cy="' + (r() * 160).toFixed(1) + '" r="' + (0.4 + r() * 1.1).toFixed(1) + '" fill="#fff" fill-opacity="0.35"/>';
    s += '<rect x="6" y="6" width="108" height="148" fill="none" stroke="#fff" stroke-opacity="0.2"/></svg>';
    return s;
  }

  /* ---------- utilidades de interfaz ---------- */
  function el(tag, css, txt) { var e = D.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  var ov = null, cont = null, pestana = 'csn', filtro = '';

  function servidor() { try { return (G.localStorage.getItem('csn_servidor_libros') || G.CSN_SERVIDOR_LIBROS || '').replace(/\/+$/, ''); } catch (e) { return ''; } }

  function tarjeta(titulo, sub, onclick) {
    var c = el('div', 'cursor:pointer'), p = el('div'); p.innerHTML = portada(titulo);
    c.appendChild(p);
    c.appendChild(el('div', 'font-size:12px;font-weight:600;margin-top:6px;line-height:1.25;letter-spacing:.3px;text-transform:uppercase', titulo));
    if (sub) c.appendChild(el('div', 'font-size:11px;opacity:.65;margin-top:2px', sub));
    if (onclick) c.onclick = onclick;
    return c;
  }
  function grilla() { return el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:14px'); }

  function volver(fn) { var b = el('button', 'background:none;border:0;color:#93c5fd;font-size:15px;padding:0 0 10px', '← Volver'); b.onclick = fn; return b; }

  function leer(libro) {
    cont.textContent = ''; var l = idioma();
    cont.appendChild(volver(dibujar));
    cont.appendChild(el('h2', 'margin:0 0 6px;font-size:20px', tit(libro, l)));
    var caps = libro.capitulos || [];
    cont.appendChild(el('div', 'opacity:.7;margin-bottom:12px', caps.length + ' capítulos'));
    caps.forEach(function (c) {
      var d = el('details', 'border-top:1px solid #1f2937;padding:10px 0'), s = el('summary', 'font-weight:600;cursor:pointer', cap(c, l));
      d.appendChild(s); d.appendChild(el('div', 'white-space:pre-wrap;line-height:1.55;margin-top:8px', cuerpo(c, l))); cont.appendChild(d);
    });
  }
  function leerComunidad(id) {
    cont.textContent = 'Cargando…';
    G.fetch(servidor() + '/books/' + id).then(function (r) { return r.json(); }).then(function (b) {
      cont.textContent = '';
      cont.appendChild(volver(dibujar));
      cont.appendChild(el('h2', 'margin:0 0 4px;font-size:20px', b.title));
      cont.appendChild(el('div', 'opacity:.7;margin-bottom:10px', b.author + ' · licencia: ' + b.license));
      cont.appendChild(el('div', 'white-space:pre-wrap;line-height:1.6', b.body));
      var rep = el('button', 'margin-top:18px;padding:10px 14px;border:0;border-radius:10px;background:#1f2937;color:#fca5a5', 'Reportar este libro');
      rep.onclick = function () {
        var m = G.prompt('¿Por qué lo reportas? (derechos de autor, contenido dañino, spam…)'); if (!m) return;
        G.fetch(servidor() + '/books/' + id + '/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: m }) })
          .then(function () { rep.textContent = 'Gracias, lo revisaremos.'; }).catch(function () { rep.textContent = 'No se pudo enviar.'; });
      };
      cont.appendChild(rep);
    }).catch(function () { cont.textContent = 'No se pudo cargar el libro.'; });
  }

  function dibujar() {
    cont.textContent = ''; var l = idioma(), q = filtro.toLowerCase();
    if (pestana === 'csn') {
      var g = grilla(), n = 0;
      propios.forEach(function (b) {
        var t = tit(b, l); if (q && t.toLowerCase().indexOf(q) < 0) return;
        g.appendChild(tarjeta(t, (b.capitulos || []).length + ' capítulos', function () { leer(b); })); n++;
      });
      if (!n) cont.appendChild(el('p', 'opacity:.75', propios.length ? 'Sin resultados.' : 'Aún no se detectaron libros de CSN en esta versión.'));
      cont.appendChild(g);
    } else if (pestana === 'mundo') {
      cont.appendChild(el('p', 'opacity:.8;line-height:1.5;margin-top:0', 'Bibliotecas abiertas para seguir leyendo. Se abren en tu navegador; su contenido es de cada biblioteca.'));
      MUNDO.forEach(function (b) {
        if (q && (b.n + b.d).toLowerCase().indexOf(q) < 0) return;
        var a = el('a', 'display:block;padding:12px;border:1px solid #1f2937;border-radius:12px;margin-bottom:10px;color:#e5e7eb;text-decoration:none');
        a.href = b.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.appendChild(el('div', 'font-weight:600', b.n + '  ·  ' + b.t)); a.appendChild(el('div', 'opacity:.75;font-size:13px;margin-top:2px', b.d));
        cont.appendChild(a);
      });
    } else if (pestana === 'comunidad') {
      comunidad();
    }
  }

  function comunidad() {
    var base = servidor();
    if (!base) {
      cont.appendChild(el('p', 'line-height:1.5', 'Aquí aparecen los libros que la comunidad propone y que pasan la revisión. Falta conectar el servidor de libros.'));
      var i = el('input', 'width:100%;padding:12px;border-radius:10px;border:1px solid #374151;background:#111827;color:#e5e7eb;box-sizing:border-box'); i.placeholder = 'https://tu-servidor:8086';
      var b = el('button', 'margin-top:10px;padding:12px;border:0;border-radius:10px;background:#2563eb;color:#fff;width:100%', 'Guardar servidor');
      b.onclick = function () { try { G.localStorage.setItem('csn_servidor_libros', i.value.trim()); } catch (e) {} dibujar(); };
      cont.appendChild(i); cont.appendChild(b); return;
    }
    var prop = el('button', 'width:100%;padding:12px;border:0;border-radius:10px;background:#16a34a;color:#fff;margin-bottom:14px', '＋ Proponer un libro'); prop.onclick = formulario; cont.appendChild(prop);
    var holder = el('div', '', 'Cargando…'); cont.appendChild(holder);
    G.fetch(base + '/books?q=' + encodeURIComponent(filtro)).then(function (r) { return r.json(); }).then(function (d) {
      holder.textContent = ''; var g = grilla();
      (d.books || []).forEach(function (b) { g.appendChild(tarjeta(b.title, b.author, function () { leerComunidad(b.id); })); });
      holder.appendChild((d.books || []).length ? g : el('p', 'opacity:.75', 'Todavía no hay libros publicados. Sé la primera persona en proponer uno.'));
    }).catch(function () { holder.textContent = 'No se pudo conectar con el servidor de libros.'; });
  }

  function formulario() {
    cont.textContent = ''; cont.appendChild(volver(dibujar));
    cont.appendChild(el('h2', 'margin:0 0 6px;font-size:20px', 'Proponer un libro'));
    cont.appendChild(el('p', 'opacity:.8;line-height:1.5;margin-top:0', 'Solo textos propios, de dominio público o con licencia abierta. Un equipo los revisa antes de publicarlos. Cualquiera puede reportar un libro y se retira rápido.'));
    var css = 'width:100%;padding:12px;border-radius:10px;border:1px solid #374151;background:#111827;color:#e5e7eb;box-sizing:border-box;margin-bottom:10px';
    var t = el('input', css); t.placeholder = 'Título'; var a = el('input', css); a.placeholder = 'Autor o autora';
    var s = el('select', css); [['own', 'Es mío (lo escribí yo)'], ['public_domain', 'Dominio público'], ['cc0', 'CC0'], ['cc-by', 'CC BY'], ['cc-by-sa', 'CC BY-SA'], ['cc-by-nc', 'CC BY-NC'], ['cc-by-nc-sa', 'CC BY-NC-SA']].forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; s.appendChild(op); });
    var lg = el('select', css); [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['uk', 'Українська'], ['other', 'Otro']].forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; lg.appendChild(op); });
    var sm = el('input', css); sm.placeholder = 'Resumen corto';
    var tx = el('textarea', css + ';height:180px'); tx.placeholder = 'Pega el texto del libro, o elige un archivo .txt / .md';
    var f = el('input'); f.type = 'file'; f.accept = '.txt,.md,text/plain,text/markdown';
    f.onchange = function () { var x = f.files && f.files[0]; if (!x) return; if (x.size > 400000) { G.alert('El archivo pesa demasiado (máximo ~400 KB).'); return; } var fr = new G.FileReader(); fr.onload = function () { tx.value = String(fr.result || ''); }; fr.readAsText(x); };
    var lab = el('label', 'display:flex;gap:8px;align-items:flex-start;margin:6px 0 14px;line-height:1.4'); var ck = el('input'); ck.type = 'checkbox'; lab.appendChild(ck); lab.appendChild(el('span', '', 'Declaro que tengo derecho a publicar este texto con la licencia elegida.'));
    var env = el('button', 'width:100%;padding:14px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:16px', 'Enviar a revisión'); var msg = el('div', 'margin-top:12px;line-height:1.4');
    env.onclick = function () {
      msg.style.color = '#e5e7eb'; msg.textContent = 'Enviando…';
      G.fetch(servidor() + '/books/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: t.value, author: a.value, license: s.value, language: lg.value, summary: sm.value, body: tx.value, rights_ok: ck.checked }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) { if (x.ok) { msg.style.color = '#4ade80'; msg.textContent = 'Recibido. Aparecerá cuando lo revise el equipo.'; } else { msg.style.color = '#f87171'; msg.textContent = typeof x.j.detail === 'string' ? x.j.detail : 'Revisa los datos del formulario.'; } })
        .catch(function () { msg.style.color = '#f87171'; msg.textContent = 'No se pudo conectar con el servidor.'; });
    };
    [t, a, s, lg, sm, tx, f, lab, env, msg].forEach(function (n) { cont.appendChild(n); });
  }

  function abrir() {
    enganchar();
    if (!ov) {
      ov = el('div', 'position:fixed;inset:0;z-index:99997;background:#0b0f17;color:#e5e7eb;display:flex;flex-direction:column;font-family:system-ui,sans-serif');
      var top = el('div', 'display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #1f2937');
      var back = el('button', 'background:none;border:0;color:#e5e7eb;font-size:22px', '←'); back.onclick = function () { ov.style.display = 'none'; };
      top.appendChild(back); top.appendChild(el('b', 'font-size:18px', 'Libros'));
      var bar = el('div', 'display:flex;gap:8px;padding:10px 16px');
      [['csn', 'Libros CSN'], ['mundo', 'Bibliotecas'], ['comunidad', 'Comunidad']].forEach(function (p) {
        var b = el('button', 'flex:1;padding:9px;border-radius:10px;border:1px solid #374151;background:#111827;color:#e5e7eb;font-size:13px', p[1]);
        b.onclick = function () { pestana = p[0]; marcar(); dibujar(); }; b.dataset.p = p[0]; bar.appendChild(b);
      });
      var buscar = el('input', 'margin:0 16px 8px;padding:11px;border-radius:10px;border:1px solid #374151;background:#111827;color:#e5e7eb'); buscar.placeholder = 'Filtrar por nombre o texto…';
      buscar.oninput = function () { filtro = buscar.value; dibujar(); };
      cont = el('div', 'padding:6px 16px 24px;overflow:auto;flex:1');
      ov.appendChild(top); ov.appendChild(bar); ov.appendChild(buscar); ov.appendChild(cont); D.body.appendChild(ov);
      ov._bar = bar;
    }
    ov.style.display = 'flex'; marcar(); dibujar();
  }
  function marcar() { Array.prototype.forEach.call(ov._bar.children, function (b) { b.style.background = b.dataset.p === pestana ? '#2563eb' : '#111827'; }); }

  function boton() {
    var nav = D.querySelector('nav');
    if (!nav || D.getElementById('n-libros')) return;
    var b = D.createElement('button'); b.id = 'n-libros'; b.textContent = 'Libros'; b.onclick = abrir; nav.appendChild(b);
  }
  if (D) { D.addEventListener('DOMContentLoaded', boton); boton(); new G.MutationObserver(boton).observe(D.documentElement, { childList: true, subtree: true }); }

  G.CSNVitrina = { abrir: abrir, portada: portada, _hash: hash };
  if (typeof module !== 'undefined') module.exports = G.CSNVitrina;
})(typeof window !== 'undefined' ? window : globalThis);
CSN_EOF

cat > "$BP/books_core.py" <<'CSN_EOF'
"""Libros de la comunidad CSN: propuesta, revisión y publicación. Solo librería estándar.

Flujo: el usuario propone (pending) -> revisa el equipo (approved / rejected)
-> se publica solo lo aprobado. Cualquiera puede reportar un libro publicado:
con 3 reportes pasa a 'under_review' y se oculta hasta que se revise.
El contenido es solo texto y la app lo muestra como texto, nunca como HTML.
"""

import hashlib
import json
import os
import re
import time
from pathlib import Path
import sqlite3

BASE = Path(__file__).parent / "data"
DB_PATH = Path(os.getenv("CSN_BOOKS_DB", BASE / "books.db"))
BANNED_PATH = Path(os.getenv("CSN_BOOKS_BANNED", BASE / "books_banned.txt"))
SALT = os.getenv("CSN_BOOKS_SALT", "csn-books")

LICENSES = ("own", "public_domain", "cc0", "cc-by", "cc-by-sa",
            "cc-by-nc", "cc-by-nc-sa")
LANGS = ("es", "en", "pt", "uk", "other")
MIN_BODY, MAX_BODY = 200, 300000
DAILY_LIMIT = 5
REPORTS_TO_HIDE = 3
URL_RE = re.compile(r"https?://", re.I)
CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


class BookError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code
        self.message = message


def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute(
        """CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at INTEGER NOT NULL,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            language TEXT NOT NULL,
            license TEXT NOT NULL,
            summary TEXT,
            body TEXT NOT NULL,
            body_hash TEXT NOT NULL,
            status TEXT NOT NULL,
            flags TEXT NOT NULL,
            reports INTEGER NOT NULL DEFAULT 0,
            note TEXT,
            submitter TEXT NOT NULL
        )"""
    )
    con.execute(
        "CREATE TABLE IF NOT EXISTS book_reports ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, book_id INTEGER NOT NULL, "
        "created_at INTEGER NOT NULL, reason TEXT NOT NULL, reporter TEXT NOT NULL)"
    )
    return con


def who(ip):
    return hashlib.sha256((SALT + "|" + str(ip)).encode()).hexdigest()[:24]


def _banned():
    if BANNED_PATH.exists():
        return [w.strip().lower() for w in
                BANNED_PATH.read_text(encoding="utf-8").splitlines()
                if w.strip() and not w.startswith("#")]
    return []


def _clean(s):
    return CTRL_RE.sub("", str(s or "")).strip()


def submit(data, ip):
    title = _clean(data.get("title"))
    author = _clean(data.get("author"))
    summary = _clean(data.get("summary"))[:300]
    body = CTRL_RE.sub("", str(data.get("body") or "")).strip()
    if not 3 <= len(title) <= 120:
        raise BookError(422, "El titulo debe tener entre 3 y 120 caracteres.")
    if not 2 <= len(author) <= 120:
        raise BookError(422, "Indica el autor o autora.")
    if data.get("license") not in LICENSES:
        raise BookError(422, "Elige una licencia valida.")
    if data.get("language") not in LANGS:
        raise BookError(422, "Idioma no valido.")
    if data.get("rights_ok") is not True:
        raise BookError(422, "Debes declarar que tienes derecho a publicarlo.")
    if len(body) < MIN_BODY:
        raise BookError(422, "El texto es muy corto (minimo %d caracteres)." % MIN_BODY)
    if len(body) > MAX_BODY:
        raise BookError(413, "El texto es muy largo (maximo %d caracteres)." % MAX_BODY)
    low = body.lower()
    if "<script" in low or "javascript:" in low or "<iframe" in low:
        raise BookError(422, "No se aceptan scripts ni codigo incrustado.")

    flags = []
    if len(URL_RE.findall(body)) > 5:
        flags.append("muchos_enlaces")
    for w in _banned():
        if w in low or w in title.lower():
            flags.append("palabra_vetada:" + w)
    if len(set(body.split())) < 30:
        flags.append("texto_repetitivo")

    h = hashlib.sha256(body.encode("utf-8")).hexdigest()
    sub = who(ip)
    con = connect()
    if con.execute("SELECT 1 FROM books WHERE body_hash=?", (h,)).fetchone():
        con.close()
        raise BookError(409, "Este texto ya fue enviado.")
    since = int(time.time()) - 86400
    n = con.execute(
        "SELECT COUNT(*) FROM books WHERE submitter=? AND created_at>?",
        (sub, since)).fetchone()[0]
    if n >= DAILY_LIMIT:
        con.close()
        raise BookError(429, "Llegaste al limite diario de envios.")
    with con:
        cur = con.execute(
            "INSERT INTO books (created_at,title,author,language,license,"
            "summary,body,body_hash,status,flags,submitter) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (int(time.time()), title, author, data["language"], data["license"],
             summary, body, h, "pending", json.dumps(flags), sub))
    con.close()
    return {"id": cur.lastrowid, "status": "pending",
            "message": "Recibido. Aparecera cuando lo revise el equipo."}


def _pub(row, with_body=False):
    d = {"id": row["id"], "title": row["title"], "author": row["author"],
         "language": row["language"], "license": row["license"],
         "summary": row["summary"]}
    if with_body:
        d["body"] = row["body"]
    return d


def list_public(q="", language=None, limit=60):
    con = connect()
    sql = "SELECT * FROM books WHERE status='approved'"
    args = []
    if language:
        sql += " AND language=?"
        args.append(language)
    if q:
        sql += " AND (title LIKE ? OR author LIKE ? OR summary LIKE ?)"
        like = "%" + q.replace("%", "") + "%"
        args += [like, like, like]
    sql += " ORDER BY id DESC LIMIT ?"
    args.append(min(int(limit), 100))
    rows = con.execute(sql, args).fetchall()
    con.close()
    return [_pub(r) for r in rows]


def get_public(book_id):
    con = connect()
    row = con.execute("SELECT * FROM books WHERE id=? AND status='approved'",
                      (book_id,)).fetchone()
    con.close()
    if row is None:
        raise BookError(404, "Libro no encontrado.")
    return _pub(row, with_body=True)


def report(book_id, reason, ip):
    reason = _clean(reason)[:300]
    if len(reason) < 3:
        raise BookError(422, "Cuentanos brevemente el motivo.")
    con = connect()
    row = con.execute("SELECT status FROM books WHERE id=?", (book_id,)).fetchone()
    if row is None or row["status"] not in ("approved", "under_review"):
        con.close()
        raise BookError(404, "Libro no encontrado.")
    rep = who(ip)
    if con.execute("SELECT 1 FROM book_reports WHERE book_id=? AND reporter=?",
                   (book_id, rep)).fetchone():
        con.close()
        return {"status": "ya_reportado"}
    with con:
        con.execute("INSERT INTO book_reports (book_id,created_at,reason,reporter) "
                    "VALUES (?,?,?,?)", (book_id, int(time.time()), reason, rep))
        con.execute("UPDATE books SET reports=reports+1 WHERE id=?", (book_id,))
        n = con.execute("SELECT reports FROM books WHERE id=?",
                        (book_id,)).fetchone()[0]
        if n >= REPORTS_TO_HIDE:
            con.execute("UPDATE books SET status='under_review' WHERE id=?",
                        (book_id,))
    con.close()
    return {"status": "reportado"}


def admin_list(status="pending"):
    con = connect()
    rows = con.execute("SELECT * FROM books WHERE status=? ORDER BY id",
                       (status,)).fetchall()
    con.close()
    out = []
    for r in rows:
        d = _pub(r)
        d.update(status=r["status"], flags=json.loads(r["flags"]),
                 reports=r["reports"], preview=r["body"][:600], note=r["note"])
        out.append(d)
    return out


def decide(book_id, decision, note=None):
    new = {"approve": "approved", "reject": "rejected", "remove": "removed"}.get(decision)
    if new is None:
        raise BookError(422, "Decision no valida.")
    con = connect()
    if con.execute("SELECT 1 FROM books WHERE id=?", (book_id,)).fetchone() is None:
        con.close()
        raise BookError(404, "Libro no encontrado.")
    with con:
        con.execute("UPDATE books SET status=?, note=COALESCE(?,note), reports=0 "
                    "WHERE id=?", (new, note, book_id))
    con.close()
    return {"id": book_id, "status": new}
CSN_EOF

cat > "$BP/books.py" <<'CSN_EOF'
"""Rutas de libros de la comunidad. Se monta desde app.py con build_router(require_admin)."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

import books_core as core


class BookIn(BaseModel):
    title: str = Field(max_length=200)
    author: str = Field(max_length=200)
    license: str = Field(max_length=20)
    language: str = Field(max_length=8)
    summary: Optional[str] = Field(default="", max_length=400)
    body: str = Field(max_length=320000)
    rights_ok: bool = False


class ReportIn(BaseModel):
    reason: str = Field(max_length=400)


class DecisionIn(BaseModel):
    decision: str = Field(max_length=10)
    note: Optional[str] = Field(default=None, max_length=300)


def _run(fn, *a, **k):
    try:
        return fn(*a, **k)
    except core.BookError as exc:
        raise HTTPException(status_code=exc.code, detail=exc.message)


def _ip(request: Request):
    return request.client.host if request.client else "?"


def build_router(require_admin):
    router = APIRouter()

    @router.get("/books")
    def books(q: str = "", language: Optional[str] = None):
        return {"books": core.list_public(q=q[:80], language=language)}

    @router.get("/books/{book_id}")
    def book(book_id: int):
        return _run(core.get_public, book_id)

    @router.post("/books/submit", status_code=201)
    def submit(body: BookIn, request: Request):
        return _run(core.submit, body.model_dump(), _ip(request))

    @router.post("/books/{book_id}/report")
    def report(book_id: int, body: ReportIn, request: Request):
        return _run(core.report, book_id, body.reason, _ip(request))

    @router.get("/admin/books", dependencies=[Depends(require_admin)])
    def admin_list(status: str = "pending"):
        return {"books": core.admin_list(status)}

    @router.post("/admin/books/{book_id}/decision",
                 dependencies=[Depends(require_admin)])
    def admin_decide(book_id: int, body: DecisionIn):
        return _run(core.decide, book_id, body.decision, body.note)

    return router
CSN_EOF

[ -f "$BP/data/books_banned.txt" ] || printf '# una palabra o frase vetada por linea (minusculas)\n' > "$BP/data/books_banned.txt"

# --- lector de QR (jsQR, Apache-2.0) ---
if [ ! -s "$A/jsqr.min.js" ]; then
  curl -fL https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js -o "$A/jsqr.min.js" \
    && echo "jsQR descargado" || { echo "ERROR: no se pudo bajar jsQR. Revisa tu conexion y repite."; rm -f "$A/jsqr.min.js"; }
fi
grep -q "jsQR" NOTICE 2>/dev/null || printf '\njsQR (cozmo/jsQR), Apache License 2.0: lector de codigos QR en android/app/src/main/assets/jsqr.min.js\n' >> NOTICE

# --- enganchar en chat.html (con respaldo) ---
if grep -q "vitrina-libros.js" "$A/chat.html"; then
  echo "chat.html ya tiene QR y libros."
elif grep -q '<script src="csn-libros.js"></script>' "$A/chat.html"; then
  cp "$A/chat.html" "$A/chat.html.backup-qr-$(date +%Y%m%d-%H%M%S)"
  sed -i 's#<script src="csn-libros.js"></script>#<script src="csn-libros.js"></script><script src="vitrina-libros.js"></script><script src="jsqr.min.js"></script><script src="qr-escudo.js"></script>#' "$A/chat.html"
  echo "chat.html actualizado"
else
  echo "AVISO: no encontre csn-libros.js en chat.html; agrega a mano los 3 scripts."
fi

# --- montar libros en backend-pro ---
if grep -q "books import build_router" "$BP/app.py"; then
  echo "app.py ya tiene libros."
elif grep -q "__main__" "$BP/app.py"; then
  echo "AVISO: app.py tiene __main__. Agrega antes de el:"
  echo "  from books import build_router as _bb"
  echo "  app.include_router(_bb(require_admin))"
else
  cp "$BP/app.py" "$BP/app.py.backup-libros-$(date +%Y%m%d-%H%M%S)"
  printf '\n# --- Libros de la comunidad (con revision) ---\nfrom books import build_router as _build_books_router\napp.include_router(_build_books_router(require_admin))\n' >> "$BP/app.py"
  echo "Libros montados en app.py"
fi

touch .gitignore
for l in "backend-pro/data/books.db" "android/app/src/main/assets/*.backup-*"; do
  grep -qxF "$l" .gitignore || echo "$l" >> .gitignore
done

python -m py_compile "$BP/books_core.py" "$BP/books.py" "$BP/app.py" && echo "Sintaxis backend OK"
ls -la "$A/jsqr.min.js" 2>/dev/null
echo; echo "Siguiente: reinicia backend-pro, recompila la app y prueba QR y Libros."
