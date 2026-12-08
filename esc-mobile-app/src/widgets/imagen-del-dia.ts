import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { fechaHoyBogota } from '../lib/perfil';
import { supabase } from '../lib/supabase';

const BUCKET_IMAGENES = 'contenidos-imagenes';
const CLAVE_CONTENIDO_GUARDADO = 'widget:imagen-del-dia';
const CLAVE_TAMANO_GUARDADO = 'widget:imagen-del-dia:tamano';
const CLAVE_DIA_REVISADO = 'widget:imagen-del-dia:revisado';
const LADO_MAXIMO_PX = 720;
const SEGUNDOS_URL_FIRMADA = 300;

type ImagenAsignada = { contenidoId: number; ruta: string };

type DiaVigente = { fecha: string; imagen: ImagenAsignada | null };

export type ImagenWidget = {
  uri: `data:image/png;base64,${string}`;
  ancho: number;
  alto: number;
};

export type OpcionesActualizacion = { forzar?: boolean };

function carpetaWidget() {
  const carpeta = new Directory(Paths.document, 'widget');
  carpeta.create({ intermediates: true, idempotent: true });
  return carpeta;
}

function archivoImagen() {
  return new File(carpetaWidget(), 'imagen-del-dia.png');
}

function contenidoGuardado() {
  const valor = Number(localStorage.getItem(CLAVE_CONTENIDO_GUARDADO));
  return Number.isInteger(valor) && valor > 0 ? valor : null;
}

function tamanoGuardado() {
  const [ancho, alto] = (localStorage.getItem(CLAVE_TAMANO_GUARDADO) ?? '').split('x').map(Number);
  return ancho > 0 && alto > 0 ? { ancho, alto } : null;
}

export function leerImagenGuardada(): ImagenWidget | null {
  try {
    const archivo = archivoImagen();
    const tamano = tamanoGuardado();
    if (!archivo.exists || !tamano) return null;
    return { uri: `data:image/png;base64,${archivo.base64Sync()}`, ...tamano };
  } catch {
    return null;
  }
}

async function buscarDiaVigente(): Promise<DiaVigente | null> {
  const [{ data: dia, error: errorDia }, { data: oracion, error: errorOracion }] =
    await Promise.all([
      supabase.from('calendario_dias').select('fecha').eq('vigente', true).maybeSingle(),
      supabase.from('oraciones').select('id').eq('seccion', 'widget').maybeSingle(),
    ]);
  if (errorDia || errorOracion) throw errorDia ?? errorOracion;
  if (!dia || !oracion) return null;

  const fecha = dia.fecha as string;

  const { data: asignacion, error: errorAsignacion } = await supabase
    .from('calendario_contenidos')
    .select('contenido_id')
    .eq('fecha', fecha)
    .eq('oracion_id', oracion.id)
    .maybeSingle();
  if (errorAsignacion) throw errorAsignacion;
  if (!asignacion) return { fecha, imagen: null };

  const { data: contenido, error: errorContenido } = await supabase
    .from('contenidos')
    .select('id, imagen_path')
    .eq('id', asignacion.contenido_id)
    .maybeSingle();
  if (errorContenido) throw errorContenido;
  if (!contenido?.imagen_path) return { fecha, imagen: null };

  return {
    fecha,
    imagen: { contenidoId: contenido.id as number, ruta: contenido.imagen_path as string },
  };
}

async function descargarYReducir(imagen: ImagenAsignada) {
  const { data, error } = await supabase.storage
    .from(BUCKET_IMAGENES)
    .createSignedUrl(imagen.ruta, SEGUNDOS_URL_FIRMADA);
  if (error || !data) return false;

  const temporal = new File(Paths.cache, `widget-${imagen.contenidoId}`);
  if (temporal.exists) temporal.delete();
  const descargada = await File.downloadFileAsync(data.signedUrl, temporal);

  try {
    const original = await ImageManipulator.manipulate(descargada.uri).renderAsync();
    const contexto = ImageManipulator.manipulate(descargada.uri);
    if (Math.max(original.width, original.height) > LADO_MAXIMO_PX) {
      contexto.resize(
        original.width >= original.height ? { width: LADO_MAXIMO_PX } : { height: LADO_MAXIMO_PX },
      );
    }
    const reducida = await (await contexto.renderAsync()).saveAsync({ format: SaveFormat.PNG });
    new File(reducida.uri).copySync(archivoImagen(), { overwrite: true });
    localStorage.setItem(CLAVE_TAMANO_GUARDADO, `${reducida.width}x${reducida.height}`);
    localStorage.setItem(CLAVE_CONTENIDO_GUARDADO, String(imagen.contenidoId));
    return true;
  } finally {
    if (temporal.exists) temporal.delete();
  }
}

export async function actualizarImagenDelDia(
  opciones: OpcionesActualizacion = {},
): Promise<ImagenWidget | null> {
  const hoy = fechaHoyBogota();
  if (!opciones.forzar && localStorage.getItem(CLAVE_DIA_REVISADO) === hoy) {
    return leerImagenGuardada();
  }

  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return leerImagenGuardada();

    const dia = await buscarDiaVigente();
    if (!dia) return leerImagenGuardada();

    const guardada = leerImagenGuardada();
    const yaGuardada = guardada !== null && contenidoGuardado() === dia.imagen?.contenidoId;
    if (dia.imagen && !yaGuardada) {
      const descargada = await descargarYReducir(dia.imagen);
      if (!descargada) return guardada;
    }

    if (dia.fecha === hoy) {
      localStorage.setItem(CLAVE_DIA_REVISADO, hoy);
    }
  } catch {
    return leerImagenGuardada();
  }
  return leerImagenGuardada();
}
