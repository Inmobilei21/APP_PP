package es.propymesasesores.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(CompartidoPlugin.class);   // PDF recibidos desde «Compartir»
        super.onCreate(savedInstanceState);
    }
}
