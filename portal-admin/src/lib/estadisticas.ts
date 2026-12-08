import { supabase } from './supabase';
import { esFechaValida, fechaDeHoyEnBogota, sumarDias } from './oracion-en-vivo';

export type OpcionPeriodo =
  | 'mes_actual'
  | 'mes_anterior'
  | 'ultimos_3_meses'
  | 'anio_actual'
  | 'personalizado';

export const OPCIONES_PERIODO: { valor: OpcionPeriodo; etiqueta: string }[] = [
  { valor: 'mes_actual', etiqueta: 'Este mes' },
  { valor: 'mes_anterior', etiqueta: 'Mes anterior' },
  { valor: 'ultimos_3_meses', etiqueta: 'Últimos 3 meses' },
  { valor: 'anio_actual', etiqueta: 'Este año' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
];

export const MENSAJES_ESTADISTICAS = {
  carga: 'No pudimos cargar las estadísticas. Inténtalo de nuevo.',
  sinPermisos: 'Tu cuenta no tiene permisos para ver las estadísticas. Vuelve a iniciar sesión.',
  sinConexion: 'No hay conexión a internet. Revisa tu red e inténtalo de nuevo.',
  fechaVacia: 'Elige la fecha inicial y la final.',
  periodoInvalido: 'La fecha inicial debe ser anterior o igual a la final.',
  fechaFutura: 'El periodo no puede terminar después de hoy.',
};

export const NOMBRES_SECCION: Record<string, string> = {
  dia: 'Santifica el día',
  semana: 'Santifica la semana',
  mes: 'Santifica el mes',
  anio: 'Santifica el año',
  widget: 'Widget',
};

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export type Periodo = { desde: string; hasta: string };

export type OracionConsultada = {
  oracionId: number;
  clave: string;
  nombre: string;
  seccion: string;
  consultas: number;
};

export type AsistenciaOracion = {
  oracionEnVivoId: number;
  fecha: string;
  hora: string;
  titulo: string;
  confirmados: number;
};

export type ResumenEstadisticas = {
  periodo: Periodo;
  usuarios: { registrados: number; nuevos: number; activos: number };
  oracionesMasConsultadas: OracionConsultada[];
  donaciones: {
    totalCentavos: number;
    unicasCentavos: number;
    mensualesCentavos: number;
    donaciones: number;
    donantes: number;
    mensualesActivas: number;
  };
  asistencia: {
    oraciones: number;
    confirmaciones: number;
    promedio: number;
    detalle: AsistenciaOracion[];
  };
};

type FilaOracion = {
  oracion_id: number;
  clave: string;
  nombre: string;
  seccion: string;
  consultas: number;
};

type FilaAsistencia = {
  oracion_en_vivo_id: number;
  fecha: string;
  hora: string;
  titulo: string;
  confirmados: number;
};

type RespuestaResumen = {
  periodo?: { desde?: string; hasta?: string };
  usuarios?: { registrados?: number; nuevos?: number; activos?: number };
  oraciones_mas_consultadas?: FilaOracion[];
  donaciones?: {
    total_centavos?: number;
    unicas_centavos?: number;
    mensuales_centavos?: number;
    donaciones?: number;
    donantes?: number;
    mensuales_activas?: number;
  };
  asistencia?: {
    oraciones?: number;
    confirmaciones?: number;
    promedio?: number;
    detalle?: FilaAsistencia[];
  };
};

const numero = (valor: unknown) => {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
};

function primerDiaDelMes(fecha: string) {
  return `${fecha.slice(0, 8)}01`;
}

function primerDiaMesesAtras(fecha: string, meses: number) {
  const anio = Number(fecha.slice(0, 4));
  const mes = Number(fecha.slice(5, 7)) - 1 - meses;
  const destino = new Date(Date.UTC(anio, mes, 1));
  return destino.toISOString().slice(0, 10);
}

export function rangoDePeriodo(
  opcion: OpcionPeriodo,
  hoy: string = fechaDeHoyEnBogota(),
): Periodo | null {
  switch (opcion) {
    case 'mes_actual':
      return { desde: primerDiaDelMes(hoy), hasta: hoy };
    case 'mes_anterior': {
      const ultimoDia = sumarDias(primerDiaDelMes(hoy), -1);
      return { desde: primerDiaDelMes(ultimoDia), hasta: ultimoDia };
    }
    case 'ultimos_3_meses':
      return { desde: primerDiaMesesAtras(hoy, 2), hasta: hoy };
    case 'anio_actual':
      return { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy };
    default:
      return null;
  }
}

export function validarPeriodo(
  desde: string,
  hasta: string,
  hoy: string = fechaDeHoyEnBogota(),
): string | null {
  if (!esFechaValida(desde) || !esFechaValida(hasta)) return MENSAJES_ESTADISTICAS.fechaVacia;
  if (desde > hasta) return MENSAJES_ESTADISTICAS.periodoInvalido;
  if (hasta > hoy) return MENSAJES_ESTADISTICAS.fechaFutura;
  return null;
}

export function fechaCorta(fecha: string, conAnio = true) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return conAnio ? `${dia} ${MESES_CORTOS[mes - 1]} ${anio}` : `${dia} ${MESES_CORTOS[mes - 1]}`;
}

export function describirPeriodo(periodo: Periodo) {
  if (periodo.desde === periodo.hasta) return fechaCorta(periodo.desde);
  const mismoAnio = periodo.desde.slice(0, 4) === periodo.hasta.slice(0, 4);
  return `${fechaCorta(periodo.desde, !mismoAnio)} – ${fechaCorta(periodo.hasta)}`;
}

function esErrorDeRed(mensaje: string) {
  return /network|fetch|timeout/i.test(mensaje);
}

function aResumen(datos: RespuestaResumen, periodo: Periodo): ResumenEstadisticas {
  return {
    periodo: {
      desde: datos.periodo?.desde ?? periodo.desde,
      hasta: datos.periodo?.hasta ?? periodo.hasta,
    },
    usuarios: {
      registrados: numero(datos.usuarios?.registrados),
      nuevos: numero(datos.usuarios?.nuevos),
      activos: numero(datos.usuarios?.activos),
    },
    oracionesMasConsultadas: (datos.oraciones_mas_consultadas ?? []).map(fila => ({
      oracionId: numero(fila.oracion_id),
      clave: fila.clave,
      nombre: fila.nombre,
      seccion: fila.seccion,
      consultas: numero(fila.consultas),
    })),
    donaciones: {
      totalCentavos: numero(datos.donaciones?.total_centavos),
      unicasCentavos: numero(datos.donaciones?.unicas_centavos),
      mensualesCentavos: numero(datos.donaciones?.mensuales_centavos),
      donaciones: numero(datos.donaciones?.donaciones),
      donantes: numero(datos.donaciones?.donantes),
      mensualesActivas: numero(datos.donaciones?.mensuales_activas),
    },
    asistencia: {
      oraciones: numero(datos.asistencia?.oraciones),
      confirmaciones: numero(datos.asistencia?.confirmaciones),
      promedio: numero(datos.asistencia?.promedio),
      detalle: (datos.asistencia?.detalle ?? []).map(fila => ({
        oracionEnVivoId: numero(fila.oracion_en_vivo_id),
        fecha: fila.fecha,
        hora: fila.hora,
        titulo: fila.titulo,
        confirmados: numero(fila.confirmados),
      })),
    },
  };
}

export async function obtenerResumen(periodo: Periodo): Promise<ResumenEstadisticas> {
  try {
    const { data, error } = await supabase.rpc('estadisticas_resumen', {
      p_desde: periodo.desde,
      p_hasta: periodo.hasta,
    });

    if (error) {
      if (error.code === '42501') throw new Error(MENSAJES_ESTADISTICAS.sinPermisos);
      if (error.code === '22023') throw new Error(MENSAJES_ESTADISTICAS.periodoInvalido);
      throw new Error(
        esErrorDeRed(error.message) ? MENSAJES_ESTADISTICAS.sinConexion : MENSAJES_ESTADISTICAS.carga,
      );
    }

    return aResumen((data ?? {}) as RespuestaResumen, periodo);
  } catch (error) {
    if (error instanceof Error && Object.values(MENSAJES_ESTADISTICAS).includes(error.message)) {
      throw error;
    }
    throw new Error(MENSAJES_ESTADISTICAS.sinConexion);
  }
}
