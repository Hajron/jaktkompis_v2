import { Ionicons } from '@expo/vector-icons';
import type { IkonNavn } from '../typer';

type Symbol = {
  monster: RegExp;
  tekst: string;
  ikon: IkonNavn;
  natt?: IkonNavn; // eget ikon om natten, der det finnes
};

// MET sender symbolkoder som «partlycloudy_day» eller «lightrainshowers_night».
// Her gjøres de om til norsk tekst og et passende ikon. Rekkefølgen betyr noe:
// «rainandthunder» skal bli torden, ikke regn.
const symboler: Symbol[] = [
  { monster: /thunder/, tekst: 'Torden', ikon: 'thunderstorm-outline' },
  { monster: /sleet/, tekst: 'Sludd', ikon: 'rainy-outline' },
  { monster: /snow/, tekst: 'Snø', ikon: 'snow-outline' },
  { monster: /rain/, tekst: 'Regn', ikon: 'rainy-outline' },
  { monster: /fog/, tekst: 'Tåke', ikon: 'cloudy-outline' },
  { monster: /^cloudy/, tekst: 'Skyet', ikon: 'cloud-outline' },
  { monster: /partlycloudy/, tekst: 'Delvis skyet', ikon: 'partly-sunny-outline', natt: 'cloudy-night-outline' },
  { monster: /fair/, tekst: 'Lettskyet', ikon: 'partly-sunny-outline', natt: 'cloudy-night-outline' },
  { monster: /clearsky/, tekst: 'Klarvær', ikon: 'sunny-outline', natt: 'moon-outline' },
];

function finnSymbol(kode: string | null): Symbol | null {
  if (!kode) return null;
  return symboler.find((s) => s.monster.test(kode)) ?? null;
}

export function vaerTekst(kode: string | null): string {
  return finnSymbol(kode)?.tekst ?? 'Ukjent';
}

type VaerIkonProps = {
  symbol: string | null;
  size: number;
  color: string;
};

export default function VaerIkon({ symbol, size, color }: VaerIkonProps) {
  const treff = finnSymbol(symbol);
  const erNatt = symbol?.endsWith('_night');
  const navn: IkonNavn = treff ? (erNatt && treff.natt ? treff.natt : treff.ikon) : 'help-circle-outline';
  return <Ionicons name={navn} size={size} color={color} />;
}
