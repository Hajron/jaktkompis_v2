import { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  type StyleProp, type TextInputProps, type ViewStyle,
} from 'react-native';
import type { Ref } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { farger, rom, tekst, radius, hoyde } from '../theme/theme';

// Tekstfelt med etikett og valideringsfeil under.
// ...resten sender alle andre props (value, onChangeText, keyboardType, ref osv.)
// rett videre til TextInput, så komponenten kan brukes til alle felttyper.
// skjulbar: passordfelt med øye-ikon for å vise eller skjule teksten.
// Alle props til TextInput, unntatt style (style gjelder her hele feltet med etikett).
type FeltProps = Omit<TextInputProps, 'style'> & {
  etikett?: string;
  feil?: string;
  style?: StyleProp<ViewStyle>;
  skjulbar?: boolean;
  ref?: Ref<TextInput>; // React 19: ref er en vanlig prop
};

export default function Felt({ etikett, feil, style, multiline, skjulbar, ...resten }: FeltProps) {
  const [vis, setVis] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {etikett ? <Text style={styles.etikett}>{etikett}</Text> : null}
      <View>
        <TextInput
          style={[
            styles.felt,
            multiline && styles.feltStort,
            skjulbar && styles.feltMedIkon,
            feil && styles.feltFeil,
          ]}
          placeholderTextColor={farger.tekstSvak}
          multiline={multiline}
          {...resten}
          secureTextEntry={skjulbar ? !vis : resten.secureTextEntry}
        />
        {skjulbar ? (
          <Pressable
            style={styles.ikon}
            onPress={() => setVis(!vis)}
            hitSlop={rom.s}
            accessibilityLabel={vis ? 'Skjul passord' : 'Vis passord'}
          >
            <Ionicons name={vis ? 'eye-off-outline' : 'eye-outline'} size={rom.l} color={farger.tekstSvak} />
          </Pressable>
        ) : null}
      </View>
      {feil ? <Text style={styles.feilTekst}>{feil}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: rom.m,
  },
  etikett: {
    ...tekst.etikett,
    color: farger.tekstSvak,
    marginBottom: rom.s,
  },
  felt: {
    ...tekst.brodtekst,
    color: farger.tekst,
    backgroundColor: farger.flate,
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.s,
    padding: rom.m,
  },
  feltStort: {
    height: hoyde.tekstfeltStort,
    textAlignVertical: 'top',
  },
  feltMedIkon: {
    paddingRight: rom.xl + rom.m,
  },
  feltFeil: {
    borderColor: farger.varsel,
  },
  ikon: {
    position: 'absolute',
    right: rom.m,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  feilTekst: {
    ...tekst.smatekst,
    color: farger.varsel,
    marginTop: rom.xs,
  },
});
