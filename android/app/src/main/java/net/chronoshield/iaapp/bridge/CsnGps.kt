package net.chronoshield.iaapp.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.net.Uri
import android.os.Bundle
import android.os.Looper
import android.webkit.JavascriptInterface
import org.json.JSONObject

/** Ubicación para "Me perdí". No la envía a ningún servidor. */
class CsnGps(private val a: Activity) {
    @Volatile private var ultima: Location? = null
    private val gestor get() = a.getSystemService(Context.LOCATION_SERVICE) as LocationManager
    private fun permiso() = a.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private val oyente = object : LocationListener {
        override fun onLocationChanged(l: Location) { ultima = l; gestor.removeUpdates(this) }
        @Deprecated("Deprecated in Java") override fun onStatusChanged(p: String?, s: Int, e: Bundle?) {}
        override fun onProviderEnabled(p: String) {}
        override fun onProviderDisabled(p: String) {}
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun pedir() {
        a.runOnUiThread {
            if (!permiso()) { a.requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), 78); return@runOnUiThread }
            for (p in listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)) {
                try { gestor.requestLocationUpdates(p, 0L, 0f, oyente, Looper.getMainLooper()) } catch (e: Exception) { }
            }
        }
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun leer(): String {
        val o = JSONObject().put("permiso", permiso())
        if (permiso()) try {
            val l = ultima ?: gestor.getProviders(true).mapNotNull { gestor.getLastKnownLocation(it) }.maxByOrNull { it.time }
            if (l != null) o.put("lat", l.latitude).put("lon", l.longitude).put("precision", l.accuracy.toInt())
                .put("minutos", (System.currentTimeMillis() - l.time) / 60000)
        } catch (e: Exception) { }
        return o.toString()
    }

    @JavascriptInterface
    fun compartir(texto: String) {
        a.runOnUiThread { a.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto), "Compartir")) }
    }

    @JavascriptInterface
    fun llamar() {
        a.runOnUiThread { try { a.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:123"))) } catch (e: Exception) { } }
    }
}
