import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';
import { Skeleton } from './skeleton';

type Props = {
  conImagen?: boolean;
};

export function PublicacionSkeleton({ conImagen = false }: Props) {
  return (
    <View style={styles.publicacion}>
      <View style={styles.encabezado}>
        <Skeleton width={36} height={36} radius={18} />
        <View style={styles.meta}>
          <Skeleton width="62%" height={12} />
          <Skeleton width="28%" height={10} />
        </View>
      </View>
      <View style={styles.lineas}>
        <Skeleton height={12} />
        <Skeleton width="88%" height={12} />
        <Skeleton width="54%" height={12} />
      </View>
      {conImagen && <Skeleton radius={16} style={styles.imagen} />}
      <View style={styles.contadores}>
        <Skeleton width={34} height={14} radius={7} />
        <Skeleton width={34} height={14} radius={7} />
      </View>
    </View>
  );
}

type ListaProps = {
  cantidad?: number;
  etiqueta: string;
};

export function ListaPublicacionesSkeleton({ cantidad = 3, etiqueta }: ListaProps) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={etiqueta}
      accessibilityState={{ busy: true }}
    >
      {Array.from({ length: cantidad }, (_, indice) => (
        <PublicacionSkeleton key={indice} conImagen={indice % 2 === 0} />
      ))}
    </View>
  );
}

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
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  meta: {
    flex: 1,
    gap: 6,
  },
  lineas: {
    gap: 8,
  },
  imagen: {
    aspectRatio: 4 / 3,
  },
  contadores: {
    flexDirection: 'row',
    gap: 20,
  },
});
