// Formatering av datoer og tall for visning. Skrevet for hånd i stedet for
// toLocaleString, så resultatet blir likt på iOS og Android.

// Et tidspunkt kan komme som ISO-tekst fra databasen/MET eller som millisekunder.
type Tidspunkt = string | number;

const maneder = [
  'jan.', 'feb.', 'mars', 'apr.', 'mai', 'juni',
  'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.',
];

function toSifre(tall: number): string {
  return String(tall).padStart(2, '0');
}

// «12. des. 2026»
export function formatDato(tid: Tidspunkt): string {
  const d = new Date(tid);
  return `${d.getDate()}. ${maneder[d.getMonth()]} ${d.getFullYear()}`;
}

// «08:33»
export function formatKlokkeslett(tid: Tidspunkt): string {
  const d = new Date(tid);
  return `${toSifre(d.getHours())}:${toSifre(d.getMinutes())}`;
}

// «12. des. 2026 kl. 08:33»
export function formatDatoTid(tid: Tidspunkt): string {
  return `${formatDato(tid)} kl. ${formatKlokkeslett(tid)}`;
}

// «59.91234, 10.75123»
export function formatPosisjon(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

// «3,4» – norsk desimalkomma, én desimal
export function formatDesimal(tall: number): string {
  return tall.toFixed(1).replace('.', ',');
}
