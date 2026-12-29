package net.chronoshield.iaapp.bridge

import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONObject
import java.io.PrintWriter
import java.net.*
import java.util.concurrent.Executors
import kotlin.concurrent.thread

/** Duelo entre dos celulares de la misma red local. Sin servidores externos. */
class CsnDuelo(private val web: WebView) {
    private val puerto = 47800
    @Volatile private var servidor: ServerSocket? = null
    @Volatile private var conexion: Socket? = null
    @Volatile private var salida: PrintWriter? = null
    private val cola = Executors.newSingleThreadExecutor()

    private fun evento(tipo: String, dato: String) {
        web.post { web.evaluateJavascript("window.CSNDueloEv&&window.CSNDueloEv(${JSONObject.quote(tipo)},${JSONObject.quote(dato)})", null) }
    }

    private fun miIp(): String {
        val redes = NetworkInterface.getNetworkInterfaces()?.toList() ?: emptyList()
        return redes.filter { it.isUp && (it.name.startsWith("wlan") || it.name.startsWith("ap") || it.name.startsWith("swlan")) }
            .flatMap { it.inetAddresses.toList() }
            .firstOrNull { it is Inet4Address && it.isSiteLocalAddress }?.hostAddress ?: ""
    }

    @JavascriptInterface
    fun crear(): String {
        cerrar()
        return try {
            val ip = miIp()
            if (ip.isEmpty()) return ""
            val s = ServerSocket(puerto)
            servidor = s
            thread {
                try {
                    var c = s.accept()
                    while (!c.inetAddress.isSiteLocalAddress) { c.close(); c = s.accept() }
                    atender(c)
                } catch (e: Exception) { }
            }
            ip
        } catch (e: Exception) { "" }
    }

    @JavascriptInterface
    fun unirse(ip: String) {
        cerrar()
        thread {
            try {
                if (!Regex("(\\d{1,3}\\.){3}\\d{1,3}").matches(ip)) throw IllegalArgumentException()
                val destino = InetAddress.getByName(ip)
                if (!destino.isSiteLocalAddress) throw IllegalArgumentException()
                val c = Socket()
                c.connect(InetSocketAddress(destino, puerto), 6000)
                atender(c)
            } catch (e: Exception) { evento("error", "No pude conectar. Revisa el código y la WiFi.") }
        }
    }

    private fun atender(c: Socket) {
        conexion = c
        try {
            salida = PrintWriter(c.getOutputStream(), true)
            val entrada = c.getInputStream().bufferedReader()
            evento("listo", "")
            val linea = StringBuilder()
            while (true) {
                val n = entrada.read()
                if (n < 0 || linea.length > 2000) break
                if (n == '\n'.code) { evento("msg", linea.toString()); linea.setLength(0) } else linea.append(n.toChar())
            }
        } catch (e: Exception) { }
        if (conexion === c) evento("fin", "")
    }

    @JavascriptInterface
    fun enviar(mensaje: String) {
        cola.execute { salida?.println(mensaje) }
    }

    @JavascriptInterface
    fun cerrar() {
        val c = conexion
        conexion = null
        salida = null
        try { c?.close() } catch (e: Exception) { }
        try { servidor?.close() } catch (e: Exception) { }
        servidor = null
    }
}
