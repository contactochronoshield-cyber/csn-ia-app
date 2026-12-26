package net.chronoshield.auth;

import android.content.Context;
import android.content.Intent;
import android.webkit.JavascriptInterface;

public class AuthBridge {
    private final Context c;
    public AuthBridge(Context c) { this.c = c; }
    @JavascriptInterface public void abrir() {
        c.startActivity(new Intent(c, AuthActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
}
