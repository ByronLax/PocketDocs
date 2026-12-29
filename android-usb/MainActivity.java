package com.pocketdocs.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private OnBackPressedCallback backCallback;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PocketUsbPrinterPlugin.class);
        registerPlugin(PocketFileSaverPlugin.class);
        super.onCreate(savedInstanceState);

        backCallback = new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView wv = (getBridge() != null) ? getBridge().getWebView() : null;
                if (wv == null) {
                    exitOrMinimize();
                    return;
                }
                wv.evaluateJavascript(
                    "(function(){try{return typeof window._handleAndroidBack==='function'?!!window._handleAndroidBack():false;}catch(e){return false;}})()",
                    value -> {
                        if (!"true".equals(value)) {
                            exitOrMinimize();
                        }
                    }
                );
            }
        };
        getOnBackPressedDispatcher().addCallback(this, backCallback);
    }

    @Override
    public void onResume() {
        super.onResume();
        if (backCallback != null) {
            backCallback.setEnabled(true);
        }
    }

    private void exitOrMinimize() {
        if (backCallback != null) {
            backCallback.setEnabled(false);
        }
        getOnBackPressedDispatcher().onBackPressed();
    }
}

