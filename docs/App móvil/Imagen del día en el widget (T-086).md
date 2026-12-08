# Imagen del día en el widget de Android · T-086

El widget de Android muestra la imagen del día que el administrador asigna en el calendario del portal.
Historia: HU-28 · Caso de uso: CU-15 · Tarea de fase: F2-12 · Issue: #86. Continúa T-084.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `esc-mobile-app/src/widgets/imagen-del-dia.ts` | Busca, descarga, reduce y guarda la imagen del día; lee la última guardada. |
| `esc-mobile-app/src/widgets/widget-escuela.tsx` | Dibuja la imagen del día (o el logo si no hay ninguna). |
| `esc-mobile-app/src/widgets/widget-task-handler.tsx` | Al agregar o actualizar el widget: dibuja la guardada y luego la del día. |
| `esc-mobile-app/src/widgets/sincronizar-widgets.tsx` | Actualiza los widgets al abrir la app, al volver al frente y al iniciar sesión. |
| `esc-mobile-app/index.ts` | Registra el task handler y arranca la sincronización (solo Android). |
| `esc-mobile-app/app.json` | `updatePeriodMillis: 3600000` en los dos widgets. |

## De dónde sale la imagen

1. Día `vigente` en `calendario_dias` (lo publica `publicar_dia()` a medianoche, T-043).
2. Oración de sección `widget` → fila de `calendario_contenidos` de ese día → `contenidos.imagen_path`.
3. Archivo del bucket privado `contenidos-imagenes` con URL firmada de 5 minutos.

Requiere sesión iniciada (las tablas y el bucket solo se leen con sesión). Si el admin no asigna imagen, `publicar_dia()`
copia la del día anterior.

## Cómo se guarda

- Se descarga a la caché, se reduce a 720 px como máximo (`expo-image-manipulator`) y se guarda en PNG en
  `Documentos/widget/imagen-del-dia.png`.
- En `localStorage` se guardan el `id` del contenido (`widget:imagen-del-dia`) y el tamaño
  (`widget:imagen-del-dia:tamano`). Si el contenido de hoy es el mismo, no se vuelve a descargar.
- El widget recibe la imagen como `data:image/png;base64,…`.

## Criterios de HU-28

| Caso | Comportamiento |
| --- | --- |
| Día nuevo con imagen | Se descarga y se muestra al actualizar el widget (cada hora o al abrir la app). |
| Sin conexión | Se muestra la última imagen guardada. |
| Hoy sin imagen asignada | Se conserva la última disponible. |
| Sin sesión o nunca hubo imagen | Logo de T-084. |

## Diseño

- Imagen completa sin recortar, centrada sobre fondo crema `#FBF7EE`, esquinas de 22.
- La librería escala la imagen exactamente al tamaño que recibe (`createScaledBitmap`) antes de aplicar `contain`,
  así que el componente calcula el tamaño que cabe sin deformarse (por ejemplo, una imagen cuadrada en el mediano
  queda en 110×110 con franjas crema).
- El admin sube una sola imagen por día para los dos tamaños; una imagen cuadrada se ve completa en ambos.

## Actualización

- Android actualiza cada widget cada hora (`updatePeriodMillis`, mínimo permitido 30 min): la imagen de un día nuevo
  llega a más tardar en una hora, o al abrir la app.
- Cambiar `updatePeriodMillis` requiere `npx expo prebuild --platform android --clean` y recompilar.

## Pruebas

Supabase local con dos imágenes en Biblioteca → Imágenes del widget, imagen asignada al día en el calendario y
`select public.publicar_dia();`:

1. Al abrir la app, los dos widgets pasan del logo a la imagen del día, sin deformarse.
2. Cambiando por SQL la imagen del día publicado, al abrir la app los widgets muestran la nueva.
3. En modo avión, al quitar y volver a agregar el widget aparece la última imagen guardada.
4. Borrando la asignación del día, los widgets conservan la última imagen.

Probado en el emulador Pixel 10 Pro XL (API 37). En el emulador, `esc-mobile-app/.env.development.local` puede usar
`http://10.0.2.2:54321` para llegar al Supabase local sin depender de la IP del PC.
