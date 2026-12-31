(function(W){
var D=W.document,box,cv,c,raf,msg,S;
var RE=/algo (curioso|raro|genial|secreto)|sorprendeme|camara/;
function n(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
var CMD={baila:'💃',salta:'🦘',gira:'🌀',camina:'🚶',saluda:'👋',zoom:'🔍',clones:'👥',fiesta:'🎉',lluvia:'🌧️',glitch:'⚡',escondete:'🫥'};
function orden(t){var x=n(t).trim();for(var k in CMD)if(x.indexOf(k)===0){S.acc=k;S.t0=S.t;if(k==='camina')S.tx=80+Math.random()*560;if(k==='lluvia')S.lluvia=!S.lluvia;S.msg={baila:'¡Champeta en la 26!',salta:'Buena señal aquí arriba',gira:'Reiniciando giroscopio…',camina:'Patrullando la red',saluda:'¡Te veo por la cámara! 👀',zoom:'Activa tu doble verificación',clones:'Red en malla: somos varios',fiesta:'¡Viva Colombia!',lluvia:'Bogotá siendo Bogotá',glitch:'S3Ñ4L 1NT3RF3R1D4',escondete:'Modo incógnito'}[k];return true;}return false;}
W.CSNCam={activa:function(q){return RE.test(n(q));},abrir:function(){}};
if(!D||!D.addEventListener)return;
var img=new W.Image();img.src='img-nation/mascota.png';
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function poly(p,col){c.fillStyle=col;c.beginPath();p.forEach(function(a,i){c[i?'lineTo':'moveTo'](a[0],a[1]);});c.fill();}
function T(m,x,y,px,col){c.font='bold '+px+'px sans-serif';c.fillStyle=col||'#fff';c.fillText(m,x,y);}
var foto=null;try{var g0=W.localStorage.getItem('csn_cam_foto');if(g0){foto=new W.Image();foto.src=g0;}}catch(e){}
function elegir(){var f=D.createElement('input');f.type='file';f.accept='image/*';f.onchange=function(){var rd=new W.FileReader();rd.onload=function(){var o=new W.Image();o.onload=function(){var k=Math.min(1,1280/Math.max(o.width,o.height)),a=D.createElement('canvas');a.width=o.width*k;a.height=o.height*k;a.getContext('2d').drawImage(o,0,0,a.width,a.height);var u=a.toDataURL('image/jpeg',.82);foto=new W.Image();foto.src=u;try{W.localStorage.setItem('csn_cam_foto',u);}catch(e){}};o.src=rd.result;};rd.readAsDataURL(f.files[0]);};f.click();}
function pierna(x,a,h){c.save();c.translate(x,-h*.36);c.rotate(a);c.fillStyle='#161b24';c.fillRect(-h*.045,0,h*.09,h*.32);c.fillStyle='#0a3f8a';c.beginPath();c.ellipse(h*.02,h*.34,h*.08,h*.035,0,0,7);c.fill();c.fillStyle='#5ff2ff';c.fillRect(-h*.04,h*.345,h*.12,h*.008);c.restore();}
function calle(t){if(foto&&foto.width){var k=Math.max(720/foto.width,960/foto.height),m=Math.sin(t*.25)*12;c.drawImage(foto,(720-foto.width*k)/2+m,(960-foto.height*k)/2,foto.width*k,foto.height*k);c.fillStyle='rgba(20,40,55,.22)';c.fillRect(0,0,720,960);return;}var i,j,g=c.createLinearGradient(0,0,0,960);g.addColorStop(0,'#5d6b78');g.addColorStop(1,'#1b2128');r(0,0,720,960,g);
 poly([[0,40],[470,120],[470,430],[0,520]],'#8b8f91');poly([[470,120],[720,60],[720,440],[470,430]],'#656a70');
 for(i=0;i<9;i++)for(j=0;j<4;j++){var x=12+i*50,y=90+j*78+i*7;r(x,y,28,52-i,(i*7+j*3)%5?'#27333f':'#f3d58a');}
 for(i=0;i<4;i++)for(j=0;j<4;j++)r(495+i*55,130+j*68,32,44,(i+j)%4?'#1f2932':'#d9c27f');
 poly([[0,520],[470,430],[720,440],[720,500],[0,620]],'#7d8286');poly([[0,620],[720,500],[720,760],[0,930]],'#2b3137');
 poly([[0,930],[720,760],[720,960],[0,960]],'#696f74');
 for(i=0;i<6;i++)poly([[i*140,790-i*30],[i*140+70,775-i*30],[i*140+66,783-i*30],[i*140-4,798-i*30]],'#d8d8d0');
 for(i=0;i<5;i++)r(60+i*150,510+Math.random()*2,8,150,'rgba(243,213,138,.07)');
 var cx=(t*130)%1000-150;r(cx,600-cx*.14,120,36,'#d9b21c');r(cx+28,578-cx*.14,60,28,'#2a3846');r(cx+14,632-cx*.14,24,14,'#0c0f12');r(cx+84,622-cx*.14,24,14,'#0c0f12');
 for(i=0;i<4;i++){var bx=120+i*170,by=905-i*42;r(bx,by-70,16,74,'#c9952a');r(bx,by-70,16,10,'#eee');}
 r(600,230,12,560,'#20272d');r(560,230,92,12,'#20272d');r(560,242,28,12,'#fff3b0');
 for(i=0;i<60;i++){c.fillStyle='rgba(150,60,40,.8)';c.beginPath();c.arc(70+(i*53%150),380+(i*37%110),9,0,7);c.fill();}r(132,470,14,90,'#3a2a20');}
function muñeco(x,y,h,a,e){var w=h*img.width/img.height;c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,0,w*.38,h*.05,0,0,7);c.fill();
 var dy=0,rot=0,sx=1,k=S.acc,u=e*7;if(k==='baila'){dy=-Math.abs(Math.sin(u))*h*.1;rot=Math.sin(u/2)*.18;sx=Math.sin(u/4)>0?1:-1;}if(k==='salta')dy=-Math.abs(Math.sin(u*.8))*h*.4;if(k==='saluda')rot=Math.sin(u*1.4)*.14;if(k==='camina'){dy=-Math.abs(Math.sin(u*1.3))*h*.04;sx=S.tx<S.x?-1:1;}if(k==='gira')sx=Math.cos(u);
 if(k==='escondete')c.globalAlpha=Math.max(.06,1-e);c.translate(0,dy);var paso=(k==='camina'||k==='baila')?Math.sin(u*1.3)*.35:0;pierna(-w*.11,paso,h);pierna(w*.11,-paso,h);c.rotate(rot);c.scale(sx,1);if(img.width)c.drawImage(img,-w*.39,-h,w*.78,h*.7);c.restore();}
function dib(ts){if(!box)return;raf=W.requestAnimationFrame(dib);S.t=ts/1000;var t=S.t,e=t-S.t0,i;
 if(S.acc==='camina'){S.x+=Math.sign(S.tx-S.x)*Math.min(3,Math.abs(S.tx-S.x));if(Math.abs(S.tx-S.x)<2)S.acc='';}
 S.z+=((S.acc==='zoom'?2.1:1)-S.z)*.08;c.save();c.translate(360,640);c.scale(S.z,S.z);c.translate(-360-(S.x-360)*(S.z-1)/1.5,-640+(S.z-1)*60);calle(t);
 if(S.acc==='clones')[-230,230].forEach(function(d){muñeco(S.x+d,745,230,0,e+d);});muñeco(S.x,830,foto?300:360,0,e);
 var w=(foto?300:360)*.62;c.strokeStyle='#5ff2ff';c.lineWidth=3;if(S.acc!=='escondete'){c.strokeRect(S.x-w/2,455,w,385);r(S.x-w/2,425,210,30,'rgba(0,0,0,.75)');T('CHRONO · Guardián de la red',S.x-w/2+8,446,15,'#5ff2ff');}c.restore();
 if(S.acc==='fiesta'){r(0,0,720,960,'hsla('+(t*400%360)+',90%,55%,.18)');for(i=0;i<70;i++)r((i*97)%720,(i*131+t*260)%960,9,9,'hsl('+i*47+',90%,60%)');}
 if(S.lluvia){c.strokeStyle='rgba(200,225,255,.45)';c.lineWidth=2;c.beginPath();for(i=0;i<130;i++){var lx=(i*89)%760,ly=(i*157+t*1100)%960;c.moveTo(lx,ly);c.lineTo(lx-8,ly+28);}c.stroke();}
 if(S.acc==='glitch'&&e<2.5)for(i=0;i<9;i++){var gy=Math.random()*900,gh=10+Math.random()*40;c.drawImage(cv,0,gy*S.k,cv.width,gh*S.k,Math.random()*80-40,gy,720,gh);r(0,gy,720,3,i%2?'#0ff':'#f0f');}
 for(i=0;i<260;i++)r(Math.random()*720,Math.random()*960,2,2,'rgba(255,255,255,.18)');for(i=0;i<960;i+=4)r(0,i,720,1,'rgba(0,0,0,.2)');
 var p=Math.floor(t*4)%101;r(24,24,672,52,'rgba(5,10,16,.72)');r(24,24,6,52,'#5ff2ff');T('CSN VIGÍA · CAM 07',44,58,22,'#5ff2ff');T('● '+new Date().toLocaleTimeString(),500,58,19,'#ff6a6a');
 r(24,84,672,8,'rgba(0,0,0,.6)');r(24,84,6.72*p,8,'#5ff2ff');T('Blindando la red '+p+'%',24,116,17);
 r(24,590,250,150,'rgba(5,10,16,.78)');if(img.width)c.drawImage(img,img.width*.22,0,img.width*.56,img.height*.5,36,602,70,72);T('CHRONO',116,628,21);T('Guardián de la red',116,652,13,'#5ff2ff');T('Edad: ∞',36,698,15);T('Oficio: cazar phishing',36,720,15);
 r(60,880,600,48,'rgba(5,10,16,.8)');c.textAlign='center';T(S.msg,360,911,20);c.textAlign='left';}
function cerrar(){W.cancelAnimationFrame(raf);if(box)box.remove();box=null;}
function abrir(){cerrar();S={x:360,tx:360,z:1,t:0,t0:0,acc:'saluda',lluvia:false,msg:'¿Me estabas mirando? 👀',k:1};
 box=D.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;overflow:auto;text-align:center;padding:6px';
 cv=D.createElement('canvas');cv.width=720;cv.height=960;cv.style.cssText='width:100%;max-height:68vh;object-fit:contain';box.appendChild(cv);c=cv.getContext('2d');
 var en=D.createElement('input');en.placeholder='Escribe: baila, salta, camina, clones…';en.style.cssText='width:94%;padding:11px;border-radius:10px;border:1px solid #2fc4ee;background:#0c1a2c;color:#fff';
 en.onkeydown=function(e){if(e.key!=='Enter')return;if(n(en.value).trim()==='salir')return cerrar();if(!orden(en.value))S.msg='Prueba: '+Object.keys(CMD).join(', ');en.value='';};box.appendChild(en);
 Object.keys(CMD).concat('salir').forEach(function(k){var b=D.createElement('button');b.textContent=(CMD[k]||'✕')+' '+k;b.style.cssText='margin:3px;padding:9px 11px;border:0;border-radius:10px;background:#16365f;color:#fff';b.onclick=function(){if(k==='salir')cerrar();else orden(k);};box.appendChild(b);});
 var bf=D.createElement('button');bf.textContent='📷 Usar mi foto de una calle';bf.style.cssText='display:block;width:94%;margin:6px auto;padding:11px;border:0;border-radius:10px;background:#1f7a4d;color:#fff';bf.onclick=elegir;box.insertBefore(bf,en);
 D.body.appendChild(box);raf=W.requestAnimationFrame(dib);}
W.CSNCam.abrir=abrir;
/* menu de juegos y senal */
function menu(){var m=D.createElement('div');m.style.cssText='position:fixed;inset:0;z-index:99997;background:#07101f;color:#fff;padding:14px;overflow:auto;font:16px sans-serif';
 function bt(t,f){var b=D.createElement('button');b.textContent=t;b.style.cssText='display:block;width:100%;margin:8px 0;padding:15px;border:0;border-radius:14px;background:#16365f;color:#fff;font-size:16px';b.onclick=function(){m.remove();if(f)f();};m.appendChild(b);}
 bt('← Volver');var usados=[];
 [['🏭 Fábrica','CSNFabrica'],['⚔️ Duelo phishing','CSNDueloJuego'],['📡 Modo Técnico (señal real)','CSNTecnico'],['📶 Terminal de señal','CSNSenal'],['📹 Cámara secreta','CSNCam']].forEach(function(a){var o=W[a[1]];usados.push(a[1]);if(o&&o.abrir)bt(a[0],o.abrir);});
 Object.keys(W).forEach(function(k){if(/^CSN/.test(k)&&usados.indexOf(k)<0&&/calor|mapa|cubo|libro|hub|explor|antena|qr/i.test(k)&&W[k]&&typeof W[k].abrir==='function')bt('▶ '+k.replace('CSN',''),W[k].abrir);});
 D.body.appendChild(m);}
W.addEventListener('load',function(){var prev=W.localAsk;W.localAsk=function(q){if(/^\s*(juegos?|senal|campo( de senal)?|mapa de calor|menu)\s*$/.test(n(q)))return menu();if(W.CSNCam.activa(q))return abrir();return prev(q);};
 var M=D.getElementById('msgs');if(M){var b=D.createElement('button');b.textContent='🎮 Juegos y señal';b.style.cssText='border:0;background:#2563eb;color:#fff;border-radius:999px;padding:11px 16px;margin:6px 0;font-size:14px';b.onclick=menu;M.appendChild(b);}});
})(typeof window!=='undefined'?window:globalThis);
