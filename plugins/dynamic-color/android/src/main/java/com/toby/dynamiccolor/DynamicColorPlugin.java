package com.toby.dynamiccolor;

import android.content.res.Configuration;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Exposes the system Material You palette (derived from the wallpaper on Android 12+) to the web app. */
@CapacitorPlugin(name = "DynamicColor")
public class DynamicColorPlugin extends Plugin {

    @PluginMethod
    public void get(PluginCall call) {
        JSObject r = new JSObject();
        int night = getContext().getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        r.put("dark", night == Configuration.UI_MODE_NIGHT_YES);
        boolean supported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S;
        r.put("supported", supported);
        if (supported) {
            r.put("accent1", hex(android.R.color.system_accent1_500));
            r.put("accent2", hex(android.R.color.system_accent2_500));
            r.put("accent3", hex(android.R.color.system_accent3_500));
            r.put("neutral1", hex(android.R.color.system_neutral1_500));
        }
        call.resolve(r);
    }

    private String hex(int resId) {
        return String.format("#%06x", getContext().getColor(resId) & 0xFFFFFF);
    }
}
