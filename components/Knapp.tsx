import {
  Pressable, Text, ActivityIndicator, StyleSheet, type StyleProp, type ViewStyle,
} from 'react-native';
import { farger, rom, tekst, radius, hoyde } from '../theme/theme';

// Felles knapp med fire varianter:
//   primar   – fylt aksentfarge, hovedhandlingen på skjermen
//   sekundar – bare tekst, mindre viktig handling
//   omriss   – ramme i aksentfarge
//   fare     – ramme i varselfarge, for logg ut, slett o.l.
// Mens laster er true vises en spinner og knappen kan ikke trykkes på nytt.
type Variant = 'primar' | 'sekundar' | 'omriss' | 'fare';

type KnappProps = {
  tittel: string;
  onPress: () => void;
  variant?: Variant;
  laster?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Knapp({
  tittel,
  onPress,
  variant = 'primar',
  laster = false,
  disabled = false,
  style,
}: KnappProps) {
  const deaktivert = disabled || laster;

  return (
    <Pressable
      onPress={onPress}
      disabled={deaktivert}
      style={({ pressed }) => [
        styles.knapp,
        styles[variant],
        pressed && styles.trykket,
        disabled && styles.deaktivert,
        style,
      ]}
    >
      {laster ? (
        <ActivityIndicator color={variant === 'primar' ? farger.flate : farger.aksent} />
      ) : (
        <Text style={[styles.tekst, styles[`${variant}Tekst` as const]]}>{tittel}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  knapp: {
    minHeight: hoyde.knapp,
    paddingVertical: rom.m,
    paddingHorizontal: rom.m,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.m,
  },
  primar: {
    backgroundColor: farger.aksent,
  },
  sekundar: {
    backgroundColor: 'transparent',
  },
  omriss: {
    borderWidth: 1,
    borderColor: farger.aksent,
  },
  fare: {
    borderWidth: 1,
    borderColor: farger.varsel,
  },
  trykket: {
    opacity: 0.7,
  },
  deaktivert: {
    opacity: 0.5,
  },
  tekst: {
    ...tekst.brodtekst,
    fontWeight: '600',
  },
  primarTekst: {
    color: farger.flate,
  },
  sekundarTekst: {
    color: farger.aksent,
  },
  omrissTekst: {
    color: farger.aksent,
  },
  fareTekst: {
    color: farger.varsel,
  },
});
