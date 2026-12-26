package net.chronoshield.auth;

import android.app.*;
import android.app.KeyguardManager;
import android.content.Intent;
import android.net.Uri;
import android.os.*;
import android.security.keystore.*;
import android.util.Base64;
import android.view.WindowManager;
import android.widget.*;
import java.security.KeyStore;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.*;

public class AuthActivity extends Activity {
    private final Handler reloj = new Handler(Looper.getMainLooper());
    private JSONArray cuentas = new JSONArray();
    private LinearLayout lista;
    private boolean abierto = false, pidiendo = false;
    private String pendiente = null;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
        LinearLayout raiz = new LinearLayout(this);
        raiz.setOrientation(LinearLayout.VERTICAL);
        raiz.setPadding(40, 60, 40, 40);
        raiz.setFitsSystemWindows(true);
        Button mas = new Button(this);
        mas.setText("Agregar cuenta");
        mas.setOnClickListener(v -> { if (abierto) pedirCuenta(""); });
        lista = new LinearLayout(this);
        lista.setOrientation(LinearLayout.VERTICAL);
        ScrollView s = new ScrollView(this);
        s.addView(lista);
        raiz.addView(mas);
        raiz.addView(s);
        setContentView(raiz);
        leerEnlace(getIntent());
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); leerEnlace(i); }

    private void leerEnlace(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u != null && "otpauth".equals(u.getScheme())) pendiente = u.toString();
    }

    @Override protected void onResume() {
        super.onResume();
        if (abierto) { entrar(); return; }
        if (pidiendo) return;
        KeyguardManager k = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        Intent i = k.createConfirmDeviceCredentialIntent("Chrono Auth", "Desbloquea para ver tus codigos");
        if (i == null) { aviso("Activa un PIN o huella en tu telefono para usar la app"); finish(); return; }
        pidiendo = true;
        startActivityForResult(i, 1);
    }

    @Override protected void onActivityResult(int c, int r, Intent d) {
        pidiendo = false;
        if (r == RESULT_OK) abierto = true; else finish();
    }

    @Override protected void onStop() { super.onStop(); reloj.removeCallbacksAndMessages(null); if (!pidiendo) abierto = false; }

    private void entrar() {
        try { cuentas = cargar(); }
        catch (Exception e) { aviso("No pude abrir tus cuentas"); finish(); return; }
        if (pendiente != null) { String p = pendiente; pendiente = null; pedirCuenta(p); }
        reloj.removeCallbacksAndMessages(null);
        pintar();
    }

    private void pintar() {
        lista.removeAllViews();
        long t = System.currentTimeMillis() / 1000;
        for (int n = 0; n < cuentas.length(); n++) {
            JSONObject c = cuentas.optJSONObject(n);
            TextView v = new TextView(this);
            v.setTextSize(22);
            v.setPadding(0, 30, 0, 30);
            v.setText(c.optString("n") + "\n" + Totp.code(Totp.base32(c.optString("s")), t, 6) + "   (" + (30 - t % 30) + " s)");
            lista.addView(v);
        }
        reloj.postDelayed(this::pintar, 1000);
    }

    private void pedirCuenta(String inicial) {
        EditText nombre = new EditText(this), clave = new EditText(this);
        nombre.setHint("Nombre (ej. GitHub)");
        clave.setHint("Clave Base32 o enlace otpauth://");
        clave.setText(inicial);
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.addView(nombre);
        l.addView(clave);
        new AlertDialog.Builder(this).setTitle("Nueva cuenta").setView(l)
            .setNegativeButton("Cancelar", null)
            .setPositiveButton("Guardar", (d, w) -> {
                try {
                    String s = clave.getText().toString().trim(), nom = nombre.getText().toString().trim();
                    if (s.startsWith("otpauth://")) {
                        Uri u = Uri.parse(s);
                        String alg = u.getQueryParameter("algorithm"), dig = u.getQueryParameter("digits"), per = u.getQueryParameter("period");
                        if (!"totp".equals(u.getHost()) || (alg != null && !alg.equalsIgnoreCase("SHA1"))
                                || (dig != null && !dig.equals("6")) || (per != null && !per.equals("30")))
                            throw new IllegalArgumentException("Tipo de cuenta aun no soportado");
                        s = u.getQueryParameter("secret");
                        if (nom.isEmpty() && u.getPath() != null) nom = u.getPath().replaceFirst("^/", "");
                    }
                    Totp.base32(s);
                    cuentas.put(new JSONObject().put("n", nom.isEmpty() ? "Cuenta" : nom).put("s", s));
                    guardar();
                } catch (Exception e) { aviso("No se guardo: " + e.getMessage()); }
            }).show();
    }

    private void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    private SecretKey llave() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias("chrono")) return (SecretKey) ks.getKey("chrono", null);
        KeyGenerator g = KeyGenerator.getInstance("AES", "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder("chrono", KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return g.generateKey();
    }

    private void guardar() throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, llave());
        byte[] x = c.doFinal(cuentas.toString().getBytes("UTF-8"));
        getSharedPreferences("v", MODE_PRIVATE).edit()
            .putString("iv", Base64.encodeToString(c.getIV(), 0))
            .putString("x", Base64.encodeToString(x, 0)).apply();
    }

    private JSONArray cargar() throws Exception {
        String x = getSharedPreferences("v", MODE_PRIVATE).getString("x", null);
        if (x == null) return new JSONArray();
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        byte[] iv = Base64.decode(getSharedPreferences("v", MODE_PRIVATE).getString("iv", ""), 0);
        c.init(Cipher.DECRYPT_MODE, llave(), new GCMParameterSpec(128, iv));
        return new JSONArray(new String(c.doFinal(Base64.decode(x, 0)), "UTF-8"));
    }
}
