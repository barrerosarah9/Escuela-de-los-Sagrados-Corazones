create or replace function public.periodo_estadisticas(p_desde date default null, p_hasta date default null)
returns table (desde timestamptz, hasta timestamptz, fecha_desde date, fecha_hasta date)
language plpgsql
stable
set search_path = ''
as $$
declare
  v_hoy date := (now() at time zone 'America/Bogota')::date;
  v_desde date := coalesce(p_desde, date_trunc('month', v_hoy)::date);
  v_hasta date := coalesce(p_hasta, v_hoy);
begin
  if not public.es_admin() then
    raise exception 'Solo un administrador puede consultar las estadísticas'
      using errcode = '42501';
  end if;

  if v_desde > v_hasta then
    raise exception 'El periodo empieza (%) después de terminar (%)', v_desde, v_hasta
      using errcode = '22023', hint = 'periodo_invalido';
  end if;

  return query
  select
    v_desde::timestamp at time zone 'America/Bogota',
    (v_hasta + 1)::timestamp at time zone 'America/Bogota',
    v_desde,
    v_hasta;
end;
$$;

comment on function public.periodo_estadisticas(date, date) is
  'Valida el rol de administrador y convierte el periodo (fechas de Bogotá, hasta incluido) en un rango [desde, hasta). Sin fechas = mes actual hasta hoy.';


create or replace function public.estadisticas_usuarios(p_desde date default null, p_hasta date default null)
returns table (registrados bigint, nuevos bigint, activos bigint)
language plpgsql
stable
set search_path = ''
as $$
declare
  p record;
begin
  select * into p from public.periodo_estadisticas(p_desde, p_hasta);

  return query
  select
    (
      select count(*)
      from public.perfiles pe
      where pe.rol = 'usuario'
        and pe.creado_en < p.hasta
    ),
    (
      select count(*)
      from public.perfiles pe
      where pe.rol = 'usuario'
        and pe.creado_en >= p.desde
        and pe.creado_en < p.hasta
    ),
    (
      select count(*)
      from public.perfiles pe
      where pe.rol = 'usuario'
        and (
          exists (
            select 1
            from public.eventos e
            where e.usuario_id = pe.id
              and e.creado_en >= p.desde
              and e.creado_en < p.hasta
          )
          or exists (
            select 1
            from public.dias_oracion d
            where d.usuario_id = pe.id
              and d.fecha between p.fecha_desde and p.fecha_hasta
          )
        )
    );
end;
$$;

comment on function public.estadisticas_usuarios(date, date) is
  'Usuarios (sin administradores): registrados al cierre del periodo, nuevos del periodo y activos (con un evento de uso o un día de oración en el periodo).';


create or replace function public.estadisticas_oraciones_top(
  p_desde date default null,
  p_hasta date default null,
  p_limite integer default 5
)
returns table (oracion_id smallint, clave text, nombre text, seccion public.seccion_oracion, consultas bigint)
language plpgsql
stable
set search_path = ''
as $$
declare
  p record;
begin
  select * into p from public.periodo_estadisticas(p_desde, p_hasta);

  return query
  select o.id, o.clave, o.nombre, o.seccion, count(*)
  from public.eventos e
  join public.perfiles pe on pe.id = e.usuario_id and pe.rol = 'usuario'
  join public.oraciones o on o.id = e.oracion_id
  where e.tipo = 'oracion_consultada'
    and e.creado_en >= p.desde
    and e.creado_en < p.hasta
  group by o.id
  order by count(*) desc, o.orden, o.id
  limit least(greatest(coalesce(p_limite, 5), 1), 50);
end;
$$;

comment on function public.estadisticas_oraciones_top(date, date, integer) is
  'Oraciones más consultadas por los usuarios (sin administradores) en el periodo, según los eventos oracion_consultada con oracion_id. Límite entre 1 y 50.';


create or replace function public.estadisticas_donaciones(p_desde date default null, p_hasta date default null)
returns table (
  total_centavos bigint,
  unicas_centavos bigint,
  mensuales_centavos bigint,
  donaciones bigint,
  donantes bigint,
  mensuales_activas bigint
)
language plpgsql
stable
set search_path = ''
as $$
declare
  p record;
begin
  select * into p from public.periodo_estadisticas(p_desde, p_hasta);

  return query
  select
    coalesce(sum(t.monto_centavos), 0)::bigint,
    coalesce(sum(t.monto_centavos) filter (where t.tipo = 'donacion_unica'), 0)::bigint,
    coalesce(sum(t.monto_centavos) filter (where t.tipo = 'donacion_mensual'), 0)::bigint,
    count(t.id),
    count(distinct t.usuario_id),
    (
      select count(*)
      from public.donaciones_mensuales dm
      where dm.estado = 'activa'
    )
  from public.transacciones t
  where t.estado = 'aprobada'
    and t.tipo in ('donacion_unica', 'donacion_mensual')
    and t.creado_en >= p.desde
    and t.creado_en < p.hasta;
end;
$$;

comment on function public.estadisticas_donaciones(date, date) is
  'Donaciones aprobadas del periodo en centavos COP (únicas y cobros mensuales), número de pagos y de donantes; mensuales_activas es el número actual, no depende del periodo.';


create or replace function public.estadisticas_asistencia(p_desde date default null, p_hasta date default null)
returns table (oracion_en_vivo_id bigint, fecha date, hora time, titulo text, confirmados bigint)
language plpgsql
stable
set search_path = ''
as $$
declare
  p record;
begin
  select * into p from public.periodo_estadisticas(p_desde, p_hasta);

  return query
  select o.id, o.fecha, o.hora, o.titulo, count(a.usuario_id)
  from public.oraciones_en_vivo o
  left join public.asistencias a on a.oracion_en_vivo_id = o.id
  where o.fecha between p.fecha_desde and p.fecha_hasta
  group by o.id
  order by o.fecha;
end;
$$;

comment on function public.estadisticas_asistencia(date, date) is
  'Asistencia confirmada a cada oración en vivo con fecha dentro del periodo.';


create or replace function public.estadisticas_resumen(p_desde date default null, p_hasta date default null)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  p record;
begin
  select * into p from public.periodo_estadisticas(p_desde, p_hasta);

  return jsonb_build_object(
    'periodo', jsonb_build_object('desde', p.fecha_desde, 'hasta', p.fecha_hasta),
    'usuarios', (
      select to_jsonb(u)
      from public.estadisticas_usuarios(p.fecha_desde, p.fecha_hasta) u
    ),
    'oraciones_mas_consultadas', (
      select coalesce(jsonb_agg(to_jsonb(o) order by o.consultas desc), '[]'::jsonb)
      from public.estadisticas_oraciones_top(p.fecha_desde, p.fecha_hasta, 5) o
    ),
    'donaciones', (
      select to_jsonb(d)
      from public.estadisticas_donaciones(p.fecha_desde, p.fecha_hasta) d
    ),
    'asistencia', (
      select jsonb_build_object(
        'oraciones', count(*),
        'confirmaciones', coalesce(sum(a.confirmados), 0),
        'promedio', coalesce(round(avg(a.confirmados), 1), 0),
        'detalle', coalesce(jsonb_agg(to_jsonb(a) order by a.fecha), '[]'::jsonb)
      )
      from public.estadisticas_asistencia(p.fecha_desde, p.fecha_hasta) a
    )
  );
end;
$$;

comment on function public.estadisticas_resumen(date, date) is
  'Los cuatro indicadores del panel (HU-55) en un solo JSON para el portal (T-083).';


revoke execute on function public.periodo_estadisticas(date, date) from public, anon;
revoke execute on function public.estadisticas_usuarios(date, date) from public, anon;
revoke execute on function public.estadisticas_oraciones_top(date, date, integer) from public, anon;
revoke execute on function public.estadisticas_donaciones(date, date) from public, anon;
revoke execute on function public.estadisticas_asistencia(date, date) from public, anon;
revoke execute on function public.estadisticas_resumen(date, date) from public, anon;

grant execute on function public.periodo_estadisticas(date, date) to authenticated;
grant execute on function public.estadisticas_usuarios(date, date) to authenticated;
grant execute on function public.estadisticas_oraciones_top(date, date, integer) to authenticated;
grant execute on function public.estadisticas_donaciones(date, date) to authenticated;
grant execute on function public.estadisticas_asistencia(date, date) to authenticated;
grant execute on function public.estadisticas_resumen(date, date) to authenticated;
