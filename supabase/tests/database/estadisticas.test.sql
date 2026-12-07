begin;

create extension if not exists pgtap with schema extensions;

select no_plan();

insert into auth.users (id, email, raw_user_meta_data) values
  ('f8200000-0000-4000-8000-000000000001', 'admin.t082@prueba.local', '{"nombre": "Admin"}'),
  ('f8200000-0000-4000-8000-000000000002', 'uno.t082@prueba.local', '{"nombre": "Uno"}'),
  ('f8200000-0000-4000-8000-000000000003', 'dos.t082@prueba.local', '{"nombre": "Dos"}'),
  ('f8200000-0000-4000-8000-000000000004', 'tres.t082@prueba.local', '{"nombre": "Tres"}'),
  ('f8200000-0000-4000-8000-000000000005', 'cuatro.t082@prueba.local', '{"nombre": "Cuatro"}'),
  ('f8200000-0000-4000-8000-000000000006', 'nuevo.t082@prueba.local', '{"nombre": "Nuevo"}');

update public.perfiles
set rol = 'administrador'
where id = 'f8200000-0000-4000-8000-000000000001';

delete from public.perfiles
where rol = 'usuario'
  and id not in (
    'f8200000-0000-4000-8000-000000000002',
    'f8200000-0000-4000-8000-000000000003',
    'f8200000-0000-4000-8000-000000000004',
    'f8200000-0000-4000-8000-000000000005',
    'f8200000-0000-4000-8000-000000000006'
  );

update public.perfiles
set creado_en = '2026-10-15 10:00-05'
where id in (
  'f8200000-0000-4000-8000-000000000001',
  'f8200000-0000-4000-8000-000000000002',
  'f8200000-0000-4000-8000-000000000003',
  'f8200000-0000-4000-8000-000000000004',
  'f8200000-0000-4000-8000-000000000005'
);

update public.perfiles
set creado_en = '2026-11-20 09:00-05'
where id = 'f8200000-0000-4000-8000-000000000006';

delete from public.eventos;
delete from public.dias_oracion;
delete from public.transacciones;
delete from public.donaciones_mensuales;
delete from public.oraciones_en_vivo;

insert into public.eventos (usuario_id, tipo, oracion_id, creado_en) values
  ('f8200000-0000-4000-8000-000000000002', 'oracion_consultada', 2, '2026-11-03 08:00-05'),
  ('f8200000-0000-4000-8000-000000000002', 'oracion_consultada', 2, '2026-11-04 08:00-05'),
  ('f8200000-0000-4000-8000-000000000003', 'oracion_consultada', 2, '2026-11-30 23:30-05'),
  ('f8200000-0000-4000-8000-000000000003', 'oracion_consultada', 5, '2026-11-10 20:00-05'),
  ('f8200000-0000-4000-8000-000000000003', 'apertura_app', null, '2026-11-10 19:59-05'),
  ('f8200000-0000-4000-8000-000000000005', 'oracion_consultada', 5, '2026-12-01 00:10-05'),
  ('f8200000-0000-4000-8000-000000000005', 'oracion_consultada', 1, '2026-10-31 23:50-05'),
  ('f8200000-0000-4000-8000-000000000001', 'oracion_consultada', 1, '2026-11-12 10:00-05'),
  ('f8200000-0000-4000-8000-000000000001', 'oracion_consultada', 1, '2026-11-13 10:00-05'),
  ('f8200000-0000-4000-8000-000000000001', 'oracion_consultada', 1, '2026-11-14 10:00-05');

insert into public.dias_oracion (usuario_id, fecha) values
  ('f8200000-0000-4000-8000-000000000004', '2026-11-30'),
  ('f8200000-0000-4000-8000-000000000005', '2026-12-01');

insert into public.donaciones_mensuales (id, usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
values
  ('f8200000-0000-4000-8000-0000000000d1', 'f8200000-0000-4000-8000-000000000002', 2000000, 'tarjeta', 'fuente-t082-1', '2026-12-05'),
  ('f8200000-0000-4000-8000-0000000000d2', 'f8200000-0000-4000-8000-000000000003', 1000000, 'nequi', 'fuente-t082-2', '2026-12-08');

insert into public.pedidos (
  id, usuario_id, contacto_nombre, contacto_correo, contacto_telefono,
  envio_direccion, envio_ciudad, envio_departamento,
  subtotal_centavos, costo_envio_centavos, total_centavos, estado
) values (
  'f8200000-0000-4000-8000-0000000000e1', 'f8200000-0000-4000-8000-000000000004', 'Tres', 'tres.t082@prueba.local',
  '3001234567', 'Calle 1', 'Bogotá', 'Cundinamarca', 9000000, 1000000, 10000000, 'pagado'
);

insert into public.transacciones (referencia, usuario_id, tipo, donacion_mensual_id, pedido_id, monto_centavos, estado, creado_en)
values
  ('t082-1', 'f8200000-0000-4000-8000-000000000002', 'donacion_unica', null, null, 5000000, 'aprobada', '2026-11-02 12:00-05'),
  ('t082-2', 'f8200000-0000-4000-8000-000000000002', 'donacion_mensual', 'f8200000-0000-4000-8000-0000000000d1', null, 2000000, 'aprobada', '2026-11-05 12:00-05'),
  ('t082-3', 'f8200000-0000-4000-8000-000000000003', 'donacion_mensual', 'f8200000-0000-4000-8000-0000000000d2', null, 1000000, 'aprobada', '2026-11-08 12:00-05'),
  ('t082-4', 'f8200000-0000-4000-8000-000000000004', 'donacion_unica', null, null, 3000000, 'rechazada', '2026-11-09 12:00-05'),
  ('t082-5', 'f8200000-0000-4000-8000-000000000005', 'donacion_unica', null, null, 4000000, 'pendiente', '2026-11-09 13:00-05'),
  ('t082-6', 'f8200000-0000-4000-8000-000000000004', 'compra', null, 'f8200000-0000-4000-8000-0000000000e1', 10000000, 'aprobada', '2026-11-11 12:00-05'),
  ('t082-7', 'f8200000-0000-4000-8000-000000000005', 'donacion_unica', null, null, 7000000, 'aprobada', '2026-12-01 00:05-05');

update public.donaciones_mensuales
set estado = 'cancelada', cancelada_en = now()
where id = 'f8200000-0000-4000-8000-0000000000d2';

insert into public.oraciones_en_vivo (id, fecha, hora, titulo, enlace_meet) overriding system value values
  (8201, '2026-11-05', '19:00', 'Oficio uno', 'https://meet.google.com/aaa-bbbb-ccc'),
  (8202, '2026-11-12', '19:00', 'Oficio dos', 'https://meet.google.com/aaa-bbbb-ccd'),
  (8203, '2026-12-03', '19:00', 'Oficio tres', 'https://meet.google.com/aaa-bbbb-cce');

insert into public.asistencias (oracion_en_vivo_id, usuario_id) values
  (8201, 'f8200000-0000-4000-8000-000000000002'),
  (8201, 'f8200000-0000-4000-8000-000000000003'),
  (8201, 'f8200000-0000-4000-8000-000000000004'),
  (8203, 'f8200000-0000-4000-8000-000000000002');

set local role authenticated;
set local request.jwt.claims to '{"sub": "f8200000-0000-4000-8000-000000000002", "role": "authenticated"}';

select throws_ok(
  $$select public.estadisticas_resumen('2026-11-01', '2026-11-30')$$,
  '42501',
  null,
  'Un usuario que no es administrador no puede ver el resumen'
);

select throws_ok(
  $$select * from public.estadisticas_usuarios('2026-11-01', '2026-11-30')$$,
  '42501',
  null,
  'Un usuario que no es administrador no puede ver los usuarios'
);

select throws_ok(
  $$select * from public.estadisticas_oraciones_top('2026-11-01', '2026-11-30')$$,
  '42501',
  null,
  'Un usuario que no es administrador no puede ver las oraciones más consultadas'
);

select throws_ok(
  $$select * from public.estadisticas_donaciones('2026-11-01', '2026-11-30')$$,
  '42501',
  null,
  'Un usuario que no es administrador no puede ver las donaciones'
);

select throws_ok(
  $$select * from public.estadisticas_asistencia('2026-11-01', '2026-11-30')$$,
  '42501',
  null,
  'Un usuario que no es administrador no puede ver la asistencia'
);

reset role;

set local role anon;
set local request.jwt.claims to '{"role": "anon"}';

select throws_ok(
  $$select public.estadisticas_resumen('2026-11-01', '2026-11-30')$$,
  '42501',
  null,
  'Sin sesión no se puede ejecutar el resumen'
);

reset role;

set local role authenticated;
set local request.jwt.claims to '{"sub": "f8200000-0000-4000-8000-000000000001", "role": "authenticated"}';

select throws_ok(
  $$select public.estadisticas_resumen('2026-11-30', '2026-11-01')$$,
  '22023',
  null,
  'Un periodo que termina antes de empezar se rechaza'
);

select is(
  (select array[registrados, nuevos, activos] from public.estadisticas_usuarios('2026-11-01', '2026-11-30')),
  array[5, 1, 3]::bigint[],
  'Usuarios: 5 registrados al cierre, 1 nuevo y 3 activos (eventos o día de oración), sin contar administradores'
);

select is(
  (select array[registrados, nuevos, activos] from public.estadisticas_usuarios('2026-10-01', '2026-10-31')),
  array[4, 4, 1]::bigint[],
  'Usuarios de octubre: el nuevo de noviembre no cuenta y el evento del 31 a las 11:50 p. m. sí'
);

select results_eq(
  $$select clave, consultas from public.estadisticas_oraciones_top('2026-11-01', '2026-11-30')$$,
  $$values ('divina-cita', 3::bigint), ('santo-rosario-hoy', 1::bigint)$$,
  'Oraciones más consultadas en orden, con el evento del 30 a las 11:30 p. m. de Bogotá y sin las del administrador'
);

select results_eq(
  $$select clave from public.estadisticas_oraciones_top('2026-11-01', '2026-11-30', 1)$$,
  $$values ('divina-cita')$$,
  'El límite recorta la lista'
);

select is(
  (
    select array[total_centavos, unicas_centavos, mensuales_centavos, donaciones, donantes, mensuales_activas]
    from public.estadisticas_donaciones('2026-11-01', '2026-11-30')
  ),
  array[8000000, 5000000, 3000000, 3, 2, 1]::bigint[],
  'Donaciones: solo aprobadas del periodo, sin compras, separadas en únicas y mensuales'
);

select results_eq(
  $$select oracion_en_vivo_id, confirmados from public.estadisticas_asistencia('2026-11-01', '2026-11-30')$$,
  $$values (8201::bigint, 3::bigint), (8202::bigint, 0::bigint)$$,
  'Asistencia por oración en vivo del periodo, incluidas las que no tuvieron confirmaciones'
);

select is(
  public.estadisticas_resumen('2026-11-01', '2026-11-30') - 'oraciones_mas_consultadas' - 'asistencia',
  jsonb_build_object(
    'periodo', jsonb_build_object('desde', '2026-11-01', 'hasta', '2026-11-30'),
    'usuarios', jsonb_build_object('registrados', 5, 'nuevos', 1, 'activos', 3),
    'donaciones', jsonb_build_object(
      'total_centavos', 8000000, 'unicas_centavos', 5000000, 'mensuales_centavos', 3000000,
      'donaciones', 3, 'donantes', 2, 'mensuales_activas', 1
    )
  ),
  'El resumen trae el periodo, los usuarios y las donaciones'
);

select is(
  (public.estadisticas_resumen('2026-11-01', '2026-11-30') -> 'asistencia') - 'detalle',
  '{"oraciones": 2, "confirmaciones": 3, "promedio": 1.5}'::jsonb,
  'El resumen trae el total y el promedio de asistencia'
);

select is(
  jsonb_array_length(public.estadisticas_resumen('2026-11-01', '2026-11-30') -> 'oraciones_mas_consultadas'),
  2,
  'El resumen trae las oraciones más consultadas'
);

select is(
  public.estadisticas_resumen('2025-01-01', '2025-01-31') - 'periodo',
  jsonb_build_object(
    'usuarios', jsonb_build_object('registrados', 0, 'nuevos', 0, 'activos', 0),
    'oraciones_mas_consultadas', '[]'::jsonb,
    'donaciones', jsonb_build_object(
      'total_centavos', 0, 'unicas_centavos', 0, 'mensuales_centavos', 0,
      'donaciones', 0, 'donantes', 0, 'mensuales_activas', 1
    ),
    'asistencia', jsonb_build_object('oraciones', 0, 'confirmaciones', 0, 'promedio', 0, 'detalle', '[]'::jsonb)
  ),
  'Un periodo sin datos devuelve ceros y listas vacías'
);

select is(
  public.estadisticas_resumen() -> 'periodo',
  jsonb_build_object(
    'desde', date_trunc('month', (now() at time zone 'America/Bogota'))::date,
    'hasta', (now() at time zone 'America/Bogota')::date
  ),
  'Sin fechas se usa el mes actual hasta hoy'
);

reset role;

select * from finish();

rollback;
