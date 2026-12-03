export const TILT = 23.44;
const rad = Math.PI / 180;

/** Declinação do Sol (aproximação senoidal), em graus. `day` = dia do ano (1–365). */
export const declination = (day: number, tilt = TILT) => tilt * Math.sin((2 * Math.PI * (day - 80)) / 365.24);

/** Horas de Sol, sem contar a refração da atmosfera. */
export function daylightHours(latitude: number, dec: number) {
  const c = -Math.tan(latitude * rad) * Math.tan(dec * rad);
  return (24 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, c)));
}

export const noonAltitude = (latitude: number, dec: number) => 90 - Math.abs(latitude - dec);
/** Distância Terra–Sol em milhões de km; periélio no começo de janeiro. */
export const sunDistance = (day: number) => 149.6 * (1 - 0.0167 * Math.cos((2 * Math.PI * (day - 3)) / 365.25));

export function season(day: number, south: boolean) {
  const north = day < 80 || day >= 355 ? 3 : day < 172 ? 0 : day < 266 ? 1 : 2;
  return ["Primavera", "Verão", "Outono", "Inverno"][south ? (north + 2) % 4 : north];
}

export const dateLabel = (day: number) =>
  new Date(Date.UTC(2025, 0, Math.round(day))).toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });
