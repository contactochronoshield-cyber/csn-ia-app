(function(W){
var D=W.document;
function n(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
var PRE='^(?:(?:abrir|abre|ver|jugar|juego|quiero|donde esta|donde estan|el|la|los|las|de|del)\\s+)*';
function si(x,p){return new RegExp(PRE+'(?:'+p+')(?: por favor)?$').test(x);}
var R=[
['juegos?|explorar|menu','CSNHub'],['alienigenas?|aliens?|primer contacto|extraterrestres?','CSNPrimerContacto'],
['mapa de calor( de senal)?|campo de senal|mapa de senal','CSNMapa'],['telecom(unicaciones)?|tecnicos?( telecom)?','CSNVisor','tec'],
['antenas?( 4g| 5g| 6g)*','CSNVisor','ant'],['caza (el )?phishing','CSNCazaPhishing'],['fabrica|bodega','CSNFabrica'],['cubo de llaves','CSNCripto']];
function accion(q){var x=n(q);for(var i=0;i<R.length;i++)if(si(x,R[i][0]))return R[i];return null;}
function texto(q){var x=n(q);
 if(/pocket ?node/.test(x))return 'Pocket Node es un nodo basado en ESP32 que se fabrica a pedido. Escribe a contactochronoshield@gmail.com para la ficha y el precio; desde ese correo llega el enlace oficial de pago.';
 if(/como (uso|usar|se usa) (el )?santa\b/.test(x))return '¿Quisiste decir Sentinel? Escribe: como usar sentinel';
 return null;}
W.CSNArreglo={accion:accion,texto:texto};
if(!D||!W.addEventListener)return;
function mostrar(){var b=D.getElementById('n-explorar');if(!b)return;b.style.display='';var nav=b.parentNode;if(nav&&nav.children[1]!==b)nav.insertBefore(b,nav.children[1]||null);}
W.addEventListener('load',function(){[100,600,1500,3000].forEach(function(t){setTimeout(mostrar,t);});
 var prev=W.localAsk;W.localAsk=function(q){
  var a=accion(q);if(a&&W[a[1]]&&W[a[1]].abrir)return W[a[1]].abrir(a[2]);
  var r=texto(q);if(r){setTimeout(function(){W.add(r,'bot');},180);return;}
  return prev(q);};});
})(typeof window!=='undefined'?window:globalThis);
