/* CSN IA - biblioteca ampliada: respuestas a preguntas frecuentes.
   Agrega entradas a window.CSN_BIBLIOTECA sin pisar las que ya existen. */
(function (G) {
  "use strict";
  var B = (G.CSN_BIBLIOTECA = G.CSN_BIBLIOTECA || []);
  var ids = {};
  B.forEach(function (e) { if (e && e.id) ids[e.id] = 1; });
  function add(e) { if (!ids[e.id]) { ids[e.id] = 1; B.push(e); } }

  add({
    id: "correo-gmail-tor-dominio",
    titulo: "Qué correo usar y cómo crear uno con tu dominio",
    claves: [
      "que correo me recomiendas usar gmail o tor",
      "que correo me recomiendas",
      "gmail o tor",
      "como creo un correo con dominio",
      "como crear un correo con dominio propio",
      "correo con mi propio dominio",
      "correo electronico seguro",
      "que correo es mas seguro"
    ],
    respuesta:
      "Depende de qué quieras proteger:\n\n" +
      "• Gmail: cómodo y muy fiable, pero Google puede leer el contenido (no está cifrado de extremo a extremo). Bien para el día a día si activas la verificación en dos pasos.\n" +
      "• Correos cifrados (Proton Mail, Tuta): cifran por ti; mejores para temas sensibles.\n" +
      "• Tor: no es un correo, es una red para navegar con anonimato. Sirve para ocultar tu IP, pero no reemplaza a un proveedor de correo. Úsalo con un correo cifrado, no con tu cuenta de siempre.\n\n" +
      "Correo con tu dominio (nombre@tuempresa.com), en 5 pasos:\n" +
      "1) Compra un dominio en un registrador (Namecheap, Cloudflare, GoDaddy).\n" +
      "2) Elige un servicio de correo (Google Workspace, Proton, Zoho, Microsoft 365).\n" +
      "3) En el panel del dominio crea los registros MX que te indique el servicio.\n" +
      "4) Agrega SPF, DKIM y DMARC (evitan que tus correos caigan en spam o los falsifiquen).\n" +
      "5) Crea los buzones y activa la verificación en dos pasos.\n\n" +
      "Regla de oro: una contraseña única por cuenta y un gestor de contraseñas.",
    relacionados: ["chrono-vs-proton", "contrasenas", "celular-hackeado"]
  });

  add({
    id: "chrono-vs-proton",
    titulo: "Chrono Shield Networks frente a Proton",
    claves: [
      "compara chrono shield networks con proton",
      "chrono shield networks vs proton",
      "chrono shield networks contra proton",
      "chrono shield networks y proton",
      "chrono vs proton",
      "csn vs proton",
      "diferencia entre chrono y proton"
    ],
    respuesta:
      "No compiten en lo mismo; se complementan.\n\n" +
      "• Proton: servicios en la nube (correo, VPN, almacenamiento) cifrados, con enfoque en privacidad del usuario.\n" +
      "• Chrono Shield Networks: redes privadas y ciberseguridad para casas, escuelas y empresas, más CSN IA, una IA que funciona en tu celular y puede trabajar sin conexión.\n\n" +
      "En corto: Proton protege tus mensajes y archivos en la nube; CSN protege tu red y tu entorno local y te ayuda a entender qué pasa en ellos. Muchas personas usarían ambos.\n\n" +
      "Nota honesta: Proton tiene años de trayectoria y auditorías; CSN es un proyecto en crecimiento. Compara con tus propias necesidades.",
    relacionados: ["chrono-vs-google", "correo-gmail-tor-dominio"]
  });

  add({
    id: "chrono-vs-google",
    titulo: "Chrono Shield Networks frente a Google",
    claves: [
      "compara chrono shield networks vs google",
      "compara chrono shield networks con google",
      "chrono shield networks vs google",
      "chrono shield networks contra google",
      "chrono vs google",
      "csn vs google",
      "diferencia entre chrono y google"
    ],
    respuesta:
      "Son modelos distintos:\n\n" +
      "• Google: servicios enormes y gratuitos pagados con datos y publicidad; IA principalmente en la nube.\n" +
      "• CSN IA: corre en tu teléfono, puede responder sin internet y no necesita enviar tus preguntas a un centro de datos.\n\n" +
      "Google gana en tamaño, buscador y cantidad de servicios. CSN apunta a lo que Google no hace: redes privadas, privacidad local y acompañamiento en ciberseguridad para escuelas, empresas y comunidades.\n\n" +
      "Pueden convivir: usa Google para buscar y CSN para proteger tu red.",
    relacionados: ["chrono-vs-proton", "ia-en-el-celular"]
  });

  add({
    id: "wifi-6-6e-7",
    titulo: "Wi-Fi 6, 6E y 7",
    claves: [
      "que es wifi 6e",
      "que es wifie6",
      "que es wifi e6",
      "que es wifi6e",
      "que es wifi 6",
      "que es wifi 7",
      "diferencia entre wifi 6 y wifi 7",
      "wifi 6e",
      "wifie6",
      "wifi e6"
    ],
    respuesta:
      "Wi-Fi 6E es Wi-Fi 6 con una autopista extra: además de 2,4 y 5 GHz, usa la banda de 6 GHz.\n\n" +
      "• Wi-Fi 6 (802.11ax): más eficiente con muchos dispositivos a la vez.\n" +
      "• Wi-Fi 6E: igual, pero con 6 GHz, que está mucho menos congestionada (menos interferencia, menor latencia).\n" +
      "• Wi-Fi 7 (802.11be): canales más anchos y uso de varias bandas a la vez; más velocidad y menos retrasos.\n\n" +
      "Ojo: 6 GHz tiene menos alcance y atraviesa peor las paredes. Necesitas router y celular compatibles. Disponibilidad de 6 GHz depende de cada país.",
    relacionados: ["wifi-lento", "quien-usa-mi-wifi", "antenas-4g-5g-6g"]
  });

  add({
    id: "antenas-4g-5g-6g",
    titulo: "Cómo funcionan las antenas 4G, 5G y 6G",
    claves: [
      "como funciona una antena 4g",
      "como funciona una antena 5g",
      "como funcionaran las 6g",
      "como funciona la 6g",
      "que es la 6g",
      "diferencia entre 4g 5g y 6g",
      "como funciona una antena",
      "como funcionan las antenas celulares",
      "antena 4g 5g 6g",
      "que es beamforming"
    ],
    respuesta:
      "Una antena celular convierte datos en ondas de radio y viceversa.\n\n" +
      "• 4G: antenas grandes que cubren un sector amplio; todos los usuarios del sector comparten la misma 'luz'.\n" +
      "• 5G: usa muchas antenas pequeñas (MIMO masivo) que apuntan un haz de señal hacia cada usuario (beamforming), más celdas pequeñas y, en algunas bandas, ondas milimétricas muy rápidas pero de poco alcance.\n" +
      "• 6G (en investigación, se espera hacia 2030): frecuencias aún más altas (sub-THz), IA integrada en la red, la red como 'sensor' (detecta objetos y movimiento) y apoyo de satélites. Aún no hay estándar final.\n\n" +
      "Mira la animación en Explorar → Antenas 4G/5G/6G.",
    relacionados: ["telecom-revolucion", "wifi-6-6e-7", "soy-tecnico-telecom"]
  });

  add({
    id: "telecom-revolucion",
    titulo: "Cómo están cambiando las telecomunicaciones",
    claves: [
      "como estan revolucionando las telecomunicaciones",
      "como estan cambiando las telecomunicaciones",
      "futuro de las telecomunicaciones",
      "revolucion de las telecomunicaciones",
      "telecomunicaciones del futuro",
      "tendencias en telecomunicaciones"
    ],
    respuesta:
      "Los cambios más grandes ahora mismo:\n\n" +
      "• Fibra hasta el hogar y redes 5G que llegan a lugares donde no había cable.\n" +
      "• Redes privadas 5G/Wi-Fi para fábricas, puertos, campus y escuelas.\n" +
      "• Internet por satélite en órbita baja que cubre zonas rurales.\n" +
      "• Redes definidas por software y operadas con IA (autorreparación, predicción de fallas).\n" +
      "• Cómputo en el borde: procesar datos cerca de donde se generan, no a miles de kilómetros.\n" +
      "• IA en el propio teléfono, sin depender de la nube.\n\n" +
      "Ese último punto es el que CSN IA aprovecha.",
    relacionados: ["antenas-4g-5g-6g", "ia-en-el-celular", "red-privada-industrial"]
  });

  add({
    id: "ia-en-el-celular",
    titulo: "Cómo evoluciona la IA con los celulares",
    claves: [
      "como su ia evoluciona con nuestros celulares",
      "como evoluciona la ia con los celulares",
      "ia en el celular",
      "ia en tu telefono",
      "ia en el telefono",
      "que es una npu",
      "ia local o en la nube",
      "ia sin internet",
      "como funciona la ia en el celular"
    ],
    respuesta:
      "Los celulares nuevos traen una NPU: un chip pensado solo para cálculos de IA, eficiente y de bajo consumo.\n\n" +
      "• IA en la nube: tu pregunta viaja a un centro de datos enorme, se procesa y vuelve. Potente, pero depende de internet y tus datos salen del teléfono.\n" +
      "• IA en el teléfono: se procesa ahí mismo. Responde sin conexión, más rápido en tareas pequeñas y tus datos no salen.\n\n" +
      "Cada año los chips son más capaces y los modelos más pequeños y eficientes, así que CSN IA puede hacer más cosas en tu teléfono con cada generación.\n\n" +
      "Mira la animación en Explorar → IA en tu celular.",
    relacionados: ["chrono-vs-google", "telecom-revolucion"]
  });

  add({
    id: "soy-tecnico-telecom",
    titulo: "Ayuda para técnicos de telecomunicaciones",
    claves: [
      "soy tecnico de claro",
      "soy tecnico de tigo",
      "soy tecnico de vodafone",
      "soy tecnico de movistar",
      "soy tecnico de etb",
      "soy tecnico de telecomunicaciones",
      "soy tecnico de fibra optica",
      "soy tecnico",
      "ayuda para tecnicos de telecomunicaciones",
      "tengo un problema con la fibra"
    ],
    respuesta:
      "¡Bienvenido, colega! Dime tu problema o escribe una palabra clave:\n\n" +
      "1) Fibra: 'fibra sin luz' (LOS), 'fibra potencia baja', 'limpiar conectores', 'fibra cortada'\n" +
      "2) Antena / sitio: 'antena VSWR', 'PIM', 'agua en el conector', 'puesta a tierra', 'baterías del sitio'\n" +
      "3) Cliente: 'wifi lento', 'sin internet'\n" +
      "4) Seguridad: 'trabajo en altura', 'radiofrecuencia seguridad'\n\n" +
      "También está el triaje paso a paso en Explorar → Técnicos telecom.\n" +
      "Siempre sigue los procedimientos de tu empresa; esto es una guía de apoyo.",
    relacionados: ["fibra-sin-luz", "fibra-potencia-baja", "fibra-limpieza-conectores", "fibra-corte", "antena-problemas-sitio", "seguridad-altura-rf"]
  });

  add({
    id: "fibra-sin-luz",
    titulo: "Fibra sin luz (LOS)",
    claves: [
      "fibra sin luz",
      "fibra optica sin luz",
      "luz roja los en la ont",
      "los rojo en el modem",
      "sin señal de fibra",
      "fibra los"
    ],
    respuesta:
      "Checklist para LOS (pérdida de señal):\n\n" +
      "1) Revisa que el cable esté bien conectado en la ONT y en la roseta; mira si está doblado o aplastado.\n" +
      "2) Limpia el conector (ver 'limpiar conectores') y vuelve a conectar.\n" +
      "3) Con un medidor de potencia mide en la roseta: sin luz = la falla está aguas arriba.\n" +
      "4) Con un localizador visual de fallas (luz roja) busca fugas en el tendido.\n" +
      "5) Si hay luz pero baja, mira 'fibra potencia baja'.\n" +
      "6) Si el corte está en la red, usa el OTDR para ubicar la distancia y escala con el dato.\n\n" +
      "Nunca mires directamente a un conector o fibra activa.",
    relacionados: ["fibra-potencia-baja", "fibra-limpieza-conectores", "fibra-corte"]
  });

  add({
    id: "fibra-potencia-baja",
    titulo: "Fibra con potencia óptica baja",
    claves: [
      "fibra potencia baja",
      "potencia optica baja",
      "atenuacion alta en fibra",
      "dbm muy bajo fibra",
      "fibra con mucha perdida",
      "perdida de potencia en fibra"
    ],
    respuesta:
      "Causas más comunes de potencia baja:\n\n" +
      "• Conectores sucios (la causa número uno).\n" +
      "• Curvas cerradas o cable aplastado (macrocurvaturas).\n" +
      "• Empalmes o conectores defectuosos; demasiados conectores en el trayecto.\n" +
      "• Splitter de más o de relación equivocada.\n\n" +
      "Qué hacer: limpiar y reinspeccionar con microscopio, medir en cada tramo, revisar radios de curvatura (no menos de unos 3 cm en patch cords comunes), y confirmar con OTDR dónde está la pérdida. Compara con la potencia esperada de tu red (varía según el tipo de PON).",
    relacionados: ["fibra-limpieza-conectores", "fibra-sin-luz"]
  });

  add({
    id: "fibra-limpieza-conectores",
    titulo: "Limpieza de conectores de fibra",
    claves: [
      "limpiar conectores",
      "limpieza de conectores de fibra",
      "como limpiar un conector de fibra",
      "conector de fibra sucio",
      "limpiar fibra optica"
    ],
    respuesta:
      "Regla: inspecciona, limpia, inspecciona.\n\n" +
      "1) Inspecciona con microscopio de fibra (nunca a simple vista ni con la fibra activa).\n" +
      "2) Limpieza en seco con un limpiador tipo clic o toallita sin pelusa; si sigue sucio, limpia con húmedo y luego seco.\n" +
      "3) Vuelve a inspeccionar antes de conectar.\n" +
      "4) Tapa siempre los conectores libres.\n\n" +
      "No uses alcohol de botiquín, ropa ni dedos. Una huella puede costar varios dB.",
    relacionados: ["fibra-potencia-baja", "fibra-sin-luz"]
  });

  add({
    id: "fibra-corte",
    titulo: "Fibra cortada o dañada",
    claves: [
      "fibra cortada",
      "corte de fibra",
      "fibra rota",
      "cable de fibra dañado",
      "como encuentro un corte de fibra",
      "otdr"
    ],
    respuesta:
      "Para ubicar un corte:\n\n" +
      "1) Usa un OTDR: te da la distancia al evento (un salto fuerte o final anticipado de la traza).\n" +
      "2) Convierte la distancia a un punto del mapa con el plano de la ruta; recuerda que el cable tiene reserva y sobrelongitud.\n" +
      "3) Confirma en sitio con luz roja (VFL) en tramos cortos.\n" +
      "4) Causas frecuentes: obras civiles, vehículos altos, vandalismo, roedores, tormentas.\n\n" +
      "Repara con empalme por fusión o mecánico de emergencia, documenta y mide de nuevo.",
    relacionados: ["fibra-sin-luz", "seguridad-altura-rf"]
  });

  add({
    id: "antena-problemas-sitio",
    titulo: "Problemas comunes en antenas y sitios celulares",
    claves: [
      "antena vswr",
      "vswr alto",
      "problemas de antena celular",
      "pim en antena",
      "agua en el conector de antena",
      "puesta a tierra de antena",
      "baterias del sitio",
      "sitio celular caido"
    ],
    respuesta:
      "Fallas típicas y por dónde empezar:\n\n" +
      "• VSWR alto: conector flojo, mal armado o con agua; jumper o feeder dañado; antena golpeada. Mide con analizador de sitio (DTF).\n" +
      "• PIM (intermodulación): conectores oxidados, metales cercanos oxidados, pinzas flojas; sube ruido y baja velocidad.\n" +
      "• Agua en conectores: revisa el sellado (cinta autofundente y mastic) y cambia lo humedecido.\n" +
      "• Puesta a tierra: mide la resistencia y revisa conexiones; protege equipos de rayos.\n" +
      "• Energía: baterías envejecidas, rectificador con falla, generador sin combustible.\n" +
      "• Alineación: azimut/tilt cambiado por viento o por error.\n\n" +
      "Siempre bajo protocolo de altura y exposición RF.",
    relacionados: ["seguridad-altura-rf", "soy-tecnico-telecom"]
  });

  add({
    id: "seguridad-altura-rf",
    titulo: "Seguridad en altura y radiofrecuencia",
    claves: [
      "trabajo en altura",
      "seguridad en torres",
      "radiofrecuencia seguridad",
      "exposicion a radiofrecuencia",
      "seguridad en antenas",
      "epp para torre"
    ],
    respuesta:
      "Lo mínimo no negociable:\n\n" +
      "• Arnés, doble línea de vida, casco y certificación vigente para trabajo en altura. Nadie sube solo.\n" +
      "• Revisa clima: no subas con tormenta eléctrica ni viento fuerte.\n" +
      "• RF: pide que apaguen o reduzcan potencia del sector antes de acercarte a las antenas; usa monitor personal de RF si lo tienes.\n" +
      "• Eléctrico: bloqueo y etiquetado (LOTO) antes de tocar energía.\n" +
      "• Láser: nunca mires un conector de fibra activo.\n\n" +
      "Sigue los protocolos de tu empresa y la normativa local.",
    relacionados: ["antena-problemas-sitio", "fibra-corte"]
  });

  add({
    id: "falso-tecnico",
    titulo: "Estafa del falso técnico",
    claves: [
      "falso tecnico",
      "llego un tecnico a mi casa",
      "tecnico de internet que no pedi",
      "como saber si es un tecnico real",
      "estafa tecnico de internet"
    ],
    respuesta:
      "Cómo reconocer a un técnico real:\n\n" +
      "• Pide su carné y confirma la visita llamando tú mismo a la línea oficial de tu operador (no al número que él te dé).\n" +
      "• Un técnico real tiene orden de servicio con tus datos.\n" +
      "• Nunca debes dar claves del Wi-Fi, códigos que lleguen por SMS ni pagar en efectivo 'por arreglar'.\n" +
      "• Desconfía si te presiona o llegó sin cita.\n\n" +
      "Si dudas, no lo dejes entrar y llama a tu operador.",
    relacionados: ["estafas-navidad", "quien-usa-mi-wifi"]
  });

  add({
    id: "estafas-navidad",
    titulo: "Estafas de Navidad y fin de año",
    claves: [
      "estafas de navidad",
      "estafas de fin de año",
      "estafas en diciembre",
      "cuidado con estafas navidenas",
      "estafas en compras navidenas"
    ],
    respuesta:
      "Las más comunes en diciembre:\n\n" +
      "• Tiendas falsas con precios increíbles: busca reseñas y la dirección exacta del sitio.\n" +
      "• 'Tu paquete no pudo entregarse': mensajes con enlace para pagar un cargo. Entra solo desde la app oficial.\n" +
      "• Sorteos y 'regalos' de supermercados por WhatsApp.\n" +
      "• Códigos QR falsos pegados sobre los reales.\n" +
      "• Suplantación de familiares: 'mamá, cambié de número'. Llama al número que ya tenías.\n\n" +
      "Prueba el Escudo de QR y pega cualquier mensaje sospechoso en el analizador de mensajes.",
    relacionados: ["compras-seguras", "qr-falso", "viajes-fin-de-año"]
  });

  add({
    id: "compras-seguras",
    titulo: "Compras en línea seguras",
    claves: [
      "compras seguras en linea",
      "como comprar seguro por internet",
      "comprar en internet seguro",
      "como saber si una tienda online es confiable",
      "pagar seguro en internet"
    ],
    respuesta:
      "• Compra en sitios que conozcas; verifica el dominio letra por letra.\n" +
      "• Usa tarjeta virtual o un método con protección al comprador; evita transferencias a desconocidos.\n" +
      "• Un precio demasiado bajo es una alerta.\n" +
      "• Activa avisos de compra en tu banco.\n" +
      "• Nunca compartas el código que te llega por SMS.\n" +
      "• Guarda capturas de la compra y la política de devolución.",
    relacionados: ["estafas-navidad", "qr-falso"]
  });

  add({
    id: "viajes-fin-de-año",
    titulo: "Seguridad al viajar en fin de año",
    claves: [
      "viajes de fin de año",
      "seguridad al viajar",
      "wifi publico en el hotel",
      "wifi del aeropuerto es seguro",
      "wifi gratis seguro",
      "es seguro el wifi publico"
    ],
    respuesta:
      "• Evita bancos y claves en Wi-Fi públicos; usa tus datos móviles o una VPN confiable.\n" +
      "• Desconfía de redes con nombres casi iguales al del hotel o aeropuerto: pregunta el nombre exacto.\n" +
      "• No publiques en tiempo real que tu casa está sola.\n" +
      "• Lleva copia de documentos en la nube cifrada o en papel.\n" +
      "• Activa 'Encontrar mi dispositivo'.",
    relacionados: ["estafas-navidad", "quien-usa-mi-wifi"]
  });

  add({
    id: "saludo-navideno",
    titulo: "Saludo navideño",
    claves: [
      "feliz navidad",
      "feliz año nuevo",
      "feliz ano nuevo",
      "feliz navidad csn",
      "felices fiestas",
      "feliz dia de reyes"
    ],
    respuesta:
      "¡Feliz Navidad y próspero año nuevo de parte de Chrono Shield Networks! Que tengas unas fiestas tranquilas, con familia y con tus cuentas bien protegidas. Un regalo: activa la verificación en dos pasos en tus cuentas principales.",
    relacionados: ["estafas-navidad"]
  });

  add({
    id: "juego-fabrica",
    titulo: "Chrono Fábrica (juego)",
    claves: [
      "juego de la fabrica",
      "chrono fabrica",
      "hay un juego",
      "tienen un juego",
      "quiero jugar",
      "jugar chrono fabrica"
    ],
    respuesta:
      "Sí: Chrono Fábrica es un juego rápido donde proteges una planta industrial con nodos de red privada. Cubre las zonas, evita puntos ciegos y aísla las redes falsas antes de que se acabe el tiempo. Está en Explorar → Chrono Fábrica.\n\nEs una simulación educativa, no un producto real.",
    relacionados: ["red-privada-industrial"]
  });

  add({
    id: "red-privada-industrial",
    titulo: "Redes privadas para fábricas y bodegas",
    claves: [
      "red privada industrial",
      "red privada para fabrica",
      "5g privado en fabrica",
      "red privada para bodega",
      "red privada para mi empresa",
      "wifi para fabrica",
      "que es una red privada 5g"
    ],
    respuesta:
      "Una red privada es una red inalámbrica (5G o Wi-Fi) que solo usa tu empresa. En fábricas y bodegas sirve para:\n\n" +
      "• Cobertura confiable en toda la planta, incluso con metal y maquinaria.\n" +
      "• Baja latencia para robots, montacargas autónomos y sensores.\n" +
      "• Control: tú decides quién entra y qué datos salen.\n" +
      "• Seguridad: segmentación, detección de dispositivos intrusos y datos que se quedan en tu planta.\n\n" +
      "Si quieres una evaluación para tu planta, escríbenos desde el juego Chrono Fábrica o a contactochronoshield@gmail.com.",
    relacionados: ["juego-fabrica", "telecom-revolucion"]
  });

  add({
    id: "celular-hackeado",
    titulo: "Mi celular parece hackeado",
    claves: [
      "mi celular esta hackeado",
      "creo que me hackearon el celular",
      "mi celular esta raro",
      "me hackearon",
      "como se si me hackearon",
      "me hackearon el whatsapp"
    ],
    respuesta:
      "Pasos inmediatos:\n\n" +
      "1) Cambia las contraseñas importantes (correo primero) desde otro dispositivo.\n" +
      "2) Activa la verificación en dos pasos.\n" +
      "3) Revisa sesiones abiertas y cierra las que no reconozcas (WhatsApp: Dispositivos vinculados).\n" +
      "4) Desinstala apps que no recuerdes y revisa permisos.\n" +
      "5) Actualiza el sistema.\n" +
      "6) Si el problema sigue, restaura de fábrica con copia previa.\n" +
      "7) Avisa a tu banco si hay movimientos extraños.",
    relacionados: ["contrasenas", "quien-usa-mi-wifi"]
  });

  add({
    id: "contrasenas",
    titulo: "Contraseñas seguras",
    claves: [
      "como crear una contrasena segura",
      "contrasena segura",
      "gestor de contrasenas",
      "que es la verificacion en dos pasos",
      "contrasenas seguras"
    ],
    respuesta:
      "• Largas es mejor que complicadas: una frase de 4–5 palabras al azar.\n" +
      "• Una distinta por cuenta; usa un gestor de contraseñas.\n" +
      "• Activa la verificación en dos pasos (mejor con app de autenticación que por SMS).\n" +
      "• Nunca compartas códigos que te lleguen.\n" +
      "• Revisa si tu correo apareció en filtraciones (haveibeenpwned.com).",
    relacionados: ["celular-hackeado", "correo-gmail-tor-dominio"]
  });

  add({
    id: "quien-usa-mi-wifi",
    titulo: "Saber si alguien usa mi Wi-Fi",
    claves: [
      "quien usa mi wifi",
      "alguien me roba el wifi",
      "como saber quien esta conectado a mi wifi",
      "me roban el internet",
      "ver dispositivos conectados al wifi"
    ],
    respuesta:
      "1) Entra al router (suele ser 192.168.1.1 o 192.168.0.1) y mira la lista de dispositivos conectados.\n" +
      "2) Apaga todos tus aparatos y mira qué queda activo.\n" +
      "3) Cambia la clave del Wi-Fi con cifrado WPA2/WPA3 y cambia la clave de administración del router.\n" +
      "4) Desactiva WPS.\n" +
      "5) Actualiza el firmware.\n\n" +
      "Usa la pestaña Red de CSN IA para ver qué hay en tu red.",
    relacionados: ["wifi-lento", "wifi-6-6e-7"]
  });

  add({
    id: "wifi-lento",
    titulo: "Wi-Fi lento",
    claves: [
      "wifi lento",
      "mi wifi esta lento",
      "internet lento",
      "por que mi internet va lento",
      "como mejorar el wifi"
    ],
    respuesta:
      "Orden de prueba:\n\n" +
      "1) Prueba velocidad por cable y por Wi-Fi: si por cable va bien, el problema es el Wi-Fi.\n" +
      "2) Acerca el router al centro de la casa y elévalo.\n" +
      "3) Cambia de canal o a 5 GHz (más rápida, menos alcance).\n" +
      "4) Reinicia router y ONT.\n" +
      "5) Revisa si alguien más usa tu red.\n" +
      "6) Para casas grandes considera un sistema mesh.\n" +
      "7) Si la señal de fibra está baja, llama al operador.",
    relacionados: ["wifi-6-6e-7", "quien-usa-mi-wifi"]
  });

  add({
    id: "qr-falso",
    titulo: "Códigos QR falsos",
    claves: [
      "qr falso",
      "como saber si un qr es seguro",
      "qr seguro",
      "estafa con codigo qr",
      "analizar un qr",
      "escudo de qr"
    ],
    respuesta:
      "Un QR solo es una forma de escribir un enlace. Riesgos: lleva a páginas falsas o pide pagos. Precauciones:\n\n" +
      "• Desconfía de QR pegados sobre otros (en parquímetros, restaurantes, cajeros).\n" +
      "• Mira la dirección antes de abrirla.\n" +
      "• No inicies sesión ni pagues desde un enlace que te llegó por mensaje.\n\n" +
      "Sube la imagen al Escudo de QR de CSN IA y la analiza en tu teléfono, sin enviarla a ningún servidor, sin abrir el enlace.",
    relacionados: ["estafas-navidad", "compras-seguras"]
  });

  add({
    id: "mapa-calor-senal",
    titulo: "Mapa de calor de señal",
    claves: ["mapa de calor de señal", "mapa de calor wifi", "donde poner el router", "donde ubicar el router", "puntos ciegos de señal", "como mejorar la señal en mi casa", "mapa de cobertura"],
    respuesta: "En Explorar → Mapa de calor de señal caminas por tu casa, finca o edificio y marcas cómo ves la señal en cada punto. La app cuenta tus pasos y usa la brújula (sin GPS ni internet), dibuja un mapa 3D con los puntos ciegos y te sugiere dónde poner el router o la antena. Es una estimación: las paredes gruesas la reducen.",
    relacionados: ["wifi-lento", "antenas-4g-5g-6g"]
  });

  add({
    id: "cubo-llaves",
    titulo: "Cubo de llaves y cifrado",
    claves: ["cubo de llaves", "generar una clave segura", "como cifrar un archivo", "cifrar un mensaje", "cifrado sin internet", "llave criptografica"],
    respuesta: "En Explorar → Cubo de llaves mueves el cubo con el dedo y el teléfono para generar una clave AES-256 (además usa el generador seguro del sistema). Con ella cifras textos y archivos sin internet. La app no guarda la clave: si la pierdes, no se puede recuperar lo cifrado. Compártela por un canal distinto al del mensaje.",
    relacionados: ["contrasenas", "correo-gmail-tor-dominio"]
  });
})(typeof window !== "undefined" ? window : globalThis);
