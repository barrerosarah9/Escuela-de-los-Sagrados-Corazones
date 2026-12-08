import { Platform } from 'react-native';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import { iniciarSincronizacionWidgets } from './src/widgets/sincronizar-widgets';
import { widgetTaskHandler } from './src/widgets/widget-task-handler';

import 'expo-router/entry';

if (Platform.OS === 'android') {
  registerWidgetTaskHandler(widgetTaskHandler);
  iniciarSincronizacionWidgets();
}
