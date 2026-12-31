/* CSN · Chrono Fábrica PRO — juego original para entender una red 5G privada en una bodega.
   Reemplaza el botón "Chrono Fábrica" del hub (window.CSNFabrica.abrir). El juego clásico queda en CSNFabrica.clasico(). */
(function () {
  'use strict';
  var G = window, W = 360, H = 640, F0 = 214, F1 = 540, CORE = { x: 180, y: 118 };
  var MAIL = 'contactochronoshield@gmail.com';

  var NIV = [
    { t: 'Wi-Fi contra 5G privado', n: 3, cap: 6, crit: 0, atk: 0, meta: 6, tiempo: 40, wifi: true,
      d: 'Tus robots arrancan con Wi-Fi y se congelan. Cuando quieras, activa el 5G privado CSN y compara.',
      tips: ['Wi-Fi: la latencia sube y baja, y el robot se frena sin avisar.', 'El 5G privado mantiene la latencia baja y estable.', 'Toca "5G CSN" abajo para activar tu red privada.'] },
    { t: 'Prioridad de datos', n: 5, cap: 3, crit: 2, atk: 0, meta: 8, tiempo: 45, wifi: false,
      d: 'Más robots que capacidad. Toca un robot para darle prioridad (network slicing). Una persona cruza el pasillo: los robots lentos no frenan a tiempo.',
      tips: ['Network slicing: un carril exclusivo para lo crítico.', 'Prioriza los robots con borde rojo: son los críticos.', 'Solo hay 2 cupos de prioridad. Elige bien.'] },
    { t: 'Ciberataque', n: 4, cap: 6, crit: 1, atk: 4, meta: 8, tiempo: 45, wifi: false,
      d: 'Llegan ataques hacia el núcleo. Tócalos para bloquearlos, o usa el ESCUDO CSN (se recarga).',
      tips: ['Una red privada también se protege: filtra y aísla.', 'Si un ataque llega al núcleo, todo se detiene 2 segundos.', 'El ESCUDO limpia todo, pero tarda en recargarse.'] },
    { t: 'Planta completa', n: 6, cap: 4, crit: 2, atk: 3.2, meta: 12, tiempo: 50, wifi: false,
      d: 'Todo junto: más robots, prioridad limitada, personas cruzando y ataques. Opera tu planta.',
      tips: ['Una planta real mezcla movilidad, seguridad y control.', 'Prioriza, bloquea y entrega. Tú diriges la red.', 'Esto es lo que CSN te ayuda a montar.'] }
  ];

  var S = null, overlay = null, cv = null, cx = null, raf = 0, lastT = 0, btns = [], dpr = 1, sc = 1, ox = 0, oy = 0;
  var saved = { stars: [] };

  function load() { try { var o = JSON.parse(localStorage.getItem('csn_fabrica_pro')); if (o && o.stars) saved = o; } catch (e) {} }
  function save() { try { localStorage.setItem('csn_fabrica_pro', JSON.stringify(saved)); } catch (e) {} }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function totalStars() { var t = 0; for (var i = 0; i < saved.stars.length; i++) t += saved.stars[i] || 0; return t; }

  function nuevo(i) {
    var L = NIV[i], rs = [], k, h = (F1 - F0) / L.n;
    for (k = 0; k < L.n; k++) rs.push({ y: F0 + (k + 0.5) * h, x: rnd(50, 300), dir: 1, carry: true, v: rnd(58, 72), frozen: 0, ping: 10, hic: rnd(0.2, 0.8), crit: k < L.crit, prio: false, cool: 0 });
    S = { i: i, L: L, fase: 'intro', t: L.tiempo, ent: 0, col: 0, bre: 0, score: 0, modo: L.wifi ? 'wifi' : '5g', robots: rs, ataques: [],
      persona: null, personaT: 4, atkT: 3, escudo: 0, freeze: 0, shake: 0, msg: '', msgT: 0, tipI: 0, tipT: 0, pingT: 0, avg: 10, stars: 0, gano: false, tick: 0 };
    repingAll();
  }

  function repingAll() {
    var np = 0, j = 0;
    S.robots.forEach(function (r) { if (r.prio) np++; });
    S.robots.forEach(function (r) {
      if (S.modo === 'wifi') r.ping = rnd(45, 170);
      else if (r.prio) r.ping = rnd(4, 9);
      else { r.ping = (j < S.L.cap - np) ? rnd(5, 14) : rnd(70, 130); j++; }
    });
  }
  function prioUsados() { var n = 0; S.robots.forEach(function (r) { if (r.prio) n++; }); return n; }
  function msg(t) { S.msg = t; S.msgT = 2.6; }

  function setModo(m) {
    if (S.fase !== 'play' || S.modo === m) return;
    S.modo = m;
    if (m === 'wifi') S.robots.forEach(function (r) { r.prio = false; });
    repingAll();
    msg(m === '5g' ? '5G privado CSN: latencia baja y estable' : 'Wi-Fi: latencia variable, sin prioridad');
  }
  function escudo() {
    if (S.fase !== 'play' || S.escudo > 0) return;
    var n = S.ataques.length; S.ataques.length = 0; S.escudo = 10; S.score += n * 3;
    msg(n ? 'ESCUDO CSN: ' + n + ' ataque(s) bloqueado(s)' : 'ESCUDO activado, sin amenazas');
  }
  function fin(gano) {
    S.gano = gano; S.fase = 'result';
    S.stars = gano ? 1 + (S.col === 0 ? 1 : 0) + (S.bre === 0 ? 1 : 0) : 0;
    if (S.stars > (saved.stars[S.i] || 0)) { saved.stars[S.i] = S.stars; save(); }
    if (gano && S.i === NIV.length - 1) S.fase = 'final';
  }

  function step(dt) {
    if (!S || S.fase !== 'play') return;
    S.tick += dt;
    S.t -= dt; if (S.t <= 0) { S.t = 0; fin(false); return; }
    if (S.msgT > 0) S.msgT -= dt;
    if (S.shake > 0) S.shake -= dt;
    if (S.escudo > 0) S.escudo -= dt;
    if (S.freeze > 0) S.freeze -= dt;
    S.tipT += dt; if (S.tipT > 6) { S.tipT = 0; S.tipI++; }
    S.pingT -= dt; if (S.pingT <= 0) { S.pingT = 0.4; repingAll(); }

    if (S.i >= 1) {
      S.personaT -= dt;
      if (!S.persona && S.personaT <= 0) { var d = Math.random() < 0.5 ? 1 : -1; S.persona = { y: d > 0 ? F0 + 6 : F1 - 6, d: d }; S.personaT = rnd(6, 9); }
      if (S.persona) { S.persona.y += S.persona.d * 52 * dt; if (S.persona.y < F0 || S.persona.y > F1) S.persona = null; }
    }

    var sum = 0;
    S.robots.forEach(function (r) {
      sum += r.ping;
      var blocked = false;
      if (r.ping > 40) { r.hic -= dt; if (r.hic <= 0) { r.hic = rnd(0.5, 1.1); if (Math.random() < 0.75) r.frozen = Math.max(r.frozen, r.ping / 150); } }
      if (r.frozen > 0) { r.frozen -= dt; blocked = true; }
      if (S.freeze > 0) blocked = true;
      if (r.cool > 0) r.cool -= dt;
      if (S.persona && Math.abs(r.x - 180) < 28 && Math.abs(S.persona.y - r.y) < 28) {
        if (r.ping <= 40) blocked = true;
        else if (r.cool <= 0) { r.cool = 2.5; r.frozen = 0.8; S.col++; S.score -= 10; S.shake = 0.4; msg('¡Casi choca! La latencia no lo dejó frenar'); }
      }
      if (!blocked) r.x += r.dir * r.v * dt;
      if (r.dir > 0 && r.x >= 316) { r.x = 316; r.dir = -1; r.carry = false; S.ent++; S.score += 10; if (S.ent >= S.L.meta && S.fase === 'play') fin(true); }
      else if (r.dir < 0 && r.x <= 44) { r.x = 44; r.dir = 1; r.carry = true; }
    });
    if (S.fase !== 'play') return;
    S.avg += ((sum / S.robots.length) - S.avg) * Math.min(1, dt * 3);

    if (S.L.atk > 0) {
      S.atkT -= dt;
      if (S.atkT <= 0) { S.atkT = S.L.atk * rnd(0.8, 1.3); S.ataques.push({ x: Math.random() < 0.5 ? 14 : 346, y: rnd(F0 + 20, F1 - 20) }); }
    }
    var keep = [];
    S.ataques.forEach(function (a) {
      var dx = CORE.x - a.x, dy = CORE.y - a.y, d = Math.sqrt(dx * dx + dy * dy), v = 52 + S.i * 6;
      if (d < 20) { S.bre++; S.score -= 10; S.freeze = 2; S.shake = 0.5; msg('¡Brecha! El ataque llegó al núcleo'); return; }
      a.x += dx / d * v * dt; a.y += dy / d * v * dt; keep.push(a);
    });
    S.ataques = keep;
  }

  function tap(x, y) {
    var i, b;
    for (i = btns.length - 1; i >= 0; i--) { b = btns[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; } }
    if (!S || S.fase !== 'play') return;
    for (i = 0; i < S.ataques.length; i++) {
      var a = S.ataques[i];
      if (Math.hypot(a.x - x, a.y - y) < 32) { S.ataques.splice(i, 1); S.score += 5; msg('Ataque bloqueado +5'); return; }
    }
    for (i = 0; i < S.robots.length; i++) {
      var r = S.robots[i];
      if (Math.abs(x - r.x) < 24 && Math.abs(y - r.y) < 22) {
        if (S.modo !== '5g') { msg('Sin 5G no hay prioridad real'); return; }
        if (r.prio) { r.prio = false; repingAll(); msg('Prioridad quitada'); return; }
        if (prioUsados() >= 2) { msg('Solo hay 2 cupos de prioridad'); return; }
        r.prio = true; repingAll(); msg('Prioridad asignada: carril exclusivo'); return;
      }
    }
  }

  /* ---------- dibujo ---------- */
  function rr(x, y, w, h, r) {
    cx.beginPath(); cx.moveTo(x + r, y); cx.lineTo(x + w - r, y); cx.quadraticCurveTo(x + w, y, x + w, y + r);
    cx.lineTo(x + w, y + h - r); cx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); cx.lineTo(x + r, y + h);
    cx.quadraticCurveTo(x, y + h, x, y + h - r); cx.lineTo(x, y + r); cx.quadraticCurveTo(x, y, x + r, y); cx.closePath();
  }
  function tx(s, x, y, size, col, al, bold) { cx.font = (bold ? 'bold ' : '') + size + 'px sans-serif'; cx.fillStyle = col; cx.textAlign = al || 'left'; cx.textBaseline = 'middle'; cx.fillText(s, x, y); }
  function wrap(s, x, y, maxW, lh, size, col, al) {
    cx.font = size + 'px sans-serif'; var words = s.split(' '), line = '', yy = y, i, t;
    for (i = 0; i < words.length; i++) { t = line ? line + ' ' + words[i] : words[i]; if (cx.measureText(t).width > maxW && line) { tx(line, x, yy, size, col, al); yy += lh; line = words[i]; } else line = t; }
    if (line) tx(line, x, yy, size, col, al); return yy;
  }
  function star(x, y, r, on) {
    cx.beginPath(); for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * 0.45 : r; cx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
    cx.closePath(); cx.fillStyle = on ? '#fbbf24' : '#334155'; cx.fill();
  }
  function btn(x, y, w, h, label, fn, bg, fg, size) {
    rr(x, y, w, h, 10); cx.fillStyle = bg; cx.fill(); tx(label, x + w / 2, y + h / 2, size || 14, fg || '#fff', 'center', true);
    btns.push({ x: x, y: y, w: w, h: h, fn: fn });
  }

  function drawNet() {
    var wifi = S.modo === 'wifi', t = S.tick, col = wifi ? '#64748b' : '#22d3ee';
    cx.lineWidth = 2; cx.strokeStyle = col; cx.setLineDash(wifi ? [5, 5] : []);
    [[140, 118, 76, 150], [220, 118, 284, 150], [180, 98, 180, 106]].forEach(function (l) { cx.beginPath(); cx.moveTo(l[0], l[1]); cx.lineTo(l[2], l[3]); cx.stroke(); });
    cx.setLineDash([]);
    if (!wifi) [[140, 118, 76, 150], [220, 118, 284, 150]].forEach(function (l) { var p = (t * 0.8) % 1; cx.beginPath(); cx.arc(l[0] + (l[2] - l[0]) * p, l[1] + (l[3] - l[1]) * p, 3, 0, 7); cx.fillStyle = '#e0f2fe'; cx.fill(); });
    rr(130, 78, 100, 20, 7); cx.fillStyle = '#12213d'; cx.fill(); tx('Servidor de posición', 180, 88, 10, '#9fb4d6', 'center');
    rr(140, 106, 80, 24, 8); cx.fillStyle = '#10305c'; cx.fill(); cx.strokeStyle = '#38bdf8'; cx.lineWidth = 1.5; cx.stroke(); tx('Núcleo CSN', 180, 118, 11, '#e0f2fe', 'center', true);
    if (S.escudo > 8.7) { cx.beginPath(); cx.arc(180, 118, 34, 0, 7); cx.strokeStyle = 'rgba(56,189,248,.8)'; cx.lineWidth = 3; cx.stroke(); }
    cx.beginPath(); cx.arc(56, 158, 20, 0, 7); cx.fillStyle = wifi ? '#1e293b' : '#0c2a4d'; cx.fill(); cx.strokeStyle = col; cx.lineWidth = 2; cx.stroke();
    cx.beginPath(); cx.arc(304, 158, 20, 0, 7); cx.fillStyle = wifi ? '#111827' : '#0c2a4d'; cx.fill(); cx.strokeStyle = wifi ? '#334155' : col; cx.stroke();
    tx(wifi ? 'Router' : 'Celda', 56, 158, 9, '#cfe3ff', 'center'); tx(wifi ? 'Wi-Fi' : 'interior', 56, 168, 9, '#cfe3ff', 'center');
    tx('Macro', 304, 158, 9, wifi ? '#475569' : '#cfe3ff', 'center'); tx('CSN', 304, 168, 9, wifi ? '#475569' : '#cfe3ff', 'center');
    // medidor de latencia
    rr(98, 140, 164, 64, 8); cx.fillStyle = 'rgba(8,16,32,.85)'; cx.fill();
    tx('Latencia ahora', 180, 150, 10, '#9fb4d6', 'center');
    var avg = Math.min(200, S.avg), bx = 108, bw = 144;
    rr(bx, 162, bw, 8, 4); cx.fillStyle = '#1e293b'; cx.fill();
    var g = cx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#22c55e'); g.addColorStop(0.35, '#facc15'); g.addColorStop(1, '#ef4444');
    rr(bx, 162, bw, 8, 4); cx.fillStyle = g; cx.fill();
    var mx = bx + bw * (avg / 200); cx.fillStyle = '#fff'; cx.fillRect(mx - 1.5, 158, 3, 16);
    tx(Math.round(S.avg) + ' ms', 180, 184, 14, S.avg <= 40 ? '#4ade80' : '#f87171', 'center', true);
    tx('5G ≈ 8 ms', 108, 197, 9, '#4ade80', 'left'); tx('Wi-Fi ≈ 90 ms', 252, 197, 9, '#f87171', 'right');
  }

  function drawFloor() {
    var g = cx.createLinearGradient(0, F0, 0, F1); g.addColorStop(0, '#16243d'); g.addColorStop(1, '#0f1a30'); cx.fillStyle = g; cx.fillRect(0, F0, W, F1 - F0);
    cx.fillStyle = '#1f3358'; cx.fillRect(0, F0, 44, F1 - F0); cx.fillStyle = '#244a75'; cx.fillRect(W - 44, F0, 44, F1 - F0);
    for (var y = F0 + 10; y < F1 - 20; y += 36) { cx.fillStyle = '#b08a55'; cx.fillRect(8, y, 12, 12); cx.fillRect(24, y, 12, 12); cx.fillStyle = '#4b6a9a'; cx.fillRect(W - 36, y, 26, 14); cx.fillStyle = '#7f3b3b'; cx.fillRect(W - 36, y + 16, 26, 10); }
    tx('RECOGER', 22, F1 - 8, 8, '#7fa0d0', 'center'); tx('ENTREGAR', W - 22, F1 - 8, 8, '#7fc0e0', 'center');
    cx.setLineDash([4, 6]); cx.strokeStyle = 'rgba(148,170,205,.25)'; cx.lineWidth = 1;
    S.robots.forEach(function (r) { cx.beginPath(); cx.moveTo(46, r.y); cx.lineTo(W - 46, r.y); cx.stroke(); });
    cx.setLineDash([]);
    cx.fillStyle = 'rgba(250,204,21,.10)'; cx.fillRect(152, F0, 56, F1 - F0);
    if (S.i >= 1) tx('PASO PEATONAL', 180, F0 + 8, 8, 'rgba(250,204,21,.6)', 'center');
  }

  function drawRobot(r) {
    var ok = r.ping <= 40, x = r.x, y = r.y;
    if (r.prio) { cx.beginPath(); cx.arc(x, y, 23, 0, 7); cx.strokeStyle = '#22d3ee'; cx.lineWidth = 2.5; cx.stroke(); }
    if (r.crit) { cx.setLineDash([3, 3]); cx.strokeStyle = '#f87171'; cx.lineWidth = 1.5; rr(x - 20, y - 15, 40, 30, 8); cx.stroke(); cx.setLineDash([]); }
    rr(x - 15, y - 9, 30, 18, 6); cx.fillStyle = r.frozen > 0 ? '#7f1d1d' : ok ? '#2563eb' : '#6b7280'; cx.fill();
    cx.fillStyle = '#22d3ee'; cx.fillRect(r.dir > 0 ? x + 6 : x - 12, y - 4, 6, 4);
    cx.fillStyle = '#0b1220'; cx.fillRect(x - 12, y + 7, 7, 3); cx.fillRect(x + 5, y + 7, 7, 3);
    if (r.carry) { cx.fillStyle = '#c99a5b'; cx.fillRect(x - 6, y - 15, 12, 8); }
    cx.beginPath(); cx.ellipse(x, y - 19, 7, 2.5, 0, 0, 7); cx.strokeStyle = '#fbbf24'; cx.lineWidth = 1.5; cx.stroke();
    tx(Math.round(r.ping) + ' ms', x, y + 19, 9, ok ? '#4ade80' : '#f87171', 'center', true);
    if (r.crit) tx('CRÍTICO', x, y - 27, 7, '#fca5a5', 'center', true);
  }

  function drawPlay() {
    btns.length = 0;
    if (S.shake > 0) cx.translate(rnd(-3, 3), rnd(-3, 3));
    drawNet(); drawFloor();
    if (S.persona) { var p = S.persona; cx.beginPath(); cx.arc(180, p.y - 8, 4, 0, 7); cx.fillStyle = '#f4c58a'; cx.fill(); rr(175, p.y - 4, 10, 13, 3); cx.fillStyle = '#facc15'; cx.fill(); }
    S.robots.forEach(drawRobot);
    S.ataques.forEach(function (a) {
      var pu = 1 + Math.sin(S.tick * 9) * 0.15; cx.save(); cx.translate(a.x, a.y); cx.scale(pu, pu);
      cx.beginPath(); cx.moveTo(0, -14); cx.lineTo(14, 0); cx.lineTo(0, 14); cx.lineTo(-14, 0); cx.closePath(); cx.fillStyle = 'rgba(239,68,68,.9)'; cx.fill(); cx.strokeStyle = '#fecaca'; cx.lineWidth = 2; cx.stroke();
      cx.restore(); tx('!', a.x, a.y, 14, '#fff', 'center', true);
    });
    // HUD
    cx.fillStyle = '#0a1020'; cx.fillRect(0, 0, W, 76);
    star(20, 24, 9, true); tx(String(totalStars()), 34, 24, 14, '#fbbf24', 'left', true);
    tx('Nivel ' + (S.i + 1) + ' · ' + S.L.t, 180, 24, 13, '#e0f2fe', 'center', true);
    rr(284, 10, 66, 28, 8); cx.fillStyle = '#14233f'; cx.fill(); tx('Cerrar', 309, 24, 11, '#cfe3ff', 'center', true);
    cx.strokeStyle = '#cfe3ff'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(331, 19); cx.lineTo(339, 27); cx.moveTo(339, 19); cx.lineTo(331, 27); cx.stroke();
    btns.push({ x: 284, y: 10, w: 66, h: 28, fn: cerrar });
    tx('Entregas ' + S.ent + '/' + S.L.meta, 14, 58, 12, '#9fe870', 'left', true);
    tx(Math.ceil(S.t) + ' s', 180, 58, 13, S.t < 10 ? '#f87171' : '#e0f2fe', 'center', true);
    var pu2 = prioUsados(); tx('Prioridad', 262, 58, 10, '#9fb4d6', 'right');
    for (var k = 0; k < 2; k++) { cx.beginPath(); cx.arc(274 + k * 16, 58, 5, 0, 7); cx.fillStyle = k < pu2 ? '#22d3ee' : '#1e293b'; cx.fill(); cx.strokeStyle = '#22d3ee'; cx.lineWidth = 1; cx.stroke(); }
    // mensaje y tip
    if (S.msgT > 0) { rr(40, 518, 280, 22, 8); cx.fillStyle = 'rgba(2,6,23,.88)'; cx.fill(); tx(S.msg, 180, 529, 11, '#fde68a', 'center', true); }
    cx.fillStyle = '#0a1020'; cx.fillRect(0, F1, W, H - F1);
    tx(S.L.tips[S.tipI % S.L.tips.length], 180, 556, 10.5, '#9fb4d6', 'center');
    btn(10, 572, 104, 52, 'Wi-Fi', function () { setModo('wifi'); }, S.modo === 'wifi' ? '#475569' : '#1a2540', S.modo === 'wifi' ? '#fff' : '#7c8db0');
    btn(120, 572, 112, 52, '5G CSN', function () { setModo('5g'); }, S.modo === '5g' ? '#0891b2' : '#1a2540', S.modo === '5g' ? '#fff' : '#7c8db0');
    var cd = S.escudo > 0;
    btn(238, 572, 112, 52, cd ? 'ESCUDO ' + Math.ceil(S.escudo) : 'ESCUDO CSN', escudo, cd ? '#3b2a2a' : '#b91c1c', cd ? '#a8a29e' : '#fff', 13);
    if (S.i === 0 && S.modo === 'wifi' && S.tick > 3 && S.tick < 14) { rr(120, 540, 112, 8, 4); cx.strokeStyle = 'rgba(34,211,238,' + (0.5 + 0.5 * Math.sin(S.tick * 6)) + ')'; cx.lineWidth = 2; cx.stroke(); }
  }

  function panel(h) { cx.fillStyle = 'rgba(3,8,20,.8)'; cx.fillRect(0, 0, W, H); rr(24, 150, 312, h, 16); cx.fillStyle = '#0f1b33'; cx.fill(); cx.strokeStyle = '#22d3ee'; cx.lineWidth = 2; cx.stroke(); }
  function empezar() { S.fase = 'play'; S.tick = 0; }
  function stars3(n, y) { for (var k = 0; k < 3; k++) star(180 + (k - 1) * 40, y, 16, k < n); }

  function drawFase() {
    btns.length = 0;
    cx.fillStyle = '#0a1020'; cx.fillRect(0, 0, W, H);
    if (S.fase === 'intro') {
      drawNet(); drawFloor(); panel(300);
      tx('NIVEL ' + (S.i + 1), 180, 180, 12, '#22d3ee', 'center', true); tx(S.L.t, 180, 206, 19, '#fff', 'center', true);
      wrap(S.L.d, 180, 244, 260, 19, 13, '#cfe3ff', 'center');
      tx('Meta: ' + S.L.meta + ' entregas en ' + S.L.tiempo + ' s', 180, 352, 13, '#9fe870', 'center', true);
      btn(100, 384, 160, 44, 'Empezar', empezar, '#0891b2', '#fff', 16);
      btn(100, 436, 160, 34, 'Cerrar', cerrar, '#14233f', '#9fb4d6', 12);
    } else if (S.fase === 'result') {
      drawNet(); drawFloor(); panel(300);
      tx(S.gano ? '¡Nivel superado!' : 'Se acabó el tiempo', 180, 188, 21, S.gano ? '#4ade80' : '#f87171', 'center', true);
      stars3(S.stars, 232);
      tx('Entregas: ' + S.ent + '/' + S.L.meta, 180, 276, 13, '#e0f2fe', 'center');
      tx('Casi-choques: ' + S.col + ' · Brechas: ' + S.bre, 180, 298, 12, '#9fb4d6', 'center');
      tx(S.col === 0 ? '' : 'Latencia baja = robots que frenan a tiempo.', 180, 322, 11, '#fde68a', 'center');
      if (S.gano) btn(100, 350, 160, 44, 'Siguiente', function () { nuevo(S.i + 1); }, '#0891b2', '#fff', 16);
      else btn(100, 350, 160, 44, 'Reintentar', function () { nuevo(S.i); }, '#0891b2', '#fff', 16);
      btn(100, 402, 160, 34, 'Cerrar', cerrar, '#14233f', '#9fb4d6', 12);
    } else if (S.fase === 'final') {
      drawNet(); drawFloor(); panel(340);
      tx('¡Tu red 5G privada opera!', 180, 184, 19, '#4ade80', 'center', true);
      stars3(Math.min(3, Math.round(totalStars() / NIV.length)), 226);
      wrap('Así funciona una red 5G privada en una bodega: latencia baja, prioridad para lo crítico y seguridad de punta a punta. CSN te ayuda a diseñarla y montarla.', 180, 270, 260, 18, 12.5, '#cfe3ff', 'center');
      btn(70, 372, 220, 44, 'Cotizar mi red 5G', function () { try { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Quiero cotizar una red 5G privada') + '&body=' + encodeURIComponent('Hola CSN, jugué Chrono Fábrica y quiero cotizar una red 5G privada para mi empresa.'); } catch (e) {} }, '#16a34a', '#fff', 16);
      btn(70, 424, 106, 34, 'Jugar otra vez', function () { nuevo(0); }, '#14233f', '#9fb4d6', 11);
      btn(184, 424, 106, 34, 'Cerrar', cerrar, '#14233f', '#9fb4d6', 11);
    }
  }

  function draw() {
    if (!cx) return;
    var w = cv.width, h = cv.height;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#050a16'; cx.fillRect(0, 0, w, h);
    cx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); cx.clip();
    if (S.fase === 'play') drawPlay(); else drawFase();
    cx.restore();
  }

  function resize() {
    if (!cv) return; dpr = Math.min(2, G.devicePixelRatio || 1);
    var cw = G.innerWidth, ch = G.innerHeight; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    sc = Math.min(cw / W, ch / H); ox = (cw - W * sc) / 2; oy = (ch - H * sc) / 2; draw();
  }
  function loop(t) {
    if (!overlay) return; var dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t; step(dt); draw(); raf = G.requestAnimationFrame(loop);
  }
  function onPtr(e) {
    e.preventDefault(); var r = cv.getBoundingClientRect(), px = (e.clientX - r.left), py = (e.clientY - r.top);
    tap((px - ox) / sc, (py - oy) / sc);
  }
  function abrir() {
    if (overlay) return; load();
    nuevo(0);
    overlay = document.createElement('div'); overlay.id = 'csn-fabpro';
    overlay.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#050a16;touch-action:none';
    cv = document.createElement('canvas'); cv.style.cssText = 'display:block;touch-action:none'; overlay.appendChild(cv); document.body.appendChild(overlay);
    cx = cv.getContext('2d'); cv.addEventListener('pointerdown', onPtr); G.addEventListener('resize', resize); resize();
    lastT = 0; raf = G.requestAnimationFrame(loop);
  }
  function cerrar() {
    if (!overlay) return; G.cancelAnimationFrame(raf); G.removeEventListener('resize', resize);
    document.body.removeChild(overlay); overlay = null; cv = null; cx = null; S = null;
  }

  var prev = G.CSNFabrica;
  G.CSNFabrica = { abrir: abrir, cerrar: cerrar, clasico: prev && prev.abrir };
  G.CSNFabricaPro = { abrir: abrir, cerrar: cerrar, _S: function () { return S; }, _step: step, _draw: draw, _tap: tap, _nuevo: nuevo, NIV: NIV };
})();
