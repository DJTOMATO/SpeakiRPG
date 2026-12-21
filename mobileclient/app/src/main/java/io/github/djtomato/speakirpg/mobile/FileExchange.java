package io.github.djtomato.speakirpg.mobile;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.widget.Toast;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** User-selected document imports and exports; no shared-storage permission. */
final class FileExchange {
    private static final int OPEN_DOCUMENT = 140;
    private static final int SAVE_DOCUMENT = 141;
    private final Activity activity;
    private final ExecutorService writer = Executors.newSingleThreadExecutor();
    private ValueCallback<Uri[]> selection;
    private byte[] pendingExport;

    FileExchange(Activity activity) {
        this.activity = activity;
    }

    boolean choose(ValueCallback<Uri[]> callback, WebChromeClient.FileChooserParams options) {
        if (selection != null) selection.onReceiveValue(null);
        selection = callback;
        try {
            activity.startActivityForResult(options.createIntent(), OPEN_DOCUMENT);
        } catch (ActivityNotFoundException | SecurityException error) {
            selection = null;
            callback.onReceiveValue(null);
            reportFailure();
        }
        return true;
    }

    void receive(String message) {
        if (message == null || message.length() > BrowserPolicy.MAX_EXPORT_BYTES * 4 / 3 + 1024) {
            reportFailure();
            return;
        }
        try {
            JSONObject request = new JSONObject(message);
            if (!"save".equals(request.optString("action")) || pendingExport != null) {
                reportFailure();
                return;
            }
            String encoded = request.getString("data");
            int comma = encoded.indexOf(',');
            if (!encoded.startsWith("data:") || comma < 0
                    || !encoded.substring(0, comma).endsWith(";base64")) {
                reportFailure();
                return;
            }
            String mime = encoded.substring(5, comma - 7);
            if (!mime.matches("[a-zA-Z0-9.+-]+/[a-zA-Z0-9.+-]+")) mime = "application/octet-stream";
            byte[] bytes = Base64.decode(encoded.substring(comma + 1), Base64.DEFAULT);
            if (bytes.length > BrowserPolicy.MAX_EXPORT_BYTES) {
                reportFailure();
                return;
            }
            Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mime)
                    .putExtra(Intent.EXTRA_TITLE, BrowserPolicy.exportName(request.optString("name")));
            pendingExport = bytes;
            activity.startActivityForResult(save, SAVE_DOCUMENT);
        } catch (JSONException | IllegalArgumentException | ActivityNotFoundException | SecurityException error) {
            pendingExport = null;
            reportFailure();
        }
    }

    boolean onResult(int request, int result, Intent data) {
        if (request == OPEN_DOCUMENT) {
            ValueCallback<Uri[]> callback = selection;
            selection = null;
            if (callback != null) {
                Uri[] candidates = WebChromeClient.FileChooserParams.parseResult(result, data);
                // Never allow a third-party picker to expose app-private file:// paths.
                Uri[] documents = candidates == null ? null : Arrays.stream(candidates)
                        .filter(uri -> uri != null && "content".equals(uri.getScheme()))
                        .toArray(Uri[]::new);
                callback.onReceiveValue(documents == null || documents.length == 0 ? null : documents);
            }
            return true;
        }
        if (request != SAVE_DOCUMENT) return false;
        byte[] bytes = pendingExport;
        pendingExport = null;
        Uri destination = data == null ? null : data.getData();
        if (result != Activity.RESULT_OK || bytes == null || destination == null) return true;
        if (!"content".equals(destination.getScheme())) {
            reportFailure();
            return true;
        }
        writer.execute(() -> {
            try (OutputStream output = activity.getContentResolver().openOutputStream(destination, "wt")) {
                if (output == null) throw new IOException("Document provider returned no stream");
                output.write(bytes);
            } catch (IOException | SecurityException error) {
                activity.runOnUiThread(this::reportFailure);
            }
        });
        return true;
    }

    void close() {
        if (selection != null) selection.onReceiveValue(null);
        selection = null;
        pendingExport = null;
        writer.shutdown();
    }

    private void reportFailure() {
        if (!activity.isDestroyed()) {
            Toast.makeText(activity, R.string.mobile_file_error, Toast.LENGTH_LONG).show();
        }
    }
}
