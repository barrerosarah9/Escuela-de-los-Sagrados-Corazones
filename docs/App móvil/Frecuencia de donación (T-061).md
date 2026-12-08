# Selección de donación única o mensual (T-061)

HU-22 · CU-13 · F2-09 · issue #61

## Qué hace

En la pantalla «Configura tu donación» (`/donar`, de T-059), debajo del monto, el usuario elige si su donación es única o mensual.

- Solo hay dos opciones: «Única» y «Mensual». La donación recurrente solo es mensual (criterio de HU-22).
- «Única» viene marcada por defecto.
- El botón cambia a «Continuar con $X al mes» cuando la frecuencia es mensual.
- La frecuencia viaja junto al monto: `/donar/pago?monto=<pesos>&frecuencia=unica|mensual`.
- Elegir una frecuencia cierra el teclado de «Otro monto», lo que valida el monto escrito (igual que al tocar un monto sugerido).

## Código

- `esc-mobile-app/src/lib/frecuencia-donacion.ts`: `FRECUENCIAS` (`'unica' | 'mensual'`), tipo `Frecuencia`, `FRECUENCIA_POR_DEFECTO`, `TITULOS_FRECUENCIA`, `esFrecuencia` (valida el parámetro de la ruta) y `sufijoFrecuencia` (« al mes»).
- `esc-mobile-app/src/components/selector-frecuencia.tsx`: dos opciones con ícono y título (`radiogroup` / `radio` con `checked`), mismo estilo y alto (52) que los montos sugeridos. El lector de pantalla dice «Donación única» o «Donación mensual».
- `esc-mobile-app/src/app/donar/index.tsx`: sección «¿Cada cuánto quieres donar?» y envío de la frecuencia.
- `esc-mobile-app/src/app/donar/pago.tsx`: sigue siendo **temporal** hasta T-063. Redirige a `/donar` si el monto o la frecuencia no son válidos; muestra «COP al mes» y la etiqueta «Única» o «Mensual», y un aviso con los medios que aplican.
- `supabase/tests/database/donaciones_mensuales.test.sql`: prueba pgTAP de varias donaciones mensuales activas.

## Varias donaciones mensuales activas

La tabla `donaciones_mensuales` (T-007) no limita a una donación por usuario: crear una nueva no reemplaza ni modifica las anteriores, y cancelar una (CU-14) deja activas las demás. No hizo falta migración; la prueba lo deja fijado para que nadie agregue esa restricción por error. También verifica que:

- Una mensual no acepta PSE y una activa siempre tiene fecha de próximo cobro.
- Cada usuario ve solo sus donaciones (activas y canceladas) y la app no puede crearlas directamente: se crean desde Edge Functions con la clave de servicio (T-062).

## Decisiones

- Se dejaron solo los títulos «Única» y «Mensual», sin texto descriptivo debajo, para que el selector se vea igual que los montos sugeridos.
- El selector va debajo del monto, en el orden de CU-13 (escribe el monto y luego elige «Donación mensual»).
- En `pago.tsx`, el texto «COP al mes» está anidado dentro del monto y heredaba su `letterSpacing: -1.4`; se fija en `0`.

## Fuera de esta tarea

| Criterio de HU-22 | Tarea |
| --- | --- |
| Monto y fecha del próximo cobro al terminar una donación mensual | T-062 (fuentes de pago de Wompi) y la pantalla de resultado |
| Las donaciones activas aparecen juntas en «Mis donaciones» | Pantalla «Mis donaciones» |
| No se ofrece certificado de donación | Pantalla de resultado |

Los medios por frecuencia (PSE solo en la única) se muestran en T-063 (HU-23).

## Pruebas

- `npx tsc --noEmit` y `npm run lint` sin errores; Prettier OK.
- `npx supabase test db` en local: 19 archivos, 278 pruebas, todas pasan (antes hubo que hacer `npx supabase db reset` porque la base local no tenía las migraciones de noviembre y diciembre).
- Emulador Pixel (development build) e iPhone (Expo Go):
  - «Única» por defecto; $25.000 → «Continuar con $25.000».
  - «Mensual» → «Continuar con $25.000 al mes» → pantalla temporal con «$25.000 COP al mes», etiqueta «Mensual» y aviso de que se suma a las activas.
  - Volver atrás conserva monto y frecuencia; «Única» → «$25.000 COP» y aviso con PSE.
  - $1.000 + «Mensual» → se cierra el teclado y sale el error del mínimo.
  - Con el teclado abierto, «Continuar con $3.000 al mes» queda visible en el iPhone.
