/* CSN IA · Escudo de mensajes — analiza un mensaje sospechoso EN EL TELÉFONO (reglas, sin enviar nada).
 * Se engancha a ask() del chat ANTES de que la pregunta pueda salir hacia el Network Brain. */
(function () {
  'use strict';
/* ---- Analizador local de mensajes sospechosos (reglas; no es un detector infalible) ---- */
const ESC_ENT=[['correios','os Correios'],['itau','o Itaú'],['bradesco','o Bradesco'],['nubank','o Nubank'],['santander','o Santander'],['mercadolivre','o Mercado Livre'],['paypal','PayPal'],['amazon','Amazon'],['netflix','Netflix'],['microsoft','Microsoft'],['apple','Apple'],['fedex','FedEx'],['dhl','DHL'],['dian','la DIAN'],['nequi','Nequi'],['bancolombia','Bancolombia'],['davivienda','Davivienda'],['daviplata','Daviplata'],['bbva','BBVA'],['bogota','Banco de Bogotá'],['simit','el SIMIT'],['runt','el RUNT'],['colpensiones','Colpensiones'],['registraduria','la Registraduría'],['fiscalia','la Fiscalía'],['policia','la Policía'],['movistar','Movistar'],['claro','Claro'],['tigo','Tigo'],['mercadolibre','Mercado Libre'],['netflix','Netflix'],['whatsapp','WhatsApp'],['paypal','PayPal'],['servientrega','Servientrega'],['interrapidisimo','Interrapidísimo'],['envia','Envía']];
const ESC_SHORT=['bit.ly','tinyurl.com','t.co','cutt.ly','is.gd','rb.gy','shorturl.at','ow.ly','goo.gl'];
const ESC_RULES=[
 {w:2,re:/\b(urgente|inmediat|ahora mismo|hoy mismo|[uú]ltimo aviso|[uú]ltima oportunidad|en las pr[oó]ximas \d+ horas|dentro de \d+ horas|de lo contrario|caducar[aá]|vence hoy)\b/i,why:'Mete prisa. Los estafadores quieren que actúes sin pensar.'},
 {w:2,re:/\b(bloquead[ao]|bloquearemos|ser[aá] bloquead|suspendid[ao]|suspender[aá]n?|cancelad[ao]|inhabilitad[ao]|restringid[ao])\b/i,why:'Amenaza con bloquear o suspender algo para asustarte.'},
 {w:3,re:/\b(clave|contrase[nñ]a|pin|cvv|c[oó]digo de (verificaci[oó]n|seguridad|\d)|token|otp|n[uú]mero de tarjeta|datos bancarios)\b/i,why:'Pide claves, códigos o datos de tarjeta. Nadie legítimo los pide por mensaje.'},
 {w:2,re:/\b(actualiz(a|ar|e)|verific(a|ar|e)|confirm(a|ar|e)|valid(a|ar|e)) (sus |tus )?(datos|cuenta|informaci[oó]n|identidad)\b/i,why:'Te pide "actualizar" o "verificar" tus datos con un enlace: el truco más común.'},
 {w:2,re:/\b(multa|comparendo|foto ?multa|embargo|orden de captura|demanda|proceso judicial|cobro jur[ií]dico)\b/i,why:'Habla de multas, embargos o procesos para meterte miedo.'},
 {w:2,re:/\b(devoluci[oó]n de impuestos|reembolso|subsidio|premio|ganaste|ganador|sorteo|herencia|beneficio|bono)\b/i,why:'Promete dinero o un premio que no pediste.'},
 {w:3,re:/\b(ganancias? garantizad|rentabilidad garantizad|duplica tu dinero|inversi[oó]n segura|sin riesgo|trading|cripto)\b/i,why:'Promete ganancias garantizadas. Ninguna inversión seria las garantiza.'},
 {w:2,re:/\b(transfi\w+|consign\w+|gir(a|ar|o|es)|env[ií]a(me)? (plata|dinero)|n[uú]mero de cuenta|prest(a|ar)me)\b/i,why:'Pide dinero o una transferencia.'},
 {w:5,re:/\b(mam[aá]|pap[aá]|hij[oa]|abuel[oa]|t[ií][oa]|amig[oa]).{0,60}(accidente|problemas|detenid|secuestr|hospital|urgencia)|no (le )?(cuentes?|digas?) a nadie\b/i,why:'Parece el cuento del familiar en apuros, a veces con voz clonada por IA. Verifica llamando tú al número guardado.'},
 {w:3,re:/\b(anydesk|teamviewer|quicksupport|instal(a|ar|e) (la |esta )?(app|aplicaci[oó]n)|acceso remoto)\b/i,why:'Pide instalar una app de acceso remoto: así vacían cuentas.'},
 {w:2,re:/\b(escanea|escanear|c[oó]digo qr)\b/i,why:'Menciona un código QR. Los QR falsos son una modalidad en aumento.'},
 {w:2,re:/\b(paquete|env[ií]o|encomienda|entrega) (retenid|pendiente|no pudo)|costo de (env[ií]o|aduana)|pague? (el )?(env[ií]o|arancel)\b/i,why:'Cuento del paquete retenido que pide un pago pequeño: sirve para robar tu tarjeta.'},
 {w:4,re:/\b(c[oó]digo de whatsapp|(te|me) lleg[oó] (por error )?un c[oó]digo|c[oó]digo (de \d+ d[ií]gitos )?por error|me (pasas|das|reenv[ií]as) el c[oó]digo|me lo (pasas|das|reenv[ií]as))\b/i,why:'Pide el código que te llegó: con él se roban tu WhatsApp o tu cuenta.'},
 {w:2,re:/\b(trabajo (desde casa|remoto|f[aá]cil)|gana \$?\d|pago (de|por) (capacitaci[oó]n|uniforme|inscripci[oó]n))\b/i,why:'Oferta de trabajo fácil o con pago adelantado: señal clásica de fraude.'}
];

/* ---- inglés / portugués: regex paralelas a ESC_RULES (mismo orden) y textos ---- */
const ESC_EN=[
 /\b(urgent|immediately|right now|act now|today only|final notice|last chance|within \d+ hours|or else|will expire|expires today)\b/i,
 /\b(blocked|will be blocked|suspended|will be suspended|locked|deactivated|restricted|closed)\b/i,
 /\b(password|passcode|pin|cvv|verification code|security code|one[- ]time (code|password)|otp|card number|bank details|login details)\b/i,
 /\b(update|verify|confirm|validate) your (account|details|information|identity|payment|data)\b/i,
 /\b(fine|penalty|lawsuit|arrest warrant|court|legal action|unpaid (toll|ticket|invoice)|irs|tax debt)\b/i,
 /\b(tax refund|refund|prize|you (have )?won|winner|lottery|inheritance|reward|bonus|gift card)\b/i,
 /\b(guaranteed (returns?|profit)|double your (money|investment)|risk[- ]free|crypto investment|trading signals?)\b/i,
 /\b(wire|transfer|send (me )?(money|cash)|bank account number|western union|lend me)\b/i,
 /\b(mom|dad|son|daughter|grand(ma|pa|son|daughter)|uncle|aunt|friend).{0,60}(accident|trouble|arrested|kidnapp|hospital|emergency)|don'?t tell anyone\b/i,
 /\b(anydesk|teamviewer|quicksupport|install (the |this )?app|remote access)\b/i,
 /\b(scan (the |this )?qr|qr code)\b/i,
 /\b(package|parcel|delivery|shipment) (on hold|held|pending|could not be delivered|failed)|customs (fee|charge)|pay (the )?(shipping|delivery) fee\b/i,
 /\b(whatsapp code|sent (you )?a code by mistake|code (was )?sent by mistake|send me the code|forward (me )?the code|share the code)\b/i,
 /\b(work from home|easy job|earn \$?\d|training fee|registration fee|pay.{0,20}uniform)\b/i
];
const ESC_PT=[
 /\b(urgente|imediatamente|agora mesmo|somente hoje|so hoje|ultimo aviso|ultima chance|em ate \d+ horas|dentro de \d+ horas|caso contrario|expira hoje|vai expirar)\b/i,
 /\b(bloquead[ao]|sera bloquead|suspens[ao]|sera suspens|cancelad[ao]|desativad[ao]|restrit[ao]|inativ[ao])\b/i,
 /\b(senha|pin|cvv|codigo de (verificacao|seguranca|\d)|token|otp|numero do cartao|dados bancarios|dados de acesso)\b/i,
 /\b(atualiz(e|ar)|verific(ue|ar)|confirm(e|ar)|valid(e|ar)) (seus |os |sua |a )?(dados|conta|informacoes|identidade|cadastro)\b/i,
 /\b(multa|processo judicial|intimacao|mandado de prisao|acao judicial|divida ativa|receita federal|cpf irregular|detran)\b/i,
 /\b(restituicao|reembolso|premio|voce ganhou|ganhador|sorteio|heranca|beneficio|bonus|vale[- ]presente)\b/i,
 /\b(lucro garantido|rendimento garantido|dobre seu dinheiro|investimento seguro|sem risco|cripto|trading)\b/i,
 /\b(transfir\w+|deposit\w+|pix|envie (dinheiro|grana)|numero da conta|me empresta)\b/i,
 /\b(mae|pai|filh[oa]|av[oó]|tio|tia|amig[oa]).{0,60}(acidente|problema|preso|sequestr|hospital|emergencia)|nao (conte|fale) (a|para) ningu[eé]m\b/i,
 /\b(anydesk|teamviewer|quicksupport|instale (o |este )?(app|aplicativo)|acesso remoto)\b/i,
 /\b(escaneie|qr code|codigo qr)\b/i,
 /\b(encomenda|pacote|entrega|objeto) (retid[ao]|pendente|nao pode ser entregue|aguardando)|taxa (de|da) (entrega|alfandega|importacao)|pague (a )?taxa\b/i,
 /\b(codigo do whatsapp|enviei (um )?codigo por engano|codigo (foi )?enviado por engano|me (passa|manda|envia) o codigo|encaminhe o codigo)\b/i,
 /\b(trabalho (em|de) casa|trabalho facil|ganhe r?\$?\s?\d|taxa de (inscricao|treinamento)|pague.{0,20}uniforme)\b/i
];
const WHY_EN=[
 'It rushes you. Scammers want you to act without thinking.',
 'It threatens to block or suspend something to scare you.',
 'It asks for passwords, codes or card data. No legitimate sender asks for those by message.',
 'It asks you to "update" or "verify" your data through a link: the most common trick.',
 'It talks about fines, lawsuits or legal trouble to frighten you.',
 'It promises money or a prize you never asked for.',
 'It promises guaranteed returns. No serious investment guarantees them.',
 'It asks for money or a transfer.',
 'Looks like the "relative in trouble" scam, sometimes with an AI-cloned voice. Verify by calling the saved number yourself.',
 'It asks you to install a remote-access app: that is how accounts get emptied.',
 'It mentions a QR code. Fake QR codes are a growing scam.',
 'Held-package scam asking for a small payment: it is used to steal your card.',
 'It asks for a code you received: with it they take over your WhatsApp or account.',
 'Easy-job offer or one with an upfront fee: a classic fraud sign.'
];
const WHY_PT=[
 'Mete pressa. Golpistas querem que você aja sem pensar.',
 'Ameaça bloquear ou suspender algo para assustar você.',
 'Pede senhas, códigos ou dados de cartão. Nenhum remetente legítimo pede isso por mensagem.',
 'Pede para "atualizar" ou "verificar" seus dados por um link: o truque mais comum.',
 'Fala de multas, processos ou problemas legais para assustar.',
 'Promete dinheiro ou um prêmio que você não pediu.',
 'Promete lucro garantido. Nenhum investimento sério garante isso.',
 'Pede dinheiro, Pix ou uma transferência.',
 'Parece o golpe do "parente em apuros", às vezes com voz clonada por IA. Confirme ligando você para o número salvo.',
 'Pede para instalar um app de acesso remoto: assim esvaziam contas.',
 'Menciona um QR code. QR codes falsos são um golpe em alta.',
 'Golpe da encomenda retida que pede um pequeno pagamento: serve para roubar seu cartão.',
 'Pede o código que você recebeu: com ele roubam seu WhatsApp ou sua conta.',
 'Oferta de trabalho fácil ou com pagamento adiantado: sinal clássico de fraude.'
];
const LM={
 es:{link:'Trae un enlace. No lo toques: entra tú mismo por la app o el sitio oficial.',short:h=>'El enlace está acortado ('+h+'): no se ve el destino real.',http:'El enlace no usa https.',ip:'El enlace usa una IP en vez de un nombre de sitio.',idn:'El enlace tiene letras que imitan a otras (caracteres engañosos).',dash:'El enlace tiene muchos guiones, común en sitios falsos.',tld:x=>'El enlace termina en .'+x+', muy usado en fraudes.',ment:(n,h)=>'Menciona '+n+' pero el enlace ('+h+') no parece ser de ellos.',imit:(n,h)=>'Usa el nombre de '+n+' dentro de una dirección que no es la suya ('+h+'): imitación típica.',
  alto:'No respondas, no toques enlaces y no compartas códigos. Si dice ser de tu banco o entidad, llama tú al número oficial. Puedes reportarlo y borrarlo.',medio:'Hay señales de alerta. Verifica por otro canal (llama al número que ya tenías) antes de hacer nada.',bajo:'No encontré señales claras, pero eso NO garantiza que sea seguro. Si te pide dinero, claves o códigos, verifica igual.'},
 en:{link:'It has a link. Do not tap it: go to the official app or site yourself.',short:h=>'The link is shortened ('+h+'): the real destination is hidden.',http:'The link does not use https.',ip:'The link uses an IP address instead of a site name.',idn:'The link uses look-alike characters meant to deceive.',dash:'The link has many hyphens, common on fake sites.',tld:x=>'The link ends in .'+x+', widely used in fraud.',ment:(n,h)=>'It mentions '+n+' but the link ('+h+') does not seem to be theirs.',imit:(n,h)=>'It uses the name of '+n+' inside an address that is not theirs ('+h+'): a typical imitation.',
  alto:'Do not reply, do not tap links and do not share codes. If it claims to be your bank or an agency, call the official number yourself. You can report it and delete it.',medio:'There are warning signs. Verify through another channel (call a number you already had) before doing anything.',bajo:'I found no clear signs, but that does NOT guarantee it is safe. If it asks for money, passwords or codes, verify anyway.'},
 pt:{link:'Tem um link. Não toque: entre você mesmo pelo app ou site oficial.',short:h=>'O link está encurtado ('+h+'): o destino real fica escondido.',http:'O link não usa https.',ip:'O link usa um IP em vez de um nome de site.',idn:'O link usa letras que imitam outras (caracteres enganosos).',dash:'O link tem muitos hifens, comum em sites falsos.',tld:x=>'O link termina em .'+x+', muito usado em fraudes.',ment:(n,h)=>'Menciona '+n+' mas o link ('+h+') não parece ser deles.',imit:(n,h)=>'Usa o nome de '+n+' em um endereço que não é o deles ('+h+'): imitação típica.',
  alto:'Não responda, não toque em links e não compartilhe códigos. Se disser ser do seu banco ou órgão, ligue você para o número oficial. Você pode denunciar e apagar.',medio:'Há sinais de alerta. Verifique por outro canal (ligue para um número que você já tinha) antes de fazer qualquer coisa.',bajo:'Não encontrei sinais claros, mas isso NÃO garante que seja seguro. Se pedir dinheiro, senhas ou códigos, verifique mesmo assim.'}
};
function escLinks(t){return (t.match(/(?:https?:\/\/|www\.)[^\s<>"')]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|co|top|xyz|click|icu|info|link|site|online|shop|cc|ly|gl)(?:\/[^\s]*)?/gi)||[])}
function escAnalyze(text,L){L=(L==='en'||L==='pt')?L:'es';const M=LM[L];
  const t=String(text||'').trim();if(t.length<8)throw new Error('pega el mensaje completo (mínimo unas palabras)');
  const low=t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  let score=0;const reasons=[];
  ESC_RULES.forEach((r,i)=>{if(r.re.test(t)||r.re.test(low)||ESC_EN[i].test(t)||ESC_PT[i].test(low)){score+=r.w;reasons.push(L==='en'?WHY_EN[i]:L==='pt'?WHY_PT[i]:r.why)}});
  const links=escLinks(t);
  if(links.length){
    score+=1;reasons.push(M.link);
    for(const l of links){
      let h='';try{h=new URL(/^https?:/i.test(l)?l:'http://'+l).hostname.toLowerCase()}catch(e){continue}
      if(ESC_SHORT.includes(h)){score+=2;reasons.push(M.short(h))}
      if(/^http:\/\//i.test(l)){score+=1;reasons.push(M.http)}
      if(/^\d{1,3}(\.\d{1,3}){3}$/.test(h)){score+=3;reasons.push(M.ip)}
      if(h.includes('xn--')){score+=3;reasons.push(M.idn)}
      if((h.match(/-/g)||[]).length>=2){score+=1;reasons.push(M.dash)}
      if(/\.(top|xyz|click|icu|link|site|online|cc)$/.test(h)){score+=2;reasons.push(M.tld(h.split('.').pop()))}
      const pt=h.split('.'),lab=(pt.length>2&&/^(com|gov|org|net|edu)$/.test(pt[pt.length-2]))?pt[pt.length-3]:pt[pt.length-2]||h;
      for(const [k,n] of ESC_ENT){
        if(low.includes(k)&&!h.includes(k)&&!/\.gov\.co$/.test(h)){score+=3;reasons.push(M.ment(n,h));break}
        if(h.includes(k)&&lab!==k&&/-/.test(lab)&&!/\.gov\.co$/.test(h)){score+=3;reasons.push(M.imit(n,h));break}
      }
    }
  }
  const dedup=[...new Set(reasons)];
  const level=score>=7?'alto':score>=3?'medio':'bajo';
  const tips=M[level];
  return {level,score,reasons:dedup,tip:tips,links};
}

  var RE_PREFIJO = /^\s*(analiza|revisa|verifica|checa|mira|chequea)\s+(este|esta|el|la|mi|un|una)?\s*(mensaje|texto|sms|correo|whatsapp|enlace|link)\s*[:\-]?\s*/i;
  var RE_PREFIJO_EN = /^\s*(analy[sz]e|check|review|verify|scan|inspect)\s+(this|my|the|that)?\s*(message|text|sms|e-?mail|whatsapp|link)\s*[:\-]?\s*/i;
  var RE_PREFIJO_PT = /^\s*(analis[ea]|verifique|confira|revise|veja|checa)\s+(esta|essa|este|esse|a|o|minha|meu)?\s*(mensagem|texto|sms|e-?mail|whatsapp|link)\s*[:\-]?\s*/i;
  var RE_ES = /^\s*[¿]?\s*(es|ser[aá]|ser[ií]a)\s+(una\s+)?(estafa|fraude|phishing|real|falso|seguro)\b[^:]*[:?]?\s*/i;
  var RE_ES_EN = /^\s*is\s+(this|that)\s+(a\s+)?(scam|fraud|phishing|real|fake|safe|legit)\b[^:]*[:?]?\s*/i;
  var RE_ES_PT = /^\s*(isso|isto|esta|essa|este|esse)\s+(mensagem\s+)?(e|é)\s+(um\s+|uma\s+)?(golpe|fraude|phishing|real|falsa?|segura?)\b[^:]*[:?]?\s*/i;
  var RE_PREGUNTA = /^\s*[¿]?\s*(qu[eé]|c[oó]mo|por qu[eé]|cu[aá]l|cu[aá]les|cu[aá]ndo|d[oó]nde|puedo|debo|se puede|hay|tiene|me recomiendas|explica|dime|cu[eé]ntame|what|how|why|which|when|where|can i|should i|do i|does|tell me|explain|o que|como|por que|qual|quais|quando|onde|posso|devo|explique|me diga)\b/i;
  var TXT = {
    es: {alto:'🔴 Riesgo ALTO: esto parece una estafa.',medio:'🟠 Riesgo MEDIO: ten cuidado, tiene señales de estafa.',bajo:'🟢 No veo señales claras de estafa.',por:'Por qué:',ayuda:'Si ya hiciste clic, diste datos o enviaste dinero, escríbeme "me estafaron" y te guío paso a paso.',priv:'🔒 Lo analicé aquí, en tu teléfono: el mensaje no se envió a ningún servidor. Es un análisis por reglas: si no encuentra señales, tampoco garantiza que sea seguro.',
      pega:'Pégame el mensaje completo después de los dos puntos y lo reviso. Ejemplo:\nanaliza este mensaje: DIAN: tiene una devolución pendiente, ingrese hoy a ...\n\nLo analizo en tu teléfono, sin enviarlo a ningún servidor.'},
    en: {alto:'🔴 HIGH risk: this looks like a scam.',medio:'🟠 MEDIUM risk: be careful, it has scam signs.',bajo:'🟢 I see no clear signs of a scam.',por:'Why:',ayuda:'If you already clicked, gave data or sent money, write "I was scammed" and I will guide you step by step.',priv:'🔒 I analyzed it here, on your phone: the message was not sent to any server. It is a rule-based check: if it finds no signs, that does not guarantee it is safe.',
      pega:'Paste the full message after the colon and I will check it. Example:\nanalyze this message: URGENT: your account is suspended, verify at ...\n\nI analyze it on your phone, without sending it to any server.'},
    pt: {alto:'🔴 Risco ALTO: isto parece um golpe.',medio:'🟠 Risco MÉDIO: cuidado, tem sinais de golpe.',bajo:'🟢 Não vejo sinais claros de golpe.',por:'Por quê:',ayuda:'Se você já clicou, passou dados ou enviou dinheiro, escreva "fui enganado" e eu guio você passo a passo.',priv:'🔒 Analisei aqui, no seu celular: a mensagem não foi enviada a nenhum servidor. É uma análise por regras: se não encontra sinais, isso também não garante que seja seguro.',
      pega:'Cole a mensagem completa depois dos dois pontos e eu verifico. Exemplo:\nanalise esta mensagem: URGENTE: sua conta foi suspensa, confirme em ...\n\nAnalisei no seu celular, sem enviar a nenhum servidor.'}
  };
  function idioma(t) {
    try { var d = window.CSNIdiomas && window.CSNIdiomas.detectar(t); if (d === 'en' || d === 'pt') return d; } catch (e) {}
    return 'es';
  }
  function veredicto(a, L) {
    var X = TXT[L] || TXT.es;
    var s = X[a.level] + '\n\n';
    if (a.reasons.length) s += X.por + '\n' + a.reasons.map(function (r) { return '• ' + r; }).join('\n') + '\n\n';
    s += a.tip + '\n\n';
    if (a.level !== 'bajo') s += X.ayuda + '\n\n';
    s += X.priv;
    return s;
  }
  // Devuelve el texto de respuesta o null si el mensaje no es para analizar.
  function responder(raw) {
    var t = String(raw || ''), explicito = false, cuerpo = t, L = idioma(t);
    var pre = [RE_PREFIJO, RE_PREFIJO_EN, RE_PREFIJO_PT];
    for (var i = 0; i < pre.length && !explicito; i++) {
      if (pre[i].test(t)) {
        explicito = true; cuerpo = t.replace(pre[i], '');
        if (i === 1) L = 'en'; else if (i === 2) L = 'pt'; else L = 'es';
      }
    }
    if (!explicito && t.length > 40) {
      var q = [RE_ES, RE_ES_EN, RE_ES_PT];
      for (var k = 0; k < q.length && !explicito; k++) {
        if (q[k].test(t)) { explicito = true; cuerpo = t.replace(q[k], ''); L = k === 1 ? 'en' : k === 2 ? 'pt' : L; }
      }
    }
    if (explicito) {
      if (cuerpo.trim().length < 12) return (TXT[L] || TXT.es).pega;
      try { return veredicto(escAnalyze(cuerpo, L), L); } catch (e) { return null; }
    }
    if (t.length < 40 || RE_PREGUNTA.test(t) || /\?\s*$/.test(t)) return null;
    var a; try { a = escAnalyze(t, L); } catch (e) { return null; }
    if (a.score >= 5 || (a.links.length && a.score >= 4)) return veredicto(a, L);
    return null;
  }
  window.CSNEscudo = { analizar: escAnalyze, responder: responder };
  var prev = window.ask;
  if (typeof prev !== 'function' || typeof window.add !== 'function') return;
  window.ask = function (t) {
    var r = null;
    try { r = responder(t); } catch (e) { r = null; }
    if (r === null) return prev.apply(this, arguments);
    window.add(t, 'usr');
    setTimeout(function () { window.add(r, 'bot'); }, 220);
  };
})();
