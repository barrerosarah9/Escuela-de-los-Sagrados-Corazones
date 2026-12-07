# Wompi: llaves, secretos y rotación (T-113)

## Cuenta de comercio

- Titular: la clienta, como persona natural (RUT propio). Los pagos se abonan a su cuenta Nequi.
- Panel: https://comercios.wompi.co
- Usuario super administrador: el correo del proyecto (`escuelasagradoscorazones.app@gmail.com`).
- Usuarios adicionales: cada desarrollador tiene su propio usuario, creado en **Roles y Usuarios**. Esa sección solo aparece con el modo de pruebas desactivado.
- Producto activo para la integración: **Recibir pagos en línea**. Tarifa: 2,65 % + $700 + IVA por transacción exitosa, sin mensualidad.
- No compartir el link de pagos del panel (`checkout.wompi.co/l/...`): es de producción y cobra dinero real.

## Ambientes

Cada ambiente tiene sus propias cuatro llaves. Se cambia de ambiente en **Desarrollo > Programadores > Modo de pruebas**. Cuando el sandbox está activo, el panel muestra el banner rojo "Estás en Sandbox".

| Llave | Sandbox | Producción |
| --- | --- | --- |
| Pública | `pub_test_` | `pub_prod_` |
| Privada | `prv_test_` | `prv_prod_` |
| Secreto de eventos | `test_events_` | `prod_events_` |
| Secreto de integridad | `test_integrity_` | `prod_integrity_` |

## Qué llave va en cada lugar

| Llave | Variable | Dónde se guarda | Quién la usa |
| --- | --- | --- | --- |
| Pública | `EXPO_PUBLIC_WOMPI_PUBLIC_KEY` | `esc-mobile-app/.env.local` | App móvil (checkout) |
| Pública | `VITE_WOMPI_PUBLIC_KEY` | `portal-admin/.env.local` | Portal web |
| Privada | `WOMPI_PRIVATE_KEY` | Secretos de Supabase | Edge Functions (consultar y crear transacciones, fuentes de pago para donaciones mensuales) |
| Secreto de eventos | `WOMPI_EVENTS_SECRET` | Secretos de Supabase | Edge Function del webhook (validar la firma de cada evento) |
| Secreto de integridad | `WOMPI_INTEGRITY_SECRET` | Secretos de Supabase | Edge Function que firma cada pago (referencia + monto + moneda) antes de abrir el checkout |

Los secretos de Supabase viven en dos lugares:

- **Local:** `supabase/functions/.env`, ignorado por git. Se carga al hacer `npx supabase start`; si cambia, reiniciar con `npx supabase stop` y `npx supabase start`.
- **Remoto:** `npx supabase secrets set`. Las funciones los toman de inmediato, sin volver a desplegar. Se verifican con `npx supabase secrets list`, que muestra solo hashes.

Los nombres de todas las variables están en los `.env.example` de cada carpeta, sin valores.

## Reglas

- La llave privada y los dos secretos nunca van en la app, el portal, el código ni el repo. Nunca deben tener el prefijo `EXPO_PUBLIC_` ni `VITE_`, porque esos prefijos las meten en el bundle que descarga cualquier usuario.
- No tomar capturas del panel con una llave secreta visible ("Mostrar"). Si una se filtra en una captura, un chat o un commit, rotarla de inmediato.
- La llave pública sí se puede ver y compartir.

## Cómo cargar o rotar las llaves

### Rotar en Wompi

En **Desarrollo > Programadores > Rotación de llaves privadas**. Al rotar cambian la llave privada, el secreto de eventos y el secreto de integridad del ambiente activo; la pública no cambia. Desde ese momento las anteriores dejan de funcionar, así que hay que actualizar Supabase enseguida.

### Actualizar Supabase (local y remoto)

Desde la raíz del repo, con el ambiente correcto activo en el panel:

```bash
read -rsp "Llave privada: " PRIVADA; echo
read -rsp "Secreto de eventos: " EVENTOS; echo
read -rsp "Secreto de integridad: " INTEGRIDAD; echo
sed -i '/^WOMPI_\(PRIVATE_KEY\|EVENTS_SECRET\|INTEGRITY_SECRET\)=/d' supabase/functions/.env
printf 'WOMPI_PRIVATE_KEY=%s\nWOMPI_EVENTS_SECRET=%s\nWOMPI_INTEGRITY_SECRET=%s\n' "$PRIVADA" "$EVENTOS" "$INTEGRIDAD" >> supabase/functions/.env
npx supabase secrets set WOMPI_PRIVATE_KEY="$PRIVADA" WOMPI_EVENTS_SECRET="$EVENTOS" WOMPI_INTEGRITY_SECRET="$INTEGRIDAD"
unset PRIVADA EVENTOS INTEGRIDAD
npx supabase secrets list | grep -i wompi
```

`read -s` evita que los valores se vean en pantalla o queden en el historial de bash.

### Actualizar la llave pública

Solo cambia al pasar de sandbox a producción. Reemplazar el valor en `esc-mobile-app/.env.local` y `portal-admin/.env.local`, y reiniciar Expo (`npx expo start -c`) y el portal (`npm run dev`). Para los builds de EAS, la variable también se debe registrar en las variables de entorno del proyecto en EAS.

## Pendientes

- **T-070:** registrar en el panel (modo pruebas) la URL de eventos de sandbox cuando exista la Edge Function del webhook.
- **T-094:** cuando Wompi apruebe la verificación del comercio, cargar las llaves de producción (mismos nombres de variables) y la URL de eventos de producción.
