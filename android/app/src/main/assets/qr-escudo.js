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
