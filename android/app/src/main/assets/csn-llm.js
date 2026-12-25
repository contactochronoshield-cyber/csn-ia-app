(function(){
window.CSNLlmRespuesta=function(t){window.add(t,'bot');};
window.addEventListener('load',function(){
 var prev=window.localAsk;
 function decir(t){setTimeout(function(){window.add(t,'bot');},180);}
 window.localAsk=function(q){
  var L=window.CSNLlm;if(!L)return prev(q);
  var e=L.estado();
  if(/^\s*(activar|activa|descargar)\s+(la\s+)?ia\s*$/i.test(q)){
   if(e==='ligero')return decir('Tu teléfono usa el modo liviano: respondo con la biblioteca, sin descargas, para no forzarlo.');
   if(e==='listo')return decir('La IA ya está activa.');
   if(e==='bajando')return decir('El modelo se está descargando. Revisa las notificaciones.');
   L.descargar();return decir('Descargando el modelo por WiFi: cerca de '+(e==='falta_avanzado'?'2,6 GB':'350 MB')+'. Cuando termine, pregúntame lo que quieras.');
  }
  if(e!=='listo'||(window.CSNIA2&&window.CSNIA2.responder(q))||(window.CSNMotor&&window.CSNMotor.responder(q)))return prev(q);
  decir('Pensando…');L.preguntar(String(q));
 };
});
})();
