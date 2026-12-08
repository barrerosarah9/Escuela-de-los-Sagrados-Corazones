import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { actualizarImagenDelDia, leerImagenGuardada } from './imagen-del-dia';
import { esWidgetEscuela, WidgetEscuela } from './widget-escuela';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetInfo, widgetAction, renderWidget } = props;

  if (!esWidgetEscuela(widgetInfo.widgetName)) {
    return;
  }

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE': {
      renderWidget(
        <WidgetEscuela
          nombre={widgetInfo.widgetName}
          ancho={widgetInfo.width}
          alto={widgetInfo.height}
          imagen={leerImagenGuardada()}
        />,
      );
      const imagen = await actualizarImagenDelDia();
      renderWidget(
        <WidgetEscuela
          nombre={widgetInfo.widgetName}
          ancho={widgetInfo.width}
          alto={widgetInfo.height}
          imagen={imagen}
        />,
      );
      break;
    }
    case 'WIDGET_RESIZED':
      renderWidget(
        <WidgetEscuela
          nombre={widgetInfo.widgetName}
          ancho={widgetInfo.width}
          alto={widgetInfo.height}
          imagen={leerImagenGuardada()}
        />,
      );
      break;
    default:
      break;
  }
}
