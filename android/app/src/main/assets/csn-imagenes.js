(function(){var R=/\[img:([a-z0-9]+)\]/;
function pintar(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,l=[];while((n=w.nextNode()))if(R.test(n.nodeValue)&&!/SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName))l.push(n);
l.forEach(function(t){var m=t.nodeValue.match(R),r=t.splitText(m.index);r.nodeValue=r.nodeValue.slice(m[0].length);var i=new Image();i.src='img-nation/'+m[1]+(m[1]==='nation'?'.svg':'.jpg');i.style.cssText='display:block;max-width:100%;border-radius:10px;margin:8px 0';t.parentNode.insertBefore(i,r);});}
new MutationObserver(pintar).observe(document.body,{childList:true,subtree:true,characterData:true});pintar();})();
