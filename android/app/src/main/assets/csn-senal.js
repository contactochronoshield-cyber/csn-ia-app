/* CSN terminal de senal */
(function(W){
var D=W.document,box,out,reloj,alerta=null,base=null,puntos=[],hechas={};
try{hechas=JSON.parse(W.localStorage.getItem('csn_misiones')||'{}');}catch(e){}
function leer(){try{return JSON.parse(W.CSNSignal.leer());}catch(e){return {};}}
function medida(){var u=leer();if(u.dbm!==undefined)return{v:u.dbm,f:'móvil',u:u};if(u.wifi!==undefined)return{v:u.wifi,f:'wifi',u:u};return null;}
function calidad(m){var t=m.f==='wifi'?[-55,-65,-72,-80]:[-80,-90,-100,-110],i=0;while(i<4&&m.v<t[i])i++;return['excelente','buena','regular','débil','crítica'][i];}
var M=[['Escucha tu antena: haz una lectura con: comprobar','Leíste una señal real.'],['Camina hasta mejorar 10 dB sobre tu primera lectura y escribe: comprobar','Los muros y la distancia cambian la señal.'],['Encuentra un punto con señal buena o excelente','Así se elige dónde poner un equipo.'],['Guarda 3 lugares con: marcar. Deben variar 5 dB o más. Luego: comprobar','Acabas de hacer un mini estudio de sitio.'],['Con WiFi y datos activos escribe: comprobar','WiFi y móvil usan escalas distintas: no compares sus dBm entre sí.']];
function actual(){for(var i=0;i<5;i++)if(!hechas[i])return i;return 5;}
function comprobar(){var i=actual(),m=medida();if(i===5)return 'Ya completaste las 5. Escribe: certificado';if(!m)return 'Sin lectura. Escribe: permiso (o conéctate a WiFi).';
 var ok=false;if(i===0)ok=true;
 if(i===1){if(!base||base.f!==m.f){base=m;return 'Punto de partida: '+m.v+' dBm ('+m.f+'). Muévete y repite: comprobar';}ok=m.v-base.v>=10;if(!ok)return 'Vas en '+(m.v-base.v)+' dB de mejora. Necesitas +10.';}
 if(i===2){ok=calidad(m)==='buena'||calidad(m)==='excelente';}
 if(i===3){var mismos=puntos.filter(function(p){return p.f===m.f;}).map(function(p){return p.v;});ok=mismos.length>=3&&Math.max.apply(null,mismos)-Math.min.apply(null,mismos)>=5;}
 if(i===4){ok=m.u.dbm!==undefined&&m.u.wifi!==undefined;}
 if(!ok)return 'Todavía no. Misión '+(i+1)+': '+M[i][0];
 hechas[i]=new Date().toLocaleDateString();try{W.localStorage.setItem('csn_misiones',JSON.stringify(hechas));}catch(e){}
 return '✔ Misión '+(i+1)+' cumplida. '+M[i][1]+(i<4?'\nSiguiente: '+M[i+1][0]:'\nEscribe: certificado');}
function correr(t){var p=String(t).toLowerCase().trim().split(/\s+/),c=p[0],m=medida(),i;
 if(c==='ayuda')return 'senal · mision · comprobar · marcar · alerta -100 · parar · informe · certificado · permiso · limpiar · salir';
 if(c==='senal'||c==='señal')return m?m.v+' dBm ('+m.f+'): '+calidad(m)+'.\nEntre más cerca de 0, mejor.'+(m.u.tec?'\nRed: '+m.u.tec:'')+(m.u.pci!==undefined&&m.f==='móvil'?' · PCI '+m.u.pci+' (identifica la celda que te atiende)':''):'Sin lectura. Escribe: permiso';
 if(c==='permiso'){if(W.CSNSignal)W.CSNSignal.pedir();return 'Android te pedirá permiso de ubicación para leer antenas.';}
 if(c==='mision'||c==='misión'){i=actual();return i<5?'Misión '+(i+1)+' de 5: '+M[i][0]:'Todas cumplidas. Escribe: certificado';}
 if(c==='comprobar')return comprobar();
 if(c==='marcar'){if(!m)return 'Sin lectura.';puntos.push(m);return 'Punto '+puntos.length+': '+m.v+' dBm ('+m.f+')';}
 if(c==='alerta'){var v=parseInt(p[1],10);if(isNaN(v)||v>-30||v<-140)return 'Ejemplo: alerta -100';alerta=v;return 'Te aviso si la señal baja de '+v+' dBm. Para apagar: parar';}
 if(c==='parar'){alerta=null;return 'Alerta apagada.';}
 if(c==='informe')return puntos.length?'Informe de sitio\n'+puntos.map(function(x,n){return (n+1)+'. '+x.v+' dBm '+x.f+' ('+calidad(x)+')';}).join('\n'):'Primero guarda puntos con: marcar';
 if(c==='certificado')return actual()===5?'RESUMEN DE PRÁCTICA · Chrono Lab\n5 misiones de señal cumplidas ('+hechas[4]+').\nNo es un título oficial.':'Te faltan '+(5-Object.keys(hechas).length)+' misiones.';
 return 'No conozco "'+c+'". Escribe: ayuda';}
W.CSNSenal={correr:correr,abrir:abrir};
function decir(t){out.textContent+=t+'\n\n';out.scrollTop=out.scrollHeight;}
function cerrar(){clearInterval(reloj);if(box)box.remove();box=null;}
function abrir(){cerrar();box=D.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:99999;background:#03080f;display:flex;flex-direction:column;padding:10px;font:14px monospace';
 out=D.createElement('div');out.style.cssText='flex:1;overflow:auto;color:#6dffb0;white-space:pre-wrap';
 var en=D.createElement('input');en.placeholder='escribe: ayuda';en.autocapitalize='off';en.style.cssText='background:#0c1a2c;color:#fff;border:1px solid #2a5a9a;border-radius:10px;padding:12px;font:16px monospace';
 en.onkeydown=function(e){if(e.key!=='Enter')return;var t=en.value;en.value='';if(!t.trim())return;if(t.trim()==='salir')return cerrar();if(t.trim()==='limpiar'){out.textContent='';return;}decir('$ '+t);decir(correr(t));};
 box.appendChild(out);box.appendChild(en);D.body.appendChild(box);decir('Chrono Lab · terminal de señal real\nEscribe: ayuda, senal o mision. Para cerrar: salir');
 if(!W.CSNSignal)decir('Esta versión de la app no puede leer la señal.');
 reloj=setInterval(function(){var m=alerta!==null&&medida();if(m&&m.v<alerta){decir('⚠ ALERTA: '+m.v+' dBm');if(W.navigator.vibrate)W.navigator.vibrate(200);}},3000);}
if(!D||!D.addEventListener)return;
W.addEventListener('load',function(){
 if(/lab\.html/.test(W.location.pathname)){var b=D.createElement('button');b.textContent='📡 Señal real';b.style.cssText='position:fixed;right:12px;bottom:140px;z-index:9999;background:#1f7a4d;color:#fff;border:0;border-radius:22px;padding:12px 16px';b.onclick=abrir;D.body.appendChild(b);}
 var prev=W.localAsk;if(prev)W.localAsk=function(q){if(/^\s*(lab|terminal)\s+(de\s+)?se[nñ]al\s*$/i.test(q))return abrir();return prev(q);};});
})(typeof window!=='undefined'?window:globalThis);
