import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatearHora, type EstadoOracionEnVivo } from '../lib/oracion-en-vivo';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';
import { PuntoEnVivo } from './punto-en-vivo';

type Props = {
  titulo: string;
  hora: string;
  estado: EstadoOracionEnVivo;
  oficioDeManana: string | null;
  confirmada: boolean;
  guardandoAsistencia: boolean;
  onUnirse: () => void;
  onAlternarAsistencia: () => void;
};

type BotonTarjetaProps = {
  titulo: string;
  icono?: ComponentProps<typeof Ionicons>['name'];
  relleno: boolean;
  habilitado?: boolean;
  ocupado?: boolean;
  seleccionado?: boolean;
  etiquetaAccesible: string;
  pista?: string;
  onPress: () => void;
};

function BotonTarjeta({
  titulo,
  icono,
  relleno,
  habilitado = true,
  ocupado = false,
  seleccionado,
  etiquetaAccesible,
  pista,
  onPress,
}: BotonTarjetaProps) {
  const color = relleno ? colors.text : colors.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={!habilitado || ocupado}
      accessibilityRole="button"
      accessibilityLabel={etiquetaAccesible}
      accessibilityHint={pista}
      accessibilityState={{ disabled: !habilitado, busy: ocupado, selected: seleccionado }}
      style={({ pressed }) => [
        styles.boton,
        relleno ? styles.botonRelleno : styles.botonContorno,
        !habilitado && styles.botonApagado,
        (pressed || ocupado) && styles.presionado,
      ]}
    >
      {icono ? <Ionicons name={icono} size={17} color={color} /> : null}
      <AppText style={[styles.botonTexto, { color }]}>{titulo}</AppText>
    </Pressable>
  );
}

export function OracionEnVivoCard({
  titulo,
  hora,
  estado,
  oficioDeManana,
  confirmada,
  guardandoAsistencia,
  onUnirse,
  onAlternarAsistencia,
}: Props) {
  const horaTexto = formatearHora(hora);
  const enCurso = estado === 'en_curso';
  const terminada = estado === 'terminada';
  const invitacionManana = oficioDeManana
    ? ` Te esperamos mañana para orar ${oficioDeManana}.`
    : '';
  const descripcion = terminada
    ? `La oración de hoy ya terminó. ¡Gracias por acompañarnos!${invitacionManana}`
    : 'Te esperamos para unirnos a orar por las familias y las intenciones de nuestra comunidad.';
  const etiqueta = enCurso
    ? `En curso · desde las ${horaTexto}`
    : terminada
      ? `Terminó · ${horaTexto}`
      : `En vivo · hoy ${horaTexto}`;

  const botonAsistencia = (
    <BotonTarjeta
      titulo={confirmada ? 'Confirmado' : 'Asistiré'}
      icono={confirmada ? 'checkmark' : undefined}
      relleno={!enCurso}
      ocupado={guardandoAsistencia}
      seleccionado={confirmada}
      etiquetaAccesible={confirmada ? 'Asistencia confirmada' : 'Confirmar asistencia'}
      pista={confirmada ? 'Toca para cancelar tu asistencia' : undefined}
      onPress={onAlternarAsistencia}
    />
  );

  const botonUnirse = (
    <BotonTarjeta
      titulo="Unirme"
      icono="videocam"
      relleno={enCurso}
      habilitado={enCurso}
      etiquetaAccesible="Unirse a la oración"
      pista={enCurso ? 'Abre la reunión en Google Meet' : undefined}
      onPress={onUnirse}
    />
  );

  return (
    <View style={styles.tarjeta}>
      <View style={styles.anillos} />

      <View style={styles.etiqueta} accessible accessibilityLabel={etiqueta}>
        {enCurso ? <PuntoEnVivo color={colors.accent} /> : <View style={styles.punto} />}
        <AppText style={styles.etiquetaTexto}>{etiqueta}</AppText>
      </View>

      <AppText style={styles.titulo} accessibilityRole="header">
        {titulo}
      </AppText>
      <AppText style={styles.descripcion}>{descripcion}</AppText>

      {terminada ? null : (
        <View style={styles.acciones}>
          {enCurso ? botonUnirse : botonAsistencia}
          {enCurso ? botonAsistencia : botonUnirse}
        </View>
      )}

      {estado === 'proxima' ? (
        <AppText style={styles.aviso}>
          El enlace estará disponible próximamente, a partir de las {horaTexto}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    overflow: 'hidden',
    padding: 20,
    gap: 10,
    borderRadius: radius.card,
    backgroundColor: colors.blue,
  },
  anillos: {
    position: 'absolute',
    width: 200,
    height: 200,
    right: -80,
    top: -100,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    boxShadow:
      '0px 0px 0px 26px rgba(255, 255, 255, 0.05), 0px 0px 0px 52px rgba(255, 255, 255, 0.03)',
    pointerEvents: 'none',
  },
  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  punto: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  etiquetaTexto: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.white,
  },
  titulo: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.5,
    color: colors.white,
  },
  descripcion: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textOnDark,
  },
  acciones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  boton: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.input,
  },
  botonRelleno: {
    backgroundColor: colors.accent,
  },
  botonContorno: {
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  botonApagado: {
    opacity: 0.5,
  },
  presionado: {
    opacity: 0.75,
  },
  botonTexto: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
  },
  aviso: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textOnDark,
  },
});
