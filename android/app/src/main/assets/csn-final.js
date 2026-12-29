(function(W){
var D=W.document;
function n(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
/* id, titulo, patron, respuesta */
var T=[
['csn_quienes','Quiénes somos',/quienes son|quienes somos|sobre (csn|ustedes|nosotros)|que es (csn|chrono shield)/,'Chrono Shield Networks es una empresa colombiana de infraestructura digital. Trabajamos en redes privadas (incluida 5G SA), ciberseguridad, monitoreo y formación.\nWeb: chronoshieldnetworks.com\nCorreo: contactochronoshield@gmail.com'],
['csn_servicios','Qué ofrece CSN',/servicios|que (ofrecen|hacen|puedes hacer)|productos/,'• Redes privadas y 5G SA\n• VPN entre sedes\n• IoT separado por VLAN\n• Sentinel Civic para monitoreo\n• CSN IA y Modo Técnico\n• Chrono Tech Nation (formación)\nDime tu caso y te oriento.'],
['csn_hardware','Hardware de CSN',/hardware|node mesh|nodo mesh|equipos (de )?(csn|ustedes)/,'Nuestro hardware es Chrono Node Mesh, pensado para redes en malla. Para alcance, consumo, frecuencias o precio, escríbenos: te damos la ficha vigente en lugar de cifras sin confirmar.\n[img:nodemesh]'],
['csn_cuantica','Computación cuántica',/cuantic|quantum/,'La computación cuántica usa qubits, que aprovechan superposición y entrelazamiento. En seguridad importa porque un computador cuántico grande podría romper RSA y la criptografía de curvas. Por eso existen estándares poscuánticos del NIST, como ML-KEM y ML-DSA. Qué hacer: inventariar dónde usas cifrado y planear el cambio. CSN no fabrica computadores cuánticos.'],
['csn_cmp_cisco','CSN frente a Cisco, Fortinet y fabricantes',/(compar|vs|versus|diferencia|mejor).*(cisco|fortinet|huawei|palo alto|juniper|mikrotik)/,'Esos fabricantes tienen catálogo amplio, soporte mundial y certificaciones muy reconocidas: ahí son más fuertes. CSN se enfoca en acompañar de cerca en español, con soluciones abiertas y proyectos a la medida en Colombia. Pueden complementarse. Compara precio, soporte y requisitos con una prueba piloto.'],
['csn_cmp_nube','CSN frente a Cloudflare y la nube',/(compar|vs|versus|diferencia|mejor).*(cloudflare|akamai|aws|amazon|google|microsoft|azure)/,'Son plataformas globales con redes enormes; para proteger sitios web a escala mundial son mucho más fuertes. CSN se enfoca en redes privadas, trabajo de campo y control local de los datos.'],
['csn_cmp_otros','CSN frente a otras empresas',/(compar|vs|versus|diferencia|mejor).*(empresa|competencia|csn|chrono|claro|tigo|wom|movistar)/,'Compara con cuatro preguntas: ¿quién controla tus datos?, ¿quién te atiende cuando falla?, ¿puedes salir sin quedar amarrado? y ¿lo prueban antes de cobrarte? CSN apuesta por control tuyo, estándares abiertos, atención en español y pilotos pequeños. Las empresas grandes suelen tener más cobertura, certificaciones y soporte 24/7.']];
var B=W.CSN_BIBLIOTECA=[].concat(W.CSN_BIBLIOTECA||[]);
T.forEach(function(t){B.push({id:t[0],titulo:t[1],claves:[n(t[1])],respuesta:t[3]});});
function propio(q){var x=n(q),orden=[4,5,6,0,3,2,1];for(var i=0;i<orden.length;i++)if(T[orden[i]][2].test(x))return T[orden[i]][3];return null;}
function buscar(q){var p=n(q).split(' ').filter(function(w){return w.length>1;});if(!p.length)return [];
 return [].concat(W.CSN_BIBLIOTECA||[]).map(function(e){var tx=e.respuesta||e.texto;if(!tx||typeof tx!=='string')return null;var a=n([e.titulo,[].concat(e.claves||[]).join(' ')].join(' ')),b=n(tx),s=0;
  p.forEach(function(w){var r=w.length>4?w.slice(0,-1):w;s+=a.indexOf(r)>=0?3:b.indexOf(r)>=0?1:0;});return s?{s:s,t:String(e.titulo||e.id),r:tx}:null;}).filter(Boolean).sort(function(x,y){return y.s-x.s;}).slice(0,12);}
W.CSNFinal={propio:propio,buscar:buscar};
if(!D||!D.addEventListener)return;
var box;
function el(t,x,css,fn){var e=D.createElement(t);if(x)e.textContent=x;if(css)e.style.cssText=css;if(fn)e.onclick=fn;return e;}
var BT='display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:14px;border:0;border-radius:14px;background:#2563eb;color:#fff;font-size:16px';
function cerrar(){if(box)box.remove();box=null;}
function hoja(t){cerrar();box=el('div','','position:fixed;inset:0;z-index:99998;overflow:auto;background:#f5f8fd;color:#0f172a;padding:14px;font:16px/1.5 sans-serif');box.appendChild(el('button','← Volver',BT+';background:#e2e8f0;color:#0f172a',cerrar));box.appendChild(el('h2',t,'margin:6px 0'));D.body.appendChild(box);return box;}
function pantallaBuscar(){var h=hoja('Buscar'),i=el('input','',BT+';background:#fff;color:#000;border:1px solid #cbd5e1'),r=el('div');i.placeholder='Ej.: firewall, 5G, estafa';
 function ir(){var l=buscar(i.value);r.textContent='';if(!i.value.trim())return;if(!l.length){r.appendChild(el('p','No encontré eso. Prueba con una sola palabra, como: wifi, 5G o clave.'));return;}
  l.forEach(function(x){var c=el('div','','background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin:8px 0'),txt=el('p',x.r.replace(/\[img:\w+\]/g,''),'display:none;white-space:pre-line');c.appendChild(el('b',x.t));c.appendChild(txt);c.onclick=function(){txt.style.display=txt.style.display==='none'?'block':'none';};r.appendChild(c);});}
 i.oninput=ir;h.appendChild(i);h.appendChild(r);i.focus();}
function perdido(){var h=hoja('Tranquilo, vamos paso a paso'),info=el('div','Buscando tu ubicación…','white-space:pre-line;background:#fff;border-radius:14px;padding:14px'),texto='';
 h.appendChild(el('p','Quédate en un lugar seguro y visible.'));h.appendChild(info);
 if(!W.CSNGps){info.textContent='Esta versión no puede leer tu ubicación. Llama al 123 si estás en peligro.';return;}
 h.appendChild(el('button','📤 Enviar mi ubicación a alguien',BT,function(){if(texto)W.CSNGps.compartir(texto);else info.textContent='Aún no tengo ubicación. Enciende el GPS y toca "Actualizar".';}));
 h.appendChild(el('button','📞 Llamar al 123',BT+';background:#dc2626',function(){W.CSNGps.llamar();}));
 function ver(){if(!box)return;var u={};try{u=JSON.parse(W.CSNGps.leer());}catch(e){}
  if(u.lat===undefined){info.textContent=u.permiso?'Buscando señal GPS… Sal a cielo abierto si puedes.':'Acepta el permiso de ubicación y toca "Actualizar".';return;}
  texto='Estoy aquí: https://maps.google.com/?q='+u.lat+','+u.lon+' (precisión aprox. '+u.precision+' m, hace '+u.minutos+' min)';info.textContent='Ubicación encontrada ✔\nPrecisión: '+u.precision+' m · hace '+u.minutos+' min\n'+u.lat.toFixed(5)+', '+u.lon.toFixed(5);}
 h.appendChild(el('button','🔄 Actualizar',BT+';background:#475569',function(){W.CSNGps.pedir();setTimeout(ver,1500);}));
 W.CSNGps.pedir();[500,3000,8000,15000].forEach(function(ms){setTimeout(ver,ms);});}
D.addEventListener('click',function(e){var t=e.target,x=(t.textContent||'').trim();if(/^buscar$/i.test(x)&&!(box&&box.contains(t))&&t.parentNode&&/Mi red/.test(t.parentNode.textContent)){e.stopPropagation();e.preventDefault();pantallaBuscar();}
 else if(/^me perd[ií]$/i.test(x)){e.stopPropagation();e.preventDefault();perdido();}},true);
W.addEventListener('load',function(){
 var todos=Array.prototype.slice.call(D.querySelectorAll('button,a,div,span,li')),tab=todos.filter(function(e){return e.textContent.trim()==='Mi red';})[0];
 if(tab&&tab.parentNode)Array.prototype.forEach.call(tab.parentNode.children,function(e){if(/^(Gu[ií]a|QR|Escudo( de)? QR)$/i.test(e.textContent.trim()))e.style.display='none';});
 var prev=W.localAsk;
 W.localAsk=function(q){var x=n(q);if(/\b(me perdi|estoy perdid[oa])\b/.test(x))return perdido();if(x==='buscar')return pantallaBuscar();var r=propio(q);if(r){setTimeout(function(){W.add(r,'bot');},180);return;}return prev(q);};
 var M=D.getElementById('msgs');if(!M)return;var fila=el('div','','display:flex;flex-wrap:wrap;gap:8px;margin:8px 0');
 [['🔎 Buscar',pantallaBuscar],['🧭 Me perdí',perdido],['🏢 Soy empresa',function(){W.add('Cuéntame así: "soy de una empresa de alimentos" (o de energía, telecom…) y te armo una propuesta.','bot');}],['✨ Qué puedes hacer',function(){W.add(T[1][3],'bot');}]].forEach(function(c){fila.appendChild(el('button',c[0],'border:1px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:999px;padding:10px 14px;font-size:14px',c[1]));});
 M.appendChild(fila);});
})(typeof window!=='undefined'?window:globalThis);
