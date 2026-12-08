# Actualización diaria y caché de la imagen del widget · T-088

Refresco diario de la imagen del widget de Android después de la publicación del contenido.
Historia: HU-28 · Caso de uso: CU-15 · Tarea de fase: F2-14 · Issue: #88. Continúa T-086.

## Qué ya venía de T-086

- Consulta de la imagen vigente (`calendario_dias` vigente → oración `widget` → `calendario_contenidos` → `contenidos`).
- Descarga con URL firmada, reducción a 720 px y caché local en `Documentos/widget/imagen-del-dia.png`, que usan la
  app y los dos widgets.
- Sin conexión, o sin imagen asignada hoy (CU-15 A2), se muestra la última imagen guardada.

## Qué agrega T-088

| Archivo | Cambio |
| --- | --- |
| `esc-mobile-app/src/widgets/imagen-del-dia.ts` | Revisión una vez al día; distingue error de red de «día sin imagen». |
| `esc-mobile-app/src/widgets/sincronizar-widgets.tsx` | Fuerza la revisión al iniciar sesión. |

- `localStorage` guarda `widget:imagen-del-dia:revisado` con la fecha de Bogotá del último día revisado.
- Si ya se revisó hoy, `actualizarImagenDelDia()` devuelve la imagen guardada sin consultar Supabase (las
  actualizaciones horarias del widget no gastan datos ni batería).
- El día solo se marca como revisado cuando el día vigente es **hoy** (ya se publicó) y la imagen quedó guardada, o
  hoy no tiene imagen. Antes de la publicación de medianoche (`publicar_dia()`, T-043) el vigente sigue siendo ayer y
  se reintenta en la siguiente actualización (cada hora o al abrir la app).
- Si la consulta o la descarga fallan (por ejemplo, sin conexión) no se marca y se reintenta.
- Al iniciar sesión se ignora la marca (`forzar: true`).
- Un día publicado no se puede cambiar desde el portal (T-057), por eso basta una revisión al día.

## iOS

La caché compartida entre la app y el widget de iOS necesita App Group (T-085), pendiente de la cuenta de Apple
Developer. En iOS la app no ejecuta nada de los widgets.

## Development build y widgets

En el development build, si un widget arranca la app en segundo plano (por ejemplo, al cambiar la hora o en la
actualización horaria) y luego se abre la app, `expo-dev-launcher` se cierra con
`App react context shouldn't be created before`. Solo pasa con el dev launcher (no en la app publicada). Solución:
`adb shell am force-stop com.sagradoscorazones.app` y volver a abrir desde Metro (`a`).

## Pruebas

Supabase local, emulador Pixel 10 Pro XL (API 37):

1. Día 8 publicado sin imagen: los widgets conservan la última imagen y el 8 queda revisado.
2. Fecha del emulador en 9 dic, sin publicar el 9: los widgets no cambian y el 9 no se marca.
3. Se asigna «Prueba Frase» al 9 y se corre `select public.publicar_dia('2026-12-09');`: al abrir la app los widgets
   muestran la frase.
4. Se cambia por SQL la imagen del 9: los widgets no cambian (el 9 ya estaba revisado).
