import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState, type ComponentProps } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/app-text';
import { Avatar } from '../../components/avatar';
import { Button } from '../../components/button';
import { EstadoError } from '../../components/estado-error';
import { MenuRow, MenuSeparator } from '../../components/menu-row';
import { PerfilSkeleton } from '../../components/perfil-skeleton';
import { cerrarSesion, confirmarCierreDeSesion } from '../../lib/cerrar-sesion';
import { obtenerPerfil, type Perfil } from '../../lib/perfil';
import { obtenerResumenRacha, type ResumenRacha } from '../../lib/racha';
import { useSession } from '../../lib/session';
import { colors, fonts, radius } from '../../theme';

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const DESFASE_BOGOTA_MS = 5 * 3_600_000;

type IconoDato = ComponentProps<typeof Ionicons>['name'];

function formatearMiembroDesde(creadoEn: string) {
  const fecha = new Date(Date.parse(creadoEn) - DESFASE_BOGOTA_MS);
  return `${MESES[fecha.getUTCMonth()]} de ${fecha.getUTCFullYear()}`;
}

function textoDias(dias: number) {
  return dias === 1 ? '1 día' : `${dias} días`;
}

function proximamente(opcion: string) {
  Alert.alert('Disponible pronto', `${opcion} estará disponible en una próxima versión.`);
}

function FilaDato({ icon, label, value }: { icon: IconoDato; label: string; value: string }) {
  return (
    <View style={styles.dato}>
      <Ionicons name={icon} size={18} color={colors.blue} />
      <View style={styles.datoTextos}>
        <AppText variant="caption" color={colors.textSecondary}>
          {label}
        </AppText>
        <AppText style={styles.datoValor}>{value}</AppText>
      </View>
    </View>
  );
}

function Racha({ racha }: { racha: ResumenRacha | null }) {
  if (racha === null) {
    return (
      <View style={[styles.estadistica, styles.estadisticaAmarilla]}>
        <AppText style={styles.estadisticaEtiqueta}>Racha de oración</AppText>
        <AppText style={styles.estadisticaPendiente}>No disponible por ahora</AppText>
      </View>
    );
  }

  return (
    <View style={styles.racha}>
      <View style={styles.estadisticas}>
        <View
          style={[styles.estadistica, styles.estadisticaAmarilla]}
          accessible
          accessibilityLabel={`Racha actual: ${textoDias(racha.actual)}`}
        >
          <AppText style={styles.estadisticaEtiqueta}>Racha actual</AppText>
          <AppText style={styles.estadisticaValor}>{textoDias(racha.actual)}</AppText>
        </View>
        <View
          style={[styles.estadistica, styles.estadisticaAzul]}
          accessible
          accessibilityLabel={`Mejor racha: ${textoDias(racha.mejor)}`}
        >
          <AppText style={[styles.estadisticaEtiqueta, styles.textoAzul]}>Mejor racha</AppText>
          <AppText style={[styles.estadisticaValor, styles.textoAzul]}>
            {textoDias(racha.mejor)}
          </AppText>
        </View>
      </View>
      {racha.actual === 0 ? (
        <AppText style={styles.ayudaRacha}>
          Abre una oración de Santifica el día para empezar tu racha.
        </AppText>
      ) : null}
    </View>
  );
}

export default function PerfilScreen() {
  const { session } = useSession();
  const usuarioId = session?.user.id;
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [racha, setRacha] = useState<ResumenRacha | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(false);
  const [reintentando, setReintentando] = useState(false);
  const [cerrando, setCerrando] = useState(false);

  const cargar = useCallback(async () => {
    if (!usuarioId) return;
    try {
      setPerfil(await obtenerPerfil(usuarioId));
      setErrorCarga(false);
    } catch {
      setErrorCarga(true);
    }
    try {
      setRacha(await obtenerResumenRacha(usuarioId));
    } catch {
      setRacha(null);
    }
    setCargando(false);
  }, [usuarioId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const refrescar = async () => {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  };

  const reintentar = async () => {
    setReintentando(true);
    await cargar();
    setReintentando(false);
  };

  const salir = () => {
    confirmarCierreDeSesion(async () => {
      setCerrando(true);
      try {
        await cerrarSesion();
      } catch {
        setCerrando(false);
        Alert.alert(
          'No pudimos cerrar sesión',
          'Revisa tu conexión a internet e inténtalo de nuevo.',
        );
      }
    });
  };

  if (cargando && !perfil) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        scrollEnabled={false}
      >
        <PerfilSkeleton />
      </ScrollView>
    );
  }

  const nombre = perfil?.nombre ?? '';
  const correo = perfil?.correo ?? session?.user.email ?? '';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.primary} />
      }
    >
      <View style={styles.header}>
        <Avatar nombre={nombre || correo} fotoPath={perfil?.foto_path} style={styles.avatar} />
        <AppText style={styles.name}>{nombre || 'Tu perfil'}</AppText>
      </View>

      {errorCarga && !perfil ? (
        <EstadoError
          titulo="No pudimos cargar tu perfil"
          mensaje="Revisa tu conexión a internet e inténtalo de nuevo."
          onReintentar={() => void reintentar()}
          reintentando={reintentando}
          style={styles.error}
        />
      ) : null}

      {perfil ? (
        <>
          <Racha racha={racha} />

          <View style={styles.section}>
            <AppText variant="eyebrow">Datos básicos</AppText>
            <View style={styles.card}>
              <FilaDato icon="mail-outline" label="Correo" value={correo} />
              <View style={styles.datoSeparador} />
              <FilaDato
                icon="call-outline"
                label="Teléfono"
                value={perfil.telefono ?? 'Sin agregar'}
              />
              <View style={styles.datoSeparador} />
              <FilaDato
                icon="calendar-outline"
                label="Miembro desde"
                value={formatearMiembroDesde(perfil.creado_en)}
              />
            </View>
          </View>
        </>
      ) : null}

      <View style={styles.section}>
        <AppText variant="eyebrow">Mi actividad</AppText>
        <View style={styles.card}>
          <MenuRow
            icon="heart-outline"
            title="Mis donaciones"
            description="Donaciones únicas y mensuales"
            onPress={() => proximamente('Mis donaciones')}
          />
          <MenuSeparator />
          <MenuRow
            icon="bag-handle-outline"
            title="Mis pedidos"
            description="Compras de la tienda"
            onPress={() => proximamente('Mis pedidos')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="eyebrow">Cuenta</AppText>
        <View style={styles.card}>
          <MenuRow
            icon="person-outline"
            title="Editar perfil"
            description="Foto, nombre y teléfono"
            disabled={!perfil}
            onPress={() => router.push('/editar-perfil')}
          />
          <MenuSeparator />
          <MenuRow
            icon="settings-outline"
            title="Configuración de la cuenta"
            description="Seguridad, privacidad y comunicaciones"
            onPress={() => router.push('/configuracion')}
          />
        </View>
      </View>

      <Button
        title={cerrando ? 'Cerrando sesión…' : 'Cerrar sesión'}
        variant="danger"
        icon={<Ionicons name="log-out-outline" size={20} color={colors.primary} />}
        disabled={cerrando}
        onPress={salir}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 24,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    marginBottom: 8,
    borderWidth: 3,
    borderColor: colors.accent,
  },
  name: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.8,
    textAlign: 'center',
    color: colors.text,
  },
  racha: {
    gap: 8,
  },
  estadisticas: {
    flexDirection: 'row',
    gap: 10,
  },
  estadistica: {
    flex: 1,
    gap: 2,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  estadisticaAmarilla: {
    backgroundColor: colors.accent,
  },
  estadisticaAzul: {
    backgroundColor: colors.blueLight,
  },
  estadisticaEtiqueta: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.text,
  },
  estadisticaValor: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 30,
    color: colors.text,
  },
  estadisticaPendiente: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.text,
  },
  textoAzul: {
    color: colors.blue,
  },
  ayudaRacha: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  section: {
    gap: 10,
  },
  error: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  dato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  datoTextos: {
    flex: 1,
    gap: 2,
  },
  datoValor: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.text,
  },
  datoSeparador: {
    height: 1,
    marginLeft: 48,
    backgroundColor: colors.border,
  },
});
