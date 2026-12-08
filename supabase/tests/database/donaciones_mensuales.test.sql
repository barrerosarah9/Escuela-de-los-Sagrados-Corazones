begin;

create extension if not exists pgtap with schema extensions;

select no_plan();

insert into auth.users (id, email, raw_user_meta_data) values
  ('f0610000-0000-4000-8000-000000000001', 'uno.t061@prueba.local', '{"nombre": "Uno"}'),
  ('f0610000-0000-4000-8000-000000000002', 'dos.t061@prueba.local', '{"nombre": "Dos"}');

insert into public.donaciones_mensuales
  (id, usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
values
  ('d0610000-0000-4000-8000-000000000001', 'f0610000-0000-4000-8000-000000000001',
   2500000, 'tarjeta', 'fuente-t061-1', current_date + 30);

select lives_ok(
  $$insert into public.donaciones_mensuales
      (id, usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
    values
      ('d0610000-0000-4000-8000-000000000002', 'f0610000-0000-4000-8000-000000000001',
       1000000, 'nequi', 'fuente-t061-2', current_date + 30)$$,
  'Un usuario con una donación mensual activa puede crear otra'
);

select lives_ok(
  $$insert into public.donaciones_mensuales
      (id, usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
    values
      ('d0610000-0000-4000-8000-000000000003', 'f0610000-0000-4000-8000-000000000001',
       5000000, 'daviplata', 'fuente-t061-3', current_date + 15)$$,
  'Puede crear una tercera con otro medio y otra fecha de cobro'
);

select is(
  (select count(*)::int from public.donaciones_mensuales
   where usuario_id = 'f0610000-0000-4000-8000-000000000001' and estado = 'activa'),
  3,
  'Las tres donaciones mensuales quedan activas a la vez'
);

select is(
  (select array_agg(monto_centavos order by monto_centavos) from public.donaciones_mensuales
   where usuario_id = 'f0610000-0000-4000-8000-000000000001'),
  array[1000000, 2500000, 5000000]::bigint[],
  'Una donación nueva no reemplaza ni cambia el monto de las anteriores'
);

select throws_ok(
  $$insert into public.donaciones_mensuales
      (usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
    values
      ('f0610000-0000-4000-8000-000000000001', 1000000, 'pse', 'fuente-t061-pse', current_date + 30)$$,
  '23514', null,
  'Una donación mensual no acepta PSE'
);

select throws_ok(
  $$insert into public.donaciones_mensuales
      (usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id)
    values
      ('f0610000-0000-4000-8000-000000000001', 1000000, 'tarjeta', 'fuente-t061-sin-fecha')$$,
  '23514', null,
  'Una donación mensual activa necesita la fecha del próximo cobro'
);

update public.donaciones_mensuales
set estado = 'cancelada', cancelada_en = now()
where id = 'd0610000-0000-4000-8000-000000000002';

select is(
  (select array_agg(id::text order by id) from public.donaciones_mensuales
   where usuario_id = 'f0610000-0000-4000-8000-000000000001' and estado = 'activa'),
  array['d0610000-0000-4000-8000-000000000001', 'd0610000-0000-4000-8000-000000000003'],
  'Cancelar una donación mensual deja activas las demás'
);

insert into public.donaciones_mensuales
  (usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
values
  ('f0610000-0000-4000-8000-000000000002', 2000000, 'tarjeta', 'fuente-t061-dos', current_date + 30);

set local role authenticated;
set local request.jwt.claims to '{"sub": "f0610000-0000-4000-8000-000000000001", "role": "authenticated"}';

select is(
  (select count(*)::int from public.donaciones_mensuales),
  3,
  'El usuario ve todas sus donaciones mensuales (activas y canceladas) y no las de otros'
);

select throws_ok(
  $$insert into public.donaciones_mensuales
      (usuario_id, monto_centavos, medio_pago, wompi_fuente_pago_id, proximo_cobro)
    values
      ('f0610000-0000-4000-8000-000000000001', 1000000, 'tarjeta', 'fuente-t061-app', current_date + 30)$$,
  '42501', null,
  'La app no crea donaciones mensuales directamente (solo las Edge Functions)'
);

set local request.jwt.claims to '{"sub": "f0610000-0000-4000-8000-000000000002", "role": "authenticated"}';

select is(
  (select count(*)::int from public.donaciones_mensuales),
  1,
  'Otro usuario solo ve su propia donación'
);

reset role;

select * from finish();

rollback;
