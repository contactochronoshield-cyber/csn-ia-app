(function(){
'use strict';
function own(e){var s='';for(var i=0;i<e.childNodes.length;i++){if(e.childNodes[i].nodeType===3)s+=e.childNodes[i].nodeValue;}return s.trim();}
function find(t,root){var l=(root||document).querySelectorAll('*');for(var i=0;i<l.length;i++){if(own(l[i])===t)return l[i];}return null;}
var hidden={},badgeNode=null;
function nav(){
  var a=find('Mi red');if(!a)return;
  var bar=a.parentElement;
  while(bar&&!find('Buscar',bar))bar=bar.parentElement;
  if(!bar||bar.classList.contains('csn-nav'))return;
  bar.classList.add('csn-nav');
  Array.prototype.forEach.call(bar.children,function(t){
    var n=own(t)||(t.textContent||'').trim();
    if(n==='LAB'||n==='Nodo'||n==='Cuenta'){hidden[n]=t;t.classList.add('csn-hide');}
  });
}
function toggleMenu(){
  var m=document.getElementById('csn-menu');
  if(m){m.remove();return;}
  m=document.createElement('div');m.id='csn-menu';m.className='csn-menu';
  [['Nodo','Red de nodos'],['Cuenta','Mi cuenta'],['LAB','Chrono Lab']].forEach(function(p){
    var t=hidden[p[0]];if(!t)return;
    var b=document.createElement('button');b.textContent=p[1];
    b.onclick=function(){m.remove();t.click();};
    m.appendChild(b);
  });
  document.body.appendChild(m);
}
function badge(){
  if(!badgeNode){
    var b=find('Red protegida');if(!b)return;
    for(var i=0;i<b.childNodes.length;i++){
      if(b.childNodes[i].nodeType===3&&b.childNodes[i].nodeValue.trim()){badgeNode=b.childNodes[i];break;}
    }
    var g=b.nextElementSibling||(b.parentElement&&b.parentElement.nextElementSibling);
    if(g&&!g.classList.contains('csn-menu-btn')){
      var m=document.createElement('button');
      m.className='csn-menu-btn';m.setAttribute('aria-label','Menu');m.textContent='\u2630';m.onclick=toggleMenu;
      g.parentNode.replaceChild(m,g);
    }
  }
  if(badgeNode){
    var v=navigator.onLine?' Asistente local':' Sin internet \u00b7 local';
    if(badgeNode.nodeValue!==v)badgeNode.nodeValue=v;
  }
}
function lang(){
  try{if(localStorage.getItem('csn_v2_lang'))return;}catch(e){}
  var s=document.querySelectorAll('select');
  for(var i=0;i<s.length;i++){
    var o=s[i].options,es=null,en=false;
    for(var j=0;j<o.length;j++){if(/espa/i.test(o[j].text))es=o[j];if(/english/i.test(o[j].text))en=true;}
    if(es&&en){
      if(s[i].value!==es.value){s[i].value=es.value;s[i].dispatchEvent(new Event('change',{bubbles:true}));}
      try{localStorage.setItem('csn_v2_lang','1');}catch(e){}
      return;
    }
  }
}
function dir(){
  var t=find('Direcci\u00f3n del directorio');if(!t||t.dataset.csn)return;
  t.dataset.csn='1';
  var c=t;while(c&&!c.querySelector('input'))c=c.parentElement;
  if(!c||c.querySelectorAll('input').length!==1)return;
  c.classList.add('csn-hide');
  var b=document.createElement('button');b.className='csn-adv';b.textContent='Opciones avanzadas \u25be';
  b.onclick=function(){c.classList.toggle('csn-hide');};
  c.parentNode.insertBefore(b,c);
  var d=find('Directorio no configurado');
  if(d)d.textContent='Directorio a\u00fan no disponible en esta versi\u00f3n.';
}
function run(){try{nav();badge();lang();dir();}catch(e){}}
var tm=null;
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(run,250);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
window.addEventListener('online',run);
window.addEventListener('offline',run);
document.addEventListener('DOMContentLoaded',run);
run();
})();
