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
