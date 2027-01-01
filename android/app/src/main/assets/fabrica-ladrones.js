(function(){
'use strict';
const ESTRELLAS=15, PRUEBA=location.search.includes('ladrones=1');
let L=[],cajas=[],prox=0,dronListo=0,dron=0,nivel=0;
const activo=()=>PRUEBA||(S.e>=ESTRELLAS&&Object.keys(MAPAS).indexOf(String(S.mapa))>0);
function tick(dt){
 if(nivel!==S.nivel||G.t>59.5){nivel=S.nivel;L=[];cajas=[];prox=clk+5000}
 if(!activo())return;
 if(clk>prox&&L.length<2){L.push({x:420,y:190+Math.random()*70,huye:0,arma:Math.random()<.5});prox=clk+12000;toast('🚨 ¡Ladrones! Toca uno para tirarle una caja')}
 L.forEach(l=>{
  if(l.huye){l.x+=170*dt;return}
  const dx=G.p.x-l.x,dy=G.p.y-l.y,d=Math.hypot(dx,dy)||1;
  l.x+=dx/d*32*dt;l.y+=dy/d*32*dt;
  if(d<30){l.huye=1;
   if(G.shield>clk)toast('🛡️ La Red Segura los espantó');
   else{const m=Math.min(10,S.m);S.m-=m;G.carga=0;toast('😱 Te robaron las cajas y '+m+' monedas');save();hud()}}});
 L=L.filter(l=>l.x<430);
 cajas.forEach(q=>{q.p+=dt*3;if(q.p>=1&&!q.l.huye){q.l.huye=1;gana(15);toast('📦 ¡Cajazo! +15 monedas');save();hud()}});
 cajas=cajas.filter(q=>q.p<1);
}
function r(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
function o(col,x,y,q){g.fillStyle=col;g.beginPath();g.arc(x,y,q,0,7);g.fill()}
function ladron(l){
 const paso=Math.sin(clk/110)*3;g.save();g.translate(l.x,l.y);
 r('#0006',-16,-2,32,5);
 r('#2a2f3a',-10,-16+paso/2,8,16);r('#2a2f3a',2,-16-paso/2,8,16);
 r('#e9edf3',-14,-40,28,25);[-36,-28,-20].forEach(y=>r('#1c2230',-14,y,28,3));
 o('#f6d3b3',0,-52,13);r('#11151f',-13,-57,26,8);o('#fff',-5,-53,2.5);o('#fff',5,-53,2.5);o('#000',-5,-53,1.2);o('#000',5,-53,1.2);
 g.fillStyle='#3a4254';g.beginPath();g.arc(0,-58,13,Math.PI,0);g.fill();
 r('#7a2b20',-4,-46,8,2);
 o('#f6d3b3',-18,-28,4);
 if(l.arma){r('#222833',-32,-33,16,6);r('#222833',-21,-29,6,8)}
 else{g.strokeStyle='#b9824a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-18,-28);g.lineTo(-32,-52);g.stroke()}
 g.restore();
}
function pintar(){
 L.forEach(ladron);
 cajas.forEach(q=>{const x=q.x+(q.l.x-q.x)*q.p,y=q.y+(q.l.y-40-q.y)*q.p-Math.sin(q.p*3.14)*50;r('#c98b45',x-8,y-8,16,16);r('#7a4e22',x-2,y-8,4,16)});
 if(dron>clk){const p=1-(dron-clk)/1500;dibDron(420-p*440,130,clk)}
 if(L.length){const ok=clk>=dronListo;r(ok?'#0b63d8':'#39445a',152,34,96,24);g.fillStyle='#fff';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(ok?'🛸 DRON':'🛸 '+Math.ceil((dronListo-clk)/1000)+' s',200,50);g.textAlign='start'}
}
const u=window.update,d=window.draw;
window.update=function(dt){u(dt);if(G.est==='play')tick(dt)};
window.draw=function(){d();pintar()};
addEventListener('pointerdown',e=>{
 if(e.target!==c||G.est!=='play'||sheetOpen||!L.length)return;
 const p=pos(e),x=p[0],y=p[1];
 if(x>152&&x<248&&y>34&&y<58){if(clk>=dronListo){dronListo=clk+30000;dron=clk+1500;L.forEach(l=>l.huye=1);toast('🛸 El dron espantó a los ladrones')}e.stopPropagation();return}
 const l=L.find(a=>!a.huye&&Math.hypot(x-a.x,y-(a.y-32))<34);
 if(!l)return;
 e.stopPropagation();
 if(G.carga<1){toast('Necesitas una caja: pulsa CARGAR');return}
 G.carga--;cajas.push({x:G.p.x,y:G.p.y-40,p:0,l:l});
},true);
const GI=new Image();GI.src='fabrica/guardia.png';
let gFin=0,gListo=0,gTiro=0,balas=[];
const u2=window.update,d2=window.draw;
window.update=function(dt){u2(dt);if(G.est!=='play')return;
 if(!L.length){balas=[];return}
 if(clk<gFin&&clk>gTiro){const l=L.find(a=>!a.huye&&a.x<400&&!balas.some(b=>b.l===a));if(l){balas.push({p:0,l:l});gTiro=clk+700}}
 balas.forEach(b=>{b.p+=dt*4;if(b.p>=1&&!b.l.huye){b.l.huye=1;S.e+=2;toast('👮 ¡El guardia acertó! +2 ⭐');save();hud()}});
 balas=balas.filter(b=>b.p<1)};
window.draw=function(){d2();
 if(clk<gFin){if(GI.complete&&GI.naturalWidth){const w=72*GI.naturalWidth/GI.naturalHeight;g.drawImage(GI,70-w/2,208,w,72)}
  balas.forEach(b=>{const x=84+(b.l.x-84)*b.p,y=240+(b.l.y-30-240)*b.p;o('#5ff0ff',x,y,4);o('#fff',x,y,2)})}
 if(L.length&&S.e>=20){const ok=clk>=gListo;r(ok?'#16a34a':'#39445a',132,64,136,24);g.fillStyle='#fff';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText(ok?'👮 LLAMAR GUARDIA':'👮 '+Math.ceil((gListo-clk)/1000)+' s',200,80);g.textAlign='start'}};
addEventListener('pointerdown',e=>{
 if(e.target!==c||G.est!=='play'||sheetOpen||!L.length||S.e<20)return;
 const p=pos(e);if(p[0]<132||p[0]>268||p[1]<64||p[1]>88)return;
 e.stopPropagation();
 if(clk>=gListo){gFin=clk+6000;gListo=clk+25000;toast('👮 ¡Guardia en camino!')}
},true);
})();
