(function(){
'use strict';
const s=Math.min(3,Math.max(2,window.devicePixelRatio||2));
c.width=400*s;c.height=300*s;
let fondo=null,clave=null;
function caja(k,x,y,w,h,r,f){k.beginPath();if(k.roundRect)k.roundRect(x,y,w,h,r);else k.rect(x,y,w,h);k.fillStyle=f;k.fill()}
function grad(k,y1,y2,a,b){const q=k.createLinearGradient(0,y1,0,y2);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function circ(k,x,y,r,f){k.beginPath();k.arc(x,y,r,0,7);k.fillStyle=f;k.fill()}
function marco(k,x,col,titulo){
 k.save();k.shadowColor=col;k.shadowBlur=12*s;k.strokeStyle=col;k.lineWidth=2.5;k.beginPath();
 if(k.roundRect)k.roundRect(x,3,194,294,12);else k.rect(x,3,194,294);k.stroke();k.restore();
 caja(k,x+4,7,186,24,8,col+'44');k.fillStyle='#fff';k.font='bold 13px system-ui,sans-serif';k.textAlign='center';k.fillText(titulo,x+97,23);k.textAlign='left'}
function pintar(M){
 const cv=document.createElement('canvas');cv.width=c.width;cv.height=c.height;
 const k=cv.getContext('2d');k.scale(s,s);
 k.fillStyle='#030a18';k.fillRect(0,0,400,300);
 // bodega
 k.fillStyle=grad(k,32,215,M[2],'#0a1020');k.fillRect(6,32,190,183);
 k.fillStyle='#ffffff08';for(let y=40;y<205;y+=12)for(let x=8+(y%24?9:0);x<192;x+=20)k.fillRect(x,y,17,9);
 k.fillStyle=grad(k,212,296,'#1b2842','#080d18');k.fillRect(6,212,190,84);
 k.strokeStyle='#ffffff10';k.lineWidth=1;for(let x=-40;x<240;x+=30){k.beginPath();k.moveTo(101+(x-101)*.45,212);k.lineTo(x,296);k.stroke()}
 [58,182].forEach(x=>caja(k,x,66,6,148,2,grad(k,66,214,'#6d8cc4','#2a3c63')));
 [92,130,168,206].forEach((y,r)=>{
  for(let i=0;i<4;i++){if((r*3+i)%5==4)continue;const x=70+i*28,h=22+(i+r)%2*4;
   caja(k,x,y-h,23,h,2,grad(k,y-h,y,M[3],'#7a4e22'));k.fillStyle='#fff3';k.fillRect(x+1,y-h+1,21,3);k.fillStyle='#0004';k.fillRect(x+9,y-h,5,h)}
  caja(k,56,y,134,6,2,grad(k,y,y+6,'#7fa0da','#35507f'))});
 [80,158].forEach(x=>{const q=k.createRadialGradient(x,40,1,x,40,34);q.addColorStop(0,'#ff4050aa');q.addColorStop(1,'#ff405000');circ(k,x,40,34,q);circ(k,x,40,5,'#ffd0d4')});
 // campus
 k.fillStyle=grad(k,32,150,'#0f4a94','#8fd0f5');k.fillRect(204,32,190,140);
 for(let i=0;i<12;i++){const h=34+(i*41%58),x=206+i*16;k.fillStyle=i%2?'#1b4d85':'#123a6b';k.fillRect(x,140-h,13,h);k.fillStyle='#bfe6ff66';for(let y=144-h;y<134;y+=8){k.fillRect(x+2,y,3,3);k.fillRect(x+8,y,3,3)}}
 k.strokeStyle='#14233f';k.lineWidth=2;k.beginPath();k.moveTo(322,140);k.lineTo(336,52);k.lineTo(350,140);for(let y=70;y<135;y+=16){k.moveTo(336-(y-52)*.16,y);k.lineTo(336+(y-52)*.16,y+12)}k.stroke();circ(k,336,50,3.5,'#ff4a4a');
 for(let i=0;i<16;i++){circ(k,208+i*13,142+(i%3)*3,10,'#1f6b45');circ(k,212+i*13,139+(i%2)*4,6,'#2f8f58')}
 k.fillStyle=grad(k,150,296,'#20314f','#0a111f');k.fillRect(204,148,190,148);
 const cc=[['#e05a48','#9c2f28'],['#3794e8','#1a5296'],['#8390a3','#4d586a']];
 for(let r=0;r<4;r++)for(let i=0;i<3;i++){const q=cc[(r*2+i)%3],x=232+i*39,y=138+r*26;caja(k,x,y,37,24,2,grad(k,y,y+24,q[0],q[1]));k.fillStyle='#0003';for(let n=0;n<5;n++)k.fillRect(x+4+n*7,y+3,3,18);k.fillStyle='#fff4';k.fillRect(x+1,y+1,35,2)}
 k.strokeStyle='#ffd34d55';k.lineWidth=3;k.setLineDash([14,10]);k.beginPath();k.moveTo(208,268);k.lineTo(392,268);k.stroke();k.setLineDash([]);
 marco(k,4,'#ff4654','🏠 Bodega interior');marco(k,202,'#1fb6ff','🏢 Campus exterior');
 return cv}
window.dibMundo=function(){
 if(clave!==S.mapa){clave=S.mapa;fondo=pintar(MAPAS[S.mapa])}
 g.setTransform(s,0,0,s,0,0);g.drawImage(fondo,0,0,400,300)};
window.dibMontacargas=function(t){
 const x=G.p.x,y=G.p.y,k=g;k.save();k.translate(x,y);k.scale(1.2,1.2);
 k.fillStyle='#0007';k.beginPath();k.ellipse(0,2,34,6,0,0,7);k.fill();
 dibPJ(k,pjAct(),-6,-18,46,t);
 caja(k,-27,-24,50,18,6,grad(k,-24,-6,'#ffffff','#b9c6da'));caja(k,-27,-14,50,5,0,'#ffc928');
 caja(k,23,-54,4,50,1,'#c3ccda');caja(k,23,-8,19,4,1,'#9aa5b3');
 [-15,11].forEach(q=>{circ(k,q,-6,9,'#0b1220');circ(k,q,-6,4.5,'#8d99ad');circ(k,q,-6,1.8,'#e8eef7')});
 for(let i=0;i<Math.min(G.carga,4);i++){caja(k,27,-21-i*13,15,12,2,MAPAS[S.mapa][3]);k.fillStyle='#0004';k.fillRect(33,-21-i*13,3,12)}
 k.restore()};
window.dibDron=function(x,y,t){
 const k=g,b=Math.sin(t/200)*2;k.save();k.translate(x,y+b);
 const q=grad(k,4,60,'#3fd0ff66','#3fd0ff00');k.fillStyle=q;k.beginPath();k.moveTo(3,6);k.lineTo(-30,60);k.lineTo(8,60);k.fill();
 caja(k,-22,-7,44,3,1,'#7c8aa3');[-22,22].forEach(a=>{caja(k,a-2,-11,4,7,1,'#c3ccda');k.fillStyle='#6fd6ff99';k.beginPath();k.ellipse(a,-12,13,1.5+Math.abs(Math.sin(t/25))*2,0,0,7);k.fill()});
 caja(k,-13,-8,26,15,7,grad(k,-8,7,'#ffffff','#aebbd0'));circ(k,3,5,6,'#16335f');circ(k,3,5,2.8,'#5ff0ff');k.restore()};
window.dibRata=function(x,y,t){
 const k=g,p=Math.sin(t/60)*3;k.save();k.translate(x,y);k.lineCap='round';
 k.strokeStyle='#d98f96';k.lineWidth=2;k.beginPath();k.moveTo(-14,-7);k.bezierCurveTo(-24,-2,-27,-18+p,-36,-9);k.stroke();
 [[-8,p],[6,-p]].forEach(q=>{k.beginPath();k.moveTo(q[0],-4);k.lineTo(q[0]+q[1],1);k.stroke()});
 k.fillStyle=grad(k,-16,0,'#8a6a52','#4a352a');k.beginPath();k.ellipse(-2,-8,15,8,0,0,7);k.fill();
 k.beginPath();k.moveTo(7,-15);k.quadraticCurveTo(20,-11,24,-5);k.quadraticCurveTo(15,-1,7,-3);k.fill();
 circ(k,9,-15,4,'#6d5040');circ(k,9,-15,2.3,'#e8a1a1');circ(k,16,-9,1.5,'#111');circ(k,24,-5,1.6,'#f29bb0');k.restore()};
})();
