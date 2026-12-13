import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

// Datamodellene i appen. Brukes av lib/, komponentene og skjermene, så
// editoren og kompilatoren vet nøyaktig hvilke felt som finnes.

export type Posisjon = {
  lat: number;
  lng: number;
};

export type GpsPosisjon = Posisjon & {
  noyaktighet: number | null; // meter
};

// Feltene som trengs for å vise vær. Felles for varsel og lagret øyeblikksbilde.
export type Vaerverdier = {
  temperatur: number;
  vindstyrke: number;
  vindFra: number; // grader, retningen vinden kommer FRA
  nedbor: number | null; // mm neste time
  symbol: string | null; // MET-symbolkode, f.eks. «partlycloudy_day»
};

// Ett tidspunkt i varselet fra MET.
export type VaerPunkt = Vaerverdier & {
  tidspunkt: string;
};

// Det som lagres på et logginnlegg (kolonnen vaer, jsonb).
export type VaerOyeblikk = Vaerverdier & {
  hentet: string;
};

export type Vaerdata = {
  naa: VaerPunkt;
  kommende: VaerPunkt[];
  hentet: number; // ms siden 1970
  utloper: number; // ms siden 1970
  fraBuffer: boolean;
};

export type Soltider = {
  soloppgang: string | null; // null ved mørketid/midnattssol
  solnedgang: string | null;
};

// Et logginnlegg slik appen bruker det (camelCase).
export type LoggInnlegg = {
  id: string;
  eierId: string;
  tittel: string;
  tidspunkt: string;
  art: string | null;
  felt: boolean;
  antall: number | null;
  notat: string | null;
  lat: number | null;
  lng: number | null;
  vaer: VaerOyeblikk | null;
};

// Det skjemaet sender inn. id og eierId settes av databasen, og alt annet
// enn tittel er valgfritt.
export type LoggInnData = {
  tittel: string;
  tidspunkt?: string;
  art?: string | null;
  felt?: boolean;
  antall?: number | null;
  notat?: string | null;
  lat?: number | null;
  lng?: number | null;
  vaer?: VaerOyeblikk | null;
};

// Gyldige ikonnavn i Ionicons. Skrivefeil i et ikonnavn blir da en kompileringsfeil.
export type IkonNavn = ComponentProps<typeof Ionicons>['name'];
