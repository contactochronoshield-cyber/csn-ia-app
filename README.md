<div align="center">

<img src="docs/img/social-preview.png" alt="CSN IA: detecta estafas y aprende ciberseguridad en tu Android" width="100%">

# CSN IA

### Detecta estafas y aprende ciberseguridad desde tu Android. Sin rastreadores y funciona sin internet.

[![Última versión](https://img.shields.io/github/v/release/contactochronoshield-cyber/csn-ia-app?label=versi%C3%B3n&color=2563eb)](../../releases/latest)
[![Descargas](https://img.shields.io/github/downloads/contactochronoshield-cyber/csn-ia-app/total?label=descargas&color=16a34a)](../../releases)
[![Licencia](https://img.shields.io/github/license/contactochronoshield-cyber/csn-ia-app?label=licencia)](LICENSE)
![Android 7+](https://img.shields.io/badge/Android-7.0%2B-3DDC84)
![Idiomas](https://img.shields.io/badge/idiomas-ES%20%C2%B7%20EN%20%C2%B7%20PT-orange)
[![Estrellas](https://img.shields.io/github/stars/contactochronoshield-cyber/csn-ia-app?style=flat&label=estrellas)](../../stargazers)

**[⬇️ Descargar la última versión](../../releases/latest)** · [Sitio oficial](https://chronoshieldnetworks.com) · [Reportar un problema](../../issues) · [English](README.en.md) · [Português](README.pt.md)

</div>

---

## ¿Qué es CSN IA?

CSN IA es una app Android de código abierto, hecha en Bogotá 🇨🇴 por [Chrono Shield Networks](https://chronoshieldnetworks.com), para **entender y frenar las estafas digitales** y aprender ciberseguridad y redes en palabras simples.

Casi todas las apps de seguridad te piden confiar en una empresa lejana. CSN IA parte de otra idea: **tus datos, tus redes y tu tecnología deben estar en tus manos.** El asistente, el analizador de estafas y el laboratorio funcionan dentro de tu teléfono.

## Míralo en acción

<table>
<tr>
<td align="center" width="33%"><img src="docs/img/captura-analizador.png" alt="Analizador de mensajes sospechosos de CSN IA" width="240"><br><b>¿Es una estafa?</b><br>Pega un SMS o WhatsApp y te dice por qué es riesgoso</td>
<td align="center" width="33%"><img src="docs/img/captura-idiomas.png" alt="CSN IA responde en inglés y portugués" width="240"><br><b>Habla tu idioma</b><br>Responde en español, inglés o portugués según lo que escribas</td>
<td align="center" width="33%"><img src="docs/img/captura-cubo.png" alt="Cubo Cifrado en 3D de Chrono Lab" width="240"><br><b>Cubo Cifrado 3D</b><br>Un juego para entender cómo se cifra un mensaje</td>
</tr>
</table>

## Pruébala en 1 minuto

1. Descarga `CSN-IA-vX.Y.Z.apk` desde [**Releases**](../../releases/latest).
2. *(Recomendado)* Verifica la descarga. Con el archivo `SHA256SUMS-apk.txt` en la misma carpeta:

       sha256sum -c SHA256SUMS-apk.txt

3. Instálala (Android pedirá permitir instalar desde esa fuente).
4. Abre el chat y pega un mensaje sospechoso, o escribe `analiza este mensaje:` y el texto.

**¿Usas Obtainium?** Agrega la URL de este repositorio y te avisará de cada versión. **F-Droid:** estamos preparando la publicación.

## Qué puedes hacer

| | Función | Detalle |
|---|---|---|
| 🛡️ | **Analizador de estafas** | Detecta urgencia, amenazas, enlaces que imitan a un banco, "familiar en apuros", paquetes retenidos y pedidos de códigos. Funciona en tu teléfono: **el mensaje no se envía a ningún servidor** |
| 💬 | **Asistente de ciberseguridad** | Contesta sobre phishing, SIM swap, contraseñas, 2FA, ransomware, Wi-Fi, VPN, robo de celular y qué hacer si te estafaron, con una biblioteca de más de 200 temas |
| 🌎 | **Español, inglés y portugués** | Responde en el idioma en que le escribes |
| 🧪 | **Chrono Lab** | Terminal educativa (entorno simulado), lecciones, retos y el Cubo Cifrado 3D |
| 🎓 | **Rutas de estudio** | Redes (IP, DNS, firewall, VPN) y guía de estudio de Network+ con contenido original, sin afiliación con CompTIA |
| 🏠 | **Mi red y Guía** | Pasos para proteger tu casa, tu familia o tu negocio, sin conexión |
| 🔎 | **Buscar** | Buscador con escudo de enlaces y noticias de ciberseguridad |
| 🌍 | **Nodo** | Opcional: suma tu teléfono a la red CSN (solo envía un código aleatorio y la versión) |

## Cómo funciona (con honestidad)

- **No es un modelo de lenguaje en tu teléfono.** Hoy CSN IA responde con una biblioteca de conocimiento revisada y reglas de seguridad que viven en la app. Si no sabe algo, lo dice y te sugiere temas.
- **El analizador usa reglas, no es infalible.** Si no encuentra señales no garantiza que el mensaje sea seguro. Ante la duda, llama tú al número oficial de tu banco.
- **IA que responde cualquier tema (opcional, en preparación):** conectar un servidor propio. Guía técnica en [`docs/IA_EN_LINEA.md`](docs/IA_EN_LINEA.md). La app avisaría antes de enviar nada.
- **El Cubo Cifrado es didáctico.** No lo uses para proteger secretos reales.

## Privacidad

- Sin anuncios, sin analítica de terceros y sin SDKs de Google: puedes comprobarlo en el código.
- Permisos: `INTERNET` (Buscar, noticias y aviso de versión) y `UBICACIÓN`, que **solo se pide si tocas la función de acompañante/orientación**. Puedes negarla y todo lo demás funciona.
- Política completa: [`PRIVACY.md`](PRIVACY.md). Vulnerabilidades: [`SECURITY.md`](SECURITY.md).

## Preguntas frecuentes

**¿Cómo sé si un mensaje o SMS es una estafa?**
Pégalo en CSN IA. Mira si mete prisa, amenaza con bloquearte algo, pide claves o códigos, trae un enlace que no es el oficial o dice ser un familiar en apuros. Ninguna entidad seria pide claves ni códigos por mensaje.

**¿Qué hago si ya caí en una estafa?**
Escribe "me estafaron" en el chat y te guía paso a paso: llamar al banco, cambiar claves, guardar pruebas y denunciar.

**¿Funciona sin internet?**
Sí: el asistente, el analizador y el laboratorio funcionan sin conexión. Buscar y noticias sí necesitan internet.

**¿Es gratis?**
Sí, la app es gratuita y de código abierto (GPL-3.0). Hay un plan avanzado opcional para profesionales y organizaciones.

**¿Con qué versiones de Android funciona?**
Android 7.0 o superior.

## Compilar desde el código

    git clone https://github.com/contactochronoshield-cyber/csn-ia-app.git
    cd csn-ia-app/android
    ./gradlew assembleRelease

Necesitas JDK 17 o superior y el SDK de Android. Identificador: `net.chronoshield.iaapp`. Para firmar tu propia versión usa tu llave; **nunca subas llaves (`.jks`) al repositorio**.

## Hoja de ruta

- [x] Asistente en español, inglés y portugués
- [x] Analizador de mensajes sospechosos
- [x] Chrono Lab con Cubo Cifrado 3D
- [x] Versiones firmadas con SHA-256 publicado
- [ ] Paquetes de cursos que se actualizan sin nueva versión
- [ ] Publicación en F-Droid
- [ ] IA opcional en el teléfono y en servidor propio
- [ ] Tinta Cifrada: plantilla para imprimir y prueba de autoría
- [ ] Cursos de Chrono Future Institute y certificados verificables

## Cómo ayudar

- ⭐ **Dale una estrella**: ayuda a que más gente encuentre el proyecto.
- 🐛 Abre un [issue](../../issues) con errores o ideas.
- 🌎 Amplía o traduce la biblioteca (`android/app/src/main/assets`). Mira [`CONTRIBUTING.md`](CONTRIBUTING.md).
- 📣 Compártelo con tu familia, tu comunidad o tu empresa.

## Sobre Chrono Shield Networks

Empresa colombiana de infraestructura digital soberana: nube soberana, redes privadas y mesh, ciberseguridad y educación con Chrono Future Institute. Más en [chronoshieldnetworks.com](https://chronoshieldnetworks.com) · contactochronoshield@gmail.com

---

<sub>**Palabras clave:** app para detectar estafas, detector de phishing Android, cómo saber si un mensaje es estafa, ciberseguridad para principiantes, aprender ciberseguridad en español, seguridad digital Colombia, estafas por WhatsApp y SMS, SIM swap, asistente offline, soberanía digital, privacidad Android, código abierto, redes privadas, Network+ en español.</sub>
