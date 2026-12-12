(function(){
function fix(){
 var m=document.getElementById('csn3-menu-btn'),l=document.getElementById('csn3-lab-btn');
 if(!m||!l)return false;
 l.classList.remove('csn3-fab');
 l.style.cssText='position:static;background:none;border:0;font-size:18px;padding:6px 8px;margin-left:2px;color:#101828';
 if(l.previousElementSibling!==m)m.insertAdjacentElement('afterend',l);
 return true;
}
var n=0,t=setInterval(function(){if(fix()||++n>40)clearInterval(t);},250);
})();
(function(){
var o=window.ask;
if(typeof o!=='function')return;
window.ask=function(t){
 var q=document.getElementById('qc');
 if(q)q.style.display='none';
 return o.apply(this,arguments);
};
})();
