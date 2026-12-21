package io.github.djtomato.speakirpg.mobile;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public final class ShellActivity extends Activity {
    private static final int MICROPHONE_PERMISSION = 142;
    private FrameLayout surface;
    private WebView browser;
    private ProgressBar loading;
    private View problem;
    private View video;
    private WebChromeClient.CustomViewCallback videoCallback;
    private PermissionRequest microphone;
    private FileExchange files;
    private final java.util.Set<WebView> popups = new java.util.HashSet<>();
    private boolean pageFailed;
    private boolean stopped;

    @Override public void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        surface = new FrameLayout(this);
        surface.setBackgroundColor(Color.rgb(23, 25, 35));
        setContentView(surface);
        // Insets resize the game for the keyboard and keep controls out of cutouts.
        surface.setOnApplyWindowInsetsListener((view, insets) -> {
            int left = insets.getSystemWindowInsetLeft();
            int right = insets.getSystemWindowInsetRight();
            int top = insets.getSystemWindowInsetTop();
            int bottom = insets.getSystemWindowInsetBottom();
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                left = safe.left; top = safe.top; right = safe.right; bottom = safe.bottom;
            } else if (Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null) {
                left = Math.max(left, insets.getDisplayCutout().getSafeInsetLeft());
                right = Math.max(right, insets.getDisplayCutout().getSafeInsetRight());
            }
            view.setPadding(left, top, right, bottom);
            return insets;
        });
        files = new FileExchange(this);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::navigateBack);
        }
        openGame();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void openGame() {
        hideVideo();
        if (problem != null) surface.removeView(problem);
        problem = null;
        if (loading != null) surface.removeView(loading);
        if (browser != null) {
            surface.removeView(browser);
            browser.destroy();
        }
        browser = new WebView(this);
        browser.setBackgroundColor(Color.rgb(23, 25, 35));
        surface.addView(browser, new FrameLayout.LayoutParams(-1, -1));
        loading = new ProgressBar(this);
        surface.addView(loading, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
        pageFailed = false;

        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportMultipleWindows(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " SpeakiMobile/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(browser, true);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        browser.setWebViewClient(new PageNavigation());
        browser.setWebChromeClient(new BrowserChrome());
        browser.setDownloadListener((url, agent, disposition, mime, length) -> openExternal(url));

        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
                && WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            try {
                WebViewCompat.addWebMessageListener(browser, "SpeakiFiles",
                        Collections.singleton(BrowserPolicy.GAME_ORIGIN),
                        (view, message, origin, mainFrame, reply) -> {
                            if (mainFrame && BrowserPolicy.isGame(origin.toString())
                                    && BrowserPolicy.isGame(view.getUrl())) files.receive(message.getData());
                        });
                String startup = "if (window === window.top) {\n" + asset("wrapper.js")
                        + "\n" + asset("injects.js") + "\n}";
                WebViewCompat.addDocumentStartJavaScript(browser, startup,
                        Collections.singleton(BrowserPolicy.GAME_ORIGIN));
                browser.loadUrl(BrowserPolicy.GAME_URL);
            } catch (IOException error) {
                showProblem(R.string.mobile_load_error);
            }
        } else {
            showProblem(R.string.mobile_update_webview);
        }
    }

    private String asset(String name) throws IOException {
        try (InputStream input = getAssets().open(name);
             java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int count;
            while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            return output.toString(StandardCharsets.UTF_8.name());
        }
    }

    private void showProblem(int message) {
        pageFailed = true;
        loading.setVisibility(View.GONE);
        if (problem != null) surface.removeView(problem);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setBackgroundColor(Color.rgb(23, 25, 35));
        int gap = (int) (24 * getResources().getDisplayMetrics().density);
        panel.setPadding(gap, gap, gap, gap);
        TextView label = new TextView(this);
        label.setText(message);
        label.setGravity(Gravity.CENTER);
        label.setTextColor(Color.WHITE);
        label.setTextSize(18);
        panel.addView(label);
        Button retry = new Button(this);
        retry.setText(R.string.mobile_retry);
        retry.setOnClickListener(view -> openGame());
        panel.addView(retry);
        if (message == R.string.mobile_update_webview) {
            Button update = new Button(this);
            update.setText(R.string.mobile_open_webview);
            update.setOnClickListener(view -> openExternal(
                    "https://play.google.com/store/apps/details?id=com.google.android.webview"));
            panel.addView(update);
        }
        problem = panel;
        surface.addView(panel, new FrameLayout.LayoutParams(-1, -1));
    }

    private void openExternal(String url) {
        if (!BrowserPolicy.isExternalLink(url)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException | SecurityException error) {
            Toast.makeText(this, R.string.mobile_link_error, Toast.LENGTH_LONG).show();
        }
    }

    private void hideVideo() {
        if (video == null) return;
        surface.removeView(video);
        video = null;
        browser.setVisibility(View.VISIBLE);
        WebChromeClient.CustomViewCallback callback = videoCallback;
        videoCallback = null;
        if (callback != null) callback.onCustomViewHidden();
        hideBars();
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.systemBars());
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    private void navigateBack() {
        if (video != null) hideVideo();
        else if (browser != null && browser.canGoBack()) browser.goBack();
        else moveTaskToBack(true);
    }

    // API 33+ uses the platform dispatcher registered in onCreate. This override
    // is retained solely for Android 8-12, which have no OnBackInvokedDispatcher.
    @SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() { navigateBack(); }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) hideBars();
    }

    @Override protected void onResume() {
        super.onResume();
        stopped = false;
        if (browser != null) {
            browser.onResume();
            browser.resumeTimers();
        }
        hideBars();
    }

    @Override protected void onStop() {
        stopped = true;
        cancelMicrophone();
        if (browser != null) {
            browser.onPause();
            browser.pauseTimers();
        }
        CookieManager.getInstance().flush();
        super.onStop();
    }

    @Override protected void onDestroy() {
        cancelMicrophone();
        hideVideo();
        files.close();
        for (WebView popup : new java.util.ArrayList<>(popups)) disposePopup(popup);
        if (browser != null) {
            surface.removeView(browser);
            browser.destroy();
            browser = null;
        }
        super.onDestroy();
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        if (!files.onResult(request, result, data)) super.onActivityResult(request, result, data);
    }

    private void cancelMicrophone() {
        if (microphone != null) microphone.deny();
        microphone = null;
    }

    private void disposePopup(WebView popup) {
        if (popups.remove(popup)) popup.destroy();
    }

    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(request, permissions, grants);
        if (request != MICROPHONE_PERMISSION || microphone == null) return;
        PermissionRequest pending = microphone;
        microphone = null;
        if (grants.length > 0 && grants[0] == PackageManager.PERMISSION_GRANTED && !stopped
                && BrowserPolicy.isGame(browser.getUrl())) {
            pending.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
        } else pending.deny();
    }

    private final class PageNavigation extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (!request.isForMainFrame()) return false;
            if (BrowserPolicy.isGame(request.getUrl().toString())) return false;
            if (request.hasGesture()) openExternal(request.getUrl().toString());
            return true;
        }

        @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
            cancelMicrophone();
            loading.setVisibility(View.VISIBLE);
        }

        @Override public void onPageFinished(WebView view, String url) {
            loading.setVisibility(View.GONE);
            if (!pageFailed) CookieManager.getInstance().flush();
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame()) showProblem(R.string.mobile_load_error);
        }

        @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
            if (request.isForMainFrame()) showProblem(R.string.mobile_load_error);
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            cancelMicrophone();
            hideVideo();
            surface.removeView(view);
            view.destroy();
            browser = null;
            showProblem(R.string.mobile_load_error);
            return true;
        }
    }

    private final class BrowserChrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            return files.choose(callback, params);
        }

        @Override public void onPermissionRequest(PermissionRequest request) {
            cancelMicrophone();
            boolean audio = java.util.Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE);
            if (!audio || stopped || !BrowserPolicy.isGame(request.getOrigin().toString())
                    || !BrowserPolicy.isGame(browser.getUrl())) {
                request.deny();
            } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                request.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
            } else {
                microphone = request;
                requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, MICROPHONE_PERMISSION);
            }
        }

        @Override public void onPermissionRequestCanceled(PermissionRequest request) {
            if (microphone == request) microphone = null;
        }

        @Override public void onShowCustomView(View view, CustomViewCallback callback) {
            if (video != null) { callback.onCustomViewHidden(); return; }
            video = view;
            videoCallback = callback;
            browser.setVisibility(View.INVISIBLE);
            surface.addView(view, new FrameLayout.LayoutParams(-1, -1));
            hideBars();
        }

        @Override public void onHideCustomView() { hideVideo(); }

        @Override public boolean onCreateWindow(WebView view, boolean dialog, boolean gesture, Message result) {
            if (!gesture) return false;
            // Resolve target=_blank in a temporary, script-disabled view; keep the game intact.
            WebView popup = new WebView(ShellActivity.this);
            popups.add(popup);
            popup.postDelayed(() -> disposePopup(popup), 30000);
            popup.setWebViewClient(new WebViewClient() {
                private boolean dispatched;
                private void dispatch(String url) {
                    if ("about:blank".equals(url) || dispatched) return;
                    dispatched = true;
                    openExternal(url);
                    popup.post(() -> disposePopup(popup));
                }
                @Override public boolean shouldOverrideUrlLoading(WebView ignored, WebResourceRequest request) {
                    dispatch(request.getUrl().toString());
                    return true;
                }
                @Override public void onPageStarted(WebView ignored, String url, android.graphics.Bitmap icon) {
                    popup.stopLoading();
                    dispatch(url);
                }
                @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                    disposePopup(view);
                    return true;
                }
            });
            ((WebView.WebViewTransport) result.obj).setWebView(popup);
            result.sendToTarget();
            return true;
        }
    }
}
