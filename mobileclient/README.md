# SpeakiRPG Android wrapper

An independently implemented Android WebView shell for the existing SpeakiRPG
game and SpeakiMod+. Android 8.0 (API 26) or newer and an updated Android System
WebView/Chrome provider are required. It is an online app, not an offline copy
of the game.

The distribution application ID is **`io.github.djtomato.speakirpg.mobile`**.
The retired app is a separate installation. Its private data is not migrated;
use the game's account-key recovery/import controls to access an existing
account. Later updates to this new app retain its WebView storage and cookies.
Do not uninstall or clear app data when updating.

## Download and install

Download **[SpeakiRPG-Android.apk](https://github.com/DJTOMATO/SpeakiRPG/releases/download/1.2.1/SpeakiRPG-Android.apk)**
and install it on your device, allowing installation from this source when prompted.
For updates, install the new APK over the existing app without uninstalling it or
clearing its data.

## Wrapper behavior

- Opens `https://speakirpg.overture.io.kr/` in a hardware-accelerated WebView.
- Landscape rotation, immersive system bars, keyboard resizing and cutout insets.
  Android 16+ may override orientation requests on large screens; the WebView
  continues to resize with the available window.
- Installs the shared game hooks before the game's scripts execute. The hooks
  download the current mod from its absolute GitHub raw URL on startup.
- Preserves DOM storage and cookies across app restarts and APK updates. Rotation
  does not recreate the game view. Backgrounding pauses the WebView; Back returns
  through browser history or backgrounds the app without clearing its data.
- Native document picker for file inputs and save picker for blob/data exports
  (up to 16 MiB). No broad device storage permission is requested.
- Fullscreen web video, normal media playback, and microphone permission requested
  only when the trusted game origin requests audio capture. Permission denial
  does not grant camera or other web permissions.
- Opens external links and new-window links in the system browser. HTTPS
  certificate validation and WebView sandbox protections remain enabled.
- Shows localized retry/provider-update messages when loading fails. Native
  resources are generated from the root `translations.json`, including English,
  Japanese, Korean, Traditional/Simplified Chinese, and Latin American Spanish.

The new mobile marker is an object (`speakiMobile.client === 'speaki-mobile'`).
Existing shared mobile checks recognize it; retirement notices specific to the
old boolean marker do not apply. The wrapper does not alter the retirement code.

## Implementation boundaries

The activity, file exchange, navigation rules, JavaScript adapter, tests and build
configuration were written independently. No implementation files, signing keys,
or resources are taken from `mobile_client/`, and that directory is untouched.
The icon, translations and `assets/injects.js` are the existing shared SpeakiRPG
assets. Gradle generated the standard wrapper scripts/JAR using Gradle 9.6.0;
the distribution is pinned by SHA-256. Standard APIs and generated third-party
boilerplate are not unique to this project. Repository GPL-3.0 licensing applies.

Code responsibilities:

| File | Responsibility |
| --- | --- |
| `ShellActivity.java` | WebView lifecycle, early injection, navigation, media and permissions |
| `FileExchange.java` | Native document picker and bounded export transfer |
| `BrowserPolicy.java` | Allowed origins, external schemes and export filenames |
| `app/src/main/assets/wrapper.js` | Client identity and blob/data download adapter |
| `app/build.gradle` | Packages shared hooks/icon and generates Android translations |

## Build and check

Use JDK 17, SDK platform `platforms;android-37.0`, and build tools `36.0.0`.
Set `ANDROID_HOME` to the SDK or set `sdk.dir` in ignored `local.properties`.
The Android Gradle plugin is pinned to 9.4.1; AndroidX WebKit is pinned to 1.17.1.

From this directory:

```sh
node --test test/bootstrap.test.cjs
./gradlew lintDebug testDebugUnitTest assembleDebug
python verify-apk.py app/build/outputs/apk/debug/app-debug.apk
```

On Windows use `gradlew.bat` instead of `./gradlew`. Debug APKs have the separate
ID `io.github.djtomato.speakirpg.mobile.debug` and are not release updates.
Release builds without signing environment variables produce an unsigned APK;
the distribution workflow explicitly requires signing and verifies the output.

## One-time release signing setup

From the repository root, with JDK 17 on PATH or `JAVA_HOME` set:

```sh
python mobileclient/create-signing-key.py
```

This creates a new RSA signing identity in `mobileclient/.signing/release.p12`
and a `github-secrets.env` file containing the four repository secrets below.
The script refuses to overwrite existing signing material. Both files are
ignored by Git; securely back them up together before distributing the first APK.
Do not generate a replacement key for later releases.
If `.signing/` already contains these files, skip key generation and upload the
existing secrets file instead.

```sh
gh secret set --repo DJTOMATO/SpeakiRPG --env-file mobileclient/.signing/github-secrets.env
```

Alternatively, add these under GitHub **Settings → Secrets and variables →
Actions → Repository secrets** using the generated file:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Never paste the contents into an issue, commit, build log, or chat. Do not put a
keystore or its password into source control.

## GitHub Actions and updates

`.github/workflows/build-mobile.yml` checks pull requests using a test APK;
pushes to main, version tags, and manual runs produce the signed
**SpeakiRPG-Android** artifact. Download its APK and install it normally. The
workflow does not automatically publish a GitHub release.

Release builds fail with a named missing-secret error until the one-time signing
setup is complete. Signing is never attempted with pull-request code. The
temporary keystore is deleted after signing and is never uploaded as an artifact.

Each workflow run uses `versionCode = 100000 + GITHUB_RUN_NUMBER`. Keep this
workflow's run-number sequence; if replacing the workflow, choose an offset
above the highest distributed code. Local builds default to code 1; set
`ANDROID_VERSION_CODE` above the installed release to test a local update.
Signed local builds also need `ANDROID_KEYSTORE_PATH`,
`ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`.

For an upgrade to retain data, preserve the application ID, signing key, and
WebView storage configuration, and increase the version code. The wrapper never
calls `clearCache`, `clearHistory`, `deleteAllData`, or cookie deletion on startup.

## Device acceptance checklist

Automated checks cover bootstrap exports, translation completeness, origin
restrictions, APK payload consistency and Android lint. A real-device check is
still needed for provider-dependent behavior:

1. Install the signed APK; confirm game login, mobile controls and mod UI load.
2. Log in and change a setting. Rotate, background/resume and restart the app;
   confirm the same account/settings remain.
3. Export and reimport settings, including cancellation of both file pickers.
4. Check keyboard input, external links, fullscreen cinema/video, and both
   microphone permission acceptance and denial.
5. Disconnect the network at startup; reconnect and use the retry button.
6. Build with the same key and a greater `ANDROID_VERSION_CODE`. Install with
   `adb install -r path/to/new.apk`, then confirm account/settings remain without
   uninstalling. Verify that the independently installed retired client is unaffected.

Reference: [Android app update requirements](https://developer.android.com/google/play/app-updates)
and [document-start injection](https://developer.android.com/reference/androidx/webkit/WebViewCompat#addDocumentStartJavaScript(android.webkit.WebView,java.lang.String,java.util.Set)).
