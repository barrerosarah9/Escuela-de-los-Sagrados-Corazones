import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { formatearPesos, MONTO_MAXIMO_PESOS, MONTO_MINIMO_PESOS } from './monto-donacion';
import { obtenerPerfil } from './perfil';
import { supabase } from './supabase';

const URL_CHECKOUT = 'https://checkout.wompi.co/p/';
const URL_RETORNO = 'https://escuelasagradoscorazones.com/pago/retorno';
const RUTA_RESULTADO = 'donar/resultado';
const PREFIJO_COLOMBIA = '+57';

type TransaccionCreada = {
  referencia: string;
  monto_centavos: number;
  moneda: string;
  expira_en: string;
  firma: string;
};

type DatosDonante = { nombre: string | null; correo: string | null; celular: string | null };

const SIN_DATOS: DatosDonante = { nombre: null, correo: null, celular: null };

type Mensaje = { titulo: string; mensaje: string };

export type ResultadoCheckout =
  | { estado: 'terminado'; transaccionId: string | null; referencia: string }
  | { estado: 'cancelado'; referencia: string }
  | ({ estado: 'error' } & Mensaje);

const SESION_VENCIDA: Mensaje = {
  titulo: 'Tu sesión venció',
  mensaje: 'Vuelve a iniciar sesión e inténtalo de nuevo. No se hizo ningún cobro.',
};

const PAGOS_NO_DISPONIBLES: Mensaje = {
  titulo: 'Pagos no disponibles',
  mensaje: 'En este momento no podemos recibir donaciones. Inténtalo más tarde.',
};

const ERRORES: Record<string, Mensaje> = {
  sin_sesion: SESION_VENCIDA,
  sesion_invalida: SESION_VENCIDA,
  monto_minimo: {
    titulo: 'Monto muy bajo',
    mensaje: `El monto mínimo para donar es ${formatearPesos(MONTO_MINIMO_PESOS)}.`,
  },
  monto_maximo: {
    titulo: 'Monto muy alto',
    mensaje: `El monto máximo para donar es ${formatearPesos(MONTO_MAXIMO_PESOS)}.`,
  },
  cuenta_bloqueada: {
    titulo: 'Cuenta bloqueada',
    mensaje: 'Tu cuenta no puede hacer donaciones en este momento.',
  },
  demasiados_intentos: {
    titulo: 'Demasiados intentos',
    mensaje: 'Espera unos minutos antes de intentarlo de nuevo.',
  },
  configuracion_incompleta: PAGOS_NO_DISPONIBLES,
};

const SIN_CONEXION: Mensaje = {
  titulo: 'Sin conexión',
  mensaje: 'Revisa tu conexión a internet e inténtalo de nuevo. No se hizo ningún cobro.',
};

const ERROR_GENERAL: Mensaje = {
  titulo: 'No pudimos iniciar el pago',
  mensaje: 'No se hizo ningún cobro. Inténtalo de nuevo en unos minutos.',
};

async function codigoDeError(error: unknown): Promise<string | null> {
  if (!(error instanceof FunctionsHttpError)) return null;
  try {
    const cuerpo = await error.context.json();
    return typeof cuerpo?.error === 'string' ? cuerpo.error : null;
  } catch {
    return null;
  }
}

function textoOpcional(valor: string | null | undefined): string | null {
  const limpio = valor?.trim();
  return limpio ? limpio : null;
}

export function celularColombiano(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  const local = digitos.length === 12 && digitos.startsWith('57') ? digitos.slice(2) : digitos;
  return /^3\d{9}$/.test(local) ? local : null;
}

async function datosDelDonante(): Promise<DatosDonante> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return SIN_DATOS;
    const perfil = await obtenerPerfil(session.user.id);
    return {
      nombre: textoOpcional(perfil?.nombre),
      correo: textoOpcional(perfil?.correo ?? session.user.email),
      celular: celularColombiano(perfil?.telefono),
    };
  } catch {
    return SIN_DATOS;
  }
}

function construirUrlCheckout(
  transaccion: TransaccionCreada,
  llavePublica: string,
  redireccion: string,
  donante: DatosDonante,
): string {
  const parametros: [string, string][] = [
    ['public-key', llavePublica],
    ['currency', transaccion.moneda],
    ['amount-in-cents', String(transaccion.monto_centavos)],
    ['reference', transaccion.referencia],
    ['signature:integrity', transaccion.firma],
    ['expiration-time', transaccion.expira_en],
    ['redirect-url', redireccion],
  ];
  if (donante.correo) parametros.push(['customer-data:email', donante.correo]);
  if (donante.nombre) parametros.push(['customer-data:full-name', donante.nombre]);
  if (donante.celular) {
    parametros.push(['customer-data:phone-number-prefix', PREFIJO_COLOMBIA]);
    parametros.push(['customer-data:phone-number', donante.celular]);
  }
  const consulta = parametros
    .map(([clave, valor]) => `${clave}=${encodeURIComponent(valor)}`)
    .join('&');
  return `${URL_CHECKOUT}?${consulta}`;
}

function leerTransaccionId(url: string): string | null {
  const { queryParams } = Linking.parse(url);
  const id = queryParams?.id;
  return typeof id === 'string' && id.length > 0 ? id : null;
}

export async function abrirCheckoutDonacion(montoCentavos: number): Promise<ResultadoCheckout> {
  const llavePublica = process.env.EXPO_PUBLIC_WOMPI_PUBLIC_KEY;
  if (!llavePublica) {
    return { estado: 'error', ...PAGOS_NO_DISPONIBLES };
  }

  const [{ data, error }, donante] = await Promise.all([
    supabase.functions.invoke<TransaccionCreada>('crear-transaccion', {
      method: 'POST',
      body: { monto_centavos: montoCentavos },
    }),
    datosDelDonante(),
  ]);

  if (error || !data) {
    if (error instanceof FunctionsFetchError) {
      return { estado: 'error', ...SIN_CONEXION };
    }
    const codigo = await codigoDeError(error);
    return { estado: 'error', ...((codigo && ERRORES[codigo]) || ERROR_GENERAL) };
  }

  const urlApp = Linking.createURL(RUTA_RESULTADO);
  const redireccion = `${URL_RETORNO}?app=${encodeURIComponent(urlApp)}`;

  try {
    const resultado = await WebBrowser.openAuthSessionAsync(
      construirUrlCheckout(data, llavePublica, redireccion, donante),
      urlApp,
      { preferEphemeralSession: true },
    );
    if (resultado.type === 'success') {
      return {
        estado: 'terminado',
        transaccionId: leerTransaccionId(resultado.url),
        referencia: data.referencia,
      };
    }
    return { estado: 'cancelado', referencia: data.referencia };
  } catch {
    return { estado: 'error', ...ERROR_GENERAL };
  }
}
