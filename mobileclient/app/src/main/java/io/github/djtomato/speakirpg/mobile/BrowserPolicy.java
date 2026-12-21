package io.github.djtomato.speakirpg.mobile;

import java.net.URI;
import java.net.URISyntaxException;

/** Small, platform-independent rules shared by navigation and native messages. */
final class BrowserPolicy {
    static final String GAME_ORIGIN = "https://speakirpg.overture.io.kr";
    static final String GAME_URL = GAME_ORIGIN + "/";
    static final int MAX_EXPORT_BYTES = 16 * 1024 * 1024;

    private BrowserPolicy() {}

    static boolean isGame(String value) {
        try {
            URI uri = new URI(value);
            return "https".equalsIgnoreCase(uri.getScheme())
                    && "speakirpg.overture.io.kr".equalsIgnoreCase(uri.getHost())
                    && (uri.getPort() == -1 || uri.getPort() == 443)
                    && uri.getRawUserInfo() == null;
        } catch (URISyntaxException | NullPointerException ignored) {
            return false;
        }
    }

    static boolean isExternalLink(String value) {
        try {
            URI uri = new URI(value);
            String scheme = uri.getScheme();
            return (("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme))
                    && uri.getHost() != null && uri.getRawUserInfo() == null)
                    || "mailto".equalsIgnoreCase(scheme);
        } catch (URISyntaxException | NullPointerException ignored) {
            return false;
        }
    }

    static String exportName(String suggested) {
        if (suggested == null) return "SpeakiRPG-export";
        String name = suggested.replaceAll("[\\p{Cntrl}\\\\/:*?\"<>|]", "_").trim();
        if (name.isEmpty() || name.equals(".") || name.equals("..")) return "SpeakiRPG-export";
        return name.substring(0, Math.min(name.length(), 120));
    }
}
