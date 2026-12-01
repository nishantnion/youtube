package com.mahiyacafe.birthdayclub;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(0xFF123B25);
        getWindow().setNavigationBarColor(0xFF123B25);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String u = request.getUrl().toString();
                if (u.startsWith("file:///android_asset/")) return false;
                openExternal(u, null);
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/www/index.html");
        Scheduler.scheduleDaily(this);
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshPage();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        refreshPage();
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    private void refreshPage() {
        if (web != null) web.evaluateJavascript("window.refresh && window.refresh()", null);
    }

    void openExternal(String url, String pkg) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        if (pkg != null && !pkg.isEmpty()) {
            i.setPackage(pkg);
            try { startActivity(i); return; } catch (ActivityNotFoundException ignored) { i.setPackage(null); }
        }
        try { startActivity(i); } catch (ActivityNotFoundException ignored) { }
    }

    /** Methods callable from the web page as window.Android.* */
    class Bridge {
        @JavascriptInterface
        public String birthdays(int days) {
            return CalendarReader.read(MainActivity.this, days).toString();
        }

        @JavascriptInterface
        public void askPermissions() {
            runOnUiThread(() -> {
                List<String> p = new ArrayList<>();
                p.add(Manifest.permission.READ_CALENDAR);
                if (Build.VERSION.SDK_INT >= 33) p.add(Manifest.permission.POST_NOTIFICATIONS);
                MainActivity.this.requestPermissions(p.toArray(new String[0]), 7);
            });
        }

        @JavascriptInterface
        public void open(String url, String pkg) {
            runOnUiThread(() -> openExternal(url, pkg));
        }

        @JavascriptInterface
        public void share(String text, String pkg) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, text);
                if (pkg != null && !pkg.isEmpty()) {
                    i.setPackage(pkg);
                    try { startActivity(i); return; } catch (ActivityNotFoundException ignored) { i.setPackage(null); }
                }
                startActivity(Intent.createChooser(i, "Share"));
            });
        }

        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("MCC", text));
        }

        @JavascriptInterface
        public String asset(String name) {
            try (InputStream in = getAssets().open(name)) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                return out.toString(StandardCharsets.UTF_8.name());
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public int getHour() { return Scheduler.hour(MainActivity.this); }

        @JavascriptInterface
        public void setHour(int h) { Scheduler.setHour(MainActivity.this, h); }

        @JavascriptInterface
        public void testNotification() { BirthdayReceiver.notifyToday(MainActivity.this, true); }

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
            catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public boolean installed(String pkg) {
            try { getPackageManager().getPackageInfo(pkg, 0); return true; }
            catch (Exception e) { return false; }
        }
    }
}
