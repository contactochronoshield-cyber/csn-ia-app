(function(){
'use strict';
var WEB='https://chronoshieldnetworks.com',GH='https://github.com/contactochronoshield-cyber';
function $(i){return document.getElementById(i);}
function css(){
  if($('csn3-css'))return;
  var s=document.createElement('style');s.id='csn3-css';
  s.textContent='#csn3-menu-btn{background:none;border:0;font-size:24px;line-height:1;padding:6px 10px;margin-left:8px;color:#101828;display:inline-block;vertical-align:middle}'
  +'#csn3-menu{position:fixed;top:62px;left:12px;z-index:9999;background:#fff;border:1px solid #d9e2f2;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.2);padding:6px;min-width:230px}'
  +'#csn3-menu button{display:block;width:100%;text-align:left;background:none;border:0;padding:13px 14px;font-size:16px;border-radius:10px;color:#101828}'
  +'#csn3-menu button:active{background:#eef3ff}'
  +'#csn3-lab-btn.csn3-fab{position:fixed;left:14px;bottom:92px;z-index:9000;padding:10px 14px;border-radius:12px;border:1px solid #d9e2f2;background:#fff;font-size:16px}'
  +'#csn3-lab{position:fixed;inset:0;z-index:10001;background:#0b1220;display:flex;flex-direction:column}'
  +'#csn3-lab .csn3-bar{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;color:#fff;font-size:18px;border-bottom:1px solid #1e2a44}'
  +'#csn3-lab .csn3-bar button{background:#25365a;color:#fff;border:0;border-radius:10px;font-size:18px;padding:6px 14px}'
  +'#csn3-lab iframe{flex:1;width:100%;border:0}'
  +'#csn3-about{position:fixed;inset:0;z-index:10000;background:rgba(8,16,32,.6);display:flex;align-items:center;justify-content:center;padding:18px}'
  +'#csn3-about .c{background:#fff;color:#101828;border-radius:18px;padding:22px;max-width:480px;max-height:86vh;overflow:auto;line-height:1.5}'
  +'#csn3-about h2{margin:0 0 10px;font-size:22px}#csn3-about h3{margin:16px 0 6px;font-size:16px;color:#2563eb}'
  +'#csn3-about ul{margin:6px 0;padding-left:20px}'
  +'#csn3-about button{margin-top:16px;width:100%;padding:13px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:16px}'
  +'#csn3-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:110px;z-index:10002;background:#101828;color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;max-width:90%;word-break:break-all}';
  document.head.appendChild(s);
}
function leaf(t,ok){
  var l=document.querySelectorAll('body *');
  for(var i=0;i<l.length;i++){
    var e=l[i];
    if(e.children.length===0&&(e.textContent||'').trim()===t){
      var r=e.getBoundingClientRect();
      if(r.width>0&&(!ok||ok(r)))return e;
    }
  }
  return null;
}
function toast(m){
  var o=$('csn3-toast');if(o)o.remove();
  o=document.createElement('div');o.id='csn3-toast';o.textContent=m;document.body.appendChild(o);
  setTimeout(function(){if(o.parentNode)o.remove();},4000);
}
function go(u){
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u);}catch(e){}
  try{window.open(u,'_blank');}catch(e){}
  toast(u);
}
function closeMenu(){var m=$('csn3-menu');if(m)m.remove();}
function openLab(){
  closeMenu();
  if($('csn3-lab'))return;
  var o=document.createElement('div');o.id='csn3-lab';
  o.innerHTML='<div class="csn3-bar"><b>Chrono Lab</b><button id="csn3-lab-x" type="button">\u2715</button></div><iframe src="lab.html" title="Chrono Lab"></iframe>';
  document.body.appendChild(o);
  $('csn3-lab-x').onclick=function(){o.remove();};
}
function about(){
  closeMenu();
  if($('csn3-about'))return;
  var o=document.createElement('div');o.id='csn3-about';
  o.innerHTML='<div class="c"><h2>Chrono Shield Networks</h2>'
  +'<p>Somos una empresa de infraestructura digital soberana, nacida en Bogot\u00e1, Colombia, para Latinoam\u00e9rica.</p>'
  +'<p>Creemos que tus datos, tus redes y tu tecnolog\u00eda deben estar en tus manos y no depender de grandes corporaciones extranjeras.</p>'
  +'<h3>Lo que eso significa aqu\u00ed</h3><ul>'
  +'<li>C\u00f3digo abierto (GPL-3.0 o posterior): cualquiera puede revisarlo.</li>'
  +'<li>Sin SDKs de Google ni rastreadores.</li>'
  +'<li>Ser nodo es opcional: solo se env\u00eda un c\u00f3digo aleatorio y la versi\u00f3n de la app.</li>'
  +'<li>Aprender es parte de la misi\u00f3n: Chrono Lab y los cursos de CFI crecen junto con la app.</li></ul>'
  +'<h3>Comunidad</h3><p>Esta app se construye con la comunidad. Usa el c\u00f3digo, rev\u00edsalo, mej\u00f3ralo y comp\u00e1rtelo.</p>'
  +'<button id="csn3-about-x" type="button">Cerrar</button></div>';
  document.body.appendChild(o);
  $('csn3-about-x').onclick=function(){o.remove();};
  o.onclick=function(e){if(e.target===o)o.remove();};
}
function toggleMenu(e){
  if(e)e.stopPropagation();
  var m=$('csn3-menu');if(m){m.remove();return;}
  m=document.createElement('div');m.id='csn3-menu';
  [['Chrono Lab (terminal)',openLab],['Qui\u00e9nes somos',about],['Sitio oficial',function(){closeMenu();go(WEB);}],['C\u00f3digo en GitHub',function(){closeMenu();go(GH);}]].forEach(function(p){
    var b=document.createElement('button');b.type='button';b.textContent=p[0];b.onclick=p[1];m.appendChild(b);
  });
  document.body.appendChild(m);
}
function badge(){
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;
  while((n=w.nextNode())){
    var v=n.nodeValue;
    if(!/Red protegida|Asistente local|Sin internet/.test(v))continue;
    var p=n.parentElement;if(!p)continue;
    var r=p.getBoundingClientRect();
    if(r.top>120||r.width===0)continue;
    var t=navigator.onLine?'Asistente local':'Sin internet \u00b7 local';
    if(v.trim()!==t)n.nodeValue=v.replace(v.trim(),t);
    return;
  }
}
function menuBtn(){
  if($('csn3-menu-btn'))return;
  var t=leaf('CSN IA',function(r){return r.top<120;});
  if(!t)return;
  var b=document.createElement('button');b.id='csn3-menu-btn';b.type='button';
  b.setAttribute('aria-label','Men\u00fa');b.textContent='\u2630';b.onclick=toggleMenu;
  t.insertAdjacentElement('afterend',b);
}
function labBtn(){
  if($('csn3-lab-btn'))return;
  if(leaf('</>'))return;
  var plus=leaf('+',function(r){return r.top>window.innerHeight*0.6;});
  var b=document.createElement('button');b.id='csn3-lab-btn';b.type='button';
  b.setAttribute('aria-label','Chrono Lab');b.textContent='</>';b.onclick=openLab;
  if(plus){
    var host=plus.closest('button')||plus;
    b.className=host.className;
    host.insertAdjacentElement('afterend',b);
  }else{
    b.className='csn3-fab';document.body.appendChild(b);
  }
}
function run(){try{css();badge();menuBtn();labBtn();}catch(e){}}
var tm=null;
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(run,300);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
document.addEventListener('click',function(e){var m=$('csn3-menu');if(m&&!m.contains(e.target))m.remove();});
window.addEventListener('online',run);window.addEventListener('offline',run);
document.addEventListener('DOMContentLoaded',run);
run();
})();
