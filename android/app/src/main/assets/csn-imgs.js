(function(W){
function n(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ');}
var R=[[/anonymous|anonimous/,'Anonymous es un colectivo hacktivista descentralizado, sin líderes ni membresía formal, conocido por la máscara de Guy Fawkes. Ha hecho protestas y también ataques que son delito. CSN no está afiliado: nuestro trabajo es defender redes, con permiso.\n[img:anonymous]'],
[/\b(mascota|personaje)\b/,'Este es el personaje de Chrono Shield Networks.\n[img:industrial]'],
[/quienes (son|somos)|que hacen|que es (csn|chrono shield)|\blogo\b/,'Chrono Shield Networks: redes privadas, ciberseguridad, monitoreo y formación desde Colombia.\n[img:tarjeta]']];
function responder(q){var x=n(q);for(var i=0;i<R.length;i++)if(R[i][0].test(x))return R[i][1];return null;}
W.CSNImgs={responder:responder,mesh:function(q){return /node ?mesh|nodo ?mesh/.test(n(q));}};
if(!W.addEventListener)return;
W.addEventListener('load',function(){var prev=W.localAsk;W.localAsk=function(q){var r=responder(q);
 if(r){setTimeout(function(){W.add(r,'bot');},180);return;}
 if(W.CSNImgs.mesh(q))setTimeout(function(){W.add('Chrono Node Mesh\n[img:nodemesh]','bot');},900);
 return prev(q);};});
})(typeof window!=='undefined'?window:globalThis);
