package br.com.hivisson.montagemguiada;

import android.util.DisplayMetrics;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "PhysicalDisplay")
public class PhysicalDisplayPlugin extends Plugin {
    @PluginMethod
    public void getMetrics(PluginCall call) {
        DisplayMetrics metrics = getContext().getResources().getDisplayMetrics();
        JSObject result = new JSObject();
        result.put("horizontalDpi", (double) metrics.xdpi);
        call.resolve(result);
    }
}
