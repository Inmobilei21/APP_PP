package es.propymesasesores.app;

import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * PDF y fotos que llegan a la app desde «Compartir» o «Abrir con» de otra app (WhatsApp, correo, Archivos…).
 * Se copian a la caché de la app y la web los recoge con pendientes() (y el aviso «recibido»),
 * para mostrarlos en «Enviar documentación».
 */
@CapacitorPlugin(name = "Compartido")
public class CompartidoPlugin extends Plugin {
    private final List<JSObject> pendientes = new ArrayList<>();

    @Override
    public void load() {
        Intent intent = getActivity().getIntent();
        if (recibir(intent)) getActivity().setIntent(new Intent(Intent.ACTION_MAIN));
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (recibir(intent)) notifyListeners("recibido", new JSObject(), true);
    }

    @PluginMethod
    public void pendientes(PluginCall call) {
        JSArray lista = new JSArray();
        synchronized (pendientes) {
            for (JSObject archivo : pendientes) lista.put(archivo);
            pendientes.clear();
        }
        JSObject ret = new JSObject();
        ret.put("archivos", lista);
        call.resolve(ret);
    }

    private boolean recibir(Intent intent) {
        if (intent == null || intent.getAction() == null) return false;
        List<Uri> uris = new ArrayList<>();
        String action = intent.getAction();
        if (Intent.ACTION_SEND.equals(action)) {
            Uri uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (uri != null) uris.add(uri);
        } else if (Intent.ACTION_SEND_MULTIPLE.equals(action)) {
            ArrayList<Uri> lista = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (lista != null) uris.addAll(lista);
        } else if (Intent.ACTION_VIEW.equals(action) && intent.getData() != null) {
            uris.add(intent.getData());
        }
        boolean alguno = false;
        for (Uri uri : uris) {
            JSObject archivo = copiar(uri);
            if (archivo != null) { synchronized (pendientes) { pendientes.add(archivo); } alguno = true; }
        }
        return alguno;
    }

    private JSObject copiar(Uri uri) {
        String tipoUri = getContext().getContentResolver().getType(uri);
        String nombre = tipoUri != null && tipoUri.startsWith("image/") ? "foto" : "documento.pdf";
        try (Cursor c = getContext().getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) nombre = c.getString(0);
        } catch (Exception ignored) {}
        nombre = nombre.replaceAll("[\\\\/:*?\"<>|]", "_");
        String tipo = tipoUri;
        File carpeta = new File(getContext().getCacheDir(), "compartidos/" + System.currentTimeMillis());
        if (!carpeta.mkdirs() && !carpeta.isDirectory()) return null;
        File destino = new File(carpeta, nombre);
        try (InputStream in = getContext().getContentResolver().openInputStream(uri); OutputStream out = new FileOutputStream(destino)) {
            if (in == null) return null;
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        } catch (Exception e) {
            return null;
        }
        JSObject archivo = new JSObject();
        archivo.put("path", Uri.fromFile(destino).toString());
        archivo.put("name", nombre);
        archivo.put("type", tipo != null ? tipo : "application/pdf");
        archivo.put("size", destino.length());
        return archivo;
    }
}
