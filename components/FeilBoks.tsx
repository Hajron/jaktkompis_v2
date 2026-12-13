import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { farger, rom, tekst, radius } from '../theme/theme';

// DEL 6: Viser en feilmelding, og eventuelt en «Prøv igjen»-lenke.
// Rendrer ingenting når melding er tom, så den kan stå fast i skjermen.
type FeilBoksProps = {
  melding: string;
  onProvIgjen?: () => void; // valgfri: uten den vises ikke «Prøv igjen»
  style?: StyleProp<ViewStyle>;
};

export default function FeilBoks({ melding, onProvIgjen, style }: FeilBoksProps) {
  if (!melding) return null;

  return (
    <View style={[styles.boks, style]}>
      <Text style={styles.tekst}>{melding}</Text>
      {onProvIgjen ? (
        <Pressable onPress={onProvIgjen} hitSlop={rom.s}>
          <Text style={styles.provIgjen}>Prøv igjen</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  boks: {
    padding: rom.m,
    backgroundColor: farger.varselSvak,
    borderRadius: radius.s,
  },
  tekst: {
    ...tekst.smatekst,
    color: farger.varsel,
  },
  provIgjen: {
    ...tekst.smatekst,
    color: farger.varsel,
    fontWeight: '600',
    textDecorationLine: 'underline',
    marginTop: rom.s,
  },
});
