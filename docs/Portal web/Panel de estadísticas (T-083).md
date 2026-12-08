# Panel de estadísticas · T-083

Sección «Resumen» del portal con los indicadores de la comunidad.
Historia: HU-55 · Caso de uso: CU-27 · Tarea de fase: F3-06 · Issue: #83.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `portal-admin/src/lib/estadisticas.ts` | Periodos, validación, llamada a `estadisticas_resumen` (T-082) y mensajes de error. |
| `portal-admin/src/App.tsx` | Componente `Summary` (sección Resumen); se quitaron los datos de ejemplo del prototipo. |

## Qué muestra

- **Usuarios registrados:** total al cierre del periodo y nuevos del periodo.
- **Usuarios activos:** activos del periodo y porcentaje de los registrados.
- **Donaciones:** total aprobado en pesos (se recibe en centavos), número de donaciones y mensuales activas. La
  etiqueta dice «Donaciones del mes» con «Este mes» y «Donaciones del periodo» con los demás.
- **Asistencia confirmada:** confirmaciones, número de oraciones en vivo y promedio.
- **Oraciones más consultadas:** las 5 primeras con barra relativa a la más consultada.
- **Oraciones en vivo:** cada encuentro del periodo (más reciente primero) con sus confirmados.

## Periodo

- Opciones: Este mes (por defecto), Mes anterior, Últimos 3 meses (mes actual y los dos anteriores completos),
  Este año y Personalizado.
- «Hoy» es la fecha de Bogotá (`fechaDeHoyEnBogota`).
- Personalizado: dos fechas y «Aplicar»; valida que estén las dos, que la inicial no sea posterior a la final y
  que no termine después de hoy.
- Cada cambio de periodo vuelve a llamar a `estadisticas_resumen`; mientras carga, el subtítulo dice
  «actualizando…» y se conservan los datos anteriores.

## Estados

- Cargando la primera vez: las tarjetas muestran «—».
- Sin datos: tarjetas en 0 y «0 consultas en este periodo» / «0 oraciones en vivo».
- Error: tarjeta con el mensaje (sin permisos, sin conexión, periodo inválido o genérico) y «Reintentar».

## Pruebas

- Supabase local con datos de prueba (3 usuarios, eventos, una donación aprobada y una rechazada, una oración en
  vivo con 2 confirmados): los valores coinciden con `estadisticas_resumen`.
- Cambio entre Este mes, Mes anterior y Este año recalcula; Personalizado de enero de 2025 muestra todo en 0;
  fechas invertidas muestran el error; sin errores en la consola.
- Producción (solo lectura): responde con los datos reales; «Oraciones más consultadas» en 0 hasta T-081.
