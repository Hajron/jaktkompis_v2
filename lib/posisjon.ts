import * as Location from 'expo-location';
import type { GpsPosisjon } from '../typer';

// DEL 3/6: Egen posisjon fra GPS. Spør om tillatelse først, og gir forståelige
// feilmeldinger hvis brukeren sier nei eller posisjonen ikke kan bestemmes.
export async function hentMinPosisjon(): Promise<GpsPosisjon> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error(
      'Appen har ikke tilgang til posisjonen din. Gi tilgang under Innstillinger → Expo Go → Sted.'
    );
  }

  try {
    const posisjon = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      lat: posisjon.coords.latitude,
      lng: posisjon.coords.longitude,
      noyaktighet: posisjon.coords.accuracy,
    };
  } catch {
    throw new Error('Fant ikke posisjonen din. Prøv igjen, gjerne utendørs.');
  }
}
