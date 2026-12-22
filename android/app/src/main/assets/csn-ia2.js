(function(){
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\b5\s+g\b/g,'5g').replace(/\s+/g,' ').trim();}
function dist(a,b){var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var d=p[0];p[0]=i;for(j=1;j<=b.length;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,d+(a[i-1]===b[j-1]?0:1));d=t;}}return p[b.length];}
var V=['privado','privada','publico','publica','compara','comparar','comparacion','diferencia','diferencias','github','sentinel','nation','chrono','wifi'];
function corregir(q){return q.split(' ').map(function(w){if(w.length<4||V.indexOf(w)>=0)return w;for(var i=0;i<V.length;i++)if(V[i].length>=5&&dist(w,V[i])===1)return V[i];return w;}).join(' ');}
var G5='Red 5G privada de Chrono Shield Networks\n\nEs una red 5G propia para una organización: tú decides quién entra y cómo se administran los datos.\n\n• Núcleo 5G SA con Open5GS\n• Gestión de SIM y eSIM\n• Seguridad AAA (autenticación, autorización y registro)\n• Para laboratorios, educación y empresas\n\nAdemás del núcleo se necesitan antenas, equipos compatibles y permiso para usar el espectro.\n\nPrueba: "compara 5G privado con WiFi".\n[img:5g]';
var CMP='Comparación detallada\n\n5G PRIVADO\n• Control: tuyo\n• Acceso: con SIM o eSIM que tú entregas\n• Cobertura: la que diseñes, buena en zonas amplias\n• Movilidad: muy buena entre antenas\n• Costo y montaje: altos, requiere espectro\n• Ideal: minas, puertos, industria, campus\n\n5G PÚBLICO\n• Control: del operador\n• Acceso: plan del operador\n• Cobertura: donde el operador la tenga\n• Costo inicial: bajo, pagas un plan\n• Ideal: personas y conexión en la calle\n\nWIFI\n• Control: tuyo\n• Acceso: clave o usuario\n• Cobertura: menor por cada punto\n• Costo y montaje: bajos\n• Ideal: casas y oficinas\n\nEn resumen: WiFi para espacios pequeños, 5G público para moverte sin montar nada y 5G privado cuando necesitas control y cobertura en una operación grande.';
function responder(raw){
 var q=corregir(norm(raw));
 var cmp=/\b(compara|comparar|comparacion|diferencia|diferencias|vs|versus|mejor)\b/.test(q);
 if(/\b5g\b/.test(q)){
  if(cmp&&/\b(privad[oa]|public[oa]|wifi)\b/.test(q))return CMP;
  if(/^(dime |hablame |explica(me)? |que es |informacion |quiero saber )?(sobre |de |del |acerca de )?(su |el |la |una |tu |red )*(5g)( privad[oa])?( de (csn|chrono( shield)?( networks)?))?$/.test(q))return G5;
 }
 if(/\btech nation\b|\bchrono nation\b/.test(q))return 'Chrono Tech Nation es el programa de Chrono Shield Networks para toda Latinoamérica, con fuerte enfoque en Colombia. Dura 6 meses y los participantes reciben certificado del programa. La sede prevista es el edificio Atrio, por confirmar.\n[img:logo]\n[img:nation]';
 return null;
}
var NO='No entendí bien. Escríbelo de otra forma o prueba con:\n• 5G privado\n• compara 5G privado con WiFi\n• Chrono Tech Nation\n• cómo usar GitHub';
var CHIT=/^(Cuéntame más 🙂|Interesante, ¿y qué piensas|Va, te leo)/;
function instalar(){
 var a=window.add,ask=window.localAsk;
 window.add=function(t,c){if(c==='bot'&&CHIT.test(String(t)))t=NO;return a(t,c);};
 window.localAsk=function(t){var r=responder(t);if(r){setTimeout(function(){window.add(r,'bot');},180);return;}return ask(norm(t)?String(t).toLowerCase():t);};
}
window.CSNIA2={responder:responder};
if(window.addEventListener)window.addEventListener('load',instalar);
})();
