package net.chronoshield.iaapp.bridge

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject

/**
 * Detector de capacidades del teléfono para CSN IA.
 * Todo se lee localmente; no se envía nada fuera del dispositivo.
 * La familia de NPU es una estimación por el fabricante y el modelo del chip.
 */
class DeviceCapabilityBridge(private val context: Context) {

    @JavascriptInterface
    fun info(): String {
        val o = JSONObject()
        try {
            o.put("sdk", Build.VERSION.SDK_INT)

            val abis = JSONArray()
            for (abi in Build.SUPPORTED_ABIS) abis.put(abi)
            o.put("abis", abis)

            o.put("hardware", Build.HARDWARE ?: "")
            o.put("board", Build.BOARD ?: "")

            var socMaker = ""
            var socModel = ""
            if (Build.VERSION.SDK_INT >= 31) {
                socMaker = Build.SOC_MANUFACTURER ?: ""
                socModel = Build.SOC_MODEL ?: ""
            }
            o.put("socManufacturer", socMaker)
            o.put("socModel", socModel)

            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val mi = ActivityManager.MemoryInfo()
            am.getMemoryInfo(mi)
            o.put("ramMB", mi.totalMem / 1048576L)
            o.put("ramLibreMB", mi.availMem / 1048576L)
            o.put("lowRam", am.isLowRamDevice)

            o.put("npu", clasificarNpu(socMaker, socModel, Build.HARDWARE ?: "", Build.BOARD ?: ""))
        } catch (e: Exception) {
            o.put("error", e.javaClass.simpleName)
        }
        return o.toString()
    }

    private fun clasificarNpu(maker: String, model: String, hardware: String, board: String): JSONObject {
        val t = (maker + " " + model + " " + hardware + " " + board).lowercase()
        val r = JSONObject()
        var familia = "Desconocida"
        var acelerador = ""
        var probable = false
        when {
            t.contains("qualcomm") || t.contains("qti") || t.contains("qcom") || t.contains("snapdragon") || Regex("\\bs(m|dm)\\d{3,4}").containsMatchIn(t) -> {
                familia = "Qualcomm"; acelerador = "Hexagon NPU"; probable = true
            }
            t.contains("mediatek") || Regex("\\bmt\\d{4}").containsMatchIn(t) -> {
                familia = "MediaTek"; acelerador = "APU / NPU"; probable = true
            }
            t.contains("google") || t.contains("tensor") || t.contains("gs101") || t.contains("gs201") || t.contains("zuma") || t.contains("zumapro") -> {
                familia = "Google Tensor"; acelerador = "TPU"; probable = true
            }
            t.contains("exynos") || t.contains("samsung") || t.contains("s5e") -> {
                familia = "Samsung Exynos"; acelerador = "NPU"; probable = true
            }
            t.contains("kirin") || t.contains("hisilicon") -> {
                familia = "HiSilicon Kirin"; acelerador = "Da Vinci NPU"; probable = true
            }
            t.contains("unisoc") || t.contains("spreadtrum") || t.contains("sc9863") || t.contains("ums") -> {
                familia = "Unisoc"; acelerador = "(poca o ninguna aceleración de IA)"; probable = false
            }
        }
        r.put("familia", familia)
        r.put("acelerador", acelerador)
        r.put("probable", probable)
        return r
    }
}
