(function(W){
'use strict';
function abrir(){
 var d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:#04101f';
 var f=document.createElement('iframe');f.src='chrono-mesh-3d.html';f.style.cssText='width:100%;height:100%;border:0';
 var x=document.createElement('button');x.textContent='Cerrar ✕';x.style.cssText='position:absolute;top:10px;right:10px;padding:8px 14px;border-radius:18px;border:0;background:#1f6fd6;color:#fff';
 x.onclick=function(){d.remove()};d.appendChild(f);d.appendChild(x);document.body.appendChild(d)}
W.addEventListener('load',function(){setTimeout(function(){
 var b=document.createElement('button');b.textContent='3D';b.setAttribute('aria-label','Ver Chrono Mesh Node en 3D');
 b.style.cssText='position:fixed;right:8px;top:45%;z-index:9999;width:44px;height:44px;border-radius:22px;border:1px solid #22d3ee;background:#04101f;color:#22d3ee;font-weight:700';
 b.onclick=abrir;document.body.appendChild(b);
 var p=W.localAsk;
 if(typeof p==='function')W.localAsk=function(t){if(/^\s*(ver\s+)?(mesh|nodo)\s*3d\s*$/i.test(t)){abrir();return}return p.apply(this,arguments)};
},120)});
})(window);
