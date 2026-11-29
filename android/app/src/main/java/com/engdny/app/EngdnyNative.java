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

/* Picks ONE contact through the system picker. Needs no READ_CONTACTS permission:
   the system grants temporary access to the single chosen entry only. */
@CapacitorPlugin(name = "EngdnyNative")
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
}
