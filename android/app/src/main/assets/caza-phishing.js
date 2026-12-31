(function (G) {
  var D = G.document;
  // Publicidad propia: poner { texto: "..." }. Sin SDK ni rastreo. null = sin banner.
  var ANUNCIO = null;
  var CASOS = [
    ["SMS", "Su paquete está retenido. Pague $4.900 en las próximas 2 horas: envios-co.info/pago", 1, "Urgencia, cobro inesperado y un dominio que no es el de la transportadora."],
    ["WhatsApp", "Mamá, este es mi número nuevo. Necesito que me consignes ya, después te explico.", 1, "Antes de pagar, llama al número que ya tenías guardado."],
    ["App del banco", "Abriste tu app tú mismo y ves el extracto del mes disponible.", 0, "Entraste por tu cuenta, sin enlaces ajenos."],
    ["Correo", "De soporte@micros0ft-secure.com: su cuenta será cerrada. Confirme su clave aquí.", 1, "El dominio tiene un cero en vez de una o, y pide la clave."],
    ["Llamada", "Somos de su banco. Díganos el código que le acaba de llegar para anular una compra.", 1, "Nadie legítimo te pide ese código. Cuelga."],
    ["Trabajo", "Tu compañera te avisa en persona que dejó el informe en la carpeta compartida de siempre.", 0, "Canal conocido y no pide datos ni dinero."],
    ["QR", "Un adhesivo pegado encima del QR del parqueadero pide los datos de tu tarjeta.", 1, "Los QR superpuestos llevan a páginas falsas."],
    ["Actualización", "Los ajustes de tu celular muestran una actualización del sistema.", 0, "Viene del propio sistema, no de un enlace."],
    ["Premio", "¡Ganaste un celular! Solo paga el envío y comparte este enlace con 10 contactos.", 1, "Premio sin sorteo, pago previo y te pide reenviar."]
  ];
  function el(tag, css, txt) {
    var e = D.createElement(tag);
    if (css) e.style.cssText = css;
    if (txt) e.textContent = txt;
    return e;
  }
  function abrir() {
    if (D.getElementById("caza-phishing")) return;
    var lista = CASOS.slice(), i, j, t;
    for (i = lista.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = lista[i]; lista[i] = lista[j]; lista[j] = t; }
    var n = 0, puntos = 0;
    var capa = el("div", "position:fixed;inset:0;z-index:99999;background:#0f2a43;color:#fff;font-family:sans-serif;overflow:auto;padding:20px;box-sizing:border-box");
    capa.id = "caza-phishing";
    D.body.appendChild(capa);
    function boton(txt, color, fn) {
      var b = el("button", "display:block;width:100%;margin:10px 0;padding:15px;border:0;border-radius:8px;font-size:17px;font-weight:bold;color:#10202f;background:" + color, txt);
      b.onclick = fn; capa.appendChild(b); return b;
    }
    function base(titulo) {
      capa.textContent = "";
      boton("Cerrar", "#cbd5e1", function () { capa.remove(); });
      capa.appendChild(el("h2", "margin:12px 0", titulo));
    }
    function caso() {
      var c = lista[n];
      base("Caso " + (n + 1) + " de " + lista.length + ". Puntos: " + puntos);
      var m = el("div", "background:#fff;color:#10202f;border-radius:14px 14px 14px 2px;padding:18px;font-size:18px;line-height:1.5");
      m.appendChild(el("b", "display:block;margin-bottom:6px", c[0]));
      m.appendChild(el("span", "", c[1]));
      capa.appendChild(m);
      function responder(r) {
        var ok = r === c[2];
        if (ok) puntos++;
        base(ok ? "✅ Bien visto" : "🎣 Te pescaron");
        capa.appendChild(el("p", "font-size:18px;line-height:1.5", (c[2] ? "Era trampa. " : "Era seguro. ") + c[3]));
        if (ANUNCIO) capa.appendChild(el("div", "border:1px dashed #94a3b8;padding:12px;margin:14px 0", "Publicidad: " + ANUNCIO.texto));
        boton("Siguiente", "#7dd3fc", function () { n++; n < lista.length ? caso() : fin(); });
      }
      boton("Es trampa", "#fca5a5", function () { responder(1); });
      boton("Es seguro", "#86efac", function () { responder(0); });
    }
    function fin() {
      base("Acertaste " + puntos + " de " + lista.length);
      boton("Jugar otra vez", "#7dd3fc", function () { capa.remove(); abrir(); });
    }
    caso();
  }
  G.CSNCazaPhishing = { abrir: abrir };
})(window);
