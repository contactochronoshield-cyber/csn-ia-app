(function(W){
var D=W.document,box,reloj;
var RE=/algo (curioso|raro|genial|secreto)|sorprendeme|camara secreta|hackea(r)? (una |la )?camara/;
function n(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
W.CSNCam={activa:function(q){return RE.test(n(q));}};
if(!D||!D.addEventListener)return;
function el(t,css,x){var e=D.createElement(t);if(css)e.style.cssText=css;if(x)e.textContent=x;return e;}
function cerrar(){clearInterval(reloj);if(box)box.remove();box=null;}
function abrir(){cerrar();
 box=el('div','position:fixed;inset:0;z-index:99999;background:#000;color:#cfe;font:14px monospace;display:flex;flex-direction:column;padding:10px');
 var est=D.createElement('style');est.textContent='@keyframes cb{0%,100%{transform:translateY(0) rotate(-8deg)}25%{transform:translateY(-35px) rotate(0)}50%{transform:translateY(0) rotate(8deg) scaleX(1)}75%{transform:translateY(-35px) scaleX(-1)}}@keyframes cj{50%{transform:translateY(-45%) scale(1.05,.95)}}@keyframes cg{50%{transform:rotate(360deg)}100%{transform:rotate(360deg)}}@keyframes cz{50%{transform:scale(1.9) translateY(12%)}}@keyframes cx{0%,100%{transform:none;filter:none}20%{transform:translateX(-30px) skewX(20deg);filter:hue-rotate(120deg)}40%{transform:translateX(30px) skewX(-20deg);filter:invert(1)}60%{opacity:0}}';box.appendChild(est);
 var cab=el('div','display:flex;justify-content:space-between'),cam=el('span','',"CAM 07 · BOGOTÁ (ficticia)"),rec=el('span','color:#ff4d4d','● REC');cab.appendChild(cam);cab.appendChild(rec);box.appendChild(cab);
 var p=el('div','position:relative;flex:1;overflow:hidden;margin:8px 0;border:2px solid #2b6;border-radius:8px;background:linear-gradient(#0b2a24,#04100d)');
 var m=el('img','position:absolute;left:5%;width:90%;bottom:0;max-height:85%;object-fit:contain');m.src='img-nation/mascota.png';p.appendChild(m);
 p.appendChild(el('div','position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(transparent 0 3px,rgba(0,0,0,.35) 3px 4px)'));
 var hora=el('div','position:absolute;right:8px;top:8px'),globo=el('div','position:absolute;left:8px;top:8px;background:#fff;color:#000;border-radius:12px;padding:8px 12px;max-width:65%','¿Me estabas mirando? 👀');p.appendChild(hora);p.appendChild(globo);box.appendChild(p);
 var fila=el('div','display:flex;flex-wrap:wrap;gap:8px;justify-content:center'),camN=7;
 function boton(t,fn){var b=el('button','background:#123b30;color:#cfe;border:1px solid #2b6;border-radius:10px;padding:12px 14px;font:14px monospace',t);b.onclick=fn;fila.appendChild(b);}
 function hacer(anim,frase){m.style.animation='none';void m.offsetWidth;m.style.animation=anim;globo.textContent=frase;}
 boton('💃 Baila',function(){hacer('cb 1.2s ease-in-out infinite','¡Suena la champeta!');});
 boton('🦘 Salta',function(){hacer('cj .6s ease 4','Buena señal aquí arriba.');});
 boton('🌀 Gira',function(){hacer('cg 1.4s ease 2','Me mareé… reiniciando.');});
 boton('🔍 Acércate',function(){hacer('cz 3s ease 1','Activa tu doble verificación.');});
 boton('⚡ Glitch',function(){hacer('cx .5s steps(4) 4','S3Ñ4L 1NT3RF3R1D4');});
 boton('📹 Otra cámara',function(){camN=camN%9+1;cam.textContent='CAM 0'+camN+' · BOGOTÁ (ficticia)';hacer('cx .4s steps(3) 1','Me encontraste otra vez.');m.style.left=(Math.random()*20-5)+'%';});
 boton('✕ Salir',cerrar);box.appendChild(fila);
 box.appendChild(el('div','font-size:11px;opacity:.6;text-align:center;margin-top:6px','Animación de entretenimiento. No usa ninguna cámara real.'));
 D.body.appendChild(box);reloj=setInterval(function(){hora.textContent=new Date().toLocaleTimeString();},1000);}
W.addEventListener('load',function(){var prev=W.localAsk;W.localAsk=function(q){if(W.CSNCam.activa(q))return abrir();return prev(q);};});
})(typeof window!=='undefined'?window:globalThis);
