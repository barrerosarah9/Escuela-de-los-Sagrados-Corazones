import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import logoEscuela from '../../assets/marca/logo-escuela.png';
import { fechaCompleta, fechaRelativa } from '../lib/fecha-relativa';
import type { Publicacion } from '../lib/feed';
import { useMeGusta } from '../lib/me-gusta';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';
import { PublicacionImagenes } from './publicacion-imagenes';

const NOMBRE_AUTOR = 'Escuela de los Sagrados Corazones';

type Props = {
  publicacion: Publicacion;
  onAbrir?: (publicacionId: number) => void;
};

function textoContador(total: number, singular: string, plural: string) {
  return `${total} ${total === 1 ? singular : plural}`;
}

function PublicacionCardBase({ publicacion, onAbrir }: Props) {
  const { id, texto, imagenes, creadoEn, totalComentarios, totalMeGusta, meGustaPropio } =
    publicacion;
  const tieneTexto = texto.trim().length > 0;
  const meGusta = useMeGusta(id, { marcado: meGustaPropio, total: totalMeGusta });

  const contenido = (
    <>
      <View style={styles.encabezado}>
        <Image source={logoEscuela} style={styles.avatar} contentFit="contain" accessible={false} />
        <View style={styles.meta}>
          <AppText style={styles.autor} numberOfLines={1}>
            {NOMBRE_AUTOR}
          </AppText>
          <AppText style={styles.fecha} accessibilityLabel={fechaCompleta(creadoEn)}>
            {fechaRelativa(creadoEn)}
          </AppText>
        </View>
      </View>

      {tieneTexto && <AppText style={styles.texto}>{texto}</AppText>}

      {imagenes.length > 0 && <PublicacionImagenes publicacionId={id} rutas={imagenes} />}

      <View style={styles.contadores}>
        <Pressable
          onPress={meGusta.alternar}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityState={{ selected: meGusta.marcado }}
          accessibilityLabel={`Me gusta, ${textoContador(meGusta.total, 'persona', 'personas')}`}
          accessibilityHint={meGusta.marcado ? 'Quita tu «Me gusta»' : 'Marca «Me gusta»'}
          style={({ pressed }) => [styles.contador, pressed && styles.meGustaPresionado]}
        >
          <Ionicons
            name={meGusta.marcado ? 'heart' : 'heart-outline'}
            size={18}
            color={meGusta.marcado ? colors.primary : colors.textSecondary}
          />
          <AppText style={[styles.numero, meGusta.marcado && styles.numeroMarcado]}>
            {meGusta.total}
          </AppText>
        </Pressable>
        <View
          style={styles.contador}
          accessible
          accessibilityLabel={textoContador(totalComentarios, 'comentario', 'comentarios')}
        >
          <Ionicons name="chatbubble-outline" size={18} color={colors.textSecondary} />
          <AppText style={styles.numero}>{totalComentarios}</AppText>
        </View>
      </View>
    </>
  );

  if (!onAbrir) return <View style={styles.publicacion}>{contenido}</View>;

  return (
    <Pressable
      onPress={() => onAbrir(id)}
      accessibilityRole="button"
      accessibilityHint="Abre la publicación para ver y escribir comentarios"
      style={({ pressed }) => [styles.publicacion, pressed && styles.presionada]}
    >
      {contenido}
    </Pressable>
  );
}

export const PublicacionCard = memo(PublicacionCardBase);

const styles = StyleSheet.create({
  publicacion: {
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 16,
    gap: 12,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  presionada: {
    backgroundColor: colors.background,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
  },
  meta: {
    flex: 1,
    gap: 1,
  },
  autor: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.text,
  },
  fecha: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  texto: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  contadores: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 2,
  },
  contador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  numero: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
  },
  numeroMarcado: {
    fontFamily: fonts.sansSemiBold,
    color: colors.primary,
  },
  meGustaPresionado: {
    opacity: 0.6,
  },
});
