(function(){
var m={};
function leer(){try{var u=JSON.parse(window.CSNSignal.leer());return u.dbm!==undefined?{v:u.dbm,f:u.tec||'móvil',p:u.pci}:u.wifi!==undefined?{v:u.wifi,f:'WiFi'}:null;}catch(e){return null;}}
function linea(n,x){return n+': '+(x?x.v+' dBm ('+x.f+(x.p!==undefined?', PCI '+x.p:'')+') '+x.h:'sin medir');}
function informe(sitio){var t='Informe antes/después - Chrono Shield Networks\nSitio: '+(sitio||'sin nombre')+'\n'+linea('ANTES',m.a)+'\n'+linea('DESPUÉS',m.d);
 if(m.a&&m.d){if(m.a.f!==m.d.f)t+='\nAviso: cambió la red medida, no se comparan.';else{var x=m.d.v-m.a.v;t+='\nCambio: '+(x>0?'+':'')+x+' dB ('+(x>=3?'mejoró':x<=-3?'empeoró':'sin cambio claro')+')';}}return t;}
function poner(h){
 var caja=document.createElement('div'),sitio=document.createElement('input'),out=document.createElement('textarea');
 caja.style.cssText='border:1px solid #2a5a9a;border-radius:14px;padding:8px;margin:8px 0';sitio.placeholder='Sitio o cliente';sitio.style.cssText='width:90%;padding:10px;border-radius:10px;border:0';out.readOnly=true;out.style.cssText='width:95%;height:120px;margin-top:6px';
 function btn(t,fn){var b=document.createElement('button');b.textContent=t;b.style.cssText='background:#1f7a4d;color:#fff;border:0;border-radius:10px;padding:10px 12px;margin:4px';b.onclick=fn;caja.appendChild(b);}
 function marcar(k){var x=leer();if(!x){out.value='Sin lectura. Revisa permiso, datos o WiFi.';return;}x.h=new Date().toLocaleString();m[k]=x;out.value=informe(sitio.value);}
 caja.appendChild(sitio);btn('Medir ANTES',function(){m={};marcar('a');});btn('Medir DESPUÉS',function(){marcar('d');});btn('Copiar',function(){out.value=informe(sitio.value);out.select();document.execCommand('copy');});
 caja.appendChild(out);h.parentNode.insertBefore(caja,h.nextSibling);
}
new MutationObserver(function(){var l=document.querySelectorAll('h2');for(var i=0;i<l.length;i++)if(l[i].textContent==='Modo Técnico CSN'&&!l[i].__campo&&window.CSNSignal){l[i].__campo=1;poner(l[i]);}}).observe(document.documentElement,{childList:true,subtree:true});
})();
