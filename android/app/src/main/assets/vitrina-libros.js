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
