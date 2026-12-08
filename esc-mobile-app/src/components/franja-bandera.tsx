import { StyleSheet, View } from 'react-native';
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
});
