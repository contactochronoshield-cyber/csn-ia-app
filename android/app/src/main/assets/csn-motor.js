(function(){
var STOP=' que es son el la los las un una unos de del en y o a al con por para mi tu su me te se como cual cuales dime explica explicame hablame sobre acerca quiero saber informacion puedes favor hola tienes hay mas ';
var SIN={internet:'red',celu:'celular',telefono:'celular',movil:'celular',clave:'contrasena',password:'contrasena',estafa:'phishing',hackeo:'hacker',wi:'wifi'};
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\b5\s+g\b/g,'5g').replace(/\s+/g,' ').trim();}
function raiz(w){w=SIN[w]||w;if(w.length>4)w=w.replace(/(es|s)$/,'').replace(/[oa]$/,'');return w;}
function toks(s){return norm(s).split(' ').filter(function(w){return w.length>1&&STOP.indexOf(' '+w+' ')<0;}).map(raiz);}
function cerca(a,b){if(Math.abs(a.length-b.length)>1)return false;var i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));}
var IDX=null;
function indice(){
 if(IDX)return IDX;var d=[],df={};
 [].concat(window.CSN_BIBLIOTECA||[]).forEach(function(e){
  var txt=e.respuesta||e.texto;if(!txt)return;
  var f={},c={};toks(e.titulo+' '+[].concat(e.claves||[]).join(' ')+' '+String(e.id).replace(/_/g,' ')).forEach(function(w){f[w]=1;});
  toks(txt).forEach(function(w){c[w]=1;});
  Object.keys(Object.assign({},f,c)).forEach(function(w){df[w]=(df[w]||0)+1;});
  d.push({t:e.titulo,r:txt,f:f,c:c,n:Object.keys(f).length});
 });
 return IDX={d:d,df:df};
}
function buscar(q){
 var I=indice(),N=I.d.length;
 var t=toks(q).map(function(w){if(I.df[w]||w.length<5)return w;var m=null;Object.keys(I.df).forEach(function(v){if(cerca(w,v)&&(!m||I.df[v]>I.df[m]))m=v;});return m||w;});
 if(!t.length)return null;var mejor=null,top=0;
 I.d.forEach(function(d){
  var s=0,hit=0,total=0;
  t.forEach(function(w){var idf=Math.log(1+N/(I.df[w]||0.5));total+=idf;if(d.f[w]){s+=3*idf;hit+=idf;}else if(d.c[w]){s+=idf;hit+=idf*0.3;}});
  if(hit/total<0.6)return;s-=d.n*0.01;if(s>top){top=s;mejor=d;}
 });
 return mejor;
}
function responder(q){
 var n=norm(q),m=n.match(/^(?:compara(?:r|me)?|diferencias? entre)\s+(.+?)\s+(?:con|y|vs|versus|contra)\s+(.+)$/)||n.match(/^(.+?)\s+(?:vs|versus)\s+(.+)$/);
 if(m){var a=buscar(m[1]),b=buscar(m[2]);if(a&&b&&a!==b)return 'Comparemos\n\n▶ '+a.t+'\n'+a.r+'\n\n▶ '+b.t+'\n'+b.r;return null;}
 var x=buscar(q);return x?x.r:null;
}
window.CSNMotor={responder:responder};
if(window.addEventListener)window.addEventListener('load',function(){
 var prev=window.localAsk;
 window.localAsk=function(t){
  var r=null;try{if(!(window.CSNIA2&&window.CSNIA2.responder(t)))r=responder(t);}catch(e){console.warn(e);}
  if(r){setTimeout(function(){window.add(r,'bot');},180);return;}
  return prev(t);
 };
});
})();
