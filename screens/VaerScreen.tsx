import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl, Pressable, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hentVaer, hentSol } from '../lib/vaer';
import { hentMinPosisjon } from '../lib/posisjon';
import { feilmelding } from '../lib/feilmeldinger';
import type { GpsPosisjon, Soltider, Vaerdata } from '../typer';
import { formatKlokkeslett, formatPosisjon } from '../lib/format';
import VaerKort from '../components/VaerKort';
import VaerIkon from '../components/VaerIkon';
import InfoRad from '../components/InfoRad';
import Laster from '../components/Laster';
import FeilBoks from '../components/FeilBoks';
import { farger, rom, tekst, radius } from '../theme/theme';

// DEL 3: Været der du står, hentet fra MET Norway.
// DEL 6: lasting, feil med «Prøv igjen» og avslått posisjonstillatelse håndteres.
export default function VaerScreen() {
  const insets = useSafeAreaInsets();
  const [posisjon, setPosisjon] = useState<GpsPosisjon | null>(null);
  const [vaer, setVaer] = useState<Vaerdata | null>(null);
  const [sol, setSol] = useState<Soltider | null>(null);
  const [laster, setLaster] = useState(true);
  const [oppdaterer, setOppdaterer] = useState(false);
  const [feil, setFeil] = useState('');

  const hentVaerdata = useCallback(async () => {
    setFeil('');
    try {
      const pos = await hentMinPosisjon();
      // Vær og soltider hentes samtidig. Feiler bare soltidene, vises været likevel.
      const [nyttVaer, nySol] = await Promise.all([
        hentVaer(pos.lat, pos.lng),
        hentSol(pos.lat, pos.lng).catch(() => null),
      ]);
      setPosisjon(pos);
      setVaer(nyttVaer);
      setSol(nySol);
    } catch (e) {
      setFeil(feilmelding(e));
    } finally {
      setLaster(false);
    }
  }, []);

  // Hentes når skjermen åpnes, og ellers bare når brukeren ber om det.
  // MET ber mobilapper om ikke å hente oftere enn nødvendig.
  useEffect(() => {
    hentVaerdata();
  }, [hentVaerdata]);

  async function dragForAOppdatere() {
    setOppdaterer(true);
    await hentVaerdata();
    setOppdaterer(false);
  }

  if (laster) {
    return <Laster />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.innhold, { paddingTop: insets.top + rom.l }]}
      refreshControl={
        <RefreshControl refreshing={oppdaterer} onRefresh={dragForAOppdatere} tintColor={farger.aksent} />
      }
    >
      <Text style={styles.tittel}>Været nå</Text>
      <Text style={styles.undertittel}>
        {posisjon ? `Der du står · ${formatPosisjon(posisjon.lat, posisjon.lng)}` : 'Der du står'}
      </Text>

      {/* Viser hvor ferske dataene er. Uten dette ser brukeren ikke forskjell på
          nye data og data fra hurtigbufferen – f.eks. i flymodus. */}
      {vaer ? (
        <Text style={styles.ferskhet}>
          Hentet fra MET kl. {formatKlokkeslett(vaer.hentet)}
          {vaer.fraBuffer ? ` · nye data tidligst kl. ${formatKlokkeslett(vaer.utloper)}` : ''}
        </Text>
      ) : null}

      <FeilBoks melding={feil} onProvIgjen={hentVaerdata} style={styles.seksjon} />

      {vaer ? (
        <>
          <VaerKort vaer={vaer.naa} style={styles.seksjon} />

          {sol ? (
            <View style={[styles.kort, styles.seksjon]}>
              <InfoRad
                etikett="Soloppgang"
                verdi={sol.soloppgang ? formatKlokkeslett(sol.soloppgang) : 'Ingen i dag'}
              />
              <InfoRad
                etikett="Solnedgang"
                verdi={sol.solnedgang ? formatKlokkeslett(sol.solnedgang) : 'Ingen i dag'}
              />
            </View>
          ) : null}

          <Text style={[styles.etikett, styles.seksjon]}>Neste timer</Text>
          <View style={styles.timer}>
            {vaer.kommende.map((t) => (
              <View key={t.tidspunkt} style={styles.time}>
                <Text style={styles.timeKlokke}>{formatKlokkeslett(t.tidspunkt).slice(0, 2)}</Text>
                <VaerIkon symbol={t.symbol} size={rom.l} color={farger.aksent} />
                <Text style={styles.timeTemp}>{Math.round(t.temperatur)}°</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {/* Kreditering kreves av lisensen (CC BY 4.0) */}
      <Pressable onPress={() => Linking.openURL('https://creativecommons.org/licenses/by/4.0/')}>
        <Text style={styles.kilde}>Værdata fra MET Norway · lisens CC BY 4.0</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: farger.bakgrunn,
  },
  innhold: {
    paddingHorizontal: rom.m,
    paddingBottom: rom.xl,
  },
  tittel: {
    ...tekst.tittel,
    color: farger.tekst,
  },
  undertittel: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
    marginTop: rom.xs,
  },
  ferskhet: {
    ...tekst.smatekst,
    color: farger.tekstSvak,
    marginTop: rom.xs,
  },
  seksjon: {
    marginTop: rom.m,
  },
  kort: {
    backgroundColor: farger.flate,
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.m,
    paddingHorizontal: rom.m,
  },
  etikett: {
    ...tekst.etikett,
    color: farger.tekstSvak,
  },
  timer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: rom.s,
    padding: rom.m,
    backgroundColor: farger.flate,
    borderWidth: 1,
    borderColor: farger.linje,
    borderRadius: radius.m,
  },
  time: {
    alignItems: 'center',
  },
  timeKlokke: {
    ...tekst.smatekst,
    color: farger.tekstSvak,
    marginBottom: rom.xs,
  },
  timeTemp: {
    ...tekst.smatekst,
    color: farger.tekst,
    fontWeight: '600',
    marginTop: rom.xs,
  },
  kilde: {
    ...tekst.smatekst,
    color: farger.tekstSvak,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: rom.l,
  },
});
