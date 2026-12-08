import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { FRECUENCIAS, TITULOS_FRECUENCIA, type Frecuencia } from '../lib/frecuencia-donacion';
import { colors, fonts, radius } from '../theme';
import { AppText } from './app-text';

type Props = {
  valor: Frecuencia;
  onCambiar: (frecuencia: Frecuencia) => void;
};

const ICONOS: Record<Frecuencia, keyof typeof Ionicons.glyphMap> = {
  unica: 'heart-outline',
  mensual: 'repeat-outline',
};

export function SelectorFrecuencia({ valor, onCambiar }: Props) {
  return (
    <View
      style={styles.grupo}
      accessibilityRole="radiogroup"
      accessibilityLabel="Frecuencia de la donación"
    >
      {FRECUENCIAS.map((frecuencia) => {
        const elegida = valor === frecuencia;
        const color = elegida ? colors.primary : colors.text;
        return (
          <Pressable
            key={frecuencia}
            accessibilityRole="radio"
            accessibilityState={{ checked: elegida }}
            accessibilityLabel={`Donación ${TITULOS_FRECUENCIA[frecuencia].toLowerCase()}`}
            onPress={() => onCambiar(frecuencia)}
            style={({ pressed }) => [
              styles.opcion,
              elegida && styles.opcionElegida,
              pressed && styles.presionado,
            ]}
          >
            <Ionicons name={ICONOS[frecuencia]} size={18} color={color} />
            <AppText style={styles.titulo} color={color}>
              {TITULOS_FRECUENCIA[frecuencia]}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: {
    flexDirection: 'row',
    gap: 8,
  },
  opcion: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  opcionElegida: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  presionado: {
    transform: [{ scale: 0.98 }],
  },
  titulo: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
  },
});
