# Estadísticas del panel · T-082

Consultas SQL de los indicadores del panel de resumen del portal.
Historia: HU-55 · Caso de uso: CU-27 · Tarea de fase: F4-15 · Issue: #82.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `supabase/migrations/20261207233000_estadisticas.sql` | Funciones `periodo_estadisticas` y `estadisticas_*`. |
| `supabase/tests/database/estadisticas.test.sql` | 18 pruebas pgTAP. |

## Periodo

- Todas las funciones reciben `p_desde` y `p_hasta` (tipo `date`, hora de Bogotá, `hasta` incluido).
- Sin fechas se usa el mes actual: del día 1 hasta hoy.
- Internamente el periodo va de las 12:00 a. m. de `desde` a las 12:00 a. m. del día siguiente a `hasta`
  (`[desde, hasta)` en `timestamptz`).
- `desde` posterior a `hasta` → error `22023` con hint `periodo_invalido`.

## Permisos

- Solo administradores: cada función llama primero a `periodo_estadisticas`, que exige `es_admin()`; si no →
  error `42501`.
- `execute` revocado a `public` y `anon`; concedido a `authenticated`.
- Sin `security definer`: corren con los permisos de quien llama y usan las políticas de lectura del administrador
  (T-008).

## Funciones

| Función | Devuelve |
| --- | --- |
| `estadisticas_usuarios(desde, hasta)` | `registrados` (al cierre del periodo), `nuevos` (creados en el periodo) y `activos`. |
| `estadisticas_oraciones_top(desde, hasta, limite = 5)` | `oracion_id`, `clave`, `nombre`, `seccion`, `consultas`, de más a menos consultada (límite 1 a 50). |
| `estadisticas_donaciones(desde, hasta)` | `total_centavos`, `unicas_centavos`, `mensuales_centavos`, `donaciones`, `donantes`, `mensuales_activas`. |
| `estadisticas_asistencia(desde, hasta)` | `oracion_en_vivo_id`, `fecha`, `hora`, `titulo`, `confirmados` por cada oración en vivo del periodo. |
| `estadisticas_resumen(desde, hasta)` | JSON con `periodo`, `usuarios`, `oraciones_mas_consultadas`, `donaciones` y `asistencia` (`oraciones`, `confirmaciones`, `promedio`, `detalle`). |

Reglas de cada indicador:

- **Usuarios:** solo perfiles con rol `usuario` (no cuentan los administradores). Activo = tiene al menos un evento
  (`eventos`) o un día de oración (`dias_oracion`) en el periodo; así cuentan también quienes apagaron la analítica.
- **Oraciones más consultadas:** eventos `oracion_consultada` con `oracion_id`, sin los de administradores.
- **Donaciones:** transacciones `aprobada` de tipo `donacion_unica` o `donacion_mensual` creadas en el periodo; no
  cuentan compras, rechazadas ni pendientes. Montos en centavos COP. `mensuales_activas` es el número actual de
  donaciones mensuales activas y no depende del periodo.
- **Asistencia:** confirmaciones (`asistencias`) de las oraciones en vivo con fecha dentro del periodo; las que no
  tienen confirmaciones salen con 0.
- Un periodo sin datos devuelve ceros y listas vacías (HU-55).

## Uso desde el portal (T-083)

```ts
const { data, error } = await supabase.rpc('estadisticas_resumen', {
  p_desde: '2026-12-01',
  p_hasta: '2026-12-31',
});
```

Sin parámetros devuelve el mes actual. `error.code === '22023'` → periodo inválido; `'42501'` → no es administrador.

## Dependencia con T-081

T-081 (registro de eventos en la app) todavía no está hecha; hasta entonces «oraciones más consultadas» sale vacío
y los usuarios activos solo se cuentan por días de oración. Para que T-082 los cuente, cada evento debe guardarse así:

- Al abrir la app: `tipo = 'apertura_app'`.
- Al abrir una oración: `tipo = 'oracion_consultada'` con `oracion_id` (y `contenido_id` si aplica).

## Pruebas

- `npx supabase@2 test db`: 18 archivos, 268 pruebas.
- `estadisticas.test.sql` usa fechas fijas de noviembre de 2026 y cubre: permisos (usuario y anon), periodo
  inválido, bordes de medianoche en Bogotá, exclusión de administradores, compras y pagos no aprobados, oración en
  vivo sin confirmaciones, periodo vacío y periodo por defecto.
- Se trabajó con el CLI 2.122.1 (`npx supabase@2`); la versión 3 del CLI tiene cambios que rompen compatibilidad y
  queda pendiente migrar.