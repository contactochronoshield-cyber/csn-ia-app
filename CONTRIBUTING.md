# Cómo contribuir a CSN IA

¡Gracias por ayudar! Lo más útil hoy:

- **Biblioteca de conocimiento** (`android/app/src/main/assets/biblioteca*.js`): corrige respuestas, agrega temas o traduce a inglés/portugués (`biblioteca-idiomas.js`). Cada tema tiene `id`, `titulo`, `claves` y `respuesta`. Ejecuta `node scripts/validar_biblioteca.js` antes de abrir el pull request.
- **Estafas nuevas**: si ves un mensaje de estafa que el analizador no detecta, abre un issue con el texto **sin datos personales** (borra nombres, números y enlaces reales).
- **Errores**: indica versión de la app, modelo y versión de Android, y qué esperabas que pasara.

## Reglas

- No subas llaves de firma (`*.jks`, `*.keystore`), contraseñas ni tokens.
- No agregues rastreadores, publicidad ni SDKs de analítica.
- No copies material con derechos de autor (por ejemplo, de cursos o exámenes de certificación): escribe contenido propio.
- Mantén las respuestas claras y honestas: si algo no es seguro al 100 %, dilo.

## Seguridad

Para vulnerabilidades, no abras un issue público: sigue [`SECURITY.md`](SECURITY.md).
