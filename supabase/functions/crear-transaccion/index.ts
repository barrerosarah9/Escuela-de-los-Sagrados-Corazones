import { createClient } from 'npm:@supabase/supabase-js@2';
import { firmaIntegridad } from '../_shared/wompi/firma.ts';

const MONEDA = 'COP';
const MONTO_MINIMO_CENTAVOS = 150_000;
const MONTO_MAXIMO_CENTAVOS = 1_000_000_000;
const MINUTOS_VIGENCIA = 30;
const MINUTOS_VENTANA = 10;
const MAX_PENDIENTES_EN_VENTANA = 5;

function claveSecreta(): string {
  const llaves = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (llaves) {
    const valor = JSON.parse(llaves).default;
    if (valor) return valor;
  }
  const legado = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!legado) throw new Error('Falta la clave secreta del proyecto');
  return legado;
}

function responder(estado: number, cuerpo: Record<string, unknown>): Response {
  return Response.json(cuerpo, { status: estado });
}

function leerMonto(cuerpo: unknown): number | null {
  if (typeof cuerpo !== 'object' || cuerpo === null) return null;
  const valor = (cuerpo as Record<string, unknown>).monto_centavos;
  if (typeof valor !== 'number' || !Number.isSafeInteger(valor)) return null;
  return valor;
}

function nuevaReferencia(): string {
  return `DON-${crypto.randomUUID()}`;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return responder(405, { error: 'metodo_no_permitido' });

  const secreto = Deno.env.get('WOMPI_INTEGRITY_SECRET');
  if (!secreto) {
    console.error('Falta WOMPI_INTEGRITY_SECRET');
    return responder(500, { error: 'configuracion_incompleta' });
  }

  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return responder(401, { error: 'sin_sesion' });

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, claveSecreta(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const {
    data: { user },
    error: errorUsuario,
  } = await admin.auth.getUser(token);
  if (errorUsuario || !user) return responder(401, { error: 'sesion_invalida' });

  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return responder(400, { error: 'cuerpo_invalido' });
  }

  const monto = leerMonto(cuerpo);
  if (monto === null || monto % 100 !== 0) return responder(400, { error: 'monto_invalido' });
  if (monto < MONTO_MINIMO_CENTAVOS) {
    return responder(400, { error: 'monto_minimo', monto_minimo_centavos: MONTO_MINIMO_CENTAVOS });
  }
  if (monto > MONTO_MAXIMO_CENTAVOS) {
    return responder(400, { error: 'monto_maximo', monto_maximo_centavos: MONTO_MAXIMO_CENTAVOS });
  }

  const { data: perfil, error: errorPerfil } = await admin
    .from('perfiles')
    .select('bloqueado')
    .eq('id', user.id)
    .maybeSingle();
  if (errorPerfil) {
    console.error('perfil', errorPerfil);
    return responder(500, { error: 'error_transaccion' });
  }
  if (!perfil) return responder(403, { error: 'sin_perfil' });
  if (perfil.bloqueado) return responder(403, { error: 'cuenta_bloqueada' });

  const desde = new Date(Date.now() - MINUTOS_VENTANA * 60_000).toISOString();
  const { count, error: errorConteo } = await admin
    .from('transacciones')
    .select('id', { count: 'exact', head: true })
    .eq('usuario_id', user.id)
    .eq('estado', 'pendiente')
    .gte('creado_en', desde);
  if (errorConteo) {
    console.error('conteo', errorConteo);
    return responder(500, { error: 'error_transaccion' });
  }
  if ((count ?? 0) >= MAX_PENDIENTES_EN_VENTANA) {
    return responder(429, { error: 'demasiados_intentos' });
  }

  let referencia = '';
  for (let intento = 0; intento < 2 && !referencia; intento++) {
    const candidata = nuevaReferencia();
    const { error } = await admin.from('transacciones').insert({
      referencia: candidata,
      usuario_id: user.id,
      tipo: 'donacion_unica',
      monto_centavos: monto,
      moneda: MONEDA,
    });
    if (!error) {
      referencia = candidata;
    } else if (error.code !== '23505') {
      console.error('insertar', error);
      return responder(500, { error: 'error_transaccion' });
    }
  }
  if (!referencia) return responder(500, { error: 'error_transaccion' });

  const expiraEn = new Date(Date.now() + MINUTOS_VIGENCIA * 60_000).toISOString();
  const firma = await firmaIntegridad({
    referencia,
    montoCentavos: monto,
    moneda: MONEDA,
    expiracion: expiraEn,
    secreto,
  });

  return responder(201, {
    referencia,
    monto_centavos: monto,
    moneda: MONEDA,
    expira_en: expiraEn,
    firma,
  });
});
