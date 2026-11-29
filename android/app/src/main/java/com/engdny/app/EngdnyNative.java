package com.engdny.app;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.PermissionState;
import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.telephony.SmsManager;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;
import org.json.JSONArray;

/* Picks ONE contact through the system picker. Needs no READ_CONTACTS permission:
   the system grants temporary access to the single chosen entry only. */
@CapacitorPlugin(name = "EngdnyNative", permissions = { @Permission(strings = { Manifest.permission.SEND_SMS }, alias = "sms") })
public class EngdnyNative extends Plugin {
  @PluginMethod
  public void pickContact(PluginCall call) {
    Intent i = new Intent(Intent.ACTION_PICK, ContactsContract.CommonDataKinds.Phone.CONTENT_URI);
    try {
      startActivityForResult(call, i, "pickResult");
    } catch (Exception e) {
      call.reject("no-picker");
    }
  }

  @ActivityCallback
  private void pickResult(PluginCall call, ActivityResult result) {
    if (call == null) return;
    if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
      JSObject o = new JSObject();
      o.put("cancelled", true);
      call.resolve(o);
      return;
    }
    Uri u = result.getData().getData();
    Cursor c = null;
    try {
      c = getContext().getContentResolver().query(u, new String[] {
        ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
        ContactsContract.CommonDataKinds.Phone.NUMBER }, null, null, null);
      JSObject o = new JSObject();
      if (c != null && c.moveToFirst()) {
        o.put("name", c.getString(0));
        o.put("phone", c.getString(1));
      } else {
        o.put("cancelled", true);
      }
      call.resolve(o);
    } catch (Exception e) {
      call.reject("read-failed");
    } finally {
      if (c != null) c.close();
    }
  }

  private boolean smsGranted() {
    return ContextCompat.checkSelfPermission(getContext(), Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED;
  }

  @PluginMethod
  public void smsStatus(PluginCall call) {
    JSObject o = new JSObject();
    o.put("granted", smsGranted());
    call.resolve(o);
  }

  @PluginMethod
  public void requestSms(PluginCall call) {
    if (smsGranted()) { smsStatus(call); return; }
    requestPermissionForAlias("sms", call, "smsCb");
  }

  @PermissionCallback
  private void smsCb(PluginCall call) {
    smsStatus(call);
  }

  @PluginMethod
  public void openSettings(PluginCall call) {
    try {
      Intent i = new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(i);
      call.resolve();
    } catch (Exception e) { call.reject("no-settings"); }
  }

  /* Sends the SOS text to the given numbers. Never used for emergency service numbers: the web layer only passes the user's own contacts. */
  @PluginMethod
  public void sendSms(PluginCall call) {
    if (!smsGranted()) { call.reject("no-permission"); return; }
    try {
      JSONArray nums = call.getArray("numbers");
      String body = call.getString("body", "");
      if (nums == null || nums.length() == 0 || body.length() == 0) { call.reject("bad-args"); return; }
      SmsManager sm = Build.VERSION.SDK_INT >= 31 ? getContext().getSystemService(SmsManager.class) : SmsManager.getDefault();
      ArrayList<String> parts = sm.divideMessage(body);
      int sent = 0;
      for (int k = 0; k < nums.length() && k < 10; k++) {
        String n = nums.getString(k).replaceAll("[^0-9+]", "");
        if (n.length() < 5) continue;
        sm.sendMultipartTextMessage(n, null, parts, null, null);
        sent++;
      }
      JSObject o = new JSObject();
      o.put("sent", sent);
      call.resolve(o);
    } catch (Exception e) { call.reject("send-failed"); }
  }
}
