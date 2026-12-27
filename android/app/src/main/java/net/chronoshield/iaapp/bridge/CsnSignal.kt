package net.chronoshield.iaapp.bridge

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.net.wifi.WifiManager
import android.os.Build
import android.telephony.*
import android.webkit.JavascriptInterface
import org.json.JSONObject

/** Lectura de señal para Modo Técnico. No envía datos a ningún servidor. */
class CsnSignal(private val a: Activity) {
    @JavascriptInterface
    fun pedir() {
        a.runOnUiThread { a.requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION), 77) }
    }

    private fun JSONObject.num(k: String, v: Int) { if (v != Int.MAX_VALUE) put(k, v) }

    @SuppressLint("MissingPermission")
    @Suppress("DEPRECATION")
    @JavascriptInterface
    fun leer(): String {
        val o = JSONObject()
        try {
            val w = a.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
            val i = w.connectionInfo
            if (i != null && i.rssi in -126..-1) { o.put("wifi", i.rssi); o.put("mbps", i.linkSpeed) }
        } catch (e: Exception) { }
        val ok = a.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        o.put("permiso", ok)
        if (ok) try {
            val tm = a.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
            o.put("operador", tm.networkOperatorName)
            val c = tm.allCellInfo?.firstOrNull { it.isRegistered }
            if (c is CellInfoLte) {
                o.put("tec", "4G LTE"); o.num("dbm", c.cellSignalStrength.dbm); o.num("pci", c.cellIdentity.pci); o.num("celda", c.cellIdentity.ci)
                if (Build.VERSION.SDK_INT >= 26) { o.num("rsrq", c.cellSignalStrength.rsrq); o.num("sinr", c.cellSignalStrength.rssnr) }
            } else if (Build.VERSION.SDK_INT >= 29 && c is CellInfoNr) {
                val s = c.cellSignalStrength as CellSignalStrengthNr
                o.put("tec", "5G NR"); o.num("dbm", s.ssRsrp); o.num("rsrq", s.ssRsrq); o.num("sinr", s.ssSinr)
                o.num("pci", (c.cellIdentity as CellIdentityNr).pci)
            } else if (c is CellInfoWcdma) { o.put("tec", "3G"); o.num("dbm", c.cellSignalStrength.dbm) }
            else if (c is CellInfoGsm) { o.put("tec", "2G"); o.num("dbm", c.cellSignalStrength.dbm) }
        } catch (e: Exception) { o.put("error", e.message) }
        return o.toString()
    }
}
