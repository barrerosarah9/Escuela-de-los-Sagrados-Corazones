import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

export function FranjaBandera() {
  return (
    <View
      style={styles.franja}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.amarillo, { backgroundColor: colors.flagYellow }]} />
      <View style={[styles.franjaSimple, { backgroundColor: colors.flagBlue }]} />
      <View style={[styles.franjaSimple, { backgroundColor: colors.flagRed }]} />
    </View>
  );
}

export function FranjaSuperior() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.superior, { top: insets.top }]}>
      <FranjaBandera />
    </View>
  );
}

const styles = StyleSheet.create({
  franja: {
    height: 6,
    flexDirection: 'row',
  },
  amarillo: {
    flex: 2,
  },
  franjaSimple: {
    flex: 1,
  },
  superior: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 10,
    pointerEvents: 'none',
  },
});
