window.addEventListener('load',function(){
 var prev=window.localAsk;
 window.localAsk=function(q){
  if(window.CSNAuth&&/^\s*(abrir\s+|abre\s+)?(el\s+)?(chrono\s*)?(autenticador|authenticator|auth|2fa|mfa)\s*$/i.test(q)){window.CSNAuth.abrir();return;}
  return prev(q);
 };
});
