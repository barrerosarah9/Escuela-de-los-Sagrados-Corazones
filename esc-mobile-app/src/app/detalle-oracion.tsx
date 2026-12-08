import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, type ComponentProps } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../components/app-text';
import { BackHeader } from '../components/back-header';
import { EstadoError } from '../components/estado-error';
import { EstadoVacio } from '../components/estado-vacio';
import { ListaCarga } from '../components/lista-carga';
import { Logo } from '../components/logo';
import { PdfOracion } from '../components/pdf-oracion';
import { VideoOracion } from '../components/video-oracion';
import {
  obtenerAsignacionesDeHoy,
  obtenerContenidosDeOraciones,
  obtenerContenidosPorId,
  obtenerOracionesPorClave,
  type ContenidoOracion,
  type SeccionCatalogo,
} from '../lib/oraciones-hoy';
import { esDeSantificaElDia, registrarDiaDeOracion } from '../lib/racha';
import { useSession } from '../lib/session';
import { useCarga } from '../lib/use-carga';
import { colors, fonts, radius } from '../theme';

const ETIQUETAS: Partial<Record<SeccionCatalogo, string>> = {
  dia: 'Oración de la jornada',
  semana: 'Oficio semanal',
  mes: 'Oración del mes',
};

async function cargarDetalle(clave: string, contenidoId: number | null) {
  const [oracion] = await obtenerOracionesPorClave([clave]);
  if (!oracion) return null;

  let contenidos: ContenidoOracion[];
  if (contenidoId) {
    contenidos = await obtenerContenidosPorId([contenidoId]);
  } else if (oracion.es_fija) {
    contenidos = await obtenerContenidosDeOraciones([oracion.id]);
  } else {
    const asignado = (await obtenerAsignacionesDeHoy()).get(oracion.id);
    contenidos = asignado ? await obtenerContenidosPorId([asignado]) : [];
  }

  return {
    oracion,
    contenidos: contenidos.filter((contenido) => contenido.oracion_id === oracion.id),
  };
}

function Formato({
  icono,
  titulo,
}: {
  icono: ComponentProps<typeof Ionicons>['name'];
  titulo: string;
}) {
  return (
    <View style={styles.formato}>
      <View style={styles.formatoIcono}>
        <Ionicons name={icono} size={20} color={colors.blue} />
      </View>
      <View style={styles.formatoTextos}>
        <AppText style={styles.formatoTitulo}>{titulo}</AppText>
        <AppText variant="caption">Disponible pronto</AppText>
      </View>
    </View>
  );
}

function TarjetaContenido({
  contenido,
  titulo,
  mostrarNombre,
}: {
  contenido: ContenidoOracion;
  titulo: string;
  mostrarNombre: boolean;
}) {
  return (
    <View style={styles.tarjeta}>
      {mostrarNombre ? <AppText style={styles.nombre}>{contenido.nombre}</AppText> : null}
      {contenido.youtube_url ? (
        <VideoOracion enlace={contenido.youtube_url} titulo={titulo} />
      ) : null}
      {contenido.pdf_path ? (
        <PdfOracion
          contenidoId={contenido.id}
          ruta={contenido.pdf_path}
          nombre={contenido.nombre}
        />
      ) : null}
      {contenido.imagen_path ? (
        <Formato icono="image-outline" titulo="Imagen de la oración" />
      ) : null}
    </View>
  );
}

export default function DetalleOracionScreen() {
  const { oracion, contenido } = useLocalSearchParams<{ oracion: string; contenido?: string }>();
  const clave = typeof oracion === 'string' ? oracion : '';
  const numero = Number(contenido);
  const contenidoId = Number.isInteger(numero) && numero > 0 ? numero : null;
  const carga = useCarga(
    useCallback(() => cargarDetalle(clave, contenidoId), [clave, contenidoId]),
  );
  const { session } = useSession();
  const usuarioId = session?.user.id;
  const seccion = carga.datos?.oracion.seccion;
  const cuentaParaLaRacha = esDeSantificaElDia(clave) || seccion === 'dia';

  useEffect(() => {
    if (cuentaParaLaRacha && usuarioId) void registrarDiaDeOracion(usuarioId);
  }, [cuentaParaLaRacha, usuarioId]);

  const renderCuerpo = () => {
    if (carga.estado === 'cargando') return <ListaCarga filas={2} />;
    if (carga.estado === 'error') {
      return (
        <EstadoError
          motivo={carga.motivo}
          titulo="No pudimos cargar la oración"
          onReintentar={carga.reintentar}
        />
      );
    }
    if (!carga.datos) {
      return (
        <EstadoVacio
          icono="compass-outline"
          titulo="No encontramos esta oración"
          mensaje="Vuelve a la pestaña Oración y elige otra."
        />
      );
    }

    const { oracion: datosOracion, contenidos } = carga.datos;
    const unico = contenidos.length === 1 ? contenidos[0] : null;

    return (
      <>
        <View style={styles.encabezado}>
          <AppText variant="eyebrow">{ETIQUETAS[datosOracion.seccion] ?? 'Oración'}</AppText>
          <AppText variant="display" accessibilityRole="header">
            {datosOracion.nombre}
          </AppText>
          {unico && unico.nombre !== datosOracion.nombre ? (
            <AppText variant="subtitle">{unico.nombre}</AppText>
          ) : null}
          {contenidos.length > 0 ? (
            <AppText color={colors.textSecondary}>
              Haz silencio, respira y prepara el corazón.
            </AppText>
          ) : null}
        </View>
        {contenidos.length === 0 ? (
          <EstadoVacio
            icono="time-outline"
            titulo="Esta oración estará disponible próximamente."
            mensaje="Estamos preparando este espacio con cuidado para acompañar tu oración."
          />
        ) : (
          <View style={styles.contenidos}>
            {contenidos.map((item) => (
              <TarjetaContenido
                key={item.id}
                contenido={item}
                titulo={datosOracion.nombre}
                mostrarNombre={!unico}
              />
            ))}
          </View>
        )}
      </>
    );
  };

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'left', 'right', 'bottom']}>
      <BackHeader derecha={<Logo />} />
      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={
          <RefreshControl
            refreshing={carga.refrescando}
            onRefresh={carga.refrescar}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {renderCuerpo()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    paddingBottom: 32,
  },
  encabezado: {
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  contenidos: {
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  tarjeta: {
    gap: 14,
    padding: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  nombre: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.text,
  },
  formato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  formatoIcono: {
    width: 44,
    height: 44,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueLight,
  },
  formatoTextos: {
    flex: 1,
    gap: 2,
  },
  formatoTitulo: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
});
