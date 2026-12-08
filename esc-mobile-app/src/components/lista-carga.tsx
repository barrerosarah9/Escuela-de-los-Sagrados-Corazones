import { StyleSheet, View } from 'react-native';
import { radius } from '../theme';
import { Skeleton } from './skeleton';

type Props = {
  filas?: number;
};

export function ListaCarga({ filas = 5 }: Props) {
  return (
    <View
      style={styles.lista}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Cargando oraciones"
    >
      {Array.from({ length: filas }, (_, indice) => (
        <Skeleton key={indice} height={64} radius={radius.row} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});
