# IA en línea de CSN (opcional)

La app responde **sin internet** desde su biblioteca local (español, inglés y portugués). Para que también conteste
*casi cualquier tema*, puedes conectar un servidor de IA **propio**. La app lo usa solo cuando la biblioteca local
no tiene una respuesta segura; los mensajes que analiza como posible estafa **nunca** se envían.

## 1. Servidor (soberano, sin terceros)
Requisitos orientativos: Linux con 8 GB de RAM o más (con GPU responde mucho más rápido).

    curl -fsSL https://ollama.com/install.sh | sh
    ollama pull llama3.1:8b          # o qwen2.5:7b-instruct (buen español/portugués)
    cd backend && pip install -r requirements.txt
    OLLAMA_MODEL=llama3.1:8b uvicorn app:app --host 127.0.0.1 --port 8085

## 2. HTTPS y límites (obligatorio)
Publica el puerto 8085 **solo detrás de HTTPS** (por ejemplo Caddy o Nginx con Let's Encrypt) y añade límite de
peticiones por IP. Sin eso, cualquiera podría gastar tu servidor. Ejemplo con Caddy:

    ia.tudominio.com {
        reverse_proxy 127.0.0.1:8085
    }

## 3. Conectar la app
En `android/app/src/main/java/net/chronoshield/iaapp/ai/ChronoNetworkBrainConfig.kt` pon tu URL HTTPS:

    const val BASE_URL = "https://ia.tudominio.com"

o ejecuta el script de actualización con `CSN_IA_URL=https://ia.tudominio.com`. Compila una versión nueva.

## 4. Privacidad
En modo en línea se envían al servidor la pregunta y los últimos mensajes de la conversación. La app lo avisa una
vez al usuario. Actualiza `PRIVACY.md` antes de publicar y no guardes registros de las conversaciones.
