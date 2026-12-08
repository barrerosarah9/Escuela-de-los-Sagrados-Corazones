# Widget de Android · T-084

Estructura y registro del widget de la pantalla de inicio en Android.
Historia: HU-27 · Tarea de fase: F2-12 · Issue: #84.

## Librería

- `react-native-android-widget` 0.26.x (config plugin de Expo; el widget se escribe con componentes propios de la
  librería y se dibuja como imagen dentro del widget).
- Se descartó `expo-widgets` para Android: en el SDK 58 su código de Android solo envía interacciones al propio widget
  y no tiene acción para abrir la app (necesaria en T-089). En iOS (T-085) sí se puede usar `expo-widgets`.
- Solo funciona en development build (`npx expo run:android`); no en Expo Go.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `esc-mobile-app/app.json` | Plugin `react-native-android-widget` con los dos widgets. |
| `esc-mobile-app/package.json` | Dependencia nueva y `main: "index.ts"`. |
| `esc-mobile-app/index.ts` | Entrada de la app: importa `expo-router/entry` y registra el task handler solo en Android. |
| `esc-mobile-app/src/widgets/widget-escuela.tsx` | Componente del widget (`FlexWidget` + `ImageWidget`) y nombres de los widgets. |
| `esc-mobile-app/src/widgets/widget-task-handler.tsx` | Dibuja el widget al agregarlo, actualizarlo o cambiar de tamaño. |
| `esc-mobile-app/assets/widget/pequeno.png`, `mediano.png` | Imagen predeterminada y vista previa del selector (diseño «logo»). |

## Widgets registrados

| Nombre interno | Etiqueta en el selector | Celdas | Android ≤ 11 |
| --- | --- | --- | --- |
| `EscuelaPequeno` | Escuela · pequeño | 2 × 2 | 110dp × 110dp |
| `EscuelaMediano` | Escuela · mediano | 4 × 2 | 250dp × 110dp |

- `resizeMode: none`: cada widget mantiene el tamaño del diseño.
- `previewImage`: imagen del diseño «logo» de cada tamaño; `description` aparece bajo el nombre en el selector.
- Por ahora muestran el logo; T-086 cambia la imagen por la del día y T-089 abre la app al tocarlo.

## React Compiler

El proyecto tiene `experiments.reactCompiler: true`. La librería llama a los componentes del widget como funciones
normales, y el código del compilador hace que el widget quede transparente. Todo archivo con componentes del widget
debe empezar con `'use no memo';`.

## Cómo probar

1. `npx expo prebuild --platform android --clean` (para aplicar el plugin) y `npx expo run:android`.
2. Con Metro corriendo, en el inicio del emulador: mantener presionado → Widgets → buscar «Escuela».
3. Deben aparecer «Escuela · pequeño» (2 × 2) y «Escuela · mediano» (4 × 2) con su vista previa; al agregarlos se ve
   el logo.

Probado en el emulador Pixel 10 Pro XL (API 37). El nombre de la app en el selector aparece como «esc-mobile-app»
(pendiente general del nombre visible de la app, antes de publicar).
