import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { farger } from '../theme/theme';

// Lasteindikator som fyller hele skjermen. Brukes mens data hentes første gang.
export default function Laster() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={farger.aksent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: farger.bakgrunn,
  },
});
