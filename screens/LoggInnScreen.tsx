import { useRef, useState } from 'react';
import {
  Text, StyleSheet, KeyboardAvoidingView, ScrollView, Platform, type TextInput,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { tilNorskFeil } from '../lib/feilmeldinger';
import Felt from '../components/Felt';
import Knapp from '../components/Knapp';
import FeilBoks from '../components/FeilBoks';
import { farger, rom, tekst, radius } from '../theme/theme';

const MIN_PASSORD = 8;

type Modus = 'innlogging' | 'registrering';
type Skjemafeil = { epost?: string; passord?: string; gjentaPassord?: string };

// DEL 1: Innlogging og registrering i én skjerm med to moduser.
// Ved suksess navigerer ikke skjermen selv: AuthContext får beskjed fra
// Supabase, og App.js bytter til resten av appen.
export default function LoggInnScreen() {
  const [modus, setModus] = useState<Modus>('innlogging');
  const [epost, setEpost] = useState('');
  const [passord, setPassord] = useState('');
  const [gjentaPassord, setGjentaPassord] = useState('');
  const [feil, setFeil] = useState<Skjemafeil>({});
  const [serverFeil, setServerFeil] = useState('');
  const [epostFinnes, setEpostFinnes] = useState(false);
  const [info, setInfo] = useState('');
  const [laster, setLaster] = useState(false);

  // Refs brukes til å hoppe til neste felt med «Neste» på tastaturet.
  const passordRef = useRef<TextInput>(null);
  const gjentaRef = useRef<TextInput>(null);

  const erRegistrering = modus === 'registrering';

  // DEL 5: validering før kallet sendes.
  // Lengdekravet gjelder bare nye passord – eksisterende brukere skal kunne logge inn.
  function validerSkjema() {
    const nyeFeil: Skjemafeil = {};

    if (!epost.trim()) {
      nyeFeil.epost = 'E-post må fylles ut';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(epost.trim())) {
      nyeFeil.epost = 'Ugyldig e-postadresse';
    }

    if (!passord) {
      nyeFeil.passord = 'Passord må fylles ut';
    } else if (erRegistrering && passord.length < MIN_PASSORD) {
      nyeFeil.passord = `Passordet må være minst ${MIN_PASSORD} tegn`;
    }

    if (erRegistrering) {
      if (!gjentaPassord) {
        nyeFeil.gjentaPassord = 'Gjenta passordet';
      } else if (gjentaPassord !== passord) {
        nyeFeil.gjentaPassord = 'Passordene er ikke like';
      }
    }

    setFeil(nyeFeil);
    return Object.keys(nyeFeil).length === 0;
  }

  // Når brukeren endrer et felt, fjernes feilmeldingene som gjaldt det gamle innholdet.
  // Serverfeilen (f.eks. «e-posten finnes») gjelder e-posten, så den fjernes også.
  function endreEpost(tekst: string) {
    setEpost(tekst);
    setFeil((gamle) => ({ ...gamle, epost: undefined }));
    setServerFeil('');
    setEpostFinnes(false);
  }

  function endrePassord(tekst: string) {
    setPassord(tekst);
    setFeil((gamle) => ({ ...gamle, passord: undefined, gjentaPassord: undefined }));
  }

  function endreGjentaPassord(tekst: string) {
    setGjentaPassord(tekst);
    setFeil((gamle) => ({ ...gamle, gjentaPassord: undefined }));
  }

  async function sendInn() {
    // Gamle meldinger fra forrige forsøk fjernes før ny validering.
    setServerFeil('');
    setEpostFinnes(false);
    setInfo('');

    // Først lokal validering. Supabase spørres bare når skjemaet er gyldig,
    // og det er først da appen kan vite om e-posten allerede er i bruk.
    if (!validerSkjema()) return;

    setLaster(true);

    if (erRegistrering) {
      const { data, error } = await supabase.auth.signUp({
        email: epost.trim(),
        password: passord,
      });

      if (error) {
        setServerFeil(tilNorskFeil(error));
        // Finnes e-posten fra før, tilbys en snarvei til innlogging.
        setEpostFinnes(
          error.code === 'user_already_exists' ||
            error.code === 'email_exists' ||
            /already registered|already exists/i.test(error.message ?? '')
        );
      } else if (!data.session) {
        // Er «Confirm email» slått på, får vi ingen økt før e-posten er bekreftet.
        setInfo('Kontoen er opprettet. Sjekk e-posten din for å bekrefte den.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: epost.trim(),
        password: passord,
      });
      if (error) setServerFeil(tilNorskFeil(error));
    }

    setLaster(false);
  }

  // Bytter mellom innlogging og registrering. E-posten beholdes.
  function byttModus() {
    setModus(erRegistrering ? 'innlogging' : 'registrering');
    setPassord('');
    setGjentaPassord('');
    setFeil({});
    setServerFeil('');
    setEpostFinnes(false);
    setInfo('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.innhold} keyboardShouldPersistTaps="handled">
        <Text style={styles.tittel}>Jaktkompis</Text>
        <Text style={styles.undertittel}>
          {erRegistrering
            ? `Opprett en konto. Passordet må være minst ${MIN_PASSORD} tegn.`
            : 'Logg inn for å føre jaktloggen din.'}
        </Text>

        <Felt
          etikett="E-post"
          value={epost}
          onChangeText={endreEpost}
          feil={feil.epost}
          placeholder="navn@eksempel.no"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passordRef.current?.focus()}
        />

        {/* textContentType lar iPhone fylle inn lagret passord, eller foreslå
            et sterkt passord når det er en ny konto. */}
        <Felt
          ref={passordRef}
          etikett="Passord"
          value={passord}
          onChangeText={endrePassord}
          feil={feil.passord}
          placeholder={erRegistrering ? `Minst ${MIN_PASSORD} tegn` : 'Passord'}
          skjulbar
          autoCapitalize="none"
          autoCorrect={false}
          textContentType={erRegistrering ? 'newPassword' : 'password'}
          autoComplete={erRegistrering ? 'new-password' : 'current-password'}
          returnKeyType={erRegistrering ? 'next' : 'done'}
          submitBehavior={erRegistrering ? 'submit' : 'blurAndSubmit'}
          onSubmitEditing={() => (erRegistrering ? gjentaRef.current?.focus() : sendInn())}
        />

        {erRegistrering ? (
          <Felt
            ref={gjentaRef}
            etikett="Gjenta passord"
            value={gjentaPassord}
            onChangeText={endreGjentaPassord}
            feil={feil.gjentaPassord}
            placeholder="Skriv passordet en gang til"
            skjulbar
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            autoComplete="new-password"
            returnKeyType="done"
            onSubmitEditing={sendInn}
          />
        ) : null}

        <FeilBoks melding={serverFeil} style={styles.melding} />
        {epostFinnes ? (
          <Knapp tittel="Logg inn i stedet" variant="omriss" onPress={byttModus} style={styles.melding} />
        ) : null}
        {info ? <Text style={[styles.info, styles.melding]}>{info}</Text> : null}

        <Knapp
          tittel={erRegistrering ? 'Opprett konto' : 'Logg inn'}
          onPress={sendInn}
          laster={laster}
          style={styles.hovedknapp}
        />
        <Knapp
          tittel={erRegistrering ? 'Har du allerede en konto? Logg inn' : 'Ny her? Opprett konto'}
          variant="sekundar"
          onPress={byttModus}
          disabled={laster}
          style={styles.byttKnapp}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: farger.bakgrunn,
  },
  innhold: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: rom.l,
  },
  tittel: {
    ...tekst.tittel,
    color: farger.tekst,
  },
  undertittel: {
    ...tekst.brodtekst,
    color: farger.tekstSvak,
    marginTop: rom.xs,
    marginBottom: rom.s,
  },
  melding: {
    marginTop: rom.m,
  },
  info: {
    ...tekst.smatekst,
    color: farger.aksent,
    backgroundColor: farger.aksentSvak,
    padding: rom.m,
    borderRadius: radius.s,
  },
  hovedknapp: {
    marginTop: rom.l,
  },
  byttKnapp: {
    marginTop: rom.s,
  },
});
