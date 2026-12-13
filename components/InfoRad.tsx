import { View, Text, StyleSheet } from 'react-native';
import { farger, rom, tekst } from '../theme/theme';

// Én rad med etikett til venstre og verdi til høyre.
// Tomme verdier vises ikke, så valgfrie felt forsvinner av seg selv.
type InfoRadProps = {
  etikett: string;
  verdi: string | number | null | undefined;
};

export default function InfoRad({ etikett, verdi }: InfoRadProps) {
  if (verdi === null || verdi === undefined || verdi === '') return null;

  return (
    <View style={styles.rad}>
      <Text style={styles.etikett}>{etikett}</Text>
      <Text style={styles.verdi}>{verdi}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  rad: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: rom.m,
    borderBottomWidth: 1,
    borderBottomColor: farger.linje,
  },
  etikett: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
  },
  verdi: {
    ...tekst.brodtekst,
    color: farger.tekst,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: rom.m,
  },
});
