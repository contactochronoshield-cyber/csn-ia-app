(function(W){
var D=W.document,box,anfitrion,orden,ronda,puntos,resp,visto,contestado,tope;
/* texto sin tildes en el protocolo; las preguntas viajan como indices */
var Q=[['SMS: "Tu cuenta será bloqueada HOY. Entra a banco-seguro-ya.xyz"',1,'Urgencia y enlace extraño.'],['Tu app del banco muestra un aviso de mantenimiento programado.',0,'Está dentro de la app oficial y no pide datos.'],['WhatsApp: "Mamá, cambié de número, consígname urgente"',1,'Llama al número de siempre antes.'],['Llamada: "Soy de soporte, dícteme el código que le llegó"',1,'Ese código nunca se comparte.'],['Correo que esperabas con el recibo de una compra que hiciste, sin pedir claves.',0,'Coincide con algo que hiciste.'],['"Ganaste una moto. Paga el envío para reclamarla"',1,'Premio que pide dinero.'],['Android te avisa que hay una actualización en Ajustes.',0,'Viene del propio sistema.'],['QR pegado encima de otro en un parqueadero pide tu tarjeta.',1,'QR superpuesto.'],['Activas la verificación en dos pasos desde Ajustes de tu cuenta.',0,'Tú iniciaste el cambio.'],['"Tu paquete está retenido, paga 3.000 en este enlace"',1,'Cobro pequeño para robar la tarjeta.']];
function el(t,x,css,fn){var e=D.createElement(t);if(x)e.textContent=x;if(css)e.style.cssText=css;if(fn)e.onclick=fn;return e;}
var B='display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:14px;border:0;border-radius:12px;background:#16365f;color:#fff;font-size:16px';
function limpiar(){box.textContent='';box.appendChild(el('button','Cerrar ✕',B,cerrar));box.appendChild(el('h2','Caza el phishing · Duelo'));}
function texto(t){box.appendChild(el('p',t,'font-size:17px;line-height:1.5'));}
function cerrar(){clearTimeout(tope);if(W.CSNDuelo)W.CSNDuelo.cerrar();if(box)box.remove();box=null;}
function abrir(){cerrar();box=el('div','','position:fixed;inset:0;z-index:99999;overflow:auto;background:#07101f;color:#fff;padding:16px;text-align:center;font-family:sans-serif');D.body.appendChild(box);limpiar();
 if(!W.CSNDuelo){texto('Esta versión no permite duelos.');return;}
 texto('Los dos celulares deben estar en la misma WiFi, o uno conectado al punto de acceso del otro.');
 box.appendChild(el('button','Crear sala',B,function(){var ip=W.CSNDuelo.crear();limpiar();if(!ip){texto('Conéctate a una WiFi o enciende el punto de acceso.');return;}anfitrion=true;texto('Código de tu sala:');texto(ip);texto('Esperando al rival…');}));
 var i=el('input','',B+';background:#fff;color:#000');i.placeholder='Código de la sala (ej. 192.168.1.20)';i.inputMode='decimal';box.appendChild(i);
 box.appendChild(el('button','Unirme',B+';background:#1f7a4d',function(){anfitrion=false;W.CSNDuelo.unirse(i.value.trim().replace(/,/g,'.'));}));}
function enviar(o){W.CSNDuelo.enviar(JSON.stringify(o));}
function empezar(){orden=Q.map(function(_,i){return i;}).sort(function(){return Math.random()-.5;}).slice(0,6);ronda=0;puntos=[0,0];lanzar();}
function lanzar(){resp=[null,null];var m={t:'q',i:orden[ronda],n:ronda+1};enviar(m);mostrar(m);clearTimeout(tope);tope=setTimeout(cerrarRonda,20000);}
function mostrar(m){if(!Q[m.i])return;limpiar();visto=Date.now();contestado=false;texto('Ronda '+m.n+' de 6');texto(Q[m.i][0]);
 [['🎣 Estafa',1],['✅ Real',0]].forEach(function(o){box.appendChild(el('button',o[0],B,function(){if(contestado)return;contestado=true;var r={t:'a',n:m.n,ok:o[1]===Q[m.i][1],ms:Date.now()-visto};texto('Respuesta enviada. Esperando…');if(anfitrion){resp[0]=r;revisar();}else enviar(r);}));});}
function revisar(){if(resp[0]&&resp[1])cerrarRonda();}
function cerrarRonda(){clearTimeout(tope);var q=orden[ronda];
 resp.forEach(function(r,j){if(!r)return;var o=resp[1-j];puntos[j]+=r.ok?(!o||!o.ok||r.ms<=o.ms?2:1):-1;});
 var m={t:'s',i:q,a:puntos[0],b:puntos[1],fin:ronda===5};enviar(m);marcador(m);ronda++;if(!m.fin)tope=setTimeout(lanzar,4500);}
function marcador(m){if(!Q[m.i])return;limpiar();var yo=anfitrion?m.a:m.b,riv=anfitrion?m.b:m.a;
 texto((Q[m.i][1]?'Era ESTAFA. ':'Era REAL. ')+Q[m.i][2]);texto('Tú '+yo+'  —  Rival '+riv);
 if(m.fin){texto(yo>riv?'🏆 ¡Ganaste!':yo<riv?'Ganó el rival':'Empate');if(anfitrion)box.appendChild(el('button','Revancha',B+';background:#1f7a4d',empezar));}}
W.CSNDueloEv=function(tipo,dato){if(!box)return;
 if(tipo==='listo'){if(anfitrion)setTimeout(empezar,500);else{limpiar();texto('Conectado. Empieza en un momento…');}return;}
 if(tipo==='error'||tipo==='fin'){clearTimeout(tope);limpiar();texto(tipo==='error'?dato:'El rival se desconectó.');box.appendChild(el('button','Volver',B,abrir));return;}
 var m;try{m=JSON.parse(dato);}catch(e){return;}
 if(anfitrion){if(m.t==='a'&&m.n===ronda+1&&!resp[1]){resp[1]={ok:m.ok===true,ms:+m.ms||99999};revisar();}}
 else if(m.t==='q')mostrar(m);else if(m.t==='s')marcador(m);};
W.CSNDueloJuego={abrir:abrir};
if(W.addEventListener)W.addEventListener('load',function(){var p=W.localAsk;W.localAsk=function(q){if(/^\s*(abrir\s+)?duelo\s*$/i.test(q))return abrir();return p(q);};});
})(typeof window!=='undefined'?window:globalThis);
