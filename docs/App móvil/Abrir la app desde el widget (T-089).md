# Abrir la app desde el widget (T-089)

HU-29 · F2-12 · issue #89

## Qué hace

Al tocar cualquier parte del widget de Android (pequeño 2×2 o mediano 4×2) se abre la app.

- Con la app cerrada, la app arranca en Inicio.
- Con la app en segundo plano, vuelve a la pantalla donde estaba, igual que al tocar el ícono de la app.

## Cómo está hecho

- `esc-mobile-app/src/widgets/widget-escuela.tsx`: el `FlexWidget` raíz tiene `clickAction="OPEN_APP"`.
- `OPEN_APP` es una acción especial de `react-native-android-widget`: abre la app desde el lado nativo, sin pasar por `widgetTaskHandler`, por eso el task handler no cambia.
- La acción está en el contenedor raíz (`match_parent`), así que responde el widget completo: la imagen y el fondo.
- Se usó `OPEN_APP` y no `OPEN_URI` con un deep link porque HU-29 solo pide abrir la app en Inicio. Para llevar a una pantalla concreta en el futuro se puede usar `clickAction="OPEN_URI"` con `clickActionData={{ uri: 'sagradoscorazones://<ruta>' }}`.
- Es un cambio solo de JavaScript: no requiere `prebuild` ni recompilar. Los widgets que ya están en la pantalla toman la acción la próxima vez que se dibujan (al abrir la app, al volver al frente o cada hora).

## iOS

No aplica todavía: el widget de iOS (T-085) está pendiente de la cuenta de Apple Developer. Con `expo-widgets`, tocar el widget abre la app por defecto.

## Pruebas (emulador Pixel 10 Pro XL, development build)

1. App en segundo plano en la pestaña Perfil: tocar el widget mediano y el pequeño vuelve a la app.
2. App cerrada con `adb shell am force-stop com.sagradoscorazones.app`: tocar el widget mediano y el pequeño abre la app en Inicio.
3. El widget sigue mostrando la imagen del día con el fondo crema.

## Notas de desarrollo

- Si Metro venía corriendo antes de cambiar de rama, puede no encontrar archivos nuevos (`Unable to resolve`). Se soluciona reiniciándolo con `npx expo start -c`.
- Si la app se cierra con "App react context shouldn't be created before", correr `adb shell am force-stop com.sagradoscorazones.app` y luego `a` en Metro (ver T-088).
