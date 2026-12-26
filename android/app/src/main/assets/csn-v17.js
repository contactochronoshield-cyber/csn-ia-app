/* CSN-V17: guias, asesor por empresa y antena 3D */
(function(W){
var D=W.document;
function n(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
var SEC={
 telco:['telecomunicaciones','cuidar torres y enlaces, detectar caídas y sabotajes y frenar fraudes a usuarios','técnicos con alertas en campo y accesos controlados','avisos contra SMS y llamadas de estafa','Sentinel Civic en sitios remotos\n• Red privada (MPLS, SD-WAN, IPsec) para sedes y técnicos\n• Laboratorio 5G SA privado para probar y capacitar'],
 energia:['energía y servicios públicos','mantener comunicada la operación en campo y proteger infraestructura crítica','cuadrillas con cobertura en zonas difíciles y capacitación contra engaños','protección ante cobros y mensajes falsos','5G privado SA para plantas y campo\n• Sentinel Civic para vigilar enlaces\n• IoT separado en su propia VLAN'],
 consumo:['alimentos, consumo y logística','que plantas, bodegas y rutas no se detengan','conectividad en bodega y cuidado con fraudes de proveedores','confianza en pedidos y pagos','5G privado o mesh en planta y bodega\n• VPN entre sedes\n• IoT y cámaras en VLAN aparte'],
 general:['tu sector','proteger cuentas, red y datos','capacitación y verificación en dos pasos','avisos contra suplantación','Red privada con VPN\n• Sentinel Civic para monitoreo\n• Chrono Tech Nation para capacitar']};
var EMP={bimbo:'consumo',nutresa:'consumo',bavaria:'consumo',claro:'telco',tigo:'telco',wom:'telco',movistar:'telco',etb:'telco',ecopetrol:'energia',epm:'energia',enel:'energia'};
function empresa(q){
 var m=q.match(new RegExp('\\b('+Object.keys(EMP).join('|')+')\\b')),soy=/\b(soy de|trabajo en|somos|mi empresa|una empresa)\b/.test(q);
 if(!soy&&!(m&&/\b(propuesta|servicio|ofrece|necesita|seguridad|red|para)\b/.test(q)))return null;
 var k=m?EMP[m[1]]:/telecom|operador/.test(q)?'telco':/energia|petrol|gas|agua|minera|mina/.test(q)?'energia':/aliment|bodega|logistic|fabrica|transporte/.test(q)?'consumo':'general',s=SEC[k];
 return 'Propuesta inicial'+(m?' para '+m[1].toUpperCase():'')+' ('+s[0]+')\n\nNecesidades habituales del sector:\n• Empresa: '+s[1]+'\n• Trabajadores: '+s[2]+'\n• Clientes: '+s[3]+'\n\nLo que propone CSN:\n• '+s[4]+'\n\nPor qué: tú controlas accesos y datos, usamos estándares abiertos y se puede empezar con un piloto pequeño.\n\nPrimer paso: un piloto en un solo sitio. Dime cuántas sedes, cuántas personas y qué problema te duele más.\n\nEsto se basa en el sector, no en información interna de la empresa.';
}
function guia(q){
 if(/sentinel/.test(q))return 'Cómo usar Sentinel Civic-Core\n\nVigila interfaces de red, caída del enlace a internet y picos de recursos. Puede correr en un celular viejo con Termux.\n\n1. Instala Termux\n2. pkg install python git\n3. git clone https://github.com/contactochronoshield-cyber/Sentinel-Civil.git\n4. cd Sentinel-Civil\n5. Lee el README para configurar tus alertas\n6. python main.py\n\nÚsalo solo en redes y equipos tuyos o con permiso. ¿Es para casa, negocio o torre?';
 if(/guardians?/.test(q)&&/usar|instalar|como/.test(q))return 'Chrono Guardians está en:\nhttps://github.com/contactochronoshield-cyber/ChronoGuardians\n\nAbre el enlace y sigue los pasos del README. Cuéntame qué quieres proteger y te oriento.';
 return null;
}
W.CSN17={responder:function(t){var q=n(t);return guia(q)||empresa(q);}};
if(!D)return;
W.addEventListener('load',function(){var prev=W.localAsk;W.localAsk=function(t){var r=W.CSN17.responder(t);if(r){setTimeout(function(){W.add(r,'bot');},180);return;}return prev(t);};});
/* antena 3D: reemplaza el dibujo plano de 4G/5G/6G */
function escena(titulo){
 var cv=D.createElement('canvas'),c=cv.getContext('2d'),ang=.6,x0=null;cv.width=720;cv.height=760;cv.style.cssText='width:100%;border-radius:14px;touch-action:none;margin:6px 0';
 cv.onpointerdown=function(e){x0=e.clientX;};cv.onpointermove=function(e){if(x0!==null){ang+=(e.clientX-x0)*.012;x0=e.clientX;}};cv.onpointerup=cv.onpointercancel=function(){x0=null;};
 function P(x,y,z){var X=x*Math.cos(ang)-z*Math.sin(ang),Z=x*Math.sin(ang)+z*Math.cos(ang),k=900/(900+Z);return[360+X*k,600-y*k+Z*.28*k,Z,k];}
 function linea(a,b,col,w){var p=P.apply(0,a),q=P.apply(0,b);c.strokeStyle=col;c.lineWidth=w*p[3];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();}
 function cara(pts,col){c.fillStyle=col;c.beginPath();pts.forEach(function(v,i){var p=P.apply(0,v);c[i?'lineTo':'moveTo'](p[0],p[1]);});c.closePath();c.fill();}
 function pol(a,r,y){return[Math.cos(a)*r,y,Math.sin(a)*r];}
 function cuadro(t){
  if(!cv.isConnected)return;W.requestAnimationFrame(cuadro);
  var g=(titulo.textContent.match(/[456]G/)||['5G'])[0],s=t/1000,i,j;
  var cielo=c.createLinearGradient(0,0,0,760);cielo.addColorStop(0,'#071022');cielo.addColorStop(.75,'#2b4a72');cielo.addColorStop(.76,'#1c2b22');cielo.addColorStop(1,'#0b120e');c.fillStyle=cielo;c.fillRect(0,0,720,760);
  for(i=-3;i<=3;i++){linea([i*90,0,-270],[i*90,0,270],'rgba(150,200,170,.18)',1);linea([-270,0,i*90],[270,0,i*90],'rgba(150,200,170,.18)',1);}
  for(i=0;i<3;i++){var a=i*2.094+.3,u=g==='4G'?.55:g==='5G'?.2:.09,d=g==='6G'?a+Math.sin(s*2+i)*.5:a;
   cara([pol(a,30,430),pol(d-u,300,60),pol(d+u,300,60)],'rgba('+(g==='4G'?'70,140,255':g==='5G'?'60,230,170':'200,120,255')+',.22)');
   var tel=pol(d,260,0),p=P.apply(0,tel);c.fillStyle='#0d1420';c.fillRect(p[0]-9,p[1]-34,18,34);c.fillStyle='#7fe0ff';c.fillRect(p[0]-7,p[1]-31,14,25);
   var v=(s*.9+i/3)%1,o=P(tel[0]*v,430-400*v,tel[2]*v);c.fillStyle='#fff';c.beginPath();c.arc(o[0],o[1],5,0,7);c.fill();}
  for(i=0;i<4;i++){var h=i*1.5708+.785,h2=h+1.5708;linea(pol(h,70,0),pol(h,18,440),'#c9d3df',7);
   for(j=0;j<7;j++){var y=j*63,r=70-52*y/440,y2=y+63,r2=70-52*y2/440;linea(pol(h,r,y),pol(h2,r2,y2),'#7f8da0',2.5);linea(pol(h2,r,y),pol(h,r2,y2),'#7f8da0',2.5);linea(pol(h,r,y),pol(h2,r,y),'#98a6b8',2.5);}}
  for(i=0;i<3;i++){var b=i*2.094+.3;linea([0,430,0],pol(b,42,430),'#8d9aac',5);
   var alto=g==='4G'?90:60,izq=pol(b-.28,46,0),der=pol(b+.28,46,0),y0=430-alto/2;
   cara([[izq[0],y0,izq[2]],[der[0],y0,der[2]],[der[0],y0+alto,der[2]],[izq[0],y0+alto,izq[2]]],'#e9eef5');
   if(g!=='4G')for(j=1;j<4;j++)linea([izq[0],y0+alto*j/4,izq[2]],[der[0],y0+alto*j/4,der[2]],'#6b7a90',1.5);}
  linea([0,440,0],[0,500,0],'#c9d3df',4);var luz=P(0,504,0);c.fillStyle=Math.sin(s*3)>0?'#ff4d4d':'#7a2222';c.beginPath();c.arc(luz[0],luz[1],9,0,7);c.fill();
  c.fillStyle='#fff';c.font='bold 30px sans-serif';c.fillText(g+' · arrastra para girar',24,44);
 }
 return{cv:cv,ir:function(){W.requestAnimationFrame(cuadro);}};
}
new W.MutationObserver(function(){
 var l=D.querySelectorAll('h1,h2,h3,h4');
 for(var i=0;i<l.length;i++){var h=l[i],v=h.nextElementSibling;
  if(!/^\s*[456]G\s*:/.test(h.textContent)||!v||v.__csn3d)continue;
  var e=escena(h);e.cv.__csn3d=1;v.style.display='none';h.parentNode.insertBefore(e.cv,v);e.ir();}
}).observe(D.documentElement,{childList:true,subtree:true,characterData:true});
})(typeof window!=='undefined'?window:globalThis);
