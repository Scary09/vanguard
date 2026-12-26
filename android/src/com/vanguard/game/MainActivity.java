package com.vanguard.game;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** The game is a web page inside the app. Every file it asks for comes out of the .apk, never from the internet. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
    private static final int OPEN = 1, SAVE = 2;
    private WebView web;
    private ValueCallback<Uri[]> picking;
    private String saving;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(4, 6, 10));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(true);
        web.setOnLongClickListener(v -> true); // holding a control never opens a text menu
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // the save lives here
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setWebViewClient(new Files());
        web.setWebChromeClient(new Picker());
        web.addJavascriptInterface(new Bridge(), "VanguardApp");
        setContentView(web);
        full();
        web.loadUrl(HOME);
    }

    @SuppressWarnings("deprecation")
    private void full() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on) full(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); } // the page sees itself hidden: it pauses and goes quiet
    @Override protected void onResume() { super.onResume(); web.onResume(); full(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.vgBack ? vgBack() : false", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == OPEN && picking != null) { picking.onReceiveValue(u == null ? null : new Uri[] { u }); picking = null; }
        if (code == SAVE && saving != null) {
            String how = "none";
            if (u != null) try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(saving.getBytes(StandardCharsets.UTF_8)); how = "ok"; } catch (Exception e) { how = "bad"; }
            saving = null;
            web.evaluateJavascript("window.vgSaved && vgSaved('" + how + "')", null);
        }
    }

    private class Bridge {
        @JavascriptInterface public void save(String name, String text) {
            runOnUiThread(() -> {
                saving = text;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
                } catch (Exception e) { saving = null; web.evaluateJavascript("window.vgSaved && vgSaved('bad')", null); }
            });
        }
    }

    private class Picker extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (picking != null) picking.onReceiveValue(null);
            picking = cb;
            try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN); return true; }
            catch (Exception e) { picking = null; return false; }
        }
    }

    private class Files extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; } // out of memory: start again instead of closing

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = u.getPath() == null || u.getPath().equals("/") ? "/index.html" : u.getPath();
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-cache");
            try {
                InputStream in = getAssets().open("www" + path);
                String range = null;
                for (Map.Entry<String, String> e : r.getRequestHeaders().entrySet()) if (e.getKey().equalsIgnoreCase("Range")) range = e.getValue();
                h.put("Accept-Ranges", "bytes");
                if (range != null && range.matches("bytes=\\d+-\\d*")) { // songs are read in pieces. The page skips to the start of the piece itself
                    long all = in.available();
                    String[] q = range.substring(6).split("-");
                    long from = Long.parseLong(q[0]), to = q.length > 1 ? Math.min(all - 1, Long.parseLong(q[1])) : all - 1;
                    h.put("Content-Range", "bytes " + from + "-" + to + "/" + all);
                    return new WebResourceResponse(mime(path), null, 206, "Partial Content", h, in);
                }
                return new WebResourceResponse(mime(path), text(path) ? "utf-8" : null, 200, "OK", h, in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
            }
        }
    }

    private static boolean text(String p) { return p.endsWith(".html") || p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".json") || p.endsWith(".svg"); }

    private static String mime(String p) {
        switch (p.substring(p.lastIndexOf('.') + 1).toLowerCase()) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "woff2": return "font/woff2";
            case "mp3": return "audio/mpeg";
            case "aac": return "audio/aac";
            case "ogg": return "audio/ogg";
            case "m4a": return "audio/mp4";
            case "wav": return "audio/wav";
            default: return "application/octet-stream";
        }
    }
}
