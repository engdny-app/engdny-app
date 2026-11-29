package com.engdny.app;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(EngdnyNative.class);
    super.onCreate(savedInstanceState);
    if (getBridge() != null && getBridge().getWebView() != null) {
      WebSettings s = getBridge().getWebView().getSettings();
      s.setTextZoom(100);
      s.setSupportZoom(false);
      s.setBuiltInZoomControls(false);
      s.setDisplayZoomControls(false);
      getBridge().getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER);
      getBridge().getWebView().setLongClickable(false);
      getBridge().getWebView().setHapticFeedbackEnabled(false);
    }
  }
}
