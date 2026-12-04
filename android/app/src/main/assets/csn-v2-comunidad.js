(function(){
'use strict';
var LINKS=[
 ['Qui\u00e9nes somos','about'],
 ['Sitio oficial','https://chronoshieldnetworks.com'],
 ['C\u00f3digo en GitHub','https://github.com/contactochronoshield-cyber']
];
function about(){
  if(document.getElementById('csn-about'))return;
  var o=document.createElement('div');
  o.id='csn-about';o.className='csn-about';
  o.innerHTML='<div class="csn-card">'
  +'<h2>Chrono Shield Networks</h2>'
  +'<p>Somos una empresa de infraestructura digital soberana, nacida en Bogot\u00e1, Colombia, para Latinoam\u00e9rica.</p>'
  +'<p>Creemos que tus datos, tus redes y tu tecnolog\u00eda deben estar en tus manos y no depender de grandes corporaciones extranjeras.</p>'
  +'<h3>Lo que eso significa aqu\u00ed</h3>'
  +'<ul>'
  +'<li>C\u00f3digo abierto (GPL-3.0 o posterior): cualquiera puede revisarlo.</li>'
  +'<li>Sin SDKs de Google ni rastreadores.</li>'
  +'<li>Ser nodo es opcional: solo se env\u00eda un c\u00f3digo aleatorio y la versi\u00f3n de la app.</li>'
  +'<li>Aprender es parte de la misi\u00f3n: la app y nuestros cursos crecen juntos.</li>'
  +'</ul>'
  +'<h3>Comunidad</h3>'
  +'<p>Esta app se construye con la comunidad. Usa el c\u00f3digo, rev\u00edsalo, mej\u00f3ralo y comp\u00e1rtelo.</p>'
  +'<button id="csn-about-x">Cerrar</button></div>';
  document.body.appendChild(o);
  document.getElementById('csn-about-x').onclick=function(){o.remove();};
  o.onclick=function(e){if(e.target===o)o.remove();};
}
function extend(){
  var m=document.getElementById('csn-menu');
  if(!m||m.getAttribute('data-csnx'))return;
  m.setAttribute('data-csnx','1');
  LINKS.forEach(function(p){
    var b=document.createElement('button');
    b.textContent=p[0];
    b.onclick=function(){
      m.remove();
      if(p[1]==='about')about();else window.open(p[1],'_blank');
    };
    m.appendChild(b);
  });
}
new MutationObserver(extend).observe(document.documentElement,{childList:true,subtree:true});
})();
