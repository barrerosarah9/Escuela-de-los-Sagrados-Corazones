# Pantalla de monto de donación (T-059)

HU-21 · CU-12, CU-13 · F2-09 · issue #59

## Qué hace

Pantalla donde el usuario elige o escribe cuánto quiere donar, antes de elegir el tipo de donación y el medio de pago.

- Entrada: pestaña Tienda → banner «Donación voluntaria» → «Dona aquí» (`/donar`).
- Montos sugeridos: $10.000, $25.000 y $50.000.
- «Otro monto»: teclado numérico, separador de miles mientras se escribe (`1234567` → `1.234.567`), `$` y `COP` fijos.
- Límites iguales a la Edge Function `crear-transaccion` (T-060): mínimo $1.500 y máximo $10.000.000 COP.
- Errores: sin monto, menor al mínimo y mayor al máximo; se muestran al salir del campo con texto y al tocar «Continuar».
- Con un monto válido, «Continuar con $X» abre `/donar/pago?monto=<pesos>`.
- Al abrir el teclado la pantalla se desplaza para que «Continuar» quede visible.

## Código

- `esc-mobile-app/src/lib/monto-donacion.ts`: constantes (`MONTO_MINIMO_PESOS`, `MONTO_MAXIMO_PESOS`, `MONTOS_SUGERIDOS`), `formatearPesos`, `formatearEntrada`, `textoAMonto`, `validarMonto`, `MENSAJES_ERROR_MONTO` y `pesosACentavos` (para el `monto_centavos` de T-060).
- `esc-mobile-app/src/app/donar/index.tsx`: pantalla de monto.
- `esc-mobile-app/src/app/donar/pago.tsx`: pantalla **temporal** que muestra el monto; la reemplazan T-061 (única o mensual) y T-063 (medio de pago y checkout). Si el monto del parámetro no es válido, redirige a `/donar`.
- `esc-mobile-app/src/components/donacion-banner.tsx`: banner rojo de la Tienda (se reutiliza en el catálogo del sprint 5).
- `esc-mobile-app/src/app/(tabs)/tienda.tsx`: encabezado «Apoya a la Comunidad» + banner.
- `esc-mobile-app/src/app/_layout.tsx`: rutas `donar/index` y `donar/pago` dentro del grupo protegido por sesión.

## Decisiones

- Mínimo de $1.500 COP (el prototipo decía $10.000); se mantiene el valor del backend. Si cambia, se edita la constante de la app y la de `crear-transaccion`.
- El formato de miles se hace con una expresión regular y no con `toLocaleString('es-CO')`, porque Hermes en Android no siempre trae los datos de idioma.
- La app maneja pesos enteros; la conversión a centavos se hace solo al llamar a la Edge Function, así el monto siempre es múltiplo de 100.
- `KeyboardAvoidingView` con `behavior="padding"` en iOS y Android (Android es edge-to-edge desde SDK 58), igual que las pantallas de autenticación.

## Pruebas

Hechas en el emulador Pixel (development build) y en iPhone (Expo Go):

- Tienda → «Dona aquí» abre la pantalla sin barra de pestañas.
- «Continuar» sin monto → «Elige o escribe el monto de tu donación.»
- $25.000 → «Continuar con $25.000» → pantalla temporal con $25.000 COP.
- `1000` → `1.000` y «El monto mínimo permitido es $1.500 COP.»; `1500` → continúa.
- `12345678` → `12.345.678` y error de máximo.
- Elegir un monto sugerido vacía «Otro monto».
- Con el teclado abierto, «Continuar» queda visible.
