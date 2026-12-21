package io.github.djtomato.speakirpg.mobile;

import org.junit.Test;
import static org.junit.Assert.*;

public class BrowserPolicyTest {
    @Test public void grantsGamePrivilegesOnlyToTheExactHttpsOrigin() {
        assertTrue(BrowserPolicy.isGame(BrowserPolicy.GAME_URL));
        assertTrue(BrowserPolicy.isGame(BrowserPolicy.GAME_ORIGIN + ":443/account?key=value"));
        for (String url : new String[] { null, "", "http://speakirpg.overture.io.kr/",
                "https://speakirpg.overture.io.kr.evil.example/", "https://evil.example/",
                "https://speakirpg.overture.io.kr:444/", "https://user@speakirpg.overture.io.kr/",
                "file:///data/data/game", "javascript:alert(1)", "https://[invalid" }) {
            assertFalse(String.valueOf(url), BrowserPolicy.isGame(url));
        }
    }

    @Test public void externalNavigationCannotLaunchArbitraryAndroidIntents() {
        assertTrue(BrowserPolicy.isExternalLink("https://github.com/DJTOMATO/SpeakiRPG/releases"));
        assertTrue(BrowserPolicy.isExternalLink("mailto:example@example.com"));
        for (String url : new String[] { "intent://scan/#Intent;end", "javascript:alert(1)",
                "file:///sdcard/private", "content://private/data", "data:text/html,test",
                "https://user:password@example.com/", "https:missing-host", null }) {
            assertFalse(String.valueOf(url), BrowserPolicy.isExternalLink(url));
        }
    }

    @Test public void exportedNamesAreBoundedAndContainNoPathSeparators() {
        assertEquals("speakimod_settings.json", BrowserPolicy.exportName("speakimod_settings.json"));
        assertEquals(".._.._account.json", BrowserPolicy.exportName("../../account.json"));
        assertEquals("SpeakiRPG-export", BrowserPolicy.exportName(".."));
        assertEquals("SpeakiRPG-export", BrowserPolicy.exportName(null));
        assertEquals(120, BrowserPolicy.exportName("a".repeat(300)).length());
    }
}
