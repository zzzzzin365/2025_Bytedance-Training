package com.example.lynxhybridapp;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private ChatBridge chatBridge;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        try {
            // 初始化 WebView
            webView = new WebView(this);
            setContentView(webView);

            // 配置 WebView
            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true); // 允许 LocalStorage
            settings.setAllowFileAccess(true);
            settings.setMediaPlaybackRequiresUserGesture(false); // 允许自动播放音视频

            // 注入 Native Bridge
            chatBridge = new ChatBridge(this);
            webView.addJavascriptInterface(chatBridge, "ChatBridge");

            // 设置 WebChromeClient 以处理权限请求 (麦克风/摄像头)
            webView.setWebChromeClient(new WebChromeClient() {
                @Override
                public void onPermissionRequest(final PermissionRequest request) {
                    runOnUiThread(() -> request.grant(request.getResources()));
                }
            });
            
            webView.setWebViewClient(new WebViewClient());

            // 加载页面 (连接到宿主机的 Server)
            // 注意：模拟器访问宿主机用 10.0.2.2
            String url = "http://10.0.2.2:3000";
            webView.loadUrl(url);
            
            Toast.makeText(this, "正在连接服务器...", Toast.LENGTH_SHORT).show();

        } catch (Exception e) {
            e.printStackTrace();
            Toast.makeText(this, "启动出错: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    public WebView getWebView() {
        return webView;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        // 处理文件选择结果
        if (chatBridge != null && resultCode == RESULT_OK) {
            chatBridge.handleFilePickerResult(requestCode, data, this);
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
