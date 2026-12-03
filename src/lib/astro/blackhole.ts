export const RS_KM_PER_SUN = 2.953;
export const schwarzschildKm = (solarMasses: number) => RS_KM_PER_SUN * solarMasses;
/** Ritmo do relógio parado a `k` raios de Schwarzschild do centro, comparado a um relógio muito distante. */
export const clockRate = (k: number) => Math.sqrt(1 - 1 / k);

export const HOLES = [
  { id: "estelar", name: "Estelar (10 massas solares)", mass: 10 },
  { id: "cygnus", name: "Cygnus X-1 (≈ 21)", mass: 21 },
  { id: "sgr", name: "Sagittarius A* (≈ 4,3 milhões)", mass: 4.3e6 },
  { id: "m87", name: "M87* (≈ 6,5 bilhões)", mass: 6.5e9 },
] as const;

const GM_SUN = 1.327e20; // m³/s²
/** Diferença de aceleração (m/s²) entre pés e cabeça (2 m) na altura do horizonte; estimativa newtoniana. */
export const tidalAtHorizon = (solarMasses: number, heightM = 2) => (2 * GM_SUN * solarMasses * heightM) / (schwarzschildKm(solarMasses) * 1000) ** 3;
/** Temperatura de Hawking teórica, em kelvin. */
export const hawkingKelvin = (solarMasses: number) => 6.17e-8 / solarMasses;
