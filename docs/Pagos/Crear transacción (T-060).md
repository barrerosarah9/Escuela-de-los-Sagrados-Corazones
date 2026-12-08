# Crear transacción y firma de integridad (T-060)

HU-21 · CU-12 · F4-08 · issue #60

## Qué hace

La Edge Function `crear-transaccion` registra una donación única en `transacciones` con estado `pendiente` y devuelve
la firma de integridad que Wompi exige para abrir el checkout. El secreto de integridad solo vive en el servidor
(secretos de Supabase); la app nunca lo ve.

Código:

- `supabase/functions/crear-transaccion/index.ts`
- `supabase/functions/_shared/wompi/firma.ts` (también lo usará el webhook de T-070)
- `supabase/config.toml` → `[functions.crear-transaccion]` con `verify_jwt = false` (la sesión se valida en el código,
  igual que en `eliminar-cuenta`)

## Solicitud

~~~
POST /functions/v1/crear-transaccion
Authorization: Bearer <access_token del usuario>
Content-Type: application/json

{ "monto_centavos": 5000000 }
~~~

## Respuesta 201

~~~json
{
  "referencia": "DON-af199064-82ec-4da6-9681-d09f9668de5d",
  "monto_centavos": 5000000,
  "moneda": "COP",
  "expira_en": "2026-12-08T02:22:58.247Z",
  "firma": "<sha256 en hexadecimal>"
}
~~~

## Errores

| HTTP | `error` | Cuándo |
| --- | --- | --- |
| 401 | `sin_sesion` / `sesion_invalida` | Sin token o token no válido |
| 400 | `cuerpo_invalido` | El cuerpo no es JSON |
| 400 | `monto_invalido` | No es un entero o tiene centavos (debe ser múltiplo de 100) |
| 400 | `monto_minimo` | Menor a $1.500 COP; incluye `monto_minimo_centavos` para mostrar el error (HU-21) |
| 400 | `monto_maximo` | Mayor a $10.000.000 COP; incluye `monto_maximo_centavos` |
| 403 | `sin_perfil` / `cuenta_bloqueada` | El usuario no tiene perfil o está bloqueado |
| 405 | `metodo_no_permitido` | Método distinto de POST |
| 429 | `demasiados_intentos` | 5 o más transacciones pendientes en los últimos 10 minutos |
| 500 | `configuracion_incompleta` / `error_transaccion` | Falta el secreto o falló la base de datos |

## Reglas

- Referencia: `DON-<uuid aleatorio>`. La unicidad la garantiza `transacciones.referencia unique`; si choca (`23505`), se
  genera otra.
- Montos en centavos COP, pesos enteros. Mínimo $1.500 (mínimo de Wompi con tarjeta), máximo $10.000.000. Se validan
  en el servidor aunque la app también los valide.
- La fila se crea como `tipo = donacion_unica`, `estado = pendiente`, `moneda = COP`. El estado lo actualiza el webhook
  (T-070).
- La firma vence a los 30 minutos (`expira_en`); después Wompi no acepta el pago y hay que crear otra transacción.

## Firma de integridad

`SHA256(referencia + monto_centavos + moneda + expira_en + WOMPI_INTEGRITY_SECRET)` en hexadecimal, sin separadores y
en ese orden (Web Checkout de Wompi con `expiration-time`). El secreto se carga como se explica en
[Wompi - llaves y secretos (T-113)](Wompi%20-%20llaves%20y%20secretos%20(T-113).md).

## Cómo se usa para abrir el checkout (T-063)

~~~
https://checkout.wompi.co/p/?public-key=<EXPO_PUBLIC_WOMPI_PUBLIC_KEY>
  &currency=COP
  &amount-in-cents=<monto_centavos>
  &reference=<referencia>
  &signature:integrity=<firma>
  &expiration-time=<expira_en>
~~~

Los valores van codificados con `encodeURIComponent`. Si la app cambia el monto o la referencia, Wompi rechaza el pago
con «signature: La firma es inválida».

## Pruebas (7 dic 2026)

En local con `npx supabase functions serve` y las llaves de sandbox de `supabase/functions/.env`:

- Sin sesión → 401; monto de $1.000 → 400 `monto_minimo`; monto con centavos → 400 `monto_invalido`.
- Dos donaciones iguales → dos referencias distintas; filas `donacion_unica` / `pendiente` visibles para el propio
  usuario (política de lectura de T-008).
- Firma recalculada en la terminal con el secreto local → coincide.
- Límite: la sexta transacción pendiente en 10 minutos → 429.
- Checkout de Wompi en modo de pruebas con la firma de $50.000 → muestra el monto y el contador de vencimiento; pago con
  la tarjeta de pruebas `4242 4242 4242 4242` → aprobado.
- La misma firma con el monto cambiado a $1.000.000 → Wompi rechaza el pago («La firma es inválida»).

## Pendientes

- Confirmar con la clienta el monto mínimo (por ahora $1.500).
- T-061 y T-062: donación mensual (fuentes de pago); la función hoy solo crea `donacion_unica`.
- T-063: abrir el checkout desde la app (navegador seguro en iOS).
- T-070: webhook que pasa la transacción a `aprobada`/`rechazada`. Las transacciones que nunca se pagan quedan en
  `pendiente`; definir si se limpian o se marcan como vencidas.
