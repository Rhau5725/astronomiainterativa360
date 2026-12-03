export const SUN_RADIUS_DEG = 0.2666; // raio angular médio do Sol
export const MOON_RADIUS_KM = 1737.4;
export const EARTH_RADIUS_KM = 6371;
const SUN_RADIUS_KM = 695_700;
const SUN_DISTANCE_KM = 149_597_870;
export const MOON_MEAN_KM = 384_400;
export const MOON_INCLINATION_DEG = 5.145;
/** Limite aproximado de latitude eclíptica para haver eclipse (solar em algum ponto da Terra, ou penumbral). */
export const ECLIPSE_LIMIT_DEG = 1.5;

const deg = 180 / Math.PI;
export const moonRadiusDeg = (distanceKm: number) => Math.asin(MOON_RADIUS_KM / distanceKm) * deg;

export type SolarType = "total" | "anular" | "parcial" | "nenhum";
export function solarType(separationDeg: number, moonDeg: number, sunDeg = SUN_RADIUS_DEG): SolarType {
  if (separationDeg >= sunDeg + moonDeg) return "nenhum";
  if (separationDeg <= Math.abs(moonDeg - sunDeg)) return moonDeg >= sunDeg ? "total" : "anular";
  return "parcial";
}

/** Fração da área do disco solar encoberta pela Lua. */
export function obscuration(d: number, moon: number, sun = SUN_RADIUS_DEG): number {
  if (d >= sun + moon) return 0;
  if (d <= Math.abs(moon - sun)) return Math.min(1, (moon / sun) ** 2);
  const a = sun ** 2 * Math.acos((d * d + sun ** 2 - moon ** 2) / (2 * d * sun));
  const b = moon ** 2 * Math.acos((d * d + moon ** 2 - sun ** 2) / (2 * d * moon));
  const c = 0.5 * Math.sqrt((-d + sun + moon) * (d + sun - moon) * (d - sun + moon) * (d + sun + moon));
  return (a + b - c) / (Math.PI * sun ** 2);
}

// Raios geométricos das sombras da Terra na distância média da Lua (sem o pequeno alargamento da atmosfera).
export const UMBRA_KM = EARTH_RADIUS_KM - (MOON_MEAN_KM * (SUN_RADIUS_KM - EARTH_RADIUS_KM)) / SUN_DISTANCE_KM;
export const PENUMBRA_KM = EARTH_RADIUS_KM + (MOON_MEAN_KM * (SUN_RADIUS_KM + EARTH_RADIUS_KM)) / SUN_DISTANCE_KM;

export type LunarType = "total" | "parcial" | "penumbral" | "nenhum";
export function lunarType(separationKm: number): LunarType {
  if (separationKm + MOON_RADIUS_KM <= UMBRA_KM) return "total";
  if (separationKm - MOON_RADIUS_KM < UMBRA_KM) return "parcial";
  if (separationKm - MOON_RADIUS_KM < PENUMBRA_KM) return "penumbral";
  return "nenhum";
}

/** Latitude eclíptica da Lua a um ângulo `fromNodeDeg` do nodo. */
export const moonLatitude = (fromNodeDeg: number) =>
  Math.asin(Math.sin(MOON_INCLINATION_DEG / deg) * Math.sin(fromNodeDeg / deg)) * deg;
