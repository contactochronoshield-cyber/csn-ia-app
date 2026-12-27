(function(){
var box,timer,fuente='dbm',pico=null,sonar=false,au,ult={},pts=[];
try{pts=JSON.parse(localStorage.getItem('csn_tec')||'[]');}catch(e){}
function el(t,txt,css,fn){var e=document.createElement(t);if(txt)e.textContent=txt;if(css)e.style.cssText=css;if(fn)e.onclick=fn;return e;}
var B='background:#16365f;color:#fff;border:1px solid #2a5a9a;border-radius:12px;padding:11px 14px;margin:4px;font-size:14px';
function nivel(v){var u=fuente==='wifi'?[-55,-65,-72,-80]:[-80,-90,-100,-110],i=0;while(i<4&&v<u[i])i++;return[['Excelente','#2fbf5b'],['Buena','#8bd13f'],['Regular','#ffd23b'],['Débil','#ff9a2e'],['Crítica','#ff4d4d']][i];}
function beep(v){if(!sonar||!au)return;var o=au.createOscillator(),g=au.createGain();o.frequency.value=Math.max(200,1900+v*14);g.gain.value=.08;o.connect(g);g.connect(au.destination);o.start();o.stop(au.currentTime+.09);}
function abrir(){
 cerrar();box=el('div','','position:fixed;inset:0;z-index:99999;background:#07101f;color:#e8eef7;overflow:auto;padding:10px;text-align:center;font:14px sans-serif');
 box.appendChild(el('button','Cerrar ✕',B+';float:right',cerrar));box.appendChild(el('h2','Modo Técnico CSN','margin:8px 0'));
 if(!window.CSNSignal){box.appendChild(el('p','Esta versión de la app no puede leer la señal.'));document.body.appendChild(box);return;}
 var num=el('div','--','font-size:64px;font-weight:bold;margin-top:10px'),est=el('div','Leyendo…','font-size:20px'),barra=el('div','','height:18px;border-radius:9px;margin:10px;background:#1b2c48'),rel=el('div','','height:100%;width:0;border-radius:9px'),det=el('div','','white-space:pre-line;margin:8px;line-height:1.7'),lista=el('div','','text-align:left;margin:8px');
 barra.appendChild(rel);[num,est,barra,det].forEach(function(e){box.appendChild(e);});
 box.appendChild(el('button','Permitir datos de antena',B,function(){window.CSNSignal.pedir();}));
 var f=el('button','Fuente: Antena móvil',B,function(){fuente=fuente==='dbm'?'wifi':'dbm';pico=null;f.textContent='Fuente: '+(fuente==='wifi'?'WiFi':'Antena móvil');});box.appendChild(f);
 var s=el('button','Alinear con sonido',B,function(){sonar=!sonar;pico=null;if(sonar&&!au)au=new (window.AudioContext||window.webkitAudioContext)();s.textContent=sonar?'Detener sonido':'Alinear con sonido';});box.appendChild(s);
 var nom=el('input','','width:80%;padding:11px;border-radius:12px;border:0;margin:6px');nom.placeholder='Nombre del punto (ej. Torre norte, piso 2)';box.appendChild(nom);
 function pintar(){lista.textContent='';pts.slice().reverse().forEach(function(p){lista.appendChild(el('div',p.n+' · '+p.v+' dBm · '+p.f+' · '+p.h,'border-left:8px solid '+p.c+';padding:6px 10px;margin:5px 0;background:#0e1d36'));});}
 box.appendChild(el('button','Guardar punto',B,function(){var v=ult[fuente];if(v===undefined)return;pts.push({n:(nom.value||'Punto '+(pts.length+1)).replace(/[;\n]/g,' '),v:v,f:fuente==='wifi'?'WiFi':ult.tec||'móvil',c:nivel(v)[1],h:new Date().toLocaleString(),pci:ult.pci,q:ult.rsrq,s:ult.sinr});try{localStorage.setItem('csn_tec',JSON.stringify(pts));}catch(e){}nom.value='';pintar();}));
 var area=el('textarea','','display:none;width:95%;height:150px');
 box.appendChild(el('button','Copiar informe',B,function(){area.style.display='block';area.value='Informe de señal - Chrono Shield Networks\npunto;dBm;fuente;PCI;RSRQ;SINR;fecha\n'+pts.map(function(p){return[p.n,p.v,p.f,p.pci,p.q,p.s,p.h].join(';');}).join('\n');area.select();document.execCommand('copy');}));
 box.appendChild(el('button','Borrar puntos',B,function(){if(box.dataset.b){pts=[];localStorage.removeItem('csn_tec');box.dataset.b='';pintar();}else{box.dataset.b='1';det.textContent='Toca otra vez "Borrar puntos" para confirmar';}}));
 box.appendChild(area);box.appendChild(lista);document.body.appendChild(box);pintar();
 timer=setInterval(function(){try{ult=JSON.parse(window.CSNSignal.leer());}catch(e){return;}var v=ult[fuente];
  if(v===undefined){num.textContent='--';est.textContent=fuente==='wifi'?'Conéctate a una red WiFi':ult.permiso?'Sin lectura: activa datos y ubicación':'Falta el permiso de ubicación';rel.style.width='0';return;}
  var n=nivel(v);pico=pico===null?v:Math.max(pico,v);num.textContent=v+' dBm';num.style.color=n[1];est.textContent=n[0];rel.style.width=Math.max(3,Math.min(100,(v+125)*1.33))+'%';rel.style.background=n[1];
  det.textContent='Mejor lectura: '+pico+' dBm\n'+(fuente==='wifi'?'Velocidad de enlace: '+ult.mbps+' Mbps':(ult.operador||'')+' · '+(ult.tec||'')+'\nPCI: '+(ult.pci!==undefined?ult.pci:'-')+' · Celda: '+(ult.celda!==undefined?ult.celda:'-')+'\nRSRQ: '+(ult.rsrq!==undefined?ult.rsrq:'-')+' · SINR: '+(ult.sinr!==undefined?ult.sinr:'-'));beep(v);},1000);
}
function cerrar(){clearInterval(timer);sonar=false;if(box)box.remove();box=null;}
window.CSNTecnico={abrir:abrir};
window.addEventListener('load',function(){var prev=window.localAsk;window.localAsk=function(q){if(/^\s*(abrir\s+)?modo\s+t[eé]cnico\s*$/i.test(q))return abrir();return prev(q);};});
new MutationObserver(function(){var l=document.querySelectorAll('h1,h2,h3');for(var i=0;i<l.length;i++)if(/Mapa de calor de se/.test(l[i].textContent)&&!l[i].__tec){l[i].__tec=1;l[i].parentNode.insertBefore(el('button','📡 Modo Técnico: señal real',B+';background:#1f7a4d;display:block;margin:8px auto',abrir),l[i].nextSibling);}}).observe(document.documentElement,{childList:true,subtree:true});
})();
