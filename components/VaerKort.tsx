import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import VaerIkon, { vaerTekst } from './VaerIkon';
import VindPil from './VindPil';
import { vindretningTekst } from '../lib/vaer';
import { formatDesimal } from '../lib/format';
import { farger, rom, tekst, radius } from '../theme/theme';
import type { Vaerverdier } from '../typer';

// Viser ett værpunkt: { temperatur, vindstyrke, vindFra, nedbor, symbol }.
// Brukes både på værskjermen og på logginnlegg (lagret øyeblikksbilde).
type VaerKortProps = {
  vaer: Vaerverdier;
  style?: StyleProp<ViewStyle>;
};

export default function VaerKort({ vaer, style }: VaerKortProps) {
  const vind = `${formatDesimal(vaer.vindstyrke)} m/s fra ${vindretningTekst(vaer.vindFra)}`;

  return (
    <View style={[styles.kort, style]}>
      <View style={styles.topp}>
        <VaerIkon symbol={vaer.symbol} size={rom.xl + rom.m} color={farger.aksent} />
        <View style={styles.toppTekst}>
          <Text style={styles.temperatur}>{Math.round(vaer.temperatur)}°</Text>
          <Text style={styles.beskrivelse}>{vaerTekst(vaer.symbol)}</Text>
        </View>
      </View>

      <View style={styles.rad}>
        <VindPil fra={vaer.vindFra} size={rom.l} color={farger.aksent} />
        <Text style={styles.radTekst}>{vind}</Text>
      </View>

      {vaer.nedbor != null ? (
        <Text style={styles.nedbor}>
          {vaer.nedbor > 0 ? `${formatDesimal(vaer.nedbor)} mm nedbør neste time` : 'Ingen nedbør neste time'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kort: {
    padding: rom.m,
    backgroundColor: farger.flate,
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.m,
  },
  topp: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toppTekst: {
    marginLeft: rom.m,
  },
  temperatur: {
    ...tekst.tittel,
    color: farger.tekst,
  },
  beskrivelse: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
  },
  rad: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: rom.m,
  },
  radTekst: {
    ...tekst.brodtekst,
    color: farger.tekst,
    fontWeight: '600',
    marginLeft: rom.s,
  },
  nedbor: {
    ...tekst.smatekst,
    color: farger.tekstSvak,
    marginTop: rom.s,
  },
});
