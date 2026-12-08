# Checkout de donación (T-063)

HU-23 · CU-12 · F2-09 · issue #63 · rama `feature/donations-payments`

## Qué hace

Desde la pantalla «Donar», el botón «Donar $X» crea la transacción y abre el Web Checkout de Wompi en una página web segura, fuera de la app. Al terminar, Wompi redirige a la página de retorno del sitio web, que devuelve al usuario a la app por deep link.

## Flujo

1. El usuario elige el monto y «Única» en `donar/index.tsx` y toca «Donar $X».
2. `abrirCheckoutDonacion` (`src/lib/checkout-wompi.ts`) llama en paralelo a la Edge Function `crear-transaccion` (T-060) y lee el perfil del donante.
3. Con la referencia, la firma de integridad y la expiración arma la URL `https://checkout.wompi.co/p/` con `public-key`, `currency`, `amount-in-cents`, `reference`, `signature:integrity`, `expiration-time` y `redirect-url`, más `customer-data:full-name`, `customer-data:email` y, si es un celular colombiano válido, `customer-data:phone-number-prefix` y `customer-data:phone-number`.
4. La abre con `WebBrowser.openAuthSessionAsync` (`preferEphemeralSession: true` en iOS, para que no aparezca la alerta de inicio de sesión). En iOS lo atiende `ASWebAuthenticationSession` (o el navegador por defecto desde iOS 17.4); en Android, Chrome Custom Tabs.
5. Wompi redirige a `https://escuelasagradoscorazones.com/pago/retorno?app=<url de la app>&id=<transacción>`.
6. La página de retorno reenvía a `<url de la app>?id=<transacción>` y la app abre `donar/resultado`.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `esc-mobile-app/src/lib/checkout-wompi.ts` | Crea la transacción, arma la URL del checkout, prellena los datos del donante y abre el navegador seguro. Traduce los errores de `crear-transaccion` a mensajes. |
| `esc-mobile-app/src/app/donar/index.tsx` | Botón «Donar $X» con estado de carga; en mensual queda deshabilitado («Donación mensual: muy pronto»). |
| `esc-mobile-app/src/app/donar/resultado.tsx` | Pantalla TEMPORAL «Estamos verificando tu pago» con el id de la transacción. La reemplaza T-065. |
| `esc-mobile-app/src/app/_layout.tsx` | Registra `donar/resultado` (sin gesto para volver) y quita `donar/pago`. |
| `sitio-web/public/pago/retorno.html` | Página de retorno publicada en el Worker de Cloudflare. |

## Página de retorno

- Wompi exige que `redirect-url` sea una página del sitio del comercio, por eso no se usa `sagradoscorazones://` directamente.
- La app envía su propia dirección en `?app=`: `sagradoscorazones://donar/resultado` en development build y producción, `exp://…/--/donar/resultado` en Expo Go.
- Solo se aceptan destinos que empiecen por `sagradoscorazones://`, `exp://` o `exps://` (evita un open redirect); si no, se usa `sagradoscorazones://donar/resultado`.
- Tiene botón «Volver a la app» por si el navegador bloquea el reenvío automático; `noindex` y `no-referrer`.
- Se despliega desde `sitio-web/` con `npx wrangler deploy` (cuenta de Cloudflare del proyecto).

## Decisiones

- **Sin selector de medios en la app.** El Web Checkout de Wompi no permite preseleccionar ni filtrar el medio, así que elegirlo en la app duplicaba la decisión. Wompi muestra los medios de HU-23 (tarjeta, Nequi, DaviPlata y PSE) y además QR interoperable, transferencia Bancolombia y efectivo; se decidió dejarlos activos.
- **Donación mensual.** El checkout web no crea cobros recurrentes. El botón queda deshabilitado hasta T-062 (fuentes de pago), que mostrará solo tarjeta, Nequi y DaviPlata.
- **Android también usa el checkout web.** El DoD solo lo exige en iOS; se usa en ambas plataformas para tener un solo flujo.
- **El resultado no se confía al redirect.** `donar/resultado` no dice «aprobado»: el estado se consultará en T-066 y llegará por el webhook en T-070.
- **Celular.** Solo se prellena si el teléfono del perfil es un celular colombiano (10 dígitos que empiezan por 3, con o sin +57).

## Pruebas (sandbox, llave `pub_test_`)

- Android (emulador Pixel, development build) e iPhone (Expo Go): «Mensual» deshabilitado; «Donar» abre `checkout.wompi.co` en modo de pruebas con el monto firmado; cancelar vuelve a la pantalla de donar sin alertas; pago con tarjeta 4242 4242 4242 4242 aprobado y regreso a «Estamos verificando tu pago» con el id de la transacción.
- Nombre, correo y celular aparecen prellenados en Wompi.
- `/pago/retorno` responde 200 con su propio título y `retorno.html` redirige con 307 a `/pago/retorno`.

## Fuera de esta tarea

| Tema | Tarea |
| --- | --- |
| Fuentes de pago y donación mensual | T-062 |
| Integración directa por medio de pago | T-064 |
| Pantalla de resultado (aprobado, pendiente, rechazado) | T-065 |
| Consulta del estado de la transacción | T-066 |
| Webhook y transacciones pendientes sin pagar | T-070 |
