package net.chronoshield.auth;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** TOTP (RFC 6238), HMAC-SHA1, 6 digitos, 30 s. */
public final class Totp {
    public static byte[] base32(String s) {
        String abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        String t = s.toUpperCase(java.util.Locale.ROOT).replaceAll("[\\s=-]", "");
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        int buf = 0, bits = 0;
        for (char c : t.toCharArray()) {
            int v = abc.indexOf(c);
            if (v < 0) throw new IllegalArgumentException("Clave no valida");
            buf = ((buf << 5) | v) & 0xFFFF;
            bits += 5;
            if (bits >= 8) { bits -= 8; out.write((buf >> bits) & 0xFF); }
        }
        if (out.size() == 0) throw new IllegalArgumentException("Clave vacia");
        return out.toByteArray();
    }

    public static String code(byte[] key, long seconds, int digits) {
        try {
            Mac m = Mac.getInstance("HmacSHA1");
            m.init(new SecretKeySpec(key, "HmacSHA1"));
            byte[] h = m.doFinal(java.nio.ByteBuffer.allocate(8).putLong(seconds / 30).array());
            int o = h[h.length - 1] & 0x0F;
            int n = ((h[o] & 0x7F) << 24) | ((h[o + 1] & 0xFF) << 16) | ((h[o + 2] & 0xFF) << 8) | (h[o + 3] & 0xFF);
            return String.format(java.util.Locale.ROOT, "%0" + digits + "d", n % (int) Math.pow(10, digits));
        } catch (java.security.GeneralSecurityException e) { throw new IllegalStateException(e); }
    }
}
