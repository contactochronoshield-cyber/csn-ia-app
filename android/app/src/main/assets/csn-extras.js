(() => {
if (window.csnExtras) return; window.csnExtras = 1;
const FAB = new URL('fabrica-mundo.html', document.currentScript.src).href;
const el = (t, css, txt) => { const e = document.createElement(t); e.style.cssText = css; if (txt) e.textContent = txt; return e; };
const B = 'font:15px system-ui;padding:11px 14px;border:0;border-radius:10px;background:#2378d8;color:#fff;margin:4px';
let capa, reloj;
function cerrar() { clearInterval(reloj); capa && capa.remove(); capa = null; }
function abrir() { cerrar(); capa = el('div', 'position:fixed;inset:0;z-index:2147483647;background:#050d1a;color:#eef4ff;display:flex;flex-direction:column;align-items:center;overflow:auto;padding-top:36px');
  const x = el('button', B + ';position:absolute;top:4px;right:4px;z-index:2', '✕'); x.onclick = cerrar; capa.append(x); document.body.append(capa); return capa; }
function lienzo() { const c = el('canvas', 'width:100%;max-width:440px;touch-action:none'); c.width = 360; c.height = 520; abrir().append(c);
  const g = c.getContext('2d'); g.font = 'bold 14px monospace'; return [c, g]; }
const pinta = (g, arte, x, y, color) => { g.fillStyle = color; arte.forEach((l, i) => g.fillText(l, x, y + i * 15)); };

function navidad() { const [c, g] = lienzo(); let t = 0;
  const reno = ['  \\\\//', '  (o.o)~', '  /| |\\'], trineo = ['   _*<]:)>', '  |  🎁🎁|_', ' ~"======"~'];
  const nieve = Array.from({ length: 60 }, () => [Math.random() * 360, Math.random() * 520]);
  reloj = setInterval(() => { t++; g.fillStyle = '#071229'; g.fillRect(0, 0, 360, 520);
    g.fillStyle = '#fff'; nieve.forEach(n => { n[1] = (n[1] + 1.5) % 520; g.fillRect(n[0], n[1], 2, 2); });
    const x = (t * 3) % 760 - 260, y = 180 + Math.sin(t / 10) * 30;
    pinta(g, trineo, x, y, '#ff5a5a'); [110, 175].forEach((d, i) => pinta(g, reno, x + d, y + Math.sin(t / 6 + i * 2) * 8, '#d9a066'));
    g.fillStyle = '#ffd34d'; g.fillText('¡Jo jo jo! Felices fiestas, CSN', 55, 470); }, 40); }

function virus() { const [c, g] = lienzo(); let yo = 180, balas = [], bichos = [], t = 0, pts = 0, vida = 3;
  const TIPOS = [['#ff4d6d', [' \\o/ ', '<(@)>', ' /"\\ '], 'VIRUS'], ['#c77dff', [' .--. ', '(o  o)', ' ^^^^ '], 'SPYWARE']];
  const mover = e => { const r = c.getBoundingClientRect(); yo = Math.max(30, Math.min(330, (e.clientX - r.left) * 360 / r.width)); };
  c.onpointerdown = e => { if (vida < 1) return virus(); mover(e); }; c.onpointermove = mover;
  reloj = setInterval(() => { t++; g.fillStyle = '#050d1a'; g.fillRect(0, 0, 360, 520);
    if (t % 8 == 0) balas.push({ x: yo, y: 440 });
    if (t % Math.max(14, 34 - (pts / 5 | 0)) == 0) bichos.push({ x: 25 + Math.random() * 290, y: 0, k: Math.random() * 2 | 0 });
    balas.forEach(b => { b.y -= 10; g.fillStyle = '#5ff0ff'; g.fillText('|', b.x - 4, b.y); });
    bichos.forEach(v => { v.y += 1.6 + pts / 60; v.x += Math.sin((t + v.y) / 12) * 1.5; const T = TIPOS[v.k];
      pinta(g, T[1], v.x - 22, v.y + (t % 20 < 10 ? 0 : 2), T[0]); g.fillText(T[2], v.x - 22, v.y - 16);
      const b = balas.find(b => Math.abs(b.x - v.x) < 22 && Math.abs(b.y - v.y - 15) < 22);
      if (b) { b.y = -99; v.fuera = 1; pts++; } else if (v.y > 455) { v.fuera = 1; vida--; } });
    balas = balas.filter(b => b.y > 0); bichos = bichos.filter(v => !v.fuera);
    pinta(g, [' [o_o] ', '/|CSN|\\', ' d   b '], yo - 30, 460, '#7CFC9A');
    g.fillStyle = '#fff'; g.fillText('Limpiados: ' + pts + '   Escudo: ' + '♥'.repeat(Math.max(0, vida)), 10, 20);
    if (vida < 1) { clearInterval(reloj); g.fillText('SISTEMA INFECTADO', 110, 240); g.fillText('Toca para reintentar', 95, 265); } }, 40); }

function fabrica() { const f = el('iframe', 'border:0;width:100%;flex:1'); f.src = FAB; abrir().append(f); }
const LAB = { navidad: ['🎅 Papá Noel', navidad], virus: ['🤖 Robot vs virus', virus] };
function menu(lab) { const m = abrir(); m.append(el('h3', '', lab ? 'Juegos de Chrono Lab' : 'Juegos CSN'));
  (lab ? Object.values(LAB) : [['🏭 Fábrica', fabrica]]).forEach(j => { const b = el('button', B + ';width:240px', j[0]); b.onclick = j[1]; m.append(b); }); }
const esLab = i => { if (i.placeholder === 'escribe help') return true;
  for (let n = i, k = 0; n && n !== document.body && k < 6; k++, n = n.parentElement) if (n.textContent.includes('lab:~$')) return true;
  return false; };
function codigo(i, e) { const t = String(i.value || i.textContent || '').trim().toLowerCase(), lab = esLab(i);
  const f = t === 'juegos' ? () => menu(lab) : lab && LAB[t] ? LAB[t][1] : null;
  if (!f) return; e.preventDefault(); e.stopImmediatePropagation(); if ('value' in i) i.value = ''; i.blur(); f(); }
document.addEventListener('keydown', e => { if (e.key === 'Enter') codigo(e.target, e); }, true);
// Botón de enviar del chat
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b || !b.parentElement) return;
  const i = b.parentElement.querySelector('input,textarea'); if (i) codigo(i, e); }, true);
// Botón rápido junto a "Qué puedes hacer"
let intentos = 0; const busca = setInterval(() => {
  const ref = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Qué puedes hacer'));
  if (ref) { const n = ref.cloneNode(false); n.removeAttribute('id'); n.removeAttribute('onclick'); n.textContent = '🎮 Juegos'; n.onclick = () => menu(false); ref.after(n); }
  if (ref || ++intentos > 20) clearInterval(busca); }, 500);
})();
