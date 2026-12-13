import type { Soltider, VaerOyeblikk, VaerPunkt, Vaerdata, Vaerverdier } from '../typer';

// DEL 3: Eksternt REST-API – værdata fra MET Norway (api.met.no).
//
// Vilkår som koden følger:
//  - User-Agent med appnavn og kontaktinfo på hver forespørsel (ellers 403).
//  - Koordinater med maks 4 desimaler. Vi bruker 3 (ca. 100 m) – nøyaktig nok
//    for et værvarsel, og gir flere treff i hurtigbufferen under.
//  - Ikke spør på nytt før tidspunktet i Expires-headeren.
// Data fra MET er lisensiert CC BY 4.0 og krediteres i appen.

const MET_URL = process.env.EXPO_PUBLIC_MET_URL;
const USER_AGENT = process.env.EXPO_PUBLIC_MET_USER_AGENT;

const NETTVERKSFEIL = 'Får ikke kontakt med værtjenesten. Sjekk nettforbindelsen og prøv igjen.';

// --- Formen på svarene fra MET (bare feltene appen bruker) ---

type MetPunkt = {
  time: string;
  data: {
    instant: {
      details: {
        air_temperature: number;
        wind_speed: number;
        wind_from_direction: number;
      };
    };
    next_1_hours?: {
      summary?: { symbol_code?: string };
      details?: { precipitation_amount?: number };
    };
  };
};

type MetVarsel = {
  properties?: { timeseries?: MetPunkt[] };
};

type MetSol = {
  properties?: {
    sunrise?: { time?: string | null };
    sunset?: { time?: string | null };
  };
};

// Ett svar i hurtigbufferen. data er unknown fordi bufferen brukes til begge
// endepunktene – typen settes av den som henter (hentJson<T>).
type Lagret = {
  data: unknown;
  utloper: number;
  hentet: number;
};

type Hentet<T> = {
  data: T;
  utloper: number;
  hentet: number;
  fraBuffer: boolean;
};

// Svar huskes til de utløper (Expires), så vi ikke spør MET unødvendig ofte.
const hurtigbuffer = new Map<string, Lagret>();

function avrund(grader: number): number {
  return Number(grader.toFixed(3));
}

// Felles henting med feilhåndtering. fetch kaster BARE ved nettverksbrudd –
// svar som 403 eller 500 må sjekkes med response.ok.
// Returnerer også når dataene ble hentet, når de utløper og om de kom fra
// hurtigbufferen, så skjermen kan vise brukeren hvor ferske de er.
// <T> er en generisk type: den som kaller, bestemmer hvilken form svaret har.
async function hentJson<T>(url: string): Promise<Hentet<T>> {
  if (!MET_URL || !USER_AGENT) {
    throw new Error('Værtjenesten er ikke satt opp. Sjekk EXPO_PUBLIC_MET_* i .env.');
  }

  const lagret = hurtigbuffer.get(url);
  if (lagret && Date.now() < lagret.utloper) {
    return { ...lagret, data: lagret.data as T, fraBuffer: true };
  }

  let svar: Response;
  try {
    svar = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
  } catch {
    throw new Error(NETTVERKSFEIL);
  }

  if (!svar.ok) {
    if (svar.status === 403) {
      throw new Error('Værtjenesten avviste forespørselen. Prøv igjen senere.');
    }
    if (svar.status === 429) {
      throw new Error('Værtjenesten får for mange forespørsler akkurat nå. Prøv igjen om litt.');
    }
    throw new Error(`Værtjenesten svarte med en feil (${svar.status}). Prøv igjen senere.`);
  }

  const data = (await svar.json()) as T;
  const utloper = Date.parse(svar.headers.get('expires') ?? '') || Date.now() + 10 * 60 * 1000;
  const resultat: Lagret = { data, utloper, hentet: Date.now() };
  hurtigbuffer.set(url, resultat);
  return { data, utloper, hentet: resultat.hentet, fraBuffer: false };
}

// Gjør om ett tidspunkt i MET-varselet til appens format.
function tilVaerpunkt(punkt: MetPunkt): VaerPunkt {
  const detaljer = punkt.data.instant.details;
  const nesteTime = punkt.data.next_1_hours;
  return {
    tidspunkt: punkt.time,
    temperatur: detaljer.air_temperature,
    vindstyrke: detaljer.wind_speed,
    vindFra: detaljer.wind_from_direction,
    nedbor: nesteTime?.details?.precipitation_amount ?? null,
    symbol: nesteTime?.summary?.symbol_code ?? null,
  };
}

// Locationforecast 2.0 (compact): været nå og de neste timene.
export async function hentVaer(lat: number, lng: number): Promise<Vaerdata> {
  const url = `${MET_URL}/locationforecast/2.0/compact?lat=${avrund(lat)}&lon=${avrund(lng)}`;
  const { data, hentet, utloper, fraBuffer } = await hentJson<MetVarsel>(url);
  const serie = data?.properties?.timeseries;

  if (!serie || serie.length === 0) {
    throw new Error('Værtjenesten har ikke noe varsel for denne posisjonen.');
  }

  return {
    naa: tilVaerpunkt(serie[0]),
    kommende: serie.slice(1, 7).map(tilVaerpunkt),
    hentet,
    utloper,
    fraBuffer,
  };
}

// Tidssone som «+01:00» – vinter- og sommertid hentes fra telefonen.
function tidssone(): string {
  const minutter = -new Date().getTimezoneOffset();
  const fortegn = minutter >= 0 ? '+' : '-';
  const timer = String(Math.floor(Math.abs(minutter) / 60)).padStart(2, '0');
  const min = String(Math.abs(minutter) % 60).padStart(2, '0');
  return `${fortegn}${timer}:${min}`;
}

// Sunrise 3.0: soloppgang og solnedgang i dag. time er null ved mørketid/midnattssol.
export async function hentSol(lat: number, lng: number): Promise<Soltider> {
  const idag = new Date();
  const dato = `${idag.getFullYear()}-${String(idag.getMonth() + 1).padStart(2, '0')}-${String(idag.getDate()).padStart(2, '0')}`;
  const url = `${MET_URL}/sunrise/3.0/sun?lat=${avrund(lat)}&lon=${avrund(lng)}&date=${dato}&offset=${encodeURIComponent(tidssone())}`;
  const { data } = await hentJson<MetSol>(url);

  return {
    soloppgang: data?.properties?.sunrise?.time ?? null,
    solnedgang: data?.properties?.sunset?.time ?? null,
  };
}

// Det som lagres på et logginnlegg (jsonb): bare været i øyeblikket.
export function lagVaerOyeblikk(naa: Vaerverdier): VaerOyeblikk {
  return {
    temperatur: naa.temperatur,
    vindstyrke: naa.vindstyrke,
    vindFra: naa.vindFra,
    nedbor: naa.nedbor,
    symbol: naa.symbol,
    hentet: new Date().toISOString(),
  };
}

// «SV» fra 225 grader. Vindretning oppgis alltid som retningen vinden kommer FRA.
const kompass = ['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'];
export function vindretningTekst(grader: number | null | undefined): string {
  if (grader == null) return '';
  return kompass[Math.round(grader / 45) % 8];
}
