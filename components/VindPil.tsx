import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Pil som viser hvor vinden BLÅSER. MET oppgir retningen vinden kommer FRA
// (225° = fra sørvest), så pila roteres 180° ekstra: fra SV blåser mot NØ.
type VindPilProps = {
  fra: number | null;
  size: number;
  color: string;
};

export default function VindPil({ fra, size, color }: VindPilProps) {
  if (fra == null) return null;

  return (
    <View style={{ transform: [{ rotate: `${(fra + 180) % 360}deg` }] }}>
      <Ionicons name="arrow-up" size={size} color={color} />
    </View>
  );
}
