import { AppState, Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';

import { supabase } from '../lib/supabase';
import { actualizarImagenDelDia, type OpcionesActualizacion } from './imagen-del-dia';
import { WIDGETS_ESCUELA, WidgetEscuela } from './widget-escuela';

let actualizando = false;

export async function actualizarWidgets(opciones: OpcionesActualizacion = {}) {
  if (Platform.OS !== 'android' || actualizando) return;
  actualizando = true;
  try {
    const imagen = await actualizarImagenDelDia(opciones);
    for (const nombre of Object.values(WIDGETS_ESCUELA)) {
      await requestWidgetUpdate({
        widgetName: nombre,
        renderWidget: (info) => (
          <WidgetEscuela nombre={nombre} ancho={info.width} alto={info.height} imagen={imagen} />
        ),
      });
    }
  } catch {
  } finally {
    actualizando = false;
  }
}

export function iniciarSincronizacionWidgets() {
  if (Platform.OS !== 'android') return;

  if (AppState.currentState === 'active') {
    void actualizarWidgets();
  }

  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') void actualizarWidgets();
  });

  supabase.auth.onAuthStateChange((evento) => {
    if (evento === 'SIGNED_IN') void actualizarWidgets({ forzar: true });
  });
}
