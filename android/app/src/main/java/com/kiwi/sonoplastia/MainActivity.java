package com.kiwi.sonoplastia;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;

// O app abre o jogo do site (sempre a versão mais nova). Sem internet, oferece jogar a cópia
// que vem dentro do app, servida no MESMO endereço do site (assim o progresso salvo é o mesmo).
public class MainActivity extends Activity {
    private static final String URL = "https://kiwimatadordeonapintadaeno.github.io/SONOPLASTIA/";
    private static final String THREE = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    private WebView web;
    private volatile boolean offline = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#07080f"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // progresso salvo (localStorage)
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " SonoplastiaApp");
        web.addJavascriptInterface(new Ponte(), "App");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame() && !offline) mostraOffline();
            }
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                if (!offline) return null;
                String u = req.getUrl().toString();
                if (u.startsWith(THREE)) return doApp("jogo/three.min.js");
                if (u.startsWith(URL)) {
                    String p = Uri.parse(u).getPath();                       // /SONOPLASTIA/js/x.js
                    p = p.substring(Math.min(p.length(), "/SONOPLASTIA/".length()));
                    if (p.isEmpty() || p.endsWith("/")) p += "index.html";
                    return doApp("jogo/" + p);
                }
                return null;
            }
        });
        setContentView(web);
        telaCheia();
        web.loadUrl(URL);
    }

    private WebResourceResponse doApp(String caminho) {
        try {
            InputStream in = getAssets().open(caminho);
            String m = caminho.endsWith(".html") ? "text/html" : caminho.endsWith(".js") ? "application/javascript"
                : caminho.endsWith(".css") ? "text/css" : caminho.endsWith(".svg") ? "image/svg+xml"
                : caminho.endsWith(".png") ? "image/png" : caminho.endsWith(".webp") ? "image/webp"
                : caminho.endsWith(".json") ? "application/json" : "application/octet-stream";
            return new WebResourceResponse(m, "utf-8", in);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", java.util.Collections.emptyMap(), null);
        }
    }

    private void mostraOffline() {
        String h = "<!DOCTYPE html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'><style>"
            + "body{margin:0;height:100vh;background:#07080f;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center}"
            + ".c{width:min(420px,90vw);background:linear-gradient(#1e1b4b,#111027);border:2px solid #818cf8;border-radius:18px;padding:18px 20px;text-align:center;box-shadow:0 12px 40px #000a}"
            + ".i{font-size:40px}p{font-size:16px;line-height:1.4;margin:8px 0 16px}"
            + "button{display:block;width:100%;margin:8px 0;padding:12px;border:0;border-radius:12px;font:800 16px system-ui;color:#fff}"
            + ".a{background:#4f46e5}.b{background:#16a34a}.s{background:#ffffff1f;color:#fca5a5;margin-top:16px}"
            + "</style></head><body><div class='c'><div class='i'>📡</div>"
            + "<p>Você está offline. Atualizações do jogo podem não estar instaladas.</p>"
            + "<button class='a' onclick='App.tentar()'>🔄 Tentar novamente</button>"
            + "<button class='b' onclick='App.offline()'>▶ Continuar offline</button>"
            + "<button class='s' onclick='App.sair()'>🚪 Sair</button>"
            + "</div></body></html>";
        web.loadDataWithBaseURL("https://app.sonoplastia/", h, "text/html", "utf-8", null);
    }

    // chamado pelo jogo (botão Sair do menu) e pelo pop-up de offline
    private class Ponte {
        @JavascriptInterface public void sair() { runOnUiThread(() -> finishAndRemoveTask()); }
        @JavascriptInterface public void tentar() { runOnUiThread(() -> { offline = false; web.loadUrl(URL); }); }
        @JavascriptInterface public void offline() { runOnUiThread(() -> { offline = true; web.loadUrl(URL); }); }
        @JavascriptInterface public boolean estaOffline() { return offline; }
    }

    private void telaCheia() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) telaCheia(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); web.evaluateJavascript("try{window.ctxAudio&&ctxAudio.suspend()}catch(e){}", null); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    // o botão voltar do celular vira o "Esc" do jogo (não fecha o app sem querer)
    @Override public void onBackPressed() {
        web.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))", null);
    }
}
