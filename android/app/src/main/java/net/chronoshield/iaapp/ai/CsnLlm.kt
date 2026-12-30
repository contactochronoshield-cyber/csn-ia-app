package net.chronoshield.iaapp.ai

import android.app.ActivityManager
import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Build
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.google.ai.edge.litertlm.Backend
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

/** Modelo local opcional. La biblioteca sigue respondiendo en todos los equipos. */
class CsnLlm(private val context: Context, private val web: WebView) {
    private val prefs = context.getSharedPreferences("csn_llm", Context.MODE_PRIVATE)
    private val hilo = Executors.newSingleThreadExecutor()
    private var engine: Engine? = null

    private val ramGb: Double = ActivityManager.MemoryInfo().also {
        (context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager).getMemoryInfo(it)
    }.totalMem / 1e9

    private val nivel = when {
        Build.SUPPORTED_64_BIT_ABIS.isEmpty() || ramGb < 5.3 -> "ligero"
        ramGb < 10.0 -> "medio"
        else -> "avanzado"
    }

    private val url = if (nivel == "avanzado")
        "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/main/gemma-4-E2B-it.litertlm"
    else
        "https://huggingface.co/litert-community/Qwen3-0.6B/resolve/8d42ab5f1db14cad987fac57aeb17d070f9e180d/Qwen3-0.6B_dynamic_wi4b32_afp32.litertlm"

    private fun archivo() = File(context.getExternalFilesDir(null), url.substringAfterLast('/'))
    private fun gestor() = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager

    private fun descarga(): Int {
        val id = prefs.getLong("id_$nivel", -1L)
        if (id < 0) return 0
        gestor().query(DownloadManager.Query().setFilterById(id))?.use {
            if (it.moveToFirst()) return it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
        }
        return 0
    }

    @JavascriptInterface
    fun estado(): String {
        if (nivel == "ligero") return "ligero"
        val s = descarga()
        return when {
            archivo().exists() && (s == 0 || s == DownloadManager.STATUS_SUCCESSFUL) -> "listo"
            s == 0 || s == DownloadManager.STATUS_FAILED -> "falta_$nivel"
            else -> "bajando"
        }
    }

    @JavascriptInterface
    fun descargar() {
        if (!estado().startsWith("falta")) return
        archivo().delete()
        val pedido = DownloadManager.Request(Uri.parse(url))
            .setTitle("Modelo de CSN IA")
            .setAllowedOverMetered(false)
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalFilesDir(context, null, archivo().name)
        prefs.edit().putLong("id_$nivel", gestor().enqueue(pedido)).apply()
    }

    private fun cargar(backend: Backend): Engine {
        val e = Engine(EngineConfig(modelPath = archivo().absolutePath, backend = backend, cacheDir = context.cacheDir.path))
        e.initialize()
        return e
    }

    private fun motor(): Engine {
        engine?.let { return it }
        var nuevo: Engine? = null
        // Si la GPU cerró la app la vez pasada, la marca queda y se usa CPU.
        if (!prefs.getBoolean("gpu_mala", false)) {
            prefs.edit().putBoolean("gpu_mala", true).commit()
            try {
                nuevo = cargar(Backend.GPU())
                prefs.edit().putBoolean("gpu_mala", false).commit()
            } catch (t: Throwable) {
                nuevo = null
            }
        }
        return (nuevo ?: cargar(Backend.CPU())).also { engine = it }
    }

    @JavascriptInterface
    fun preguntar(pregunta: String) {
        hilo.execute {
            val respuesta = try {
                val prompt = "Eres CSN IA, asistente de Chrono Shield Networks (Colombia), experto en ciberseguridad, redes y telecomunicaciones. Servicios CSN: redes privadas y 5G, VPN, IoT seguro, monitoreo y formación; si es una empresa, pregunta sedes, personas y problema. " +
                    "Responde en el idioma de la pregunta, claro y breve. No inventes datos de CSN ni de otras empresas; si no sabes, dilo.\n" +
                    "Pregunta: $pregunta /no_think"
                motor().createConversation().use { c ->
                    c.sendMessage(prompt).toString().replace(Regex("(?s)<think>.*?</think>"), "").trim()
                }
            } catch (t: Throwable) {
                "No pude usar el modelo en este teléfono: ${t.message}"
            }
            web.post { web.evaluateJavascript("window.CSNLlmRespuesta(${JSONObject.quote(respuesta)})", null) }
        }
    }
}
